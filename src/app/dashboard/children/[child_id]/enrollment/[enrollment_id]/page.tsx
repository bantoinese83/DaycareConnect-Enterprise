import { EnrollmentForm } from '@/components/EnrollmentForm';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

interface EditEnrollmentPageProps {
  params: { child_id: string; enrollment_id: string };
}

export default function EditEnrollmentPage({ params }: EditEnrollmentPageProps) {
  return (
    <RoleBasedWrapper allowedRoles={['employee']}>
      <div className='container mx-auto py-8'>
        <EnrollmentForm childId={params.child_id} enrollmentId={params.enrollment_id} />
      </div>
    </RoleBasedWrapper>
  );
}
