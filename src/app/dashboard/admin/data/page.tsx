import { DataManagement } from '@/components/admin/DataManagement';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

export default function DataManagementPage() {
  return (
    <RoleBasedWrapper allowedRoles={['corporate_admin']}>
      <div className='container mx-auto py-8'>
        <DataManagement />
      </div>
    </RoleBasedWrapper>
  );
}
