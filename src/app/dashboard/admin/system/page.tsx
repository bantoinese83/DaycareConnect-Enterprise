import { SystemConfiguration } from '@/components/admin/SystemConfiguration';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

export default function SystemConfigurationPage() {
  return (
    <RoleBasedWrapper allowedRoles={['corporate_admin']}>
      <div className='container mx-auto py-8'>
        <SystemConfiguration />
      </div>
    </RoleBasedWrapper>
  );
}
