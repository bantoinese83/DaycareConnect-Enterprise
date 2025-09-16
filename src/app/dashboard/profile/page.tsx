import { ProfileForm } from '@/components/ProfileForm';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

export default function ProfilePage() {
  return (
    <RoleBasedWrapper allowedRoles={['employee', 'corporate_admin', 'provider_admin']}>
      <div className='container mx-auto py-8'>
        <h1 className='text-3xl font-bold mb-6'>My Profile</h1>
        <ProfileForm />
      </div>
    </RoleBasedWrapper>
  );
}
