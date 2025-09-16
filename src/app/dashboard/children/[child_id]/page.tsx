import { ChildProfileForm } from '@/components/ChildProfileForm';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

interface ChildDetailsPageProps {
  params: { child_id: string };
}

export default function ChildDetailsPage({ params }: ChildDetailsPageProps) {
  return (
    <RoleBasedWrapper allowedRoles={['employee']}>
      <div className='container mx-auto py-8'>
        <ChildProfileForm childId={params.child_id} />
      </div>
    </RoleBasedWrapper>
  );
}
