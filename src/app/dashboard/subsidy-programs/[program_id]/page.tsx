import { SubsidyProgramForm } from '@/components/SubsidyProgramForm';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

interface EditSubsidyProgramPageProps {
  params: { program_id: string };
}

export default function EditSubsidyProgramPage({ params }: EditSubsidyProgramPageProps) {
  return (
    <RoleBasedWrapper allowedRoles={['corporate_admin']}>
      <div className='container mx-auto py-8'>
        <SubsidyProgramForm programId={params.program_id} />
      </div>
    </RoleBasedWrapper>
  );
}
