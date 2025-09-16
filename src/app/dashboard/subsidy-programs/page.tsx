import { SubsidyProgramList } from '@/components/SubsidyProgramList';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

export default function SubsidyProgramsPage() {
  return (
    <RoleBasedWrapper allowedRoles={['corporate_admin']}>
      <div className='container mx-auto py-8'>
        <SubsidyProgramList />
      </div>
    </RoleBasedWrapper>
  );
}
