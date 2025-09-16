'use client';

import { useEnrollments } from '@/hooks/useEnrollments';
import { useAuth } from '@/hooks/useAuth';
import { LoadingSpinner } from './LoadingSpinner';
import { EmptyState } from './EmptyState';
import { Button } from './ui/button';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { formatDate, formatCurrency } from '@/lib/utils';
import { Enrollment } from '@/lib/types/supabase';
import { updateEnrollment } from '@/services/enrollment';
import { useRouter } from 'next/navigation';

interface EnrollmentListProps {
  childId?: string;
  forAdminView?: boolean; // If true, fetches all enrollments for admin dashboard
}

export function EnrollmentList({ childId, forAdminView = false }: EnrollmentListProps) {
  const router = useRouter();
  const { profile } = useAuth();
  const { enrollments, loading, error, setEnrollments } = useEnrollments(childId);

  const handleStatusChange = async (enrollment: Enrollment, newStatus: Enrollment['status']) => {
    if (!profile || (profile.role !== 'provider_admin' && profile.role !== 'corporate_admin')) return;

    const updated = await updateEnrollment(enrollment.id, { status: newStatus });
    if (updated) {
      setEnrollments((prev) =>
        prev.map((e) => (e.id === enrollment.id ? { ...e, status: newStatus } : e))
      );
    } else {
      alert('Failed to update enrollment status.');
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <div className='text-red-500 text-center'>Error: {error}</div>;
  }

  if (enrollments.length === 0) {
    return (
      <EmptyState
        title='No Enrollments Found'
        message='This child is not currently enrolled in any daycare, or there are no enrollments for this view.'
        actionButton={childId && (
          <Link href={`/dashboard/children/${childId}/enrollment/new`}>
            <Button>Enroll Child</Button>
          </Link>
        )}
      />
    );
  }

  const isProviderAdmin = profile?.role === 'provider_admin';
  const isCorporateAdmin = profile?.role === 'corporate_admin';

  return (
    <div className='space-y-4'>
      <div className='flex justify-between items-center'>
        <h2 className='text-2xl font-semibold'>Child Enrollments</h2>
        {childId && (
          <Link href={`/dashboard/children/${childId}/enrollment/new`}>
            <Button>New Enrollment</Button>
          </Link>
        )}
      </div>
      <div className='grid gap-4 md:grid-cols-1 lg:grid-cols-2'>
        {enrollments.map((enrollment) => (
          <Card key={enrollment.id}>
            <CardHeader>
              <CardTitle>
                {forAdminView ? `${enrollment.child?.first_name} ${enrollment.child?.last_name} @ ${enrollment.daycare_provider?.name}` : enrollment.daycare_provider?.name}
              </CardTitle>
              <CardDescription>
                Status: <span className={`font-medium ${enrollment.status === 'approved' || enrollment.status === 'active' ? 'text-green-600' : 'text-orange-500'}`}>{enrollment.status.toUpperCase()}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-2'>
              <p><span className='font-semibold'>Period:</span> {formatDate(enrollment.start_date)} - {enrollment.end_date ? formatDate(enrollment.end_date) : 'Current'}</p>
              <p><span className='font-semibold'>Subsidy:</span> {formatCurrency(enrollment.corporate_subsidy_amount)}</p>
              {isProviderAdmin && enrollment.status === 'pending' && (
                <div className='flex space-x-2 mt-4'>
                  <Button onClick={() => handleStatusChange(enrollment, 'approved')}>Approve</Button>
                  <Button variant='destructive' onClick={() => handleStatusChange(enrollment, 'cancelled')}>Reject</Button>
                </div>
              )}
              {isCorporateAdmin && (
                 <div className='flex space-x-2 mt-4'>
                   {/* Corporate admins can trigger updates for subsidies/statuses if needed */}
                   <Button variant='outline'>Adjust Subsidy</Button>
                 </div>
              )}
              {childId && (profile?.id === enrollment.child?.parent_user_id || isCorporateAdmin) && (
                <Link href={`/dashboard/children/${enrollment.child_id}/enrollment/${enrollment.id}`} className='block mt-4'>
                  <Button variant='secondary' className='w-full'>View Details</Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
