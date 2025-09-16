import { useState, useEffect } from 'react';
import { getSubsidyProgramsByCorporation } from '@/services/subsidyProgram';
import { SubsidyProgram } from '@/lib/types/supabase';

export const useSubsidyPrograms = (corporationId: string | null | undefined) => {
  const [subsidyPrograms, setSubsidyPrograms] = useState<SubsidyProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!corporationId) {
      setSubsidyPrograms([]);
      setLoading(false);
      return;
    }

    const fetchPrograms = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getSubsidyProgramsByCorporation(corporationId);
        setSubsidyPrograms(data);
      } catch (err) {
        console.error('Failed to fetch subsidy programs:', err);
        setError('Failed to load subsidy programs. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchPrograms();
  }, [corporationId]);

  return { subsidyPrograms, loading, error, setSubsidyPrograms };
};
