'use client';

import { PasswordStrength } from '@/lib/validation';

interface PasswordStrengthIndicatorProps {
  strength: PasswordStrength;
  password: string;
}

export function PasswordStrengthIndicator({ strength, password }: PasswordStrengthIndicatorProps) {
  if (!password) return null;

  const getStrengthText = (score: number) => {
    switch (score) {
      case 0:
      case 1:
        return 'Weak';
      case 2:
        return 'Fair';
      case 3:
        return 'Good';
      case 4:
        return 'Strong';
      default:
        return 'Weak';
    }
  };

  const getStrengthColor = (score: number) => {
    switch (score) {
      case 0:
      case 1:
        return 'bg-red-500';
      case 2:
        return 'bg-yellow-500';
      case 3:
        return 'bg-blue-500';
      case 4:
        return 'bg-green-500';
      default:
        return 'bg-red-500';
    }
  };

  const strengthText = getStrengthText(strength.score);
  const strengthColor = getStrengthColor(strength.score);

  return (
    <div className='mt-2 space-y-2'>
      <div className='flex items-center space-x-2'>
        <span className='text-sm font-medium'>Password strength:</span>
        <span className={`text-sm font-semibold ${
          strength.score <= 1 ? 'text-red-500' :
          strength.score === 2 ? 'text-yellow-500' :
          strength.score === 3 ? 'text-blue-500' :
          'text-green-500'
        }`}>
          {strengthText}
        </span>
      </div>
      
      {/* Strength bar */}
      <div className='w-full bg-gray-200 rounded-full h-2'>
        <div
          className={`h-2 rounded-full transition-all duration-300 ${strengthColor}`}
          style={{ width: `${(strength.score / 4) * 100}%` }}
        />
      </div>
      
      {/* Feedback */}
      {strength.feedback.length > 0 && (
        <ul className='text-xs text-gray-600 space-y-1'>
          {strength.feedback.map((message, index) => (
            <li key={index} className='flex items-center space-x-1'>
              <span className='text-red-500'>•</span>
              <span>{message}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
