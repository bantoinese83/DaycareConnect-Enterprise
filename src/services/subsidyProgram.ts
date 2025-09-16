import { createClient } from '@/lib/supabase/client';
import { SubsidyProgram } from '@/lib/types/supabase';

const supabase = createClient();

export const getSubsidyProgramsByCorporation = async (corporationId: string | null | undefined): Promise<SubsidyProgram[]> => {
  if (!corporationId) {
    return [];
  }
  const { data, error } = await supabase.from('subsidy_programs').select('*').eq('corporation_id', corporationId).order('name', { ascending: true });
  if (error) {
    console.error('Error fetching subsidy programs:', error);
    return [];
  }
  return data;
};

export const getSubsidyProgramById = async (programId: string): Promise<SubsidyProgram | null> => {
  const { data, error } = await supabase.from('subsidy_programs').select('*').eq('id', programId).single();
  if (error) {
    console.error('Error fetching subsidy program:', error);
    return null;
  }
  return data;
};

export const createSubsidyProgram = async (program: Omit<SubsidyProgram, 'id' | 'created_at'>): Promise<SubsidyProgram | null> => {
  const { data, error } = await supabase.from('subsidy_programs').insert(program).select().single();
  if (error) {
    console.error('Error creating subsidy program:', error);
    return null;
  }
  return data;
};

export const updateSubsidyProgram = async (programId: string, updates: Partial<Omit<SubsidyProgram, 'id' | 'corporation_id' | 'created_at'>>): Promise<SubsidyProgram | null> => {
  const { data, error } = await supabase.from('subsidy_programs').update(updates).eq('id', programId).select().single();
  if (error) {
    console.error('Error updating subsidy program:', error);
    return null;
  }
  return data;
};

export const deleteSubsidyProgram = async (programId: string): Promise<boolean> => {
  const { error } = await supabase.from('subsidy_programs').delete().eq('id', programId);
  if (error) {
    console.error('Error deleting subsidy program:', error);
    return false;
  }
  return true;
};
