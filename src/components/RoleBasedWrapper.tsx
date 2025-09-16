'use client';

import { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Role } from '@/lib/types/common';
import { useRouter } from 'next/navigation';
import { LoadingSpinner } from './LoadingSpinner';

interface RoleBasedWrapperProps {
  allowedRoles: Role[];
  children: ReactNode;
  fallback?: ReactNode;
  redirectPath?: string;
}

export function RoleBasedWrapper({
  allowedRoles,
  children,
  fallback = <div className='p-8 text-center text-red-500'>Access Denied. You do not have permission to view this page.</div>,
  redirectPath = '/dashboard',
}: RoleBasedWrapperProps) {
  const { profile, loading, user } = useAuth();
  const router = useRouter();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user || !profile) {
    router.replace('/login');
    return null;
  }

  if (!allowedRoles.includes(profile.role as Role)) {
    if (redirectPath) {
      router.replace(redirectPath);
      return null;
    }
    return fallback;
  }

  return <>{children}</>;
}
