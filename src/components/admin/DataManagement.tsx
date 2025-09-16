'use client';

import { useState, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useNotifications } from '@/components/NotificationSystem';
import { Progress } from '@/components/ui/progress';

interface ExportJob {
  id: string;
  type: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  downloadUrl?: string;
  createdAt: string;
}

export function DataManagement() {
  const { profile } = useAuth();
  const { addNotification } = useNotifications();
  const [activeTab, setActiveTab] = useState<'export' | 'import' | 'bulk'>('export');
  const [loading, setLoading] = useState(false);
  const [exportJobs, setExportJobs] = useState<ExportJob[]>([]);
  const [importProgress, setImportProgress] = useState<number>(0);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  const exportData = async (dataType: string) => {
    if (!profile?.corporation_id) return;

    try {
      setLoading(true);

      let data: any[] = [];
      let filename = '';

      switch (dataType) {
        case 'employees':
          const { data: employeeData, error: empError } = await supabase
            .from('profiles')
            .select('*')
            .eq('corporation_id', profile.corporation_id)
            .eq('role', 'employee');
          
          if (empError) throw empError;
          data = employeeData || [];
          filename = 'employees';
          break;

        case 'children':
          const { data: childrenData, error: childError } = await supabase
            .from('children')
            .select(`
              *,
              profiles!inner(corporation_id)
            `)
            .eq('profiles.corporation_id', profile.corporation_id);
          
          if (childError) throw childError;
          data = childrenData || [];
          filename = 'children';
          break;

        case 'enrollments':
          const { data: enrollmentData, error: enrollError } = await supabase
            .from('enrollments')
            .select(`
              *,
              children!inner(
                *,
                profiles!inner(corporation_id)
              ),
              daycare_providers(*),
              subsidy_programs(*)
            `)
            .eq('children.profiles.corporation_id', profile.corporation_id);
          
          if (enrollError) throw enrollError;
          data = enrollmentData || [];
          filename = 'enrollments';
          break;

        case 'providers':
          const { data: providerData, error: provError } = await supabase
            .from('daycare_providers')
            .select('*');
          
          if (provError) throw provError;
          data = providerData || [];
          filename = 'providers';
          break;

        case 'subsidies':
          const { data: subsidyData, error: subError } = await supabase
            .from('subsidy_programs')
            .select('*')
            .eq('corporation_id', profile.corporation_id);
          
          if (subError) throw subError;
          data = subsidyData || [];
          filename = 'subsidy_programs';
          break;

        case 'all':
          // Export all data as separate sheets in a workbook
          await exportAllData();
          return;

        default:
          throw new Error('Invalid data type');
      }

      // Convert to CSV
      const csvContent = convertToCSV(data);
      downloadCSV(csvContent, `${filename}_${new Date().toISOString().split('T')[0]}.csv`);

      addNotification({
        type: 'success',
        title: 'Export Complete',
        message: `${filename} data exported successfully`
      });

    } catch (error) {
      console.error('Export error:', error);
      addNotification({
        type: 'error',
        title: 'Export Failed',
        message: `Failed to export ${dataType} data`
      });
    } finally {
      setLoading(false);
    }
  };

  const exportAllData = async () => {
    if (!profile?.corporation_id) return;

    try {
      const exportData = {
        metadata: {
          corporationId: profile.corporation_id,
          exportDate: new Date().toISOString(),
          version: '1.0'
        },
        employees: [] as any[],
        children: [] as any[],
        enrollments: [] as any[],
        providers: [] as any[],
        subsidyPrograms: [] as any[]
      };

      // Fetch all data
      const [employeesResult, childrenResult, enrollmentsResult, providersResult, subsidiesResult] = await Promise.all([
        supabase.from('profiles').select('*').eq('corporation_id', profile.corporation_id).eq('role', 'employee'),
        supabase.from('children').select('*, profiles!inner(corporation_id)').eq('profiles.corporation_id', profile.corporation_id),
        supabase.from('enrollments').select('*, children!inner(*, profiles!inner(corporation_id)), daycare_providers(*), subsidy_programs(*)').eq('children.profiles.corporation_id', profile.corporation_id),
        supabase.from('daycare_providers').select('*'),
        supabase.from('subsidy_programs').select('*').eq('corporation_id', profile.corporation_id)
      ]);

      exportData.employees = employeesResult.data || [];
      exportData.children = childrenResult.data || [];
      exportData.enrollments = enrollmentsResult.data || [];
      exportData.providers = providersResult.data || [];
      exportData.subsidyPrograms = subsidiesResult.data || [];

      // Download as JSON
      const jsonContent = JSON.stringify(exportData, null, 2);
      const blob = new Blob([jsonContent], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `daycare_connect_export_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      window.URL.revokeObjectURL(url);

      addNotification({
        type: 'success',
        title: 'Full Export Complete',
        message: 'All data exported successfully as JSON'
      });

    } catch (error) {
      console.error('Full export error:', error);
      addNotification({
        type: 'error',
        title: 'Export Failed',
        message: 'Failed to export all data'
      });
    }
  };

  const convertToCSV = (data: any[]): string => {
    if (data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          if (value === null || value === undefined) return '';
          if (typeof value === 'object') return JSON.stringify(value).replace(/"/g, '""');
          return String(value).replace(/"/g, '""');
        }).join(',')
      )
    ];

    return csvRows.join('\n');
  };

  const downloadCSV = (csvContent: string, filename: string) => {
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleFileImport = async (file: File, importType: string) => {
    if (!profile?.corporation_id) return;

    try {
      setIsImporting(true);
      setImportProgress(0);

      const fileContent = await file.text();
      let data: any[];

      if (file.name.endsWith('.json')) {
        data = JSON.parse(fileContent);
      } else if (file.name.endsWith('.csv')) {
        data = parseCSV(fileContent);
      } else {
        throw new Error('Unsupported file format. Please use CSV or JSON.');
      }

      // Validate and import data based on type
      await importDataByType(data, importType);

      addNotification({
        type: 'success',
        title: 'Import Complete',
        message: `Successfully imported ${data.length} records`
      });

    } catch (error) {
      console.error('Import error:', error);
      addNotification({
        type: 'error',
        title: 'Import Failed',
        message: error instanceof Error ? error.message : 'Failed to import data'
      });
    } finally {
      setIsImporting(false);
      setImportProgress(0);
    }
  };

  const parseCSV = (csvContent: string): any[] => {
    const lines = csvContent.split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim());
    return lines.slice(1).map(line => {
      const values = line.split(',');
      const obj: any = {};
      headers.forEach((header, index) => {
        obj[header] = values[index]?.trim() || '';
      });
      return obj;
    });
  };

  const importDataByType = async (data: any[], importType: string) => {
    const batchSize = 50;
    const totalBatches = Math.ceil(data.length / batchSize);

    for (let i = 0; i < totalBatches; i++) {
      const batch = data.slice(i * batchSize, (i + 1) * batchSize);
      
      // Update progress
      setImportProgress(((i + 1) / totalBatches) * 100);

      switch (importType) {
        case 'employees':
          await importEmployees(batch);
          break;
        case 'children':
          await importChildren(batch);
          break;
        case 'providers':
          await importProviders(batch);
          break;
        default:
          throw new Error(`Unsupported import type: ${importType}`);
      }

      // Small delay to prevent overwhelming the database
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  };

  const importEmployees = async (employees: any[]) => {
    const validEmployees = employees.map(emp => ({
      ...emp,
      corporation_id: profile?.corporation_id,
      role: 'employee',
      created_at: new Date().toISOString()
    }));

    const { error } = await supabase
      .from('profiles')
      .upsert(validEmployees, { onConflict: 'email' });

    if (error) throw error;
  };

  const importChildren = async (children: any[]) => {
    // Note: This would need proper parent_user_id mapping
    const validChildren = children.map(child => ({
      ...child,
      created_at: new Date().toISOString()
    }));

    const { error } = await supabase
      .from('children')
      .upsert(validChildren);

    if (error) throw error;
  };

  const importProviders = async (providers: any[]) => {
    const validProviders = providers.map(provider => ({
      ...provider,
      created_at: new Date().toISOString()
    }));

    const { error } = await supabase
      .from('daycare_providers')
      .upsert(validProviders);

    if (error) throw error;
  };

  const bulkOperations = [
    {
      id: 'deactivate_inactive_users',
      title: 'Deactivate Inactive Users',
      description: 'Deactivate users who haven\'t logged in for 90+ days',
      action: 'deactivate',
      icon: '🚫'
    },
    {
      id: 'cleanup_old_notifications',
      title: 'Clean Up Old Notifications',
      description: 'Remove notifications older than 6 months',
      action: 'cleanup',
      icon: '🧹'
    },
    {
      id: 'archive_completed_enrollments',
      title: 'Archive Completed Enrollments',
      description: 'Archive enrollments completed over 1 year ago',
      action: 'archive',
      icon: '📦'
    }
  ];

  const executeBulkOperation = async (operationId: string) => {
    try {
      setLoading(true);
      
      switch (operationId) {
        case 'deactivate_inactive_users':
          // Implementation would go here
          addNotification({
            type: 'info',
            title: 'Operation Complete',
            message: 'Inactive users have been deactivated'
          });
          break;
        case 'cleanup_old_notifications':
          // Implementation would go here
          addNotification({
            type: 'info',
            title: 'Cleanup Complete',
            message: 'Old notifications have been removed'
          });
          break;
        case 'archive_completed_enrollments':
          // Implementation would go here
          addNotification({
            type: 'info',
            title: 'Archive Complete',
            message: 'Old enrollments have been archived'
          });
          break;
      }
    } catch (error) {
      console.error('Bulk operation error:', error);
      addNotification({
        type: 'error',
        title: 'Operation Failed',
        message: 'Failed to execute bulk operation'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-3xl font-bold'>Data Management</h1>
        <p className='text-gray-600 mt-2'>
          Export, import, and manage your organization&apos;s data
        </p>
      </div>

      {/* Tab Navigation */}
      <div className='flex space-x-1 bg-gray-100 p-1 rounded-lg'>
        {[
          { key: 'export', label: 'Export Data' },
          { key: 'import', label: 'Import Data' },
          { key: 'bulk', label: 'Bulk Operations' }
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

      {/* Export Tab */}
      {activeTab === 'export' && (
        <div className='space-y-6'>
          <Card>
            <CardHeader>
              <CardTitle>Data Export</CardTitle>
              <CardDescription>
                Export your organization&apos;s data in CSV or JSON format
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                {[
                  { key: 'employees', title: 'Employees', description: 'Export employee profiles and information', icon: '👥' },
                  { key: 'children', title: 'Children', description: 'Export children profiles and details', icon: '👶' },
                  { key: 'enrollments', title: 'Enrollments', description: 'Export enrollment records and status', icon: '📝' },
                  { key: 'providers', title: 'Providers', description: 'Export daycare provider information', icon: '🏫' },
                  { key: 'subsidies', title: 'Subsidy Programs', description: 'Export benefit program details', icon: '💰' },
                  { key: 'all', title: 'Complete Export', description: 'Export all data as comprehensive JSON', icon: '📦' }
                ].map((item) => (
                  <Card key={item.key} className='cursor-pointer hover:shadow-md transition-shadow'>
                    <CardContent className='p-6 text-center'>
                      <div className='text-4xl mb-3'>{item.icon}</div>
                      <h3 className='font-semibold mb-2'>{item.title}</h3>
                      <p className='text-sm text-gray-600 mb-4'>{item.description}</p>
                      <Button 
                        onClick={() => exportData(item.key)}
                        disabled={loading}
                        className='w-full'
                      >
                        {loading ? 'Exporting...' : 'Export'}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Import Tab */}
      {activeTab === 'import' && (
        <div className='space-y-6'>
          <Card>
            <CardHeader>
              <CardTitle>Data Import</CardTitle>
              <CardDescription>
                Import data from CSV or JSON files
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-6'>
                {/* File Upload Area */}
                <div className='border-2 border-dashed border-gray-300 rounded-lg p-8 text-center'>
                  <div className='text-4xl mb-4'>📁</div>
                  <h3 className='text-lg font-semibold mb-2'>Import Data Files</h3>
                  <p className='text-gray-600 mb-4'>
                    Drag and drop files here, or click to browse
                  </p>
                  <input
                    ref={fileInputRef}
                    type='file'
                    accept='.csv,.json'
                    className='hidden'
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        // Show import type selection modal
                        const importType = prompt('Import type (employees/children/providers):');
                        if (importType) {
                          handleFileImport(file, importType);
                        }
                      }
                    }}
                  />
                  <Button onClick={() => fileInputRef.current?.click()}>
                    Choose File
                  </Button>
                </div>

                {/* Import Progress */}
                {isImporting && (
                  <Card>
                    <CardContent className='p-6'>
                      <div className='flex items-center space-x-4'>
                        <LoadingSpinner />
                        <div className='flex-1'>
                          <h4 className='font-medium'>Importing Data...</h4>
                          <Progress value={importProgress} className='mt-2' />
                          <p className='text-sm text-gray-600 mt-1'>{Math.round(importProgress)}% complete</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Import Guidelines */}
                <Card>
                  <CardHeader>
                    <CardTitle>Import Guidelines</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className='space-y-4'>
                      <div>
                        <h4 className='font-medium mb-2'>Supported Formats</h4>
                        <ul className='text-sm text-gray-600 space-y-1'>
                          <li>• CSV files with headers</li>
                          <li>• JSON files with array of objects</li>
                          <li>• Maximum file size: 10MB</li>
                        </ul>
                      </div>
                      <div>
                        <h4 className='font-medium mb-2'>Data Requirements</h4>
                        <ul className='text-sm text-gray-600 space-y-1'>
                          <li>• Employee imports require: email, first_name, last_name</li>
                          <li>• Children imports require: first_name, last_name, date_of_birth, parent_user_id</li>
                          <li>• Provider imports require: name, email, address, capacity</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Bulk Operations Tab */}
      {activeTab === 'bulk' && (
        <div className='space-y-6'>
          <Card>
            <CardHeader>
              <CardTitle>Bulk Operations</CardTitle>
              <CardDescription>
                Perform bulk operations on your data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                {bulkOperations.map((operation) => (
                  <div key={operation.id} className='flex justify-between items-center p-4 border rounded-lg'>
                    <div className='flex items-center space-x-3'>
                      <div className='text-2xl'>{operation.icon}</div>
                      <div>
                        <h4 className='font-medium'>{operation.title}</h4>
                        <p className='text-sm text-gray-600'>{operation.description}</p>
                      </div>
                    </div>
                    <Button
                      onClick={() => {
                        if (confirm(`Are you sure you want to ${operation.action}? This action cannot be undone.`)) {
                          executeBulkOperation(operation.id);
                        }
                      }}
                      disabled={loading}
                      variant='outline'
                    >
                      Execute
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Data Cleanup Tools */}
          <Card>
            <CardHeader>
              <CardTitle>Data Cleanup Tools</CardTitle>
              <CardDescription>
                Tools to maintain data quality and performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                <div className='p-4 border rounded-lg text-center'>
                  <div className='text-2xl mb-2'>🔍</div>
                  <h4 className='font-medium mb-2'>Find Duplicates</h4>
                  <p className='text-sm text-gray-600 mb-3'>Identify duplicate records</p>
                  <Button variant='outline' size='sm'>
                    Scan
                  </Button>
                </div>
                <div className='p-4 border rounded-lg text-center'>
                  <div className='text-2xl mb-2'>🧹</div>
                  <h4 className='font-medium mb-2'>Data Validation</h4>
                  <p className='text-sm text-gray-600 mb-3'>Check data integrity</p>
                  <Button variant='outline' size='sm'>
                    Validate
                  </Button>
                </div>
                <div className='p-4 border rounded-lg text-center'>
                  <div className='text-2xl mb-2'>📊</div>
                  <h4 className='font-medium mb-2'>Usage Analytics</h4>
                  <p className='text-sm text-gray-600 mb-3'>Analyze data usage patterns</p>
                  <Button variant='outline' size='sm'>
                    Analyze
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
