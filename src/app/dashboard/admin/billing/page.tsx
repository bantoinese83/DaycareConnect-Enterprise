import { BillingManagement } from '@/components/admin/BillingManagement';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

export default function BillingManagementPage() {
  return (
    <RoleBasedWrapper allowedRoles={['corporate_admin']}>
      <div className='container mx-auto py-8'>
        <BillingManagement />
      </div>
    </RoleBasedWrapper>
  );
}
