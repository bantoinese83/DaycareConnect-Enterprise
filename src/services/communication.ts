import { createClient } from '@/lib/supabase/client';
import { Communication, CommunicationWithSenderRecipientChildProvider } from '@/lib/types/supabase';

const supabase = createClient();

export const getCommunicationsForDaycareAndUser = async (daycareProviderId: string, userId: string, childId?: string): Promise<CommunicationWithSenderRecipientChildProvider[]> => {
  let query = supabase.from('communications').select('*, profiles_sender_id:sender_id(*), profiles_recipient_id:recipient_id(*), children(*), daycare_providers(*)');

  query = query.eq('daycare_provider_id', daycareProviderId)
               .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`);
  
  if (childId) {
    query = query.eq('child_id', childId);
  }

  const { data, error } = await query.order('timestamp', { ascending: true });

  if (error) {
    console.error('Error fetching communications:', error);
    return [];
  }
  // Supabase JOIN results come flattened, manually type them for clarity
  return data.map(comm => ({ 
    ...comm,
    profiles_sender_id: comm.profiles_sender_id as any,
    profiles_recipient_id: comm.profiles_recipient_id as any,
    children: comm.children as any,
    daycare_providers: comm.daycare_providers as any
  })) as CommunicationWithSenderRecipientChildProvider[];
};

export const createCommunication = async (newCommunication: Omit<Communication, 'id' | 'created_at' | 'timestamp'>): Promise<Communication | null> => {
  const { data, error } = await supabase.from('communications').insert(newCommunication).select().single();
  if (error) {
    console.error('Error creating communication:', error);
    return null;
  }
  return data;
};

export const markCommunicationAsRead = async (communicationId: string): Promise<boolean> => {
  const { error } = await supabase.from('communications').update({ is_read: true }).eq('id', communicationId);
  if (error) {
    console.error('Error marking communication as read:', error);
    return false;
  }
  return true;
};
