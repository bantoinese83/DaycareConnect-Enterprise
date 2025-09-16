'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import Link from 'next/link';

export function EmailVerificationHandler() {
  const [status, setStatus] = useState<'verifying' | 'success' | 'error' | 'resend'>('verifying');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  useEffect(() => {
    const handleEmailVerification = async () => {
      const token = searchParams.get('token');
      const type = searchParams.get('type');

      if (type === 'signup' && token) {
        // Handle email confirmation
        const { error } = await supabase.auth.verifyOtp({
          token_hash: token,
          type: 'signup'
        });

        if (error) {
          setStatus('error');
          setMessage('Email verification failed. The link may be expired or invalid.');
        } else {
          setStatus('success');
          setMessage('Email verified successfully! You can now sign in.');
          setTimeout(() => {
            router.push('/login');
          }, 3000);
        }
      } else {
        setStatus('resend');
        setMessage('Email verification required.');
      }
    };

    handleEmailVerification();
  }, [searchParams, router, supabase.auth]);

  const handleResendVerification = async () => {
    setLoading(true);
    const email = searchParams.get('email');
    
    if (!email) {
      setMessage('Email address not found. Please sign up again.');
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email,
    });

    if (error) {
      setMessage('Failed to resend verification email. Please try again.');
    } else {
      setMessage('Verification email sent! Check your inbox.');
    }
    setLoading(false);
  };

  if (status === 'verifying') {
    return (
      <Card className='w-full max-w-md text-center'>
        <CardHeader>
          <CardTitle>Verifying Email</CardTitle>
          <CardDescription>Please wait while we verify your email address...</CardDescription>
        </CardHeader>
        <CardContent>
          <LoadingSpinner />
        </CardContent>
      </Card>
    );
  }

  if (status === 'success') {
    return (
      <Card className='w-full max-w-md text-center'>
        <CardHeader>
          <CardTitle className='text-green-600'>Email Verified!</CardTitle>
          <CardDescription>Your email has been successfully verified.</CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <p className='text-sm text-gray-600'>{message}</p>
          <p className='text-sm text-gray-500'>Redirecting to login...</p>
          <Link href='/login'>
            <Button className='w-full'>Continue to Login</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (status === 'error') {
    return (
      <Card className='w-full max-w-md text-center'>
        <CardHeader>
          <CardTitle className='text-red-600'>Verification Failed</CardTitle>
          <CardDescription>There was a problem verifying your email.</CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <p className='text-sm text-gray-600'>{message}</p>
          <div className='space-y-2'>
            <Link href='/signup'>
              <Button className='w-full'>Sign Up Again</Button>
            </Link>
            <Link href='/login'>
              <Button variant='outline' className='w-full'>Back to Login</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className='w-full max-w-md text-center'>
      <CardHeader>
        <CardTitle>Email Verification Required</CardTitle>
        <CardDescription>Please check your email and click the verification link.</CardDescription>
      </CardHeader>
      <CardContent className='space-y-4'>
        <p className='text-sm text-gray-600'>{message}</p>
        <Button 
          onClick={handleResendVerification} 
          disabled={loading}
          className='w-full'
        >
          {loading ? 'Sending...' : 'Resend Verification Email'}
        </Button>
        <Link href='/login'>
          <Button variant='outline' className='w-full'>Back to Login</Button>
        </Link>
      </CardContent>
    </Card>
  );
}
