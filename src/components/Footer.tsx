import Link from 'next/link';
import { HandDrawnIcons, HandDrawnDecorations } from '@/components/ui/hand-drawn-icons';

export function Footer() {
  return (
    <footer className='bg-muted/30 text-muted-foreground py-8 mt-12 border-t-2 border-border/60 relative overflow-hidden'>
      {/* Background decorative elements */}
      <div className='absolute top-2 left-10 text-muted-foreground/20'>
        <HandDrawnIcons.Heart size={16} />
      </div>
      <div className='absolute bottom-4 right-20 text-muted-foreground/20'>
        <HandDrawnIcons.Star size={20} />
      </div>
      
      <div className='container mx-auto text-center relative z-10'>
        <div className='flex items-center justify-center gap-2 mb-4'>
          <HandDrawnIcons.Child size={24} className='text-primary animate-wiggle' />
          <p className='font-handwritten text-lg'>&copy; {new Date().getFullYear()} DaycareConnect. All rights reserved.</p>
          <HandDrawnIcons.Heart size={20} className='text-accent animate-organic-pulse' />
        </div>
        <div className='mt-4 space-x-6'>
          <Link href='/privacy' className='font-casual text-sm hover:text-primary hover-underline-sketchy transition-colors'>
            Privacy Policy
          </Link>
          <Link href='/terms' className='font-casual text-sm hover:text-primary hover-underline-sketchy transition-colors'>
            Terms of Service
          </Link>
        </div>
        <div className='mt-4 text-xs font-casual text-muted-foreground/70'>
          Made with <HandDrawnIcons.Heart size={12} className='inline text-accent animate-organic-pulse' /> for families everywhere
        </div>
      </div>
    </footer>
  );
}
