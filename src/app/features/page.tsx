import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function FeaturesPage() {
  return (
    <div className='container mx-auto py-8 px-4'>
      <div className='text-center mb-12'>
        <h1 className='text-4xl font-bold text-gray-900 mb-4'>DaycareConnect Features</h1>
          <p className='text-xl text-gray-600 max-w-3xl mx-auto'>
            Comprehensive childcare management solution designed for large corporations to support their employees&apos; family needs.
          </p>
      </div>

      <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12'>
        <Card>
          <CardHeader>
            <CardTitle>Employee Child Management</CardTitle>
            <CardDescription>Secure child profile management</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className='space-y-2 text-sm text-gray-600'>
              <li>• Child profile creation and management</li>
              <li>• Medical information tracking</li>
              <li>• Emergency contact management</li>
              <li>• Special needs documentation</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Daycare Provider Network</CardTitle>
            <CardDescription>Curated provider directory</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className='space-y-2 text-sm text-gray-600'>
              <li>• Vetted daycare providers</li>
              <li>• Real-time availability</li>
              <li>• Capacity management</li>
              <li>• Provider ratings and reviews</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Enrollment Management</CardTitle>
            <CardDescription>Streamlined enrollment process</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className='space-y-2 text-sm text-gray-600'>
              <li>• Online enrollment applications</li>
              <li>• Waitlist management</li>
              <li>• Status tracking</li>
              <li>• Automated notifications</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Corporate Subsidies</CardTitle>
            <CardDescription>Flexible benefit programs</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className='space-y-2 text-sm text-gray-600'>
              <li>• Custom subsidy programs</li>
              <li>• Automated calculations</li>
              <li>• Budget tracking</li>
              <li>• Compliance reporting</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Communication Portal</CardTitle>
            <CardDescription>Secure messaging system</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className='space-y-2 text-sm text-gray-600'>
              <li>• Direct provider communication</li>
              <li>• Message threading</li>
              <li>• File sharing</li>
              <li>• Read receipts</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Admin Dashboard</CardTitle>
            <CardDescription>Comprehensive management tools</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className='space-y-2 text-sm text-gray-600'>
              <li>• User management</li>
              <li>• Program administration</li>
              <li>• Analytics and reporting</li>
              <li>• System configuration</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className='text-center'>
        <h2 className='text-2xl font-semibold mb-4'>Ready to Get Started?</h2>
        <p className='text-gray-600 mb-6'>Join thousands of employees who trust DaycareConnect for their childcare needs.</p>
        <div className='space-x-4'>
          <Link href='/signup'>
            <Button size='lg'>Start Free Trial</Button>
          </Link>
          <Link href='/login'>
            <Button variant='outline' size='lg'>Sign In</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
