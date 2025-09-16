'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { updateProfile } from '@/services/auth';
import { Profile } from '@/lib/types/supabase';

export function ProfileForm() {
  const router = useRouter();
  const { profile, loading: authLoading } = useAuth();
  const [profileData, setProfileData] = useState<Partial<Profile>>({
    first_name: '',
    last_name: '',
    email: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (profile && !authLoading) {
      setProfileData({
        first_name: profile.first_name,
        last_name: profile.last_name,
        email: profile.email,
      });
    }
  }, [profile, authLoading]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setProfileData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    if (!profile?.id) {
      setError('User not authenticated. Please log in.');
      setLoading(false);
      return;
    }

    try {
      const result = await updateProfile(profile.id, {
        first_name: profileData.first_name || '',
        last_name: profileData.last_name || '',
      });

      if (result) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError('Failed to update profile. Please try again.');
      }
    } catch (err) {
      console.error('Profile update error:', err);
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return <div className='text-center p-8'>Loading profile...</div>;
  }

  if (!profile) {
    return <div className='text-red-500 text-center p-8'>Profile not found.</div>;
  }

  return (
    <Card className='w-full max-w-lg mx-auto'>
      <CardHeader>
        <CardTitle>Edit Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className='grid gap-4'>
          <div className='grid grid-cols-2 gap-4'>
            <div className='grid gap-2'>
              <Label htmlFor='first_name'>First Name</Label>
              <Input
                id='first_name'
                value={profileData.first_name || ''}
                onChange={handleChange}
                required
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='last_name'>Last Name</Label>
              <Input
                id='last_name'
                value={profileData.last_name || ''}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='email'>Email</Label>
            <Input
              id='email'
              type='email'
              value={profileData.email || ''}
              disabled
              className='bg-gray-100'
            />
            <p className='text-sm text-gray-500'>Email cannot be changed. Contact support if needed.</p>
          </div>
          <div className='grid gap-2'>
            <Label>Role</Label>
            <Input
              value={profile.role}
              disabled
              className='bg-gray-100 capitalize'
            />
          </div>
          {error && <p className='text-red-500 text-sm'>{error}</p>}
          {success && <p className='text-green-500 text-sm'>Profile updated successfully!</p>}
          <Button type='submit' className='w-full' disabled={loading}>
            {loading ? 'Updating...' : 'Update Profile'}
          </Button>
          <Button type='button' variant='outline' className='w-full' onClick={() => router.back()}>
            Cancel
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
