import { useState, useEffect } from 'react';
import { getCommunicationsForDaycareAndUser } from '@/services/communication';
import { CommunicationWithSenderRecipientChildProvider } from '@/lib/types/supabase';

export const useCommunications = (daycareProviderId: string | undefined, userId: string | undefined, childId?: string) => {
  const [communications, setCommunications] = useState<CommunicationWithSenderRecipientChildProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!daycareProviderId || !userId) {
      setCommunications([]);
      setLoading(false);
      return;
    }

    const fetchCommunications = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getCommunicationsForDaycareAndUser(daycareProviderId, userId, childId);
        setCommunications(data);
      } catch (err) {
        console.error('Failed to fetch communications:', err);
        setError('Failed to load communications. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchCommunications();
  }, [daycareProviderId, userId, childId]);

  return { communications, loading, error, setCommunications };
};
