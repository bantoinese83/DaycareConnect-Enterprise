'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createChild, getChildById, updateChild } from '@/services/child';
import { useAuth } from '@/hooks/useAuth';
import { Child } from '@/lib/types/supabase';

interface ChildProfileFormProps {
  childId?: string; // Optional: for editing an existing child
}

export function ChildProfileForm({ childId }: ChildProfileFormProps) {
  const router = useRouter();
  const { profile, loading: authLoading } = useAuth();
  const [childData, setChildData] = useState<Omit<Child, 'id' | 'created_at'>>({
    parent_user_id: profile?.id || '',
    first_name: '',
    last_name: '',
    date_of_birth: '',
    allergies: '',
    special_needs: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (childId && !authLoading) {
      const fetchChild = async () => {
        setLoading(true);
        const child = await getChildById(childId);
        if (child) {
          if (child.parent_user_id !== profile?.id) {
            setError('You do not have permission to view this child.');
            router.push('/dashboard/children');
            return;
          }
          setChildData({
            parent_user_id: child.parent_user_id,
            first_name: child.first_name,
            last_name: child.last_name,
            date_of_birth: child.date_of_birth,
            allergies: child.allergies || '',
            special_needs: child.special_needs || '',
          });
        } else {
          setError('Child not found.');
        }
        setLoading(false);
      };
      fetchChild();
    } else if (!childId && !authLoading) {
        // For new child creation, ensure parent_user_id is set if profile is available
        setChildData(prev => ({ ...prev, parent_user_id: profile?.id || '' }));
        setLoading(false);
    }
  }, [childId, profile, authLoading, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setChildData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!profile?.id) {
      setError('User not authenticated. Please log in.');
      setLoading(false);
      return;
    }

    try {
      let result;
      if (childId) {
        result = await updateChild(childId, childData);
      } else {
        result = await createChild({ ...childData, parent_user_id: profile.id });
      }

      if (result) {
        router.push('/dashboard/children');
      } else {
        setError('Failed to save child profile. Please try again.');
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

  const isEditing = !!childId;

  return (
    <Card className='w-full max-w-lg mx-auto'>
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Child Profile' : 'Add New Child'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className='grid gap-4'>
          <div className='grid grid-cols-2 gap-4'>
            <div className='grid gap-2'>
              <Label htmlFor='first_name'>First Name</Label>
              <Input id='first_name' value={childData.first_name} onChange={handleChange} required />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='last_name'>Last Name</Label>
              <Input id='last_name' value={childData.last_name} onChange={handleChange} required />
            </div>
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='date_of_birth'>Date of Birth</Label>
            <Input id='date_of_birth' type='date' value={childData.date_of_birth} onChange={handleChange} required />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='allergies'>Allergies (optional)</Label>
            <Input id='allergies' value={childData.allergies || ''} onChange={handleChange} />
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='special_needs'>Special Needs (optional)</Label>
            <Input id='special_needs' value={childData.special_needs || ''} onChange={handleChange} />
          </div>
          {error && <p className='text-red-500 text-sm'>{error}</p>}
          <Button type='submit' className='w-full' disabled={loading}>
            {loading ? 'Saving...' : (isEditing ? 'Update Profile' : 'Add Child')}
          </Button>
          <Button type='button' variant='outline' className='w-full' onClick={() => router.back()}>
            Cancel
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
