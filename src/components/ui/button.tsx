import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap text-sm font-handwritten font-medium ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover-organic shadow-sketchy relative overflow-hidden',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90 border-2 border-primary/20 hover:shadow-lg hover:rotate-0.5 transform-gpu',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90 border-2 border-destructive/20 hover:shadow-lg hover:rotate-0.5',
        outline: 'border-2 border-input bg-background hover:bg-accent hover:text-accent-foreground hover:border-accent/50 hover:shadow-md hover:-rotate-0.5',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80 border-2 border-secondary/30 hover:shadow-md hover:rotate-0.5',
        ghost: 'hover:bg-accent hover:text-accent-foreground hover:shadow-sm hover:-rotate-0.5 border-2 border-transparent hover:border-accent/20',
        link: 'text-primary underline-sketchy hover:text-primary/80 hover:scale-105',
        playful: 'bg-gradient-to-r from-accent to-secondary text-accent-foreground border-2 border-accent/30 hover:shadow-lg hover:scale-105 animate-organic-pulse',
        sketchy: 'bg-background border-2 border-foreground/20 text-foreground hover:bg-foreground/5 hover:border-foreground/40 hover:rotate-1 relative before:absolute before:inset-0 before:border-2 before:border-foreground/10 before:rounded-lg before:transform before:rotate-1 before:-z-10',
      },
      size: {
        default: 'h-12 px-6 py-3 rounded-2xl text-base',
        sm: 'h-10 px-4 py-2 rounded-xl text-sm',
        lg: 'h-14 px-8 py-4 rounded-3xl text-lg',
        icon: 'h-12 w-12 rounded-2xl',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
