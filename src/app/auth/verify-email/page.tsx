import { Suspense } from 'react';
import { EmailVerificationHandler } from '@/components/EmailVerificationHandler';
import { LoadingSpinner } from '@/components/LoadingSpinner';

export default function VerifyEmailPage() {
  return (
    <div className='flex justify-center items-center py-8 min-h-[calc(100vh-160px)]'>
      <Suspense fallback={<LoadingSpinner />}>
        <EmailVerificationHandler />
      </Suspense>
    </div>
  );
}
