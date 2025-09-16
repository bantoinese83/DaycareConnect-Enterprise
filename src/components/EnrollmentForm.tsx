'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createEnrollment, getEnrollmentById, updateEnrollment } from '@/services/enrollment';
import { useAuth } from '@/hooks/useAuth';
import { Enrollment } from '@/lib/types/supabase';
import { getChildById } from '@/services/child';
import { getAllDaycareProviders } from '@/services/daycareProvider';
import { getSubsidyProgramsByCorporation } from '@/services/subsidyProgram';
import { DaycareProvider, SubsidyProgram } from '@/lib/types/supabase';

interface EnrollmentFormProps {
  childId: string;
  enrollmentId?: string; // Optional for editing
}

export function EnrollmentForm({ childId, enrollmentId }: EnrollmentFormProps) {
  const router = useRouter();
  const { profile, loading: authLoading } = useAuth();
  const [enrollmentData, setEnrollmentData] = useState<Partial<Enrollment>>({
    child_id: childId,
    daycare_provider_id: '',
    subsidy_program_id: null,
    start_date: '',
    end_date: '',
    status: 'pending',
    corporate_subsidy_amount: 0,
  });
  const [daycareProviders, setDaycareProviders] = useState<DaycareProvider[]>([]);
  const [subsidyPrograms, setSubsidyPrograms] = useState<SubsidyProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (authLoading) return;

      const child = await getChildById(childId);
      if (!child || child.parent_user_id !== profile?.id) {
        setError('Child not found or you do not have permission.');
        setLoading(false);
        return;
      }
      setEnrollmentData(prev => ({...prev, child_id: child.id}));

      const providers = await getAllDaycareProviders();
      setDaycareProviders(providers);

      if (profile?.corporation_id) {
        const programs = await getSubsidyProgramsByCorporation(profile.corporation_id);
        setSubsidyPrograms(programs);
      }

      if (enrollmentId) {
        const enrollment = await getEnrollmentById(enrollmentId);
        if (enrollment) {
          setEnrollmentData({
            child_id: enrollment.child_id,
            daycare_provider_id: enrollment.daycare_provider_id,
            subsidy_program_id: enrollment.subsidy_program_id,
            start_date: enrollment.start_date,
            end_date: enrollment.end_date || '',
            status: enrollment.status,
            corporate_subsidy_amount: enrollment.corporate_subsidy_amount,
          });
        } else {
          setError('Enrollment not found.');
        }
      }
      setLoading(false);
    };
    fetchData();
  }, [childId, enrollmentId, profile, authLoading]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    setEnrollmentData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!enrollmentData.daycare_provider_id || !enrollmentData.start_date || !enrollmentData.child_id) {
      setError('Daycare, Start Date, and Child are required.');
      setLoading(false);
      return;
    }

    try {
      let result;
      if (enrollmentId) {
        result = await updateEnrollment(enrollmentId, enrollmentData);
      } else {
        // Corporate subsidy amount is calculated by corporate admin, not by employee during creation
        const { corporate_subsidy_amount, ...newEnrollmentData } = enrollmentData;
        result = await createEnrollment(newEnrollmentData as Omit<Enrollment, 'id' | 'created_at' | 'corporate_subsidy_amount'>);
      }

      if (result) {
        router.push(`/dashboard/children/${childId}/enrollment`);
      } else {
        setError('Failed to save enrollment. Please try again.');
      }
    } catch (err) {
      console.error('Submission error:', err);
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return <div className='text-center p-8'>Loading form...</div>;
  }

  if (error) {
    return <div className='text-red-500 text-center p-8'>{error}</div>;
  }

  const isEditing = !!enrollmentId;

  return (
    <Card className='w-full max-w-lg mx-auto'>
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Enrollment' : 'New Enrollment'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className='grid gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='daycare_provider_id'>Daycare Provider</Label>
            <select
              id='daycare_provider_id'
              value={enrollmentData.daycare_provider_id || ''}
              onChange={handleChange}
              className='flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
              required
            >
              <option value=''>Select a provider</option>
              {daycareProviders.map((provider) => (
                <option key={provider.id} value={provider.id}>
                  {provider.name}
                </option>
              ))}
            </select>
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='subsidy_program_id'>Subsidy Program (optional)</Label>
            <select
              id='subsidy_program_id'
              value={enrollmentData.subsidy_program_id || ''}
              onChange={handleChange}
              className='flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
            >
              <option value=''>No specific program</option>
              {subsidyPrograms.map((program) => (
                <option key={program.id} value={program.id}>
                  {program.name} ({program.type === 'flat_rate' ? `$${program.amount_or_percentage}` : `${program.amount_or_percentage}%`})
                </option>
              ))}
            </select>
          </div>
          <div className='grid grid-cols-2 gap-4'>
            <div className='grid gap-2'>
              <Label htmlFor='start_date'>Start Date</Label>
              <Input id='start_date' type='date' value={enrollmentData.start_date} onChange={handleChange} required />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='end_date'>End Date (optional)</Label>
              <Input id='end_date' type='date' value={enrollmentData.end_date || ''} onChange={handleChange} />
            </div>
          </div>
          {error && <p className='text-red-500 text-sm'>{error}</p>}
          <Button type='submit' className='w-full' disabled={loading}>
            {loading ? 'Saving...' : (isEditing ? 'Update Enrollment' : 'Create Enrollment')}
          </Button>
          <Button type='button' variant='outline' className='w-full' onClick={() => router.back()}>
            Cancel
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
