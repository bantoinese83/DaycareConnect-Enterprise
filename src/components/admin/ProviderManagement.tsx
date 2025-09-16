'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import { DaycareProvider } from '@/lib/types/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SearchAndFilter } from '@/components/SearchAndFilter';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Badge } from '@/components/ui/badge';
import { useNotifications } from '@/components/NotificationSystem';

interface ProviderWithStats extends DaycareProvider {
  enrollment_count?: number;
  active_enrollments?: number;
  revenue_generated?: number;
  utilization_rate?: number;
}

export function ProviderManagement() {
  const { profile } = useAuth();
  const { addNotification } = useNotifications();
  const [providers, setProviders] = useState<ProviderWithStats[]>([]);
  const [filteredProviders, setFilteredProviders] = useState<ProviderWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProvider, setEditingProvider] = useState<ProviderWithStats | null>(null);
  const supabase = createClient();

  useEffect(() => {
    fetchProviders();
  }, []);

  const fetchProviders = async () => {
    try {
      setLoading(true);
      
      // Fetch providers with enrollment statistics
      const { data: providerData, error } = await supabase
        .from('daycare_providers')
        .select(`
          *,
          enrollments(
            corporate_subsidy_amount,
            status,
            children(
              profiles(corporation_id)
            )
          )
        `);

      if (error) throw error;

      // Process the data to calculate statistics
      const processedProviders = providerData?.map(provider => {
        const enrollments = provider.enrollments || [];
        const corporationEnrollments = enrollments.filter(e => 
          e.children?.profiles?.corporation_id === profile?.corporation_id
        );
        const activeEnrollments = corporationEnrollments.filter(e => e.status === 'active');
        const revenue = activeEnrollments.reduce((sum, e) => sum + (e.corporate_subsidy_amount || 0), 0);
        const utilizationRate = provider.capacity > 0 ? (activeEnrollments.length / provider.capacity) * 100 : 0;

        return {
          ...provider,
          enrollment_count: corporationEnrollments.length,
          active_enrollments: activeEnrollments.length,
          revenue_generated: revenue,
          utilization_rate: utilizationRate
        };
      }) || [];

      setProviders(processedProviders);
      setFilteredProviders(processedProviders);
    } catch (error) {
      console.error('Error fetching providers:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load providers'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    const filtered = providers.filter(provider =>
      provider.name.toLowerCase().includes(query.toLowerCase()) ||
      provider.address.toLowerCase().includes(query.toLowerCase()) ||
      provider.email.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredProviders(filtered);
  };

  const handleFilter = (filters: any) => {
    let filtered = providers;

    if (filters.capacity?.min !== undefined) {
      filtered = filtered.filter(p => p.capacity >= filters.capacity.min);
    }

    if (filters.capacity?.max !== undefined) {
      filtered = filtered.filter(p => p.capacity <= filters.capacity.max);
    }

    if (filters.utilization?.min !== undefined) {
      filtered = filtered.filter(p => (p.utilization_rate || 0) >= filters.utilization.min);
    }

    if (filters.utilization?.max !== undefined) {
      filtered = filtered.filter(p => (p.utilization_rate || 0) <= filters.utilization.max);
    }

    if (filters.hasEnrollments) {
      filtered = filtered.filter(p => 
        filters.hasEnrollments === 'yes' ? (p.active_enrollments || 0) > 0 : (p.active_enrollments || 0) === 0
      );
    }

    setFilteredProviders(filtered);
  };

  const addProvider = async (providerData: Partial<DaycareProvider>) => {
    try {
      const { data, error } = await supabase
        .from('daycare_providers')
        .insert([providerData as any])
        .select()
        .single();

      if (error) throw error;

      setProviders(prev => [...prev, { ...data, enrollment_count: 0, active_enrollments: 0, revenue_generated: 0, utilization_rate: 0 }]);
      setFilteredProviders(prev => [...prev, { ...data, enrollment_count: 0, active_enrollments: 0, revenue_generated: 0, utilization_rate: 0 }]);
      
      addNotification({
        type: 'success',
        title: 'Provider Added',
        message: 'Daycare provider added successfully'
      });
      
      setShowAddModal(false);
    } catch (error) {
      console.error('Error adding provider:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to add provider'
      });
    }
  };

  const updateProvider = async (providerId: string, updates: Partial<DaycareProvider>) => {
    try {
      const { error } = await supabase
        .from('daycare_providers')
        .update(updates)
        .eq('id', providerId);

      if (error) throw error;

      setProviders(prev => prev.map(p => p.id === providerId ? { ...p, ...updates } : p));
      setFilteredProviders(prev => prev.map(p => p.id === providerId ? { ...p, ...updates } : p));
      
      addNotification({
        type: 'success',
        title: 'Provider Updated',
        message: 'Provider information updated successfully'
      });
      
      setEditingProvider(null);
    } catch (error) {
      console.error('Error updating provider:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to update provider'
      });
    }
  };

  const deleteProvider = async (providerId: string) => {
    try {
      const { error } = await supabase
        .from('daycare_providers')
        .delete()
        .eq('id', providerId);

      if (error) throw error;

      setProviders(prev => prev.filter(p => p.id !== providerId));
      setFilteredProviders(prev => prev.filter(p => p.id !== providerId));
      
      addNotification({
        type: 'success',
        title: 'Provider Removed',
        message: 'Provider removed successfully'
      });
    } catch (error) {
      console.error('Error deleting provider:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to remove provider'
      });
    }
  };

  const filterOptions = [
    {
      key: 'capacity',
      label: 'Capacity',
      type: 'range' as const,
      min: 0,
      max: 200
    },
    {
      key: 'utilization',
      label: 'Utilization Rate (%)',
      type: 'range' as const,
      min: 0,
      max: 100
    },
    {
      key: 'hasEnrollments',
      label: 'Has Active Enrollments',
      type: 'select' as const,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' }
      ]
    }
  ];

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className='space-y-6'>
      <div className='flex justify-between items-center'>
        <div>
          <h1 className='text-3xl font-bold'>Provider Management</h1>
          <p className='text-gray-600 mt-2'>
            Manage daycare provider partnerships and performance
          </p>
        </div>
        <div className='flex space-x-2'>
          <Button onClick={() => setShowAddModal(true)}>
            Add Provider
          </Button>
          <Button onClick={fetchProviders} variant='outline'>
            Refresh
          </Button>
        </div>
      </div>

      {/* Search and Filter */}
      <SearchAndFilter
        onSearch={handleSearch}
        onFilter={handleFilter}
        placeholder='Search providers by name, address, or email...'
        filterOptions={filterOptions}
      />

      {/* Statistics Cards */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
        <Card>
          <CardHeader className='pb-2'>
            <CardDescription>Total Providers</CardDescription>
            <CardTitle className='text-2xl'>{providers.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className='pb-2'>
            <CardDescription>Active Partnerships</CardDescription>
            <CardTitle className='text-2xl'>
              {providers.filter(p => (p.active_enrollments || 0) > 0).length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className='pb-2'>
            <CardDescription>Total Capacity</CardDescription>
            <CardTitle className='text-2xl'>
              {providers.reduce((sum, p) => sum + p.capacity, 0)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className='pb-2'>
            <CardDescription>Total Revenue</CardDescription>
            <CardTitle className='text-2xl'>
              ${providers.reduce((sum, p) => sum + (p.revenue_generated || 0), 0).toLocaleString()}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Provider List */}
      <div className='grid gap-4'>
        {filteredProviders.map((provider) => (
          <Card key={provider.id}>
            <CardContent className='p-6'>
              <div className='flex justify-between items-start'>
                <div className='flex-1'>
                  <div className='flex items-center space-x-3 mb-2'>
                    <h3 className='text-lg font-semibold'>{provider.name}</h3>
                    <Badge variant={(provider.utilization_rate || 0) > 80 ? 'destructive' : 'default'}>
                      {Math.round(provider.utilization_rate || 0)}% Utilized
                    </Badge>
                  </div>
                  
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 mb-3'>
                    <div>
                      <strong>Address:</strong> {provider.address}
                    </div>
                    <div>
                      <strong>Contact:</strong> {provider.email} | {provider.phone_number}
                    </div>
                    <div>
                      <strong>Capacity:</strong> {provider.active_enrollments || 0} / {provider.capacity}
                    </div>
                    <div>
                      <strong>Revenue Generated:</strong> ${(provider.revenue_generated || 0).toLocaleString()}
                    </div>
                  </div>
                  
                  <div className='text-sm text-gray-600'>
                    <strong>Operating Hours:</strong> {provider.operating_hours}
                  </div>
                </div>
                
                <div className='flex space-x-2'>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => setEditingProvider(provider)}
                  >
                    Edit
                  </Button>
                  
                  <Button
                    variant='destructive'
                    size='sm'
                    onClick={() => {
                      if (confirm('Are you sure you want to remove this provider?')) {
                        deleteProvider(provider.id);
                      }
                    }}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProviders.length === 0 && (
        <Card>
          <CardContent className='p-8 text-center'>
            <p className='text-gray-500'>No providers found matching your criteria.</p>
          </CardContent>
        </Card>
      )}

      {/* Add Provider Modal */}
      {showAddModal && (
        <ProviderModal
          onClose={() => setShowAddModal(false)}
          onSave={addProvider}
          title='Add New Provider'
        />
      )}

      {/* Edit Provider Modal */}
      {editingProvider && (
        <ProviderModal
          provider={editingProvider}
          onClose={() => setEditingProvider(null)}
          onSave={(data) => updateProvider(editingProvider.id, data)}
          title='Edit Provider'
        />
      )}
    </div>
  );
}

// Provider Modal Component
interface ProviderModalProps {
  provider?: ProviderWithStats;
  onClose: () => void;
  onSave: (data: Partial<DaycareProvider>) => void;
  title: string;
}

function ProviderModal({ provider, onClose, onSave, title }: ProviderModalProps) {
  const [formData, setFormData] = useState({
    name: provider?.name || '',
    address: provider?.address || '',
    phone_number: provider?.phone_number || '',
    email: provider?.email || '',
    capacity: provider?.capacity || 0,
    operating_hours: provider?.operating_hours || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
      <Card className='w-full max-w-md'>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className='space-y-4'>
            <div>
              <Label htmlFor='name'>Provider Name</Label>
              <Input
                id='name'
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>
            
            <div>
              <Label htmlFor='address'>Address</Label>
              <Input
                id='address'
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                required
              />
            </div>
            
            <div>
              <Label htmlFor='email'>Email</Label>
              <Input
                id='email'
                type='email'
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>
            
            <div>
              <Label htmlFor='phone_number'>Phone Number</Label>
              <Input
                id='phone_number'
                value={formData.phone_number}
                onChange={(e) => setFormData(prev => ({ ...prev, phone_number: e.target.value }))}
                required
              />
            </div>
            
            <div>
              <Label htmlFor='capacity'>Capacity</Label>
              <Input
                id='capacity'
                type='number'
                value={formData.capacity}
                onChange={(e) => setFormData(prev => ({ ...prev, capacity: parseInt(e.target.value) || 0 }))}
                required
              />
            </div>
            
            <div>
              <Label htmlFor='operating_hours'>Operating Hours</Label>
              <Input
                id='operating_hours'
                value={formData.operating_hours}
                onChange={(e) => setFormData(prev => ({ ...prev, operating_hours: e.target.value }))}
                placeholder='e.g., Mon-Fri 7:00 AM - 6:00 PM'
                required
              />
            </div>
            
            <div className='flex space-x-2 pt-4'>
              <Button type='submit' className='flex-1'>
                Save
              </Button>
              <Button type='button' variant='outline' onClick={onClose} className='flex-1'>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
