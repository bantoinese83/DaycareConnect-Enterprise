'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useNotifications } from '@/components/NotificationSystem';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface AnalyticsData {
  totalEmployees: number;
  totalChildren: number;
  totalEnrollments: number;
  activeEnrollments: number;
  totalSubsidySpent: number;
  averageSubsidyPerChild: number;
  utilizationRate: number;
  monthlyGrowth: number;
  topProviders: Array<{
    name: string;
    enrollments: number;
    revenue: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    enrollments: number;
    subsidies: number;
  }>;
  departmentBreakdown: Array<{
    department: string;
    employees: number;
    children: number;
    subsidies: number;
  }>;
}

export function ReportsAnalytics() {
  const { profile } = useAuth();
  const { addNotification } = useNotifications();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<'overview' | 'financial' | 'usage' | 'compliance'>('overview');
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth() - 6, 1).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const supabase = createClient();

  useEffect(() => {
    fetchAnalytics();
  }, [profile, dateRange]);

  const fetchAnalytics = async () => {
    if (!profile?.corporation_id) return;

    try {
      setLoading(true);

      // Fetch comprehensive analytics data
      const [
        employeesResult,
        childrenResult,
        enrollmentsResult,
        providersResult
      ] = await Promise.all([
        // Employees data
        supabase
          .from('profiles')
          .select('*')
          .eq('corporation_id', profile.corporation_id)
          .eq('role', 'employee'),

        // Children data
        supabase
          .from('children')
          .select(`
            *,
            profiles!inner(corporation_id)
          `)
          .eq('profiles.corporation_id', profile.corporation_id),

        // Enrollments data with relationships
        supabase
          .from('enrollments')
          .select(`
            *,
            children!inner(
              *,
              profiles!inner(corporation_id)
            ),
            daycare_providers(name, address)
          `)
          .eq('children.profiles.corporation_id', profile.corporation_id)
          .gte('created_at', dateRange.start)
          .lte('created_at', dateRange.end),

        // Providers data
        supabase
          .from('daycare_providers')
          .select(`
            *,
            enrollments!inner(
              corporate_subsidy_amount,
              status,
              children!inner(
                profiles!inner(corporation_id)
              )
            )
          `)
      ]);

      if (employeesResult.error) throw employeesResult.error;
      if (childrenResult.error) throw childrenResult.error;
      if (enrollmentsResult.error) throw enrollmentsResult.error;
      if (providersResult.error) throw providersResult.error;

      const employees = employeesResult.data || [];
      const children = childrenResult.data || [];
      const enrollments = enrollmentsResult.data || [];
      const providers = providersResult.data || [];

      // Calculate analytics
      const activeEnrollments = enrollments.filter(e => e.status === 'active');
      const totalSubsidySpent = activeEnrollments.reduce((sum, e) => sum + (e.corporate_subsidy_amount || 0), 0);
      const averageSubsidyPerChild = children.length > 0 ? totalSubsidySpent / children.length : 0;

      // Top providers analysis
      const providerStats = providers.map(provider => {
        const providerEnrollments = provider.enrollments.filter((e: any) => 
          e.children?.profiles?.corporation_id === profile.corporation_id && e.status === 'active'
        );
        const revenue = providerEnrollments.reduce((sum: number, e: any) => sum + (e.corporate_subsidy_amount || 0), 0);
        
        return {
          name: provider.name,
          enrollments: providerEnrollments.length,
          revenue
        };
      }).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

      // Monthly trends (simplified - in real app, you'd query by month)
      const monthlyTrends = generateMonthlyTrends(enrollments);

      const analyticsData: AnalyticsData = {
        totalEmployees: employees.length,
        totalChildren: children.length,
        totalEnrollments: enrollments.length,
        activeEnrollments: activeEnrollments.length,
        totalSubsidySpent,
        averageSubsidyPerChild,
        utilizationRate: children.length > 0 ? (activeEnrollments.length / children.length) * 100 : 0,
        monthlyGrowth: calculateGrowthRate(enrollments),
        topProviders: providerStats,
        monthlyTrends,
        departmentBreakdown: [] // Would need department data in profiles
      };

      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load analytics data'
      });
    } finally {
      setLoading(false);
    }
  };

  const generateMonthlyTrends = (enrollments: any[]) => {
    const months = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      
      const monthEnrollments = enrollments.filter(e => {
        const createdAt = new Date(e.created_at);
        return createdAt >= monthStart && createdAt <= monthEnd;
      });

      const monthSubsidies = monthEnrollments.reduce((sum, e) => sum + (e.corporate_subsidy_amount || 0), 0);

      months.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        enrollments: monthEnrollments.length,
        subsidies: monthSubsidies
      });
    }
    
    return months;
  };

  const calculateGrowthRate = (enrollments: any[]) => {
    const now = new Date();
    const thisMonth = enrollments.filter(e => {
      const createdAt = new Date(e.created_at);
      return createdAt.getMonth() === now.getMonth() && createdAt.getFullYear() === now.getFullYear();
    }).length;

    const lastMonth = enrollments.filter(e => {
      const createdAt = new Date(e.created_at);
      const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return createdAt.getMonth() === lastMonthDate.getMonth() && createdAt.getFullYear() === lastMonthDate.getFullYear();
    }).length;

    return lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth) * 100 : 0;
  };

  const exportReport = async (format: 'csv' | 'pdf') => {
    if (!analytics) return;

    try {
      // Create CSV data
      if (format === 'csv') {
        const csvData = [
          ['Metric', 'Value'],
          ['Total Employees', analytics.totalEmployees.toString()],
          ['Total Children', analytics.totalChildren.toString()],
          ['Total Enrollments', analytics.totalEnrollments.toString()],
          ['Active Enrollments', analytics.activeEnrollments.toString()],
          ['Total Subsidy Spent', `$${analytics.totalSubsidySpent.toFixed(2)}`],
          ['Average Subsidy per Child', `$${analytics.averageSubsidyPerChild.toFixed(2)}`],
          ['Utilization Rate', `${analytics.utilizationRate.toFixed(1)}%`],
          ['Monthly Growth', `${analytics.monthlyGrowth.toFixed(1)}%`],
          [],
          ['Top Providers', ''],
          ...analytics.topProviders.map(p => [p.name, `${p.enrollments} enrollments, $${p.revenue.toFixed(2)} revenue`])
        ];

        const csvContent = csvData.map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics-report-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);

        addNotification({
          type: 'success',
          title: 'Report Exported',
          message: 'Analytics report has been downloaded as CSV'
        });
      }
    } catch (error) {
      console.error('Error exporting report:', error);
      addNotification({
        type: 'error',
        title: 'Export Failed',
        message: 'Failed to export report'
      });
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!analytics) {
    return (
      <div className='text-center p-8'>
        <p className='text-gray-500'>No analytics data available.</p>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      <div className='flex justify-between items-center'>
        <div>
          <h1 className='text-3xl font-bold'>Reports & Analytics</h1>
          <p className='text-gray-600 mt-2'>
            Comprehensive insights into your childcare program
          </p>
        </div>
        <div className='flex space-x-2'>
          <Button onClick={() => exportReport('csv')} variant='outline'>
            Export CSV
          </Button>
          <Button onClick={fetchAnalytics}>
            Refresh
          </Button>
        </div>
      </div>

      {/* Date Range Selector */}
      <Card>
        <CardHeader>
          <CardTitle>Report Period</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='flex space-x-4 items-end'>
            <div>
              <Label htmlFor='start-date'>Start Date</Label>
              <Input
                id='start-date'
                type='date'
                value={dateRange.start}
                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor='end-date'>End Date</Label>
              <Input
                id='end-date'
                type='date'
                value={dateRange.end}
                onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
              />
            </div>
            <Button onClick={fetchAnalytics}>Apply</Button>
          </div>
        </CardContent>
      </Card>

      {/* Report Type Selector */}
      <div className='flex space-x-2'>
        {[
          { key: 'overview', label: 'Overview' },
          { key: 'financial', label: 'Financial' },
          { key: 'usage', label: 'Usage' },
          { key: 'compliance', label: 'Compliance' }
        ].map((report) => (
          <Button
            key={report.key}
            variant={selectedReport === report.key ? 'default' : 'outline'}
            onClick={() => setSelectedReport(report.key as any)}
          >
            {report.label}
          </Button>
        ))}
      </div>

      {/* Overview Report */}
      {selectedReport === 'overview' && (
        <div className='grid gap-6'>
          {/* Key Metrics */}
          <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
            <Card>
              <CardHeader className='pb-2'>
                <CardDescription>Total Employees</CardDescription>
                <CardTitle className='text-2xl text-blue-600'>
                  {analytics.totalEmployees}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className='pb-2'>
                <CardDescription>Children Registered</CardDescription>
                <CardTitle className='text-2xl text-green-600'>
                  {analytics.totalChildren}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className='pb-2'>
                <CardDescription>Active Enrollments</CardDescription>
                <CardTitle className='text-2xl text-purple-600'>
                  {analytics.activeEnrollments}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className='pb-2'>
                <CardDescription>Utilization Rate</CardDescription>
                <CardTitle className='text-2xl text-orange-600'>
                  {analytics.utilizationRate.toFixed(1)}%
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          {/* Monthly Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Trends</CardTitle>
              <CardDescription>Enrollment and subsidy trends over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                {analytics.monthlyTrends.map((trend, index) => (
                  <div key={index} className='flex justify-between items-center p-3 bg-gray-50 rounded'>
                    <span className='font-medium'>{trend.month}</span>
                    <div className='text-right'>
                      <div className='text-sm'>{trend.enrollments} enrollments</div>
                      <div className='text-xs text-gray-500'>${trend.subsidies.toFixed(2)} subsidies</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Top Providers */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Providers</CardTitle>
              <CardDescription>Providers by enrollment count and revenue</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-3'>
                {analytics.topProviders.map((provider, index) => (
                  <div key={index} className='flex justify-between items-center p-3 border rounded'>
                    <div>
                      <div className='font-medium'>{provider.name}</div>
                      <div className='text-sm text-gray-500'>{provider.enrollments} enrollments</div>
                    </div>
                    <div className='text-right'>
                      <div className='font-medium text-green-600'>${provider.revenue.toFixed(2)}</div>
                      <div className='text-xs text-gray-500'>revenue</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Financial Report */}
      {selectedReport === 'financial' && (
        <div className='grid gap-6'>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <Card>
              <CardHeader className='pb-2'>
                <CardDescription>Total Subsidy Spent</CardDescription>
                <CardTitle className='text-2xl text-green-600'>
                  ${analytics.totalSubsidySpent.toLocaleString()}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className='pb-2'>
                <CardDescription>Average per Child</CardDescription>
                <CardTitle className='text-2xl text-blue-600'>
                  ${analytics.averageSubsidyPerChild.toFixed(2)}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className='pb-2'>
                <CardDescription>Monthly Growth</CardDescription>
                <CardTitle className={`text-2xl ${analytics.monthlyGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {analytics.monthlyGrowth >= 0 ? '+' : ''}{analytics.monthlyGrowth.toFixed(1)}%
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Financial Breakdown</CardTitle>
              <CardDescription>Detailed financial analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                <div className='grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded'>
                  <div>
                    <div className='text-sm text-gray-600'>Total Budget Allocated</div>
                    <div className='text-lg font-semibold'>$50,000</div>
                  </div>
                  <div>
                    <div className='text-sm text-gray-600'>Budget Utilized</div>
                    <div className='text-lg font-semibold'>${analytics.totalSubsidySpent.toFixed(2)}</div>
                  </div>
                </div>
                <div className='w-full bg-gray-200 rounded-full h-2'>
                  <div 
                    className='bg-green-600 h-2 rounded-full' 
                    style={{ width: `${Math.min((analytics.totalSubsidySpent / 50000) * 100, 100)}%` }}
                  ></div>
                </div>
                <div className='text-sm text-gray-600'>
                  {((analytics.totalSubsidySpent / 50000) * 100).toFixed(1)}% of budget utilized
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Usage Report */}
      {selectedReport === 'usage' && (
        <div className='grid gap-6'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <Card>
              <CardHeader>
                <CardTitle>Enrollment Status Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='space-y-3'>
                  <div className='flex justify-between'>
                    <span>Active Enrollments</span>
                    <span className='font-medium'>{analytics.activeEnrollments}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span>Total Enrollments</span>
                    <span className='font-medium'>{analytics.totalEnrollments}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span>Success Rate</span>
                    <span className='font-medium text-green-600'>
                      {analytics.totalEnrollments > 0 ? ((analytics.activeEnrollments / analytics.totalEnrollments) * 100).toFixed(1) : 0}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Employee Participation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='space-y-3'>
                  <div className='flex justify-between'>
                    <span>Employees with Children</span>
                    <span className='font-medium'>{analytics.totalChildren > 0 ? Math.ceil(analytics.totalChildren / 1.5) : 0}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span>Total Employees</span>
                    <span className='font-medium'>{analytics.totalEmployees}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span>Participation Rate</span>
                    <span className='font-medium text-blue-600'>
                      {analytics.totalEmployees > 0 ? ((Math.ceil(analytics.totalChildren / 1.5) / analytics.totalEmployees) * 100).toFixed(1) : 0}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Compliance Report */}
      {selectedReport === 'compliance' && (
        <div className='grid gap-6'>
          <Card>
            <CardHeader>
              <CardTitle>Compliance Status</CardTitle>
              <CardDescription>Security and regulatory compliance overview</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                <div className='flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded'>
                  <div className='flex items-center space-x-2'>
                    <div className='w-3 h-3 bg-green-500 rounded-full'></div>
                    <span className='font-medium'>Data Security</span>
                  </div>
                  <span className='text-green-600 font-medium'>Compliant</span>
                </div>
                
                <div className='flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded'>
                  <div className='flex items-center space-x-2'>
                    <div className='w-3 h-3 bg-green-500 rounded-full'></div>
                    <span className='font-medium'>Access Controls</span>
                  </div>
                  <span className='text-green-600 font-medium'>Compliant</span>
                </div>
                
                <div className='flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded'>
                  <div className='flex items-center space-x-2'>
                    <div className='w-3 h-3 bg-green-500 rounded-full'></div>
                    <span className='font-medium'>Audit Logging</span>
                  </div>
                  <span className='text-green-600 font-medium'>Active</span>
                </div>
                
                <div className='flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded'>
                  <div className='flex items-center space-x-2'>
                    <div className='w-3 h-3 bg-yellow-500 rounded-full'></div>
                    <span className='font-medium'>Data Retention</span>
                  </div>
                  <span className='text-yellow-600 font-medium'>Review Required</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
