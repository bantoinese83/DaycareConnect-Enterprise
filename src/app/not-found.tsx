import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function NotFound() {
  return (
    <div className='flex items-center justify-center min-h-[calc(100vh-160px)] p-4'>
      <Card className='w-full max-w-md text-center'>
        <CardHeader>
          <CardTitle className='text-6xl font-bold text-gray-400'>404</CardTitle>
          <CardDescription className='text-xl'>Page Not Found</CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <p className='text-gray-600'>
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>
          <div className='space-x-2'>
            <Link href='/'>
              <Button>Go Home</Button>
            </Link>
            <Link href='/dashboard'>
              <Button variant='outline'>Dashboard</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
