import { Suspense } from 'react';
import { PasswordResetForm } from '@/components/PasswordResetForm';
import { LoadingSpinner } from '@/components/LoadingSpinner';

export default function PasswordResetPage() {
  return (
    <div className='flex justify-center items-center py-8 min-h-[calc(100vh-160px)]'>
      <Suspense fallback={<LoadingSpinner />}>
        <PasswordResetForm />
      </Suspense>
    </div>
  );
}
