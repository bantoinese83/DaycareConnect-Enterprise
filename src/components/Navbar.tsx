'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { Role } from '@/lib/types/common';
import { NotificationBell } from '@/components/NotificationSystem';
import { HandDrawnIcons, HandDrawnDecorations } from '@/components/ui/hand-drawn-icons';

export function Navbar() {
  const { user, profile, loading, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  const getDashboardLink = (role: string | undefined) => {
    switch (role) {
      case 'employee':
        return '/dashboard/children';
      case 'corporate_admin':
        return '/dashboard/admin';
      case 'provider_admin':
        return '/dashboard/provider';
      default:
        return '/dashboard'; // Fallback for unassigned roles or general dashboard
    }
  };

  return (
    <nav className='bg-primary text-primary-foreground p-6 shadow-sketchy relative overflow-hidden border-b-2 border-primary/20'>
      {/* Background decorative elements */}
      <div className='absolute top-2 left-10 text-primary-foreground/10'>
        <HandDrawnIcons.Heart size={20} />
      </div>
      <div className='absolute bottom-2 right-20 text-primary-foreground/10'>
        <HandDrawnIcons.Star size={16} />
      </div>
      
      <div className='container mx-auto flex justify-between items-center relative z-10'>
        <Link href='/' className='text-3xl font-handwritten font-bold hover-organic relative group'>
          <span className='relative'>
            DaycareConnect
            <div className='absolute -bottom-1 left-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity'>
              <HandDrawnDecorations.Underline width={200} className='text-primary-foreground/60' />
            </div>
          </span>
          <HandDrawnIcons.Child size={24} className='inline-block ml-2 animate-wiggle' />
        </Link>
        
        <div className='flex items-center space-x-2'>
          {loading ? (
            <div className='h-12 w-24 animate-pulse bg-primary-foreground/20 rounded-2xl shadow-sketchy'></div>
          ) : user ? (
            <>
              {profile && (
                <>
                  <Link href={getDashboardLink(profile.role)}>
                    <Button variant='ghost' size='sm' className='text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground font-casual'>
                      <HandDrawnIcons.Home size={18} className='mr-1' />
                      Dashboard
                    </Button>
                  </Link>
                  <Link href='/dashboard/profile'>
                    <Button variant='ghost' size='sm' className='text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground font-casual'>
                      <HandDrawnIcons.User size={18} className='mr-1' />
                      Profile
                    </Button>
                  </Link>
                  <Link href='/help'>
                    <Button variant='ghost' size='sm' className='text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground font-casual'>
                      <HandDrawnIcons.Message size={18} className='mr-1' />
                      Help
                    </Button>
                  </Link>
                  {profile?.role === 'corporate_admin' && (
                    <Link href='/dashboard/admin'>
                      <Button variant='ghost' size='sm' className='text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground font-casual'>
                        <HandDrawnIcons.Settings size={18} className='mr-1' />
                        Admin
                      </Button>
                    </Link>
                  )}
                  <NotificationBell />
                </>
              )}
              <Button 
                onClick={handleSignOut} 
                variant='outline' 
                size='sm'
                className='bg-primary text-primary-foreground border-2 border-primary-foreground/60 hover:bg-primary-foreground hover:text-primary font-casual hover-organic'
              >
                <HandDrawnIcons.ArrowRight size={18} className='mr-1 rotate-180' />
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Link href='/login'>
                <Button variant='ghost' size='sm' className='text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground font-casual'>
                  <HandDrawnIcons.User size={18} className='mr-1' />
                  Login
                </Button>
              </Link>
              <Link href='/signup'>
                <Button 
                  variant='outline' 
                  size='sm'
                  className='bg-primary text-primary-foreground border-2 border-primary-foreground/60 hover:bg-primary-foreground hover:text-primary font-casual hover-organic'
                >
                  <HandDrawnIcons.Star size={18} className='mr-1' />
                  Sign Up
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
