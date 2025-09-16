'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import { Profile } from '@/lib/types/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SearchAndFilter } from '@/components/SearchAndFilter';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Badge } from '@/components/ui/badge';
import { useNotifications } from '@/components/NotificationSystem';

interface Employee extends Profile {
  children_count?: number;
  enrollments_count?: number;
  total_subsidy_used?: number;
}

export function EmployeeManagement() {
  const { profile } = useAuth();
  const { addNotification } = useNotifications();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchEmployees();
  }, [profile]);

  const fetchEmployees = async () => {
    if (!profile?.corporation_id) return;

    try {
      setLoading(true);
      
      // Fetch employees with aggregated data
      const { data: employeeData, error } = await supabase
        .from('profiles')
        .select(`
          *,
          children:children(count),
          enrollments:children(
            enrollments(
              corporate_subsidy_amount,
              status
            )
          )
        `)
        .eq('corporation_id', profile.corporation_id)
        .neq('role', 'corporate_admin'); // Exclude other admins

      if (error) throw error;

      // Process the data to calculate aggregates
      const processedEmployees = employeeData?.map(emp => {
        const childrenCount = emp.children?.[0]?.count || 0;
        const enrollments = emp.enrollments?.flatMap(child => child.enrollments) || [];
        const activeEnrollments = enrollments.filter(e => e.status === 'active');
        const totalSubsidy = activeEnrollments.reduce((sum, e) => sum + (e.corporate_subsidy_amount || 0), 0);

        return {
          ...emp,
          children_count: childrenCount,
          enrollments_count: activeEnrollments.length,
          total_subsidy_used: totalSubsidy
        };
      }) || [];

      setEmployees(processedEmployees);
      setFilteredEmployees(processedEmployees);
    } catch (error) {
      console.error('Error fetching employees:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load employees'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    const filtered = employees.filter(emp =>
      `${emp.first_name} ${emp.last_name}`.toLowerCase().includes(query.toLowerCase()) ||
      emp.email.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredEmployees(filtered);
  };

  const handleFilter = (filters: any) => {
    let filtered = employees;

    if (filters.role) {
      filtered = filtered.filter(emp => emp.role === filters.role);
    }

    if (filters.hasChildren) {
      filtered = filtered.filter(emp => 
        filters.hasChildren === 'yes' ? (emp.children_count || 0) > 0 : (emp.children_count || 0) === 0
      );
    }

    if (filters.subsidyRange?.min !== undefined) {
      filtered = filtered.filter(emp => (emp.total_subsidy_used || 0) >= filters.subsidyRange.min);
    }

    if (filters.subsidyRange?.max !== undefined) {
      filtered = filtered.filter(emp => (emp.total_subsidy_used || 0) <= filters.subsidyRange.max);
    }

    setFilteredEmployees(filtered);
  };

  const updateEmployeeRole = async (employeeId: string, newRole: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', employeeId);

      if (error) throw error;

      // Update local state
      setEmployees(prev => prev.map(emp => 
        emp.id === employeeId ? { ...emp, role: newRole } : emp
      ));
      setFilteredEmployees(prev => prev.map(emp => 
        emp.id === employeeId ? { ...emp, role: newRole } : emp
      ));

      addNotification({
        type: 'success',
        title: 'Role Updated',
        message: 'Employee role updated successfully'
      });
    } catch (error) {
      console.error('Error updating role:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to update employee role'
      });
    }
  };

  const deactivateEmployee = async (employeeId: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          role: 'inactive',
          daycare_provider_id: null,
          corporation_id: null
        })
        .eq('id', employeeId);

      if (error) throw error;

      // Remove from local state
      setEmployees(prev => prev.filter(emp => emp.id !== employeeId));
      setFilteredEmployees(prev => prev.filter(emp => emp.id !== employeeId));

      addNotification({
        type: 'success',
        title: 'Employee Deactivated',
        message: 'Employee has been deactivated successfully'
      });
    } catch (error) {
      console.error('Error deactivating employee:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to deactivate employee'
      });
    }
  };

  const filterOptions = [
    {
      key: 'role',
      label: 'Role',
      type: 'select' as const,
      options: [
        { value: 'employee', label: 'Employee' },
        { value: 'provider_admin', label: 'Provider Admin' }
      ]
    },
    {
      key: 'hasChildren',
      label: 'Has Children',
      type: 'select' as const,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' }
      ]
    },
    {
      key: 'subsidyRange',
      label: 'Subsidy Amount ($)',
      type: 'range' as const,
      min: 0,
      max: 10000
    }
  ];

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className='space-y-6'>
      <div className='flex justify-between items-center'>
        <div>
          <h1 className='text-3xl font-bold'>Employee Management</h1>
          <p className='text-gray-600 mt-2'>
            Manage employees, roles, and access permissions
          </p>
        </div>
        <div className='flex space-x-2'>
          <Button onClick={fetchEmployees} variant='outline'>
            Refresh
          </Button>
        </div>
      </div>

      {/* Search and Filter */}
      <SearchAndFilter
        onSearch={handleSearch}
        onFilter={handleFilter}
        placeholder='Search employees by name or email...'
        filterOptions={filterOptions}
      />

      {/* Statistics Cards */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
        <Card>
          <CardHeader className='pb-2'>
            <CardDescription>Total Employees</CardDescription>
            <CardTitle className='text-2xl'>{employees.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className='pb-2'>
            <CardDescription>Active Parents</CardDescription>
            <CardTitle className='text-2xl'>
              {employees.filter(e => (e.children_count || 0) > 0).length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className='pb-2'>
            <CardDescription>Total Enrollments</CardDescription>
            <CardTitle className='text-2xl'>
              {employees.reduce((sum, e) => sum + (e.enrollments_count || 0), 0)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className='pb-2'>
            <CardDescription>Total Subsidies</CardDescription>
            <CardTitle className='text-2xl'>
              ${employees.reduce((sum, e) => sum + (e.total_subsidy_used || 0), 0).toLocaleString()}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Employee List */}
      <div className='grid gap-4'>
        {filteredEmployees.map((employee) => (
          <Card key={employee.id}>
            <CardContent className='p-6'>
              <div className='flex justify-between items-start'>
                <div className='flex-1'>
                  <div className='flex items-center space-x-3 mb-2'>
                    <h3 className='text-lg font-semibold'>
                      {employee.first_name} {employee.last_name}
                    </h3>
                    <Badge variant={employee.role === 'employee' ? 'default' : 'secondary'}>
                      {employee.role.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  
                  <div className='grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-600'>
                    <div>
                      <strong>Email:</strong> {employee.email}
                    </div>
                    <div>
                      <strong>Children:</strong> {employee.children_count || 0}
                    </div>
                    <div>
                      <strong>Active Enrollments:</strong> {employee.enrollments_count || 0}
                    </div>
                    <div>
                      <strong>Subsidy Used:</strong> ${(employee.total_subsidy_used || 0).toLocaleString()}
                    </div>
                  </div>
                  
                  <div className='text-xs text-gray-500 mt-2'>
                    Joined: {new Date(employee.created_at).toLocaleDateString()}
                  </div>
                </div>
                
                <div className='flex space-x-2'>
                  <select
                    value={employee.role}
                    onChange={(e) => updateEmployeeRole(employee.id, e.target.value)}
                    className='text-sm border rounded px-2 py-1'
                  >
                    <option value='employee'>Employee</option>
                    <option value='provider_admin'>Provider Admin</option>
                  </select>
                  
                  <Button
                    variant='destructive'
                    size='sm'
                    onClick={() => {
                      if (confirm('Are you sure you want to deactivate this employee?')) {
                        deactivateEmployee(employee.id);
                      }
                    }}
                  >
                    Deactivate
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredEmployees.length === 0 && (
        <Card>
          <CardContent className='p-8 text-center'>
            <p className='text-gray-500'>No employees found matching your criteria.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
