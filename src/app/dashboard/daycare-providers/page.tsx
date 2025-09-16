'use client';

import { DaycareProviderCard } from '@/components/DaycareProviderCard';
import { EmptyState } from '@/components/EmptyState';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';
import { useDaycareProviders } from '@/hooks/useDaycareProviders';

export default function DaycareProvidersPage() {
  const { daycareProviders, loading, error } = useDaycareProviders();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <div className='text-red-500 text-center'>Error: {error}</div>;
  }

  if (daycareProviders.length === 0) {
    return (
      <EmptyState
        title='No Daycare Providers Found'
        message='Your corporation has not yet partnered with any daycare providers.'
      />
    );
  }

  return (
    <RoleBasedWrapper allowedRoles={['employee', 'corporate_admin', 'provider_admin']}>
      <div className='container mx-auto py-8'>
        <h1 className='text-3xl font-bold mb-6'>Approved Daycare Providers</h1>
        <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
          {daycareProviders.map((provider) => (
            <DaycareProviderCard key={provider.id} provider={provider} />
          ))}
        </div>
      </div>
    </RoleBasedWrapper>
  );
}
