import React from 'react';
import { cn } from '@/lib/utils';

interface FormGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const FormGroup: React.FC<FormGroupProps> = ({ children, className, ...props }) => (
  <div className={cn('mb-4', className)} {...props}>
    {children}
  </div>
);

interface FormLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  children: React.ReactNode;
}

const FormLabel: React.FC<FormLabelProps> = ({ children, className, ...props }) => (
  <label className={cn('block text-sm font-medium text-gray-700 mb-1', className)} {...props}>
    {children}
  </label>
);

interface FormErrorProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children: React.ReactNode;
}

const FormError: React.FC<FormErrorProps> = ({ children, className, ...props }) => (
  <p className={cn('text-sm text-red-600 mt-1', className)} {...props}>
    {children}
  </p>
);

export { FormGroup, FormLabel, FormError };
