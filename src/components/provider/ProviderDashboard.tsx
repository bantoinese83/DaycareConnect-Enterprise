'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Badge } from '@/components/ui/badge';
import { useNotifications } from '@/components/NotificationSystem';
import Link from 'next/link';

interface ProviderStats {
  totalEnrollments: number;
  activeEnrollments: number;
  pendingEnrollments: number;
  totalRevenue: number;
  monthlyRevenue: number;
  utilizationRate: number;
  capacity: number;
  waitlistCount: number;
}

interface EnrollmentRequest {
  id: string;
  child_id: string;
  start_date: string;
  status: string;
  corporate_subsidy_amount: number;
  created_at: string;
  child?: {
    first_name: string;
    last_name: string;
    date_of_birth: string;
    allergies?: string;
    special_needs?: string;
    profiles?: {
      first_name: string;
      last_name: string;
      email: string;
      corporation_id: string;
    };
  };
}

interface ProviderInfo {
  id: string;
  name: string;
  address: string;
  phone_number: string;
  email: string;
  capacity: number;
  operating_hours: string;
}

export function ProviderDashboard() {
  const { profile } = useAuth();
  const { addNotification } = useNotifications();
  const [stats, setStats] = useState<ProviderStats | null>(null);
  const [enrollmentRequests, setEnrollmentRequests] = useState<EnrollmentRequest[]>([]);
  const [providerInfo, setProviderInfo] = useState<ProviderInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'enrollments' | 'revenue' | 'settings'>('overview');
  const supabase = createClient();

  useEffect(() => {
    fetchProviderData();
  }, [profile]);

  const fetchProviderData = async () => {
    if (!profile?.daycare_provider_id) return;

    try {
      setLoading(true);

      // Fetch provider information
      const { data: providerData, error: providerError } = await supabase
        .from('daycare_providers')
        .select('*')
        .eq('id', profile.daycare_provider_id)
        .single();

      if (providerError) throw providerError;
      setProviderInfo(providerData);

      // Fetch enrollment requests with child and parent information
      const { data: enrollmentsData, error: enrollmentsError } = await supabase
        .from('enrollments')
        .select(`
          *,
          child:children(
            *,
            profiles:profiles(*)
          )
        `)
        .eq('daycare_provider_id', profile.daycare_provider_id)
        .order('created_at', { ascending: false });

      if (enrollmentsError) throw enrollmentsError;

      const enrollments = enrollmentsData || [];
      setEnrollmentRequests(enrollments as any);

      // Calculate statistics
      const activeEnrollments = enrollments.filter(e => e.status === 'active');
      const pendingEnrollments = enrollments.filter(e => e.status === 'pending');
      const totalRevenue = activeEnrollments.reduce((sum, e) => sum + (e.corporate_subsidy_amount || 0), 0);
      
      // Calculate monthly revenue (current month)
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      const monthlyRevenue = activeEnrollments
        .filter(e => {
          const startDate = new Date(e.start_date);
          return startDate.getMonth() === currentMonth && startDate.getFullYear() === currentYear;
        })
        .reduce((sum, e) => sum + (e.corporate_subsidy_amount || 0), 0);

      const utilizationRate = providerData.capacity > 0 ? (activeEnrollments.length / providerData.capacity) * 100 : 0;

      setStats({
        totalEnrollments: enrollments.length,
        activeEnrollments: activeEnrollments.length,
        pendingEnrollments: pendingEnrollments.length,
        totalRevenue,
        monthlyRevenue,
        utilizationRate,
        capacity: providerData.capacity,
        waitlistCount: enrollments.filter(e => e.status === 'waitlisted').length
      });

    } catch (error) {
      console.error('Error fetching provider data:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load provider dashboard data'
      });
    } finally {
      setLoading(false);
    }
  };

  const updateEnrollmentStatus = async (enrollmentId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('enrollments')
        .update({ status: newStatus })
        .eq('id', enrollmentId);

      if (error) throw error;

      // Update local state
      setEnrollmentRequests(prev => 
        prev.map(req => req.id === enrollmentId ? { ...req, status: newStatus } : req)
      );

      // Refresh stats
      await fetchProviderData();

      addNotification({
        type: 'success',
        title: 'Status Updated',
        message: `Enrollment status updated to ${newStatus}`
      });
    } catch (error) {
      console.error('Error updating enrollment status:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to update enrollment status'
      });
    }
  };

  const updateProviderInfo = async (updates: Partial<ProviderInfo>) => {
    if (!providerInfo) return;

    try {
      const { error } = await supabase
        .from('daycare_providers')
        .update(updates)
        .eq('id', providerInfo.id);

      if (error) throw error;

      setProviderInfo({ ...providerInfo, ...updates });
      
      addNotification({
        type: 'success',
        title: 'Information Updated',
        message: 'Provider information updated successfully'
      });
    } catch (error) {
      console.error('Error updating provider info:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to update provider information'
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'waitlisted': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!stats || !providerInfo) {
    return (
      <div className='text-center p-8'>
        <p className='text-red-500'>Provider information not found.</p>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex justify-between items-center'>
        <div>
          <h1 className='text-3xl font-bold'>Provider Dashboard</h1>
          <p className='text-gray-600 mt-2'>
            Welcome back, {providerInfo.name}
          </p>
        </div>
        <Button onClick={fetchProviderData} variant='outline'>
          Refresh
        </Button>
      </div>

      {/* Tab Navigation */}
      <div className='flex space-x-1 bg-gray-100 p-1 rounded-lg'>
        {[
          { key: 'overview', label: 'Overview' },
          { key: 'enrollments', label: 'Enrollments' },
          { key: 'revenue', label: 'Revenue' },
          { key: 'settings', label: 'Settings' }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className='space-y-6'>
          {/* Key Metrics */}
          <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
            <Card>
              <CardHeader className='pb-2'>
                <CardDescription>Total Enrollments</CardDescription>
                <CardTitle className='text-2xl text-blue-600'>
                  {stats.totalEnrollments}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className='pb-2'>
                <CardDescription>Active Children</CardDescription>
                <CardTitle className='text-2xl text-green-600'>
                  {stats.activeEnrollments}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className='pb-2'>
                <CardDescription>Pending Requests</CardDescription>
                <CardTitle className='text-2xl text-yellow-600'>
                  {stats.pendingEnrollments}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className='pb-2'>
                <CardDescription>Utilization Rate</CardDescription>
                <CardTitle className='text-2xl text-purple-600'>
                  {stats.utilizationRate.toFixed(1)}%
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          {/* Capacity Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Capacity Management</CardTitle>
              <CardDescription>Current capacity utilization</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                <div className='flex justify-between text-sm'>
                  <span>Occupied Spots</span>
                  <span>{stats.activeEnrollments} / {stats.capacity}</span>
                </div>
                <div className='w-full bg-gray-200 rounded-full h-3'>
                  <div 
                    className='bg-blue-600 h-3 rounded-full transition-all duration-300' 
                    style={{ width: `${Math.min(stats.utilizationRate, 100)}%` }}
                  ></div>
                </div>
                <div className='grid grid-cols-3 gap-4 text-center'>
                  <div>
                    <div className='text-2xl font-bold text-green-600'>{stats.capacity - stats.activeEnrollments}</div>
                    <div className='text-xs text-gray-500'>Available</div>
                  </div>
                  <div>
                    <div className='text-2xl font-bold text-blue-600'>{stats.waitlistCount}</div>
                    <div className='text-xs text-gray-500'>Waitlisted</div>
                  </div>
                  <div>
                    <div className='text-2xl font-bold text-yellow-600'>{stats.pendingEnrollments}</div>
                    <div className='text-xs text-gray-500'>Pending</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Enrollment Requests */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Enrollment Requests</CardTitle>
              <CardDescription>Latest enrollment applications</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-3'>
                {enrollmentRequests.slice(0, 5).map((request) => (
                  <div key={request.id} className='flex justify-between items-center p-3 border rounded-lg'>
                    <div>
                      <div className='font-medium'>
                        {request.child?.first_name} {request.child?.last_name}
                      </div>
                      <div className='text-sm text-gray-600'>
                        Parent: {request.child?.profiles?.first_name} {request.child?.profiles?.last_name}
                      </div>
                      <div className='text-xs text-gray-500'>
                        Start Date: {new Date(request.start_date).toLocaleDateString()}
                      </div>
                    </div>
                    <div className='text-right'>
                      <Badge className={getStatusColor(request.status)}>
                        {request.status.toUpperCase()}
                      </Badge>
                      <div className='text-sm text-gray-600 mt-1'>
                        ${request.corporate_subsidy_amount}/month
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {enrollmentRequests.length > 5 && (
                <div className='text-center mt-4'>
                  <Button variant='outline' onClick={() => setActiveTab('enrollments')}>
                    View All Requests
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Enrollments Tab */}
      {activeTab === 'enrollments' && (
        <div className='space-y-6'>
          <Card>
            <CardHeader>
              <CardTitle>Enrollment Management</CardTitle>
              <CardDescription>Manage all enrollment requests and active enrollments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                {enrollmentRequests.map((request) => (
                  <div key={request.id} className='border rounded-lg p-4'>
                    <div className='flex justify-between items-start mb-3'>
                      <div>
                        <h3 className='font-semibold text-lg'>
                          {request.child?.first_name} {request.child?.last_name}
                        </h3>
                        <p className='text-gray-600'>
                          Age: {request.child?.date_of_birth ? 
                            Math.floor((Date.now() - new Date(request.child.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000)) 
                            : 'Unknown'} years old
                        </p>
                        <p className='text-gray-600'>
                          Parent: {request.child?.profiles?.first_name} {request.child?.profiles?.last_name} ({request.child?.profiles?.email})
                        </p>
                      </div>
                      <Badge className={getStatusColor(request.status)}>
                        {request.status.toUpperCase()}
                      </Badge>
                    </div>

                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-4'>
                      <div>
                        <strong>Start Date:</strong> {new Date(request.start_date).toLocaleDateString()}
                      </div>
                      <div>
                        <strong>Monthly Subsidy:</strong> ${request.corporate_subsidy_amount}
                      </div>
                      {request.child?.allergies && (
                        <div>
                          <strong>Allergies:</strong> {request.child.allergies}
                        </div>
                      )}
                      {request.child?.special_needs && (
                        <div>
                          <strong>Special Needs:</strong> {request.child.special_needs}
                        </div>
                      )}
                    </div>

                    {request.status === 'pending' && (
                      <div className='flex space-x-2'>
                        <Button 
                          size='sm'
                          onClick={() => updateEnrollmentStatus(request.id, 'active')}
                        >
                          Approve
                        </Button>
                        <Button 
                          size='sm'
                          variant='outline'
                          onClick={() => updateEnrollmentStatus(request.id, 'waitlisted')}
                        >
                          Waitlist
                        </Button>
                        <Button 
                          size='sm'
                          variant='destructive'
                          onClick={() => updateEnrollmentStatus(request.id, 'cancelled')}
                        >
                          Reject
                        </Button>
                      </div>
                    )}

                    {request.status === 'active' && (
                      <div className='flex space-x-2'>
                        <Link href={`/dashboard/daycare-providers/${profile?.daycare_provider_id}/communications?child_id=${request.child_id}`}>
                          <Button size='sm' variant='outline'>
                            Message Parent
                          </Button>
                        </Link>
                        <Button 
                          size='sm'
                          variant='outline'
                          onClick={() => updateEnrollmentStatus(request.id, 'completed')}
                        >
                          Mark Complete
                        </Button>
                      </div>
                    )}
                  </div>
                ))}

                {enrollmentRequests.length === 0 && (
                  <div className='text-center py-8 text-gray-500'>
                    No enrollment requests found.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Revenue Tab */}
      {activeTab === 'revenue' && (
        <div className='space-y-6'>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <Card>
              <CardHeader className='pb-2'>
                <CardDescription>Total Revenue</CardDescription>
                <CardTitle className='text-2xl text-green-600'>
                  ${stats.totalRevenue.toLocaleString()}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className='pb-2'>
                <CardDescription>This Month</CardDescription>
                <CardTitle className='text-2xl text-blue-600'>
                  ${stats.monthlyRevenue.toLocaleString()}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className='pb-2'>
                <CardDescription>Average per Child</CardDescription>
                <CardTitle className='text-2xl text-purple-600'>
                  ${stats.activeEnrollments > 0 ? (stats.totalRevenue / stats.activeEnrollments).toFixed(0) : '0'}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Revenue Breakdown</CardTitle>
              <CardDescription>Detailed revenue analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                {enrollmentRequests
                  .filter(r => r.status === 'active')
                  .map((enrollment) => (
                    <div key={enrollment.id} className='flex justify-between items-center p-3 bg-gray-50 rounded'>
                      <div>
                        <div className='font-medium'>
                          {enrollment.child?.first_name} {enrollment.child?.last_name}
                        </div>
                        <div className='text-sm text-gray-600'>
                          Started: {new Date(enrollment.start_date).toLocaleDateString()}
                        </div>
                      </div>
                      <div className='text-right'>
                        <div className='font-medium text-green-600'>
                          ${enrollment.corporate_subsidy_amount}/month
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className='space-y-6'>
          <Card>
            <CardHeader>
              <CardTitle>Provider Information</CardTitle>
              <CardDescription>Update your daycare information</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-sm font-medium mb-1'>Name</label>
                    <input
                      type='text'
                      value={providerInfo.name}
                      onChange={(e) => setProviderInfo({ ...providerInfo, name: e.target.value })}
                      className='w-full px-3 py-2 border rounded-md'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium mb-1'>Email</label>
                    <input
                      type='email'
                      value={providerInfo.email}
                      onChange={(e) => setProviderInfo({ ...providerInfo, email: e.target.value })}
                      className='w-full px-3 py-2 border rounded-md'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium mb-1'>Phone</label>
                    <input
                      type='tel'
                      value={providerInfo.phone_number}
                      onChange={(e) => setProviderInfo({ ...providerInfo, phone_number: e.target.value })}
                      className='w-full px-3 py-2 border rounded-md'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium mb-1'>Capacity</label>
                    <input
                      type='number'
                      value={providerInfo.capacity}
                      onChange={(e) => setProviderInfo({ ...providerInfo, capacity: parseInt(e.target.value) || 0 })}
                      className='w-full px-3 py-2 border rounded-md'
                    />
                  </div>
                </div>
                <div>
                  <label className='block text-sm font-medium mb-1'>Address</label>
                  <textarea
                    value={providerInfo.address}
                    onChange={(e) => setProviderInfo({ ...providerInfo, address: e.target.value })}
                    className='w-full px-3 py-2 border rounded-md'
                    rows={2}
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium mb-1'>Operating Hours</label>
                  <input
                    type='text'
                    value={providerInfo.operating_hours}
                    onChange={(e) => setProviderInfo({ ...providerInfo, operating_hours: e.target.value })}
                    className='w-full px-3 py-2 border rounded-md'
                    placeholder='e.g., Mon-Fri 7:00 AM - 6:00 PM'
                  />
                </div>
                <Button 
                  onClick={() => updateProviderInfo(providerInfo)}
                  className='w-full md:w-auto'
                >
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
