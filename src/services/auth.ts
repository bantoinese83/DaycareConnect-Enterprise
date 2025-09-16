import { createClient } from '@/lib/supabase/client';
import { Profile } from '@/lib/types/supabase';

const supabase = createClient();

export const signOut = async () => {
  await supabase.auth.signOut();
};

export const getCurrentUser = async (): Promise<Profile | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile, error } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  if (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
  return profile;
};

export const getProfileById = async (profileId: string): Promise<Profile | null> => {
  const { data: profile, error } = await supabase.from('profiles').select('*').eq('id', profileId).single();
  if (error) {
    console.error('Error fetching profile by ID:', error);
    return null;
  }
  return profile;
};

export const updateProfile = async (profileId: string, updates: Partial<Profile>): Promise<Profile | null> => {
  const { data: profile, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', profileId)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating profile:', error);
    return null;
  }
  return profile;
};
