'use client';

import { useChildren } from '@/hooks/useChildren';
import { useAuth } from '@/hooks/useAuth';
import { LoadingSpinner } from './LoadingSpinner';
import { EmptyState } from './EmptyState';
import { Button } from './ui/button';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { formatDate } from '@/lib/utils';

export function ChildrenList() {
  const { profile } = useAuth();
  const { children, loading, error } = useChildren(profile?.id);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <div className='text-red-500 text-center'>Error: {error}</div>;
  }

  if (children.length === 0) {
    return (
      <EmptyState
        title='No Children Found'
        message='It looks like you haven&apos;t added any children yet. Add your child&apos;s profile to begin managing their daycare needs.'
        actionButton={
          <Link href='/dashboard/children/new'>
            <Button>Add First Child</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className='space-y-4'>
      <div className='flex justify-between items-center'>
        <h2 className='text-2xl font-semibold'>My Children</h2>
        <Link href='/dashboard/children/new'>
          <Button>Add New Child</Button>
        </Link>
      </div>
      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
        {children.map((child) => (
          <Card key={child.id}>
            <CardHeader>
              <CardTitle>{child.first_name} {child.last_name}</CardTitle>
              <CardDescription>Born: {formatDate(child.date_of_birth)}</CardDescription>
            </CardHeader>
            <CardContent className='space-y-2'>
              <p><span className='font-semibold'>Allergies:</span> {child.allergies || 'None'}</p>
              <p><span className='font-semibold'>Special Needs:</span> {child.special_needs || 'None'}</p>
              <Link href={`/dashboard/children/${child.id}/enrollment`} className='block mt-4'>
                <Button variant='outline' className='w-full'>View Enrollments</Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
