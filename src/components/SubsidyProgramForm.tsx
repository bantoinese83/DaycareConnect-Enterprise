'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createSubsidyProgram, getSubsidyProgramById, updateSubsidyProgram } from '@/services/subsidyProgram';
import { useAuth } from '@/hooks/useAuth';
import { SubsidyProgram } from '@/lib/types/supabase';

interface SubsidyProgramFormProps {
  programId?: string; // Optional: for editing an existing program
}

export function SubsidyProgramForm({ programId }: SubsidyProgramFormProps) {
  const router = useRouter();
  const { profile, loading: authLoading } = useAuth();
  const [programData, setProgramData] = useState<Omit<SubsidyProgram, 'id' | 'created_at'>>({
    corporation_id: profile?.corporation_id || '',
    name: '',
    description: null,
    type: 'flat_rate',
    amount_or_percentage: 0,
    max_annual_benefit: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (programId && !authLoading) {
      const fetchProgram = async () => {
        setLoading(true);
        const program = await getSubsidyProgramById(programId);
        if (program) {
          if (program.corporation_id !== profile?.corporation_id) {
            setError('You do not have permission to view this program.');
            router.push('/dashboard/subsidy-programs');
            return;
          }
          setProgramData({
            corporation_id: program.corporation_id,
            name: program.name,
            description: program.description,
            type: program.type,
            amount_or_percentage: program.amount_or_percentage,
            max_annual_benefit: program.max_annual_benefit,
          });
        } else {
          setError('Subsidy program not found.');
        }
        setLoading(false);
      };
      fetchProgram();
    } else if (!programId && !authLoading) {
      setProgramData(prev => ({ ...prev, corporation_id: profile?.corporation_id || '' }));
      setLoading(false);
    }
  }, [programId, profile, authLoading, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { id, value, type } = e.target;
    setProgramData((prev) => ({
      ...prev,
      [id]: type === 'number' ? parseFloat(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!profile?.corporation_id) {
      setError('User not associated with a corporation. Cannot create/edit programs.');
      setLoading(false);
      return;
    }

    try {
      let result;
      if (programId) {
        result = await updateSubsidyProgram(programId, programData);
      } else {
        result = await createSubsidyProgram({ ...programData, corporation_id: profile.corporation_id });
      }

      if (result) {
        router.push('/dashboard/subsidy-programs');
      } else {
        setError('Failed to save subsidy program. Please try again.');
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

  const isEditing = !!programId;

  return (
    <Card className='w-full max-w-lg mx-auto'>
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Subsidy Program' : 'Create New Subsidy Program'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className='grid gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='name'>Program Name</Label>
            <Input id='name' value={programData.name} onChange={handleChange} required />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='description'>Description (optional)</Label>
            <Input id='description' value={programData.description || ''} onChange={handleChange} />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='type'>Benefit Type</Label>
            <select
              id='type'
              value={programData.type}
              onChange={handleChange}
              className='flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
              required
            >
              <option value='flat_rate'>Flat Rate</option>
              <option value='percentage'>Percentage</option>
              {/* <option value='tiered'>Tiered</option> */}
            </select>
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='amount_or_percentage'>{programData.type === 'percentage' ? 'Percentage (%)' : 'Amount ($)'}</Label>
            <Input id='amount_or_percentage' type='number' step='0.01' value={programData.amount_or_percentage} onChange={handleChange} required />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='max_annual_benefit'>Max Annual Benefit (optional, $)</Label>
            <Input id='max_annual_benefit' type='number' step='0.01' value={programData.max_annual_benefit || ''} onChange={handleChange} />
          </div>
          {error && <p className='text-red-500 text-sm'>{error}</p>}
          <Button type='submit' className='w-full' disabled={loading}>
            {loading ? 'Saving...' : (isEditing ? 'Update Program' : 'Create Program')}
          </Button>
          <Button type='button' variant='outline' className='w-full' onClick={() => router.back()}>
            Cancel
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
