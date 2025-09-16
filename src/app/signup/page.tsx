import { AuthForm } from '@/components/AuthForm';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function SignupPage() {
  const supabase = createServerSupabaseClient({ cookies: cookies() });
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect('/dashboard'); // Redirect authenticated users from signup page
  }

  return (
    <div className='flex justify-center items-center py-8 min-h-[calc(100vh-160px)]'>
      <AuthForm type='signup' />
    </div>
  );
}
