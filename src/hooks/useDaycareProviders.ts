import { useState, useEffect } from 'react';
import { getAllDaycareProviders } from '@/services/daycareProvider';
import { DaycareProvider } from '@/lib/types/supabase';

export const useDaycareProviders = () => {
  const [daycareProviders, setDaycareProviders] = useState<DaycareProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProviders = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getAllDaycareProviders();
        setDaycareProviders(data);
      } catch (err) {
        console.error('Failed to fetch daycare providers:', err);
        setError('Failed to load daycare providers. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProviders();
  }, []);

  return { daycareProviders, loading, error, setDaycareProviders };
};
