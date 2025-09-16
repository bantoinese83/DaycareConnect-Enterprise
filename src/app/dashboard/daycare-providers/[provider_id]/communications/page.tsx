import { CommunicationThread } from '@/components/CommunicationThread';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

interface ProviderCommunicationPageProps {
  params: { provider_id: string };
  searchParams: { child_id?: string }; // Optional: to link communication to a specific child
}

export default function ProviderCommunicationPage({ params, searchParams }: ProviderCommunicationPageProps) {
  return (
    <RoleBasedWrapper allowedRoles={['employee', 'provider_admin']}>
      <div className='container mx-auto py-8'>
        <h1 className='text-3xl font-bold mb-6'>Communication Portal</h1>
        <CommunicationThread daycareProviderId={params.provider_id} childId={searchParams.child_id} />
      </div>
    </RoleBasedWrapper>
  );
}
