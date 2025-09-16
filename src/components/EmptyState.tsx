import React from 'react';

interface EmptyStateProps {
  title: string;
  message: string;
  actionButton?: React.ReactNode;
}

export function EmptyState({ title, message, actionButton }: EmptyStateProps) {
  return (
    <div className='flex flex-col items-center justify-center p-8 border border-dashed rounded-lg bg-gray-50 text-center text-gray-600 h-full min-h-[200px]'>
      <h3 className='text-xl font-semibold mb-2'>{title}</h3>
      <p className='text-base mb-4'>{message}</p>
      {actionButton}
    </div>
  );
}
