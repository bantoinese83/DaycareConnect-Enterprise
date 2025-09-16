import { ChildProfileForm } from '@/components/ChildProfileForm';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

export default function NewChildPage() {
  return (
    <RoleBasedWrapper allowedRoles={['employee']}>
      <div className='container mx-auto py-8'>
        <ChildProfileForm />
      </div>
    </RoleBasedWrapper>
  );
}
