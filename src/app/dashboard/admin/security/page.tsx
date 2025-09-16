import { SecurityManagement } from '@/components/admin/SecurityManagement';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

export default function SecurityManagementPage() {
  return (
    <RoleBasedWrapper allowedRoles={['corporate_admin']}>
      <div className='container mx-auto py-8'>
        <SecurityManagement />
      </div>
    </RoleBasedWrapper>
  );
}
