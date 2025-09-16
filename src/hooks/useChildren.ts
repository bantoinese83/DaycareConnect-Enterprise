import { useState, useEffect } from 'react';
import { getChildrenByParent } from '@/services/child';
import { Child } from '@/lib/types/supabase';

export const useChildren = (parentUserId: string | undefined) => {
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!parentUserId) {
      setChildren([]);
      setLoading(false);
      return;
    }

    const fetchChildren = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getChildrenByParent(parentUserId);
        setChildren(data);
      } catch (err) {
        console.error('Failed to fetch children:', err);
        setError('Failed to load children. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchChildren();
  }, [parentUserId]);

  return { children, loading, error, setChildren };
};
