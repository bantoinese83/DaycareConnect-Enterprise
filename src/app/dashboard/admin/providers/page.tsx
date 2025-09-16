import { ProviderManagement } from '@/components/admin/ProviderManagement';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

export default function ProvidersManagementPage() {
  return (
    <RoleBasedWrapper allowedRoles={['corporate_admin']}>
      <div className='container mx-auto py-8'>
        <ProviderManagement />
      </div>
    </RoleBasedWrapper>
  );
}
