import { EnrollmentList } from '@/components/EnrollmentList';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

export default function AllEnrollmentsPage() {
  return (
    <RoleBasedWrapper allowedRoles={['corporate_admin', 'provider_admin']}>
      <div className='container mx-auto py-8'>
        <h1 className='text-3xl font-bold mb-6'>All Enrollments</h1>
        <EnrollmentList forAdminView={true} />
      </div>
    </RoleBasedWrapper>
  );
}
