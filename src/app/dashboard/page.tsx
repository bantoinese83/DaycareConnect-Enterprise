'use client';

import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useRouter } from 'next/navigation';
import { EmptyState } from '@/components/EmptyState';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  const { profile, loading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
      return;
    }

    if (!loading && profile) {
      // Redirect based on user role
      switch (profile.role) {
        case 'employee':
          router.replace('/dashboard/children');
          break;
        case 'corporate_admin':
          router.replace('/dashboard/admin');
          break;
        case 'provider_admin':
          router.replace('/dashboard/provider');
          break;
        default:
          // Fallback if role is not recognized or not yet assigned
          console.warn('Unknown user role:', profile.role);
          break;
      }
    }
  }, [loading, profile, user, router]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user || !profile) {
    return (
      <EmptyState
        title='Authentication Required'
        message='Please log in to access the dashboard.'
        actionButton={<Link href='/login'><Button>Login</Button></Link>}
      />
    );
  }

  return (
    <div className='text-center p-8'>
      <h1 className='text-3xl font-bold'>Welcome to your Dashboard!</h1>
      <p className='mt-4 text-lg'>Redirecting to your role-specific dashboard...</p>
      <LoadingSpinner />
    </div>
  );
}
