import { ChildrenList } from '@/components/ChildrenList';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

export default function ChildrenPage() {
  return (
    <RoleBasedWrapper allowedRoles={['employee']}>
      <div className='container mx-auto py-8'>
        <ChildrenList />
      </div>
    </RoleBasedWrapper>
  );
}
