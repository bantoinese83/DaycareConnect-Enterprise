import { createServerSupabaseClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { HandDrawnIcons, HandDrawnDecorations } from '@/components/ui/hand-drawn-icons';

export default async function Index() {
  const supabase = createServerSupabaseClient({ cookies: cookies() });

  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    // Ideally, redirect to a role-specific dashboard based on user profile
    // For MVP, redirect to a general dashboard, which will then handle role-based redirection
    redirect('/dashboard');
  }

  return (
    <div className='flex flex-col items-center justify-center min-h-[calc(100vh-160px)] py-12 px-4 text-center relative overflow-hidden'>
      {/* Background decorative elements */}
      <div className='absolute top-10 left-10 text-accent/20 animate-wiggle'>
        <HandDrawnDecorations.Sparkles size={80} />
      </div>
      <div className='absolute top-20 right-20 text-secondary/30 animate-organic-pulse'>
        <HandDrawnDecorations.Sparkles size={60} />
      </div>
      <div className='absolute bottom-20 left-20 text-primary/20 animate-wiggle' style={{ animationDelay: '1s' }}>
        <HandDrawnDecorations.Sparkles size={70} />
      </div>

      {/* Hero Section */}
      <div className='relative z-10'>
        <h1 className='text-6xl font-handwritten font-bold text-foreground mb-4 relative inline-block'>
          DaycareConnect
          <div className='absolute -bottom-2 left-0 right-0'>
            <HandDrawnDecorations.Underline width={300} className='text-primary/60' />
          </div>
        </h1>
        <div className='flex items-center justify-center gap-4 mb-8'>
          <HandDrawnIcons.Heart size={32} className='text-accent animate-organic-pulse' />
          <p className='text-xl font-casual text-muted-foreground max-w-2xl leading-relaxed'>
            Empowering large corporations to offer seamless childcare benefits, enhancing employee retention and attraction.
            Simplify finding, securing, and managing childcare for your valuable workforce.
          </p>
          <HandDrawnIcons.Child size={32} className='text-secondary animate-wiggle' />
        </div>
        
        <div className='flex flex-col sm:flex-row gap-4 items-center justify-center mb-4'>
          <Link href='/login'>
            <Button size='lg' variant='playful' className='animate-organic-pulse'>
              <HandDrawnIcons.ArrowRight size={20} className='mr-2' />
              Get Started
            </Button>
          </Link>
          <Link href='/features'>
            <Button variant='sketchy' size='lg' className='hover-organic'>
              Learn More
              <HandDrawnIcons.Star size={18} className='ml-2' />
            </Button>
          </Link>
        </div>

        <div className='text-center'>
          <HandDrawnDecorations.Arrow size={60} className='text-muted-foreground/50 animate-bounce' />
        </div>
      </div>

      {/* Features Section */}
      <section className='mt-20 w-full max-w-5xl text-left relative z-10'>
        <div className='text-center mb-12'>
          <h2 className='text-4xl font-handwritten font-bold text-foreground mb-4 relative inline-block'>
            Why Families Love Us
            <div className='absolute -bottom-1 left-0 right-0'>
              <HandDrawnDecorations.Underline width={280} className='text-accent/60' />
            </div>
          </h2>
          <p className='text-lg font-casual text-muted-foreground'>
            Everything you need to make childcare simple and joyful
          </p>
        </div>
        
        <div className='grid md:grid-cols-2 gap-8'>
          <div className='p-8 border-2 border-border/60 rounded-3xl shadow-sketchy hover-organic hover:shadow-lg transition-all duration-300 bg-card relative overflow-hidden group'>
            <div className='absolute top-4 right-4 text-accent/20 group-hover:text-accent/40 transition-colors'>
              <HandDrawnIcons.Money size={32} />
            </div>
            <h3 className='text-2xl font-handwritten font-bold mb-3 text-card-foreground flex items-center gap-2'>
              <HandDrawnIcons.Money size={24} className='text-accent' />
              Company Subsidy & Benefit Tracking
            </h3>
            <p className='font-casual text-muted-foreground leading-relaxed'>
              Manage, track, and disburse childcare subsidies or benefits directly to providers or employees with ease. 
              Making childcare affordable for everyone! 🎉
            </p>
          </div>

          <div className='p-8 border-2 border-border/60 rounded-3xl shadow-sketchy hover-organic hover:shadow-lg transition-all duration-300 bg-card relative overflow-hidden group'>
            <div className='absolute top-4 right-4 text-secondary/20 group-hover:text-secondary/40 transition-colors'>
              <HandDrawnIcons.Child size={32} />
            </div>
            <h3 className='text-2xl font-handwritten font-bold mb-3 text-card-foreground flex items-center gap-2'>
              <HandDrawnIcons.Child size={24} className='text-secondary' />
              Employee Child Profile Management
            </h3>
            <p className='font-casual text-muted-foreground leading-relaxed'>
              Securely store and manage your children&apos;s key information (age, allergies, emergency contacts) for quick enrollment.
              Your little ones&apos; safety is our priority! 💖
            </p>
          </div>

          <div className='p-8 border-2 border-border/60 rounded-3xl shadow-sketchy hover-organic hover:shadow-lg transition-all duration-300 bg-card relative overflow-hidden group'>
            <div className='absolute top-4 right-4 text-primary/20 group-hover:text-primary/40 transition-colors'>
              <HandDrawnIcons.Message size={32} />
            </div>
            <h3 className='text-2xl font-handwritten font-bold mb-3 text-card-foreground flex items-center gap-2'>
              <HandDrawnIcons.Message size={24} className='text-primary' />
              Provider Communication Portal
            </h3>
            <p className='font-casual text-muted-foreground leading-relaxed'>
              A secure channel for employees to communicate directly with approved daycare providers about their child&apos;s care and scheduling.
              Stay connected, stay informed! 📱
            </p>
          </div>

          <div className='p-8 border-2 border-border/60 rounded-3xl shadow-sketchy hover-organic hover:shadow-lg transition-all duration-300 bg-card relative overflow-hidden group'>
            <div className='absolute top-4 right-4 text-destructive/20 group-hover:text-destructive/40 transition-colors'>
              <HandDrawnIcons.Check size={32} />
            </div>
            <h3 className='text-2xl font-handwritten font-bold mb-3 text-card-foreground flex items-center gap-2'>
              <HandDrawnIcons.Check size={24} className='text-destructive' />
              Employee Child Enrollment Management
            </h3>
            <p className='font-casual text-muted-foreground leading-relaxed'>
              Streamlined process for employees to apply for and enroll their children in selected daycare facilities, integrated with company benefits.
              Enrollment made easy-peasy! ✨
            </p>
          </div>
        </div>

        {/* Call to action section */}
        <div className='mt-16 text-center p-8 bg-gradient-to-br from-accent/10 to-secondary/10 rounded-3xl border-2 border-accent/20 relative overflow-hidden'>
          <div className='absolute top-2 left-4 text-accent/30'>
            <HandDrawnIcons.Heart size={24} />
          </div>
          <div className='absolute bottom-4 right-6 text-secondary/30'>
            <HandDrawnIcons.Star size={28} />
          </div>
          <h3 className='text-3xl font-handwritten font-bold text-foreground mb-4'>
            Ready to Transform Your Childcare Benefits?
          </h3>
          <p className='text-lg font-casual text-muted-foreground mb-6 max-w-2xl mx-auto'>
            Join thousands of happy families who have found their perfect childcare solution through DaycareConnect!
          </p>
          <Link href='/signup'>
            <Button size='lg' variant='playful' className='animate-organic-pulse'>
              <HandDrawnIcons.Heart size={20} className='mr-2' />
              Start Your Journey Today
              <HandDrawnIcons.Star size={18} className='ml-2' />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
