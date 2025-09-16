'use client';

import { useSubsidyPrograms } from '@/hooks/useSubsidyPrograms';
import { useAuth } from '@/hooks/useAuth';
import { LoadingSpinner } from './LoadingSpinner';
import { EmptyState } from './EmptyState';
import { Button } from './ui/button';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { formatCurrency } from '@/lib/utils';
import { SubsidyProgram } from '@/lib/types/supabase';
import { deleteSubsidyProgram } from '@/services/subsidyProgram';

export function SubsidyProgramList() {
  const { profile } = useAuth();
  const { subsidyPrograms, loading, error, setSubsidyPrograms } = useSubsidyPrograms(profile?.corporation_id);

  const handleDelete = async (programId: string) => {
    if (confirm('Are you sure you want to delete this subsidy program?')) {
      const success = await deleteSubsidyProgram(programId);
      if (success) {
        setSubsidyPrograms(prev => prev.filter(p => p.id !== programId));
      } else {
        alert('Failed to delete subsidy program.');
      }
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <div className='text-red-500 text-center'>Error: {error}</div>;
  }

  if (subsidyPrograms.length === 0) {
    return (
      <EmptyState
        title='No Subsidy Programs Found'
        message='Your corporation has not set up any childcare subsidy programs yet.'
        actionButton={
          <Link href='/dashboard/subsidy-programs/new'>
            <Button>Create First Program</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className='space-y-4'>
      <div className='flex justify-between items-center'>
        <h2 className='text-2xl font-semibold'>Subsidy Programs</h2>
        <Link href='/dashboard/subsidy-programs/new'>
          <Button>Create New Program</Button>
        </Link>
      </div>
      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
        {subsidyPrograms.map((program) => (
          <Card key={program.id}>
            <CardHeader>
              <CardTitle>{program.name}</CardTitle>
              <CardDescription>{program.description}</CardDescription>
            </CardHeader>
            <CardContent className='space-y-2'>
              <p><span className='font-semibold'>Type:</span> {program.type.replace('_', ' ')}</p>
              <p>
                <span className='font-semibold'>Amount:</span>
                {program.type === 'percentage' ? `${program.amount_or_percentage}%` : formatCurrency(program.amount_or_percentage)}
              </p>
              {program.max_annual_benefit && (
                <p><span className='font-semibold'>Max Annual Benefit:</span> {formatCurrency(program.max_annual_benefit)}</p>
              )}
              <div className='flex gap-2 mt-4'>
                <Link href={`/dashboard/subsidy-programs/${program.id}`}> 
                  <Button variant='outline'>Edit</Button>
                </Link>
                <Button variant='destructive' onClick={() => handleDelete(program.id)}>Delete</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
