import { ProviderDashboard } from '@/components/provider/ProviderDashboard';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

export default function ProviderDashboardPage() {
  return (
    <RoleBasedWrapper allowedRoles={['provider_admin']}>
      <div className='container mx-auto py-8'>
        <ProviderDashboard />
      </div>
    </RoleBasedWrapper>
  );
}
