import { createClient } from '@/lib/supabase/client';
import { Child } from '@/lib/types/supabase';

const supabase = createClient();

export const getChildrenByParent = async (parentUserId: string): Promise<Child[]> => {
  const { data, error } = await supabase.from('children').select('*').eq('parent_user_id', parentUserId).order('first_name', { ascending: true });
  if (error) {
    console.error('Error fetching children:', error);
    return [];
  }
  return data;
};

export const getChildById = async (childId: string): Promise<Child | null> => {
  const { data, error } = await supabase.from('children').select('*').eq('id', childId).single();
  if (error) {
    console.error('Error fetching child:', error);
    return null;
  }
  return data;
};

export const createChild = async (child: Omit<Child, 'id' | 'created_at'>): Promise<Child | null> => {
  const { data, error } = await supabase.from('children').insert(child).select().single();
  if (error) {
    console.error('Error creating child:', error);
    return null;
  }
  return data;
};

export const updateChild = async (childId: string, updates: Partial<Omit<Child, 'id' | 'parent_user_id' | 'created_at'>>): Promise<Child | null> => {
  const { data, error } = await supabase.from('children').update(updates).eq('id', childId).select().single();
  if (error) {
    console.error('Error updating child:', error);
    return null;
  }
  return data;
};

export const deleteChild = async (childId: string): Promise<boolean> => {
  const { error } = await supabase.from('children').delete().eq('id', childId);
  if (error) {
    console.error('Error deleting child:', error);
    return false;
  }
  return true;
};
