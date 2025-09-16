import { useState, useEffect } from 'react';
import { getEnrollmentsByChild, getAllEnrollments } from '@/services/enrollment';
import { EnrollmentWithChildAndProvider } from '@/lib/types/supabase';
import { useAuth } from './useAuth';

export const useEnrollments = (childId?: string) => {
  const [enrollments, setEnrollments] = useState<EnrollmentWithChildAndProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { profile } = useAuth();

  useEffect(() => {
    const fetchEnrollments = async () => {
      setLoading(true);
      setError(null);
      try {
        let data: EnrollmentWithChildAndProvider[] = [];
        if (childId) {
          data = await getEnrollmentsByChild(childId);
        } else if (profile?.role === 'corporate_admin' || profile?.role === 'provider_admin') {
          data = await getAllEnrollments(); // Admins might need to see all or filter by corp/provider
          // Further filtering would be needed here based on profile.corporation_id or profile.daycare_provider_id
        } else {
          setEnrollments([]);
          setLoading(false);
          return;
        }
        setEnrollments(data);
      } catch (err) {
        console.error('Failed to fetch enrollments:', err);
        setError('Failed to load enrollments. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchEnrollments();
  }, [childId, profile]);

  return { enrollments, loading, error, setEnrollments };
};
