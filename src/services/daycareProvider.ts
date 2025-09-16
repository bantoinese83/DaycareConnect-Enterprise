import { createClient } from '@/lib/supabase/client';
import { DaycareProvider } from '@/lib/types/supabase';

const supabase = createClient();

export const getAllDaycareProviders = async (): Promise<DaycareProvider[]> => {
  const { data, error } = await supabase.from('daycare_providers').select('*').order('name', { ascending: true });
  if (error) {
    console.error('Error fetching daycare providers:', error);
    return [];
  }
  return data;
};

export const getDaycareProviderById = async (providerId: string): Promise<DaycareProvider | null> => {
  const { data, error } = await supabase.from('daycare_providers').select('*').eq('id', providerId).single();
  if (error) {
    console.error('Error fetching daycare provider:', error);
    return null;
  }
  return data;
};

export const createDaycareProvider = async (provider: Omit<DaycareProvider, 'id' | 'created_at'>): Promise<DaycareProvider | null> => {
  const { data, error } = await supabase.from('daycare_providers').insert(provider).select().single();
  if (error) {
    console.error('Error creating daycare provider:', error);
    return null;
  }
  return data;
};

export const updateDaycareProvider = async (providerId: string, updates: Partial<Omit<DaycareProvider, 'id' | 'created_at'>>): Promise<DaycareProvider | null> => {
  const { data, error } = await supabase.from('daycare_providers').update(updates).eq('id', providerId).select().single();
  if (error) {
    console.error('Error updating daycare provider:', error);
    return null;
  }
  return data;
};
