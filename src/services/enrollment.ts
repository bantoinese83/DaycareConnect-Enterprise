import { createClient } from '@/lib/supabase/client';
import { Enrollment, EnrollmentWithChildAndProvider } from '@/lib/types/supabase';

const supabase = createClient();

export const getEnrollmentsByChild = async (childId: string): Promise<EnrollmentWithChildAndProvider[]> => {
  const { data, error } = await supabase
    .from('enrollments')
    .select('*, children(*), daycare_providers(*)')
    .eq('child_id', childId)
    .order('start_date', { ascending: false });

  if (error) {
    console.error('Error fetching enrollments for child:', error);
    return [];
  }
  return data.map(e => ({...e, children: e.children as any, daycare_providers: e.daycare_providers as any})) as EnrollmentWithChildAndProvider[];
};

export const getEnrollmentById = async (enrollmentId: string): Promise<EnrollmentWithChildAndProvider | null> => {
  const { data, error } = await supabase
    .from('enrollments')
    .select('*, children(*), daycare_providers(*)')
    .eq('id', enrollmentId)
    .single();

  if (error) {
    console.error('Error fetching enrollment:', error);
    return null;
  }
  return data ? {...data, children: data.children as any, daycare_providers: data.daycare_providers as any} as EnrollmentWithChildAndProvider : null;
};

export const createEnrollment = async (enrollment: Omit<Enrollment, 'id' | 'created_at' | 'corporate_subsidy_amount'>): Promise<Enrollment | null> => {
  const { data, error } = await supabase.from('enrollments').insert(enrollment).select().single();
  if (error) {
    console.error('Error creating enrollment:', error);
    return null;
  }
  return data;
};

export const updateEnrollment = async (enrollmentId: string, updates: Partial<Omit<Enrollment, 'id' | 'child_id' | 'daycare_provider_id' | 'created_at'>>): Promise<Enrollment | null> => {
  const { data, error } = await supabase.from('enrollments').update(updates).eq('id', enrollmentId).select().single();
  if (error) {
    console.error('Error updating enrollment:', error);
    return null;
  }
  return data;
};

export const getAllEnrollments = async (): Promise<EnrollmentWithChildAndProvider[]> => {
  const { data, error } = await supabase
    .from('enrollments')
    .select('*, children(*), daycare_providers(*)')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching all enrollments:', error);
    return [];
  }
  return data.map(e => ({...e, children: e.children as any, daycare_providers: e.daycare_providers as any})) as EnrollmentWithChildAndProvider[];
};
