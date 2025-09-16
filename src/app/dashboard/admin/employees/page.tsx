import { EmployeeManagement } from '@/components/admin/EmployeeManagement';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

export default function EmployeesManagementPage() {
  return (
    <RoleBasedWrapper allowedRoles={['corporate_admin']}>
      <div className='container mx-auto py-8'>
        <EmployeeManagement />
      </div>
    </RoleBasedWrapper>
  );
}
