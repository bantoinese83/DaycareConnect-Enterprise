'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import { Corporation, Profile } from '@/lib/types/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useNotifications } from '@/components/NotificationSystem';

interface CorporationWithContact extends Corporation {
  contact_person?: Profile | null;
}

export function CorporationSettings() {
  const { profile } = useAuth();
  const { addNotification } = useNotifications();
  const [corporation, setCorporation] = useState<CorporationWithContact | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    billing_email: '',
    contact_person_id: ''
  });
  const [employees, setEmployees] = useState<Profile[]>([]);
  const supabase = createClient();

  useEffect(() => {
    fetchCorporationData();
  }, [profile]);

  const fetchCorporationData = async () => {
    if (!profile?.corporation_id) return;

    try {
      setLoading(true);

      // Fetch corporation data with contact person
      const { data: corpData, error: corpError } = await supabase
        .from('corporations')
        .select(`
          *,
          contact_person:profiles!contact_person_id(*)
        `)
        .eq('id', profile.corporation_id)
        .single();

      if (corpError) throw corpError;

      // Fetch all employees for contact person selection
      const { data: employeeData, error: empError } = await supabase
        .from('profiles')
        .select('*')
        .eq('corporation_id', profile.corporation_id)
        .in('role', ['employee', 'corporate_admin']);

      if (empError) throw empError;

      setCorporation(corpData);
      setEmployees(employeeData || []);
      setFormData({
        name: corpData.name,
        billing_email: corpData.billing_email,
        contact_person_id: corpData.contact_person_id || ''
      });
    } catch (error) {
      console.error('Error fetching corporation data:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load corporation settings'
      });
    } finally {
      setLoading(false);
    }
  };

  const updateCorporation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!corporation) return;

    try {
      setSaving(true);

      const { error } = await supabase
        .from('corporations')
        .update({
          name: formData.name,
          billing_email: formData.billing_email,
          contact_person_id: formData.contact_person_id || null
        })
        .eq('id', corporation.id);

      if (error) throw error;

      addNotification({
        type: 'success',
        title: 'Settings Updated',
        message: 'Corporation settings updated successfully'
      });

      // Refresh data to show updated contact person
      await fetchCorporationData();
    } catch (error) {
      console.error('Error updating corporation:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to update corporation settings'
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!corporation) {
    return (
      <div className='text-center p-8'>
        <p className='text-red-500'>Corporation data not found.</p>
      </div>
    );
  }

  return (
    <div className='space-y-6 max-w-2xl'>
      <div>
        <h1 className='text-3xl font-bold'>Corporation Settings</h1>
        <p className='text-gray-600 mt-2'>
          Manage your organization&apos;s information and preferences
        </p>
      </div>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>
            Update your corporation&apos;s basic details
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={updateCorporation} className='space-y-4'>
            <div>
              <Label htmlFor='name'>Corporation Name</Label>
              <Input
                id='name'
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>

            <div>
              <Label htmlFor='billing_email'>Billing Email</Label>
              <Input
                id='billing_email'
                type='email'
                value={formData.billing_email}
                onChange={(e) => setFormData(prev => ({ ...prev, billing_email: e.target.value }))}
                required
              />
              <p className='text-xs text-gray-500 mt-1'>
                This email will receive billing notifications and invoices
              </p>
            </div>

            <div>
              <Label htmlFor='contact_person'>Primary Contact Person</Label>
              <select
                id='contact_person'
                value={formData.contact_person_id}
                onChange={(e) => setFormData(prev => ({ ...prev, contact_person_id: e.target.value }))}
                className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
              >
                <option value=''>Select a contact person</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.first_name} {employee.last_name} ({employee.email})
                  </option>
                ))}
              </select>
              <p className='text-xs text-gray-500 mt-1'>
                This person will be the main point of contact for administrative matters
              </p>
            </div>

            <Button type='submit' disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Corporation Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Organization Overview</CardTitle>
          <CardDescription>
            Key statistics about your organization
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div className='p-4 bg-gray-50 rounded-lg'>
              <div className='text-2xl font-bold text-blue-600'>
                {employees.filter(e => e.role === 'employee').length}
              </div>
              <div className='text-sm text-gray-600'>Total Employees</div>
            </div>
            
            <div className='p-4 bg-gray-50 rounded-lg'>
              <div className='text-2xl font-bold text-green-600'>
                {employees.filter(e => e.role === 'corporate_admin').length}
              </div>
              <div className='text-sm text-gray-600'>Administrators</div>
            </div>
            
            <div className='p-4 bg-gray-50 rounded-lg'>
              <div className='text-2xl font-bold text-purple-600'>
                {new Date(corporation.created_at).toLocaleDateString()}
              </div>
              <div className='text-sm text-gray-600'>Member Since</div>
            </div>
            
            <div className='p-4 bg-gray-50 rounded-lg'>
              <div className='text-2xl font-bold text-orange-600'>
                {corporation.contact_person ? 
                  `${corporation.contact_person.first_name} ${corporation.contact_person.last_name}` : 
                  'Not Set'
                }
              </div>
              <div className='text-sm text-gray-600'>Primary Contact</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Security & Compliance</CardTitle>
          <CardDescription>
            Security settings and compliance information
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='p-4 border border-green-200 bg-green-50 rounded-lg'>
            <div className='flex items-center space-x-2'>
              <div className='w-3 h-3 bg-green-500 rounded-full'></div>
              <span className='text-green-800 font-medium'>Row Level Security Enabled</span>
            </div>
            <p className='text-green-700 text-sm mt-1'>
              Your data is protected with enterprise-grade security policies
            </p>
          </div>

          <div className='p-4 border border-blue-200 bg-blue-50 rounded-lg'>
            <div className='flex items-center space-x-2'>
              <div className='w-3 h-3 bg-blue-500 rounded-full'></div>
              <span className='text-blue-800 font-medium'>Data Encryption</span>
            </div>
            <p className='text-blue-700 text-sm mt-1'>
              All data is encrypted at rest and in transit
            </p>
          </div>

          <div className='p-4 border border-yellow-200 bg-yellow-50 rounded-lg'>
            <div className='flex items-center space-x-2'>
              <div className='w-3 h-3 bg-yellow-500 rounded-full'></div>
              <span className='text-yellow-800 font-medium'>Audit Logging</span>
            </div>
            <p className='text-yellow-700 text-sm mt-1'>
              All administrative actions are logged for compliance
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className='border-red-200'>
        <CardHeader>
          <CardTitle className='text-red-600'>Danger Zone</CardTitle>
          <CardDescription>
            Irreversible and destructive actions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            <div className='p-4 border border-red-200 bg-red-50 rounded-lg'>
              <h4 className='font-medium text-red-800 mb-2'>Export All Data</h4>
              <p className='text-red-700 text-sm mb-3'>
                Download a complete export of all your organization&apos;s data for backup or migration purposes.
              </p>
              <Button variant='outline' className='border-red-300 text-red-600 hover:bg-red-50'>
                Export Data
              </Button>
            </div>

            <div className='p-4 border border-red-200 bg-red-50 rounded-lg'>
              <h4 className='font-medium text-red-800 mb-2'>Delete Organization</h4>
              <p className='text-red-700 text-sm mb-3'>
                Permanently delete your organization and all associated data. This action cannot be undone.
              </p>
              <Button variant='destructive' disabled>
                Delete Organization
              </Button>
              <p className='text-xs text-gray-500 mt-1'>
                Contact support to delete your organization
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
