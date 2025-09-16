import { CorporationSettings } from '@/components/admin/CorporationSettings';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

export default function CorporationSettingsPage() {
  return (
    <RoleBasedWrapper allowedRoles={['corporate_admin']}>
      <div className='container mx-auto py-8'>
        <CorporationSettings />
      </div>
    </RoleBasedWrapper>
  );
}
