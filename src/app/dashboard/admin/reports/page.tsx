import { ReportsAnalytics } from '@/components/admin/ReportsAnalytics';
import { RoleBasedWrapper } from '@/components/RoleBasedWrapper';

export default function ReportsAnalyticsPage() {
  return (
    <RoleBasedWrapper allowedRoles={['corporate_admin']}>
      <div className='container mx-auto py-8'>
        <ReportsAnalytics />
      </div>
    </RoleBasedWrapper>
  );
}
