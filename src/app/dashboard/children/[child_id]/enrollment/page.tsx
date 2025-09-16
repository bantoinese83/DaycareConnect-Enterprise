import { EnrollmentList } from '@/components/EnrollmentList';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

interface ChildEnrollmentsPageProps {
  params: { child_id: string };
}

export default function ChildEnrollmentsPage({ params }: ChildEnrollmentsPageProps) {
  return (
    <RoleBasedWrapper allowedRoles={['employee']}>
      <div className='container mx-auto py-8'>
        <EnrollmentList childId={params.child_id} />
      </div>
    </RoleBasedWrapper>
  );
}
