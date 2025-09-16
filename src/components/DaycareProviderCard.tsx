import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { DaycareProvider } from '@/lib/types/supabase';
import { Button } from './ui/button';
import { useAuth } from '@/hooks/useAuth';

interface DaycareProviderCardProps {
  provider: DaycareProvider;
}

export function DaycareProviderCard({ provider }: DaycareProviderCardProps) {
  const { profile } = useAuth();
  const isEmployee = profile?.role === 'employee';

  return (
    <Card className='h-full flex flex-col'>
      <CardHeader>
        <CardTitle>{provider.name}</CardTitle>
        <CardDescription>{provider.address}</CardDescription>
      </CardHeader>
      <CardContent className='flex-grow space-y-2'>
        <p><span className='font-semibold'>Phone:</span> {provider.phone_number}</p>
        <p><span className='font-semibold'>Email:</span> {provider.email}</p>
        <p><span className='font-semibold'>Capacity:</span> {provider.capacity} children</p>
        <p><span className='font-semibold'>Hours:</span> {provider.operating_hours}</p>
      </CardContent>
      <CardFooter className='mt-auto pt-0'>
        {isEmployee && (
          <Link href={`/dashboard/daycare-providers/${provider.id}/communications`} className='w-full'>
            <Button variant='outline' className='w-full'>Contact Provider</Button>
          </Link>
        )}
        {/* Add more admin actions here if needed */}
      </CardFooter>
    </Card>
  );
}
