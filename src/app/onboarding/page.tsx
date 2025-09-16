import { Suspense } from 'react';
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow';
import { LoadingSpinner } from '@/components/LoadingSpinner';

export default function OnboardingPage() {
  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100'>
      <Suspense fallback={<LoadingSpinner />}>
        <OnboardingFlow />
      </Suspense>
    </div>
  );
}
