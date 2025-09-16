import { AdminDashboard } from '@/components/AdminDashboard';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

export default function AdminDashboardPage() {
  return (
    <RoleBasedWrapper allowedRoles={['corporate_admin']}>
      <div className='container mx-auto py-8'>
        <AdminDashboard />
      </div>
    </RoleBasedWrapper>
  );
}
