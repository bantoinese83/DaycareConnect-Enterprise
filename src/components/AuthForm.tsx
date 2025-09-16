'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PasswordStrengthIndicator } from '@/components/PasswordStrengthIndicator';
import { validateEmail, validatePassword, validateName, validatePasswordMatch } from '@/lib/validation';
import { HandDrawnIcons, HandDrawnDecorations } from '@/components/ui/hand-drawn-icons';

interface AuthFormProps {
  type: 'login' | 'signup';
}

export function AuthForm({ type }: AuthFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const router = useRouter();
  const supabase = createClient();

  const validateForm = () => {
    const errors: {[key: string]: string} = {};
    
    // Validate email
    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      errors.email = emailValidation.error || '';
    }
    
    // Validate password
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      errors.password = 'Password does not meet requirements';
    }
    
    if (type === 'signup') {
      // Validate first name
      const firstNameValidation = validateName(firstName, 'First name');
      if (!firstNameValidation.isValid) {
        errors.firstName = firstNameValidation.error || '';
      }
      
      // Validate last name
      const lastNameValidation = validateName(lastName, 'Last name');
      if (!lastNameValidation.isValid) {
        errors.lastName = lastNameValidation.error || '';
      }
      
      // Validate password confirmation
      const passwordMatchValidation = validatePasswordMatch(password, confirmPassword);
      if (!passwordMatchValidation.isValid) {
        errors.confirmPassword = passwordMatchValidation.error || '';
      }
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setValidationErrors({});

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    let authError: string | null = null;

    if (type === 'signup') {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
            role: 'employee', // Default role for new signups
          },
        },
      });
      authError = error?.message || null;
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      authError = error?.message || null;
    }

    if (authError) {
      setError(authError);
    } else {
      router.refresh(); // Refresh app router to update auth state
      router.push('/dashboard');
    }
    setLoading(false);
  };

  const title = type === 'login' ? 'Login' : 'Sign Up';
  const description = type === 'login' ? 'Welcome back! Please enter your credentials.' : 'Create an account to get started.';

  return (
    <div className='w-full max-w-md relative'>
      {/* Background decorative elements */}
      <div className='absolute -top-4 -right-4 text-accent/20 animate-wiggle'>
        <HandDrawnDecorations.Sparkles size={50} />
      </div>
      <div className='absolute -bottom-4 -left-4 text-secondary/20 animate-organic-pulse'>
        <HandDrawnDecorations.Sparkles size={40} />
      </div>

      <Card className='relative z-10'>
        <CardHeader className='text-center'>
          <div className='flex justify-center mb-4'>
            {type === 'login' ? (
              <HandDrawnIcons.User size={48} className='text-primary animate-organic-pulse' />
            ) : (
              <HandDrawnIcons.Star size={48} className='text-accent animate-wiggle' />
            )}
          </div>
          <CardTitle className='text-3xl font-handwritten relative inline-block'>
            {title}
            <div className='absolute -bottom-1 left-0 right-0'>
              <HandDrawnDecorations.Underline width={type === 'login' ? 80 : 120} className='text-primary/60' />
            </div>
          </CardTitle>
          <CardDescription className='font-casual text-lg mt-4'>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className='grid gap-6'>
            {type === 'signup' && (
              <div className='grid grid-cols-2 gap-4'>
                <div className='grid gap-2'>
                  <Label htmlFor='firstName' className='font-casual text-base flex items-center gap-1'>
                    <HandDrawnIcons.User size={16} className='text-primary' />
                    First Name
                  </Label>
                  <Input
                    id='firstName'
                    type='text'
                    placeholder='John'
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className={`font-casual rounded-2xl border-2 transition-all duration-300 hover-organic ${validationErrors.firstName ? 'border-red-500' : 'border-border/60 focus:border-primary/60'}`}
                    required
                  />
                  {validationErrors.firstName && (
                    <p className='text-red-500 text-sm font-casual flex items-center gap-1'>
                      <HandDrawnIcons.X size={12} />
                      {validationErrors.firstName}
                    </p>
                  )}
                </div>
                <div className='grid gap-2'>
                  <Label htmlFor='lastName' className='font-casual text-base flex items-center gap-1'>
                    <HandDrawnIcons.User size={16} className='text-primary' />
                    Last Name
                  </Label>
                  <Input
                    id='lastName'
                    type='text'
                    placeholder='Doe'
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={`font-casual rounded-2xl border-2 transition-all duration-300 hover-organic ${validationErrors.lastName ? 'border-red-500' : 'border-border/60 focus:border-primary/60'}`}
                    required
                  />
                  {validationErrors.lastName && (
                    <p className='text-red-500 text-sm font-casual flex items-center gap-1'>
                      <HandDrawnIcons.X size={12} />
                      {validationErrors.lastName}
                    </p>
                  )}
                </div>
              </div>
            )}
            <div className='grid gap-2'>
              <Label htmlFor='email' className='font-casual text-base flex items-center gap-1'>
                <HandDrawnIcons.Message size={16} className='text-primary' />
                Email
              </Label>
              <Input
                id='email'
                type='email'
                placeholder='m@example.com'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`font-casual rounded-2xl border-2 transition-all duration-300 hover-organic ${validationErrors.email ? 'border-red-500' : 'border-border/60 focus:border-primary/60'}`}
                required
              />
              {validationErrors.email && (
                <p className='text-red-500 text-sm font-casual flex items-center gap-1'>
                  <HandDrawnIcons.X size={12} />
                  {validationErrors.email}
                </p>
              )}
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='password' className='font-casual text-base flex items-center gap-1'>
                <HandDrawnIcons.Settings size={16} className='text-primary' />
                Password
              </Label>
              <Input
                id='password'
                type='password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`font-casual rounded-2xl border-2 transition-all duration-300 hover-organic ${validationErrors.password ? 'border-red-500' : 'border-border/60 focus:border-primary/60'}`}
                required
              />
              {type === 'signup' && (
                <PasswordStrengthIndicator 
                  strength={validatePassword(password)} 
                  password={password}
                />
              )}
              {validationErrors.password && (
                <p className='text-red-500 text-sm font-casual flex items-center gap-1'>
                  <HandDrawnIcons.X size={12} />
                  {validationErrors.password}
                </p>
              )}
            </div>
            {type === 'signup' && (
              <div className='grid gap-2'>
                <Label htmlFor='confirmPassword' className='font-casual text-base flex items-center gap-1'>
                  <HandDrawnIcons.Check size={16} className='text-primary' />
                  Confirm Password
                </Label>
                <Input
                  id='confirmPassword'
                  type='password'
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`font-casual rounded-2xl border-2 transition-all duration-300 hover-organic ${validationErrors.confirmPassword ? 'border-red-500' : 'border-border/60 focus:border-primary/60'}`}
                  required
                />
                {validationErrors.confirmPassword && (
                  <p className='text-red-500 text-sm font-casual flex items-center gap-1'>
                    <HandDrawnIcons.X size={12} />
                    {validationErrors.confirmPassword}
                  </p>
                )}
              </div>
            )}
            {error && (
              <div className='p-4 bg-red-50 rounded-2xl border-2 border-red-200'>
                <p className='text-red-700 text-sm font-casual flex items-center gap-2'>
                  <HandDrawnIcons.X size={16} />
                  {error}
                </p>
              </div>
            )}
            <Button type='submit' variant='playful' size='lg' className='w-full' disabled={loading}>
              {type === 'login' ? (
                <HandDrawnIcons.ArrowRight size={20} className='mr-2' />
              ) : (
                <HandDrawnIcons.Star size={20} className='mr-2' />
              )}
              {loading ? (type === 'login' ? 'Logging in...' : 'Signing up...') : title}
              {!loading && (
                <HandDrawnIcons.Heart size={18} className='ml-2' />
              )}
            </Button>
          </form>
          {type === 'login' ? (
            <div className='mt-6 text-center space-y-3'>
              <p className='font-casual text-muted-foreground flex items-center justify-center gap-1'>
                Don&apos;t have an account?
                <Button variant='link' className='p-0 h-auto font-casual text-primary hover:text-primary/80 underline-sketchy' onClick={() => router.push('/signup')}>
                  Sign up
                </Button>
              </p>
              <p className='font-casual text-muted-foreground'>
                <Button variant='link' className='p-0 h-auto font-casual text-accent hover:text-accent/80 underline-sketchy' onClick={() => router.push('/auth/reset-password')}>
                  Forgot your password?
                </Button>
              </p>
            </div>
          ) : (
            <p className='mt-6 text-center font-casual text-muted-foreground flex items-center justify-center gap-1'>
              Already have an account?
              <Button variant='link' className='p-0 h-auto font-casual text-primary hover:text-primary/80 underline-sketchy' onClick={() => router.push('/login')}>
                Login
              </Button>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
