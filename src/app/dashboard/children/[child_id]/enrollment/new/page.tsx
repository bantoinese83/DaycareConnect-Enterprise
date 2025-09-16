import { EnrollmentForm } from '@/components/EnrollmentForm';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

interface NewEnrollmentPageProps {
  params: { child_id: string };
}

export default function NewEnrollmentPage({ params }: NewEnrollmentPageProps) {
  return (
    <RoleBasedWrapper allowedRoles={['employee']}>
      <div className='container mx-auto py-8'>
        <EnrollmentForm childId={params.child_id} />
      </div>
    </RoleBasedWrapper>
  );
}
