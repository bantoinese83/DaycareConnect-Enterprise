'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { HandDrawnIcons, HandDrawnDecorations } from '@/components/ui/hand-drawn-icons';

interface DashboardStats {
  totalEmployees: number;
  totalChildren: number;
  totalEnrollments: number;
  activeEnrollments: number;
  totalSubsidyPrograms: number;
  totalSubsidyAmount: number;
  pendingEnrollments: number;
}

export function AdminDashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetchDashboardStats = async () => {
      if (!profile?.corporation_id) return;

      try {
        setLoading(true);

        // Fetch employees count
        const { count: employeeCount } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('corporation_id', profile.corporation_id);

        // Fetch children count
        const { count: childrenCount } = await supabase
          .from('children')
          .select('*, profiles!inner(*)', { count: 'exact', head: true })
          .eq('profiles.corporation_id', profile.corporation_id);

        // Fetch enrollments
        const { data: enrollments, count: enrollmentCount } = await supabase
          .from('enrollments')
          .select(`
            *,
            children!inner(
              *,
              profiles!inner(*)
            )
          `, { count: 'exact' })
          .eq('children.profiles.corporation_id', profile.corporation_id);

        // Calculate active and pending enrollments
        const activeEnrollments = enrollments?.filter(e => e.status === 'active').length || 0;
        const pendingEnrollments = enrollments?.filter(e => e.status === 'pending').length || 0;

        // Fetch subsidy programs
        const { data: subsidyPrograms, count: subsidyCount } = await supabase
          .from('subsidy_programs')
          .select('*', { count: 'exact' })
          .eq('corporation_id', profile.corporation_id);

        // Calculate total subsidy amount
        const totalSubsidyAmount = enrollments?.reduce((total, enrollment) => {
          return total + (enrollment.corporate_subsidy_amount || 0);
        }, 0) || 0;

        setStats({
          totalEmployees: employeeCount || 0,
          totalChildren: childrenCount || 0,
          totalEnrollments: enrollmentCount || 0,
          activeEnrollments,
          totalSubsidyPrograms: subsidyCount || 0,
          totalSubsidyAmount,
          pendingEnrollments,
        });
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        setError('Failed to load dashboard statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, [profile, supabase]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <div className='text-red-500 text-center p-8'>{error}</div>;
  }

  if (!stats) {
    return <div className='text-center p-8'>No data available</div>;
  }

  const statCards = [
    {
      title: 'Total Employees',
      value: stats.totalEmployees,
      description: 'Active employee accounts',
      color: 'text-primary',
      icon: HandDrawnIcons.User,
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Children Registered',
      value: stats.totalChildren,
      description: 'Employee children profiles',
      color: 'text-secondary',
      icon: HandDrawnIcons.Child,
      bgColor: 'bg-secondary/10',
    },
    {
      title: 'Total Enrollments',
      value: stats.totalEnrollments,
      description: 'All enrollment applications',
      color: 'text-accent',
      icon: HandDrawnIcons.Document,
      bgColor: 'bg-accent/10',
    },
    {
      title: 'Active Enrollments',
      value: stats.activeEnrollments,
      description: 'Currently active enrollments',
      color: 'text-green-600',
      icon: HandDrawnIcons.Check,
      bgColor: 'bg-green-50',
    },
    {
      title: 'Pending Enrollments',
      value: stats.pendingEnrollments,
      description: 'Awaiting approval',
      color: 'text-orange-600',
      icon: HandDrawnIcons.Calendar,
      bgColor: 'bg-orange-50',
    },
    {
      title: 'Subsidy Programs',
      value: stats.totalSubsidyPrograms,
      description: 'Available benefit programs',
      color: 'text-purple-600',
      icon: HandDrawnIcons.Star,
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Total Subsidies',
      value: `$${stats.totalSubsidyAmount.toLocaleString()}`,
      description: 'Corporate subsidies provided',
      color: 'text-green-600',
      icon: HandDrawnIcons.Money,
      bgColor: 'bg-green-50',
    },
  ];

  const quickActions = [
    {
      title: 'Manage Employees',
      description: 'View and manage employee accounts',
      href: '/dashboard/admin/employees',
      color: 'hover:bg-primary/10',
      icon: HandDrawnIcons.User,
      iconColor: 'text-primary',
    },
    {
      title: 'Manage Providers',
      description: 'Manage daycare provider partnerships',
      href: '/dashboard/admin/providers',
      color: 'hover:bg-secondary/10',
      icon: HandDrawnIcons.Daycare,
      iconColor: 'text-secondary',
    },
    {
      title: 'Review Enrollments',
      description: 'Approve or manage enrollment requests',
      href: '/dashboard/enrollments',
      color: 'hover:bg-accent/10',
      icon: HandDrawnIcons.Document,
      iconColor: 'text-accent',
    },
    {
      title: 'Subsidy Programs',
      description: 'Create and manage benefit programs',
      href: '/dashboard/subsidy-programs',
      color: 'hover:bg-purple-100',
      icon: HandDrawnIcons.Star,
      iconColor: 'text-purple-600',
    },
    {
      title: 'Billing & Payments',
      description: 'Manage subscription and billing',
      href: '/dashboard/admin/billing',
      color: 'hover:bg-green-100',
      icon: HandDrawnIcons.Money,
      iconColor: 'text-green-600',
    },
    {
      title: 'Reports & Analytics',
      description: 'View usage and financial reports',
      href: '/dashboard/admin/reports',
      color: 'hover:bg-indigo-100',
      icon: HandDrawnIcons.Document,
      iconColor: 'text-indigo-600',
    },
    {
      title: 'Data Management',
      description: 'Export, import, and manage data',
      href: '/dashboard/admin/data',
      color: 'hover:bg-cyan-100',
      icon: HandDrawnIcons.Document,
      iconColor: 'text-cyan-600',
    },
    {
      title: 'Security & Compliance',
      description: 'Manage security settings and audit logs',
      href: '/dashboard/admin/security',
      color: 'hover:bg-red-100',
      icon: HandDrawnIcons.Settings,
      iconColor: 'text-red-600',
    },
    {
      title: 'System Configuration',
      description: 'Manage system settings and features',
      href: '/dashboard/admin/system',
      color: 'hover:bg-violet-100',
      icon: HandDrawnIcons.Settings,
      iconColor: 'text-violet-600',
    },
    {
      title: 'Corporation Settings',
      description: 'Configure organization settings',
      href: '/dashboard/admin/settings',
      color: 'hover:bg-gray-100',
      icon: HandDrawnIcons.Settings,
      iconColor: 'text-gray-600',
    },
  ];

  return (
    <div className='space-y-8 relative'>
      {/* Background decorative elements */}
      <div className='absolute top-0 right-10 text-accent/10 animate-wiggle'>
        <HandDrawnDecorations.Sparkles size={60} />
      </div>
      <div className='absolute top-40 left-5 text-secondary/10 animate-organic-pulse'>
        <HandDrawnDecorations.Sparkles size={40} />
      </div>

      <div className='relative z-10'>
        <h1 className='text-4xl font-handwritten font-bold text-foreground mb-2 relative inline-block'>
          Admin Dashboard
          <div className='absolute -bottom-1 left-0 right-0'>
            <HandDrawnDecorations.Underline width={250} className='text-primary/60' />
          </div>
        </h1>
        <p className='font-casual text-muted-foreground text-lg leading-relaxed flex items-center gap-2'>
          <HandDrawnIcons.Heart size={20} className='text-accent' />
          Overview of your organization&apos;s childcare program
          <HandDrawnIcons.Child size={20} className='text-secondary animate-wiggle' />
        </p>
      </div>

      {/* Statistics Cards */}
      <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-4 relative z-10'>
        {statCards.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <Card key={index} className='hover-organic group'>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
                <CardTitle className='text-sm font-casual text-muted-foreground'>
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-2xl ${stat.bgColor} group-hover:scale-110 transition-transform`}>
                  <IconComponent size={20} className={stat.color} />
                </div>
              </CardHeader>
              <CardContent>
                <div className={`text-3xl font-handwritten font-bold ${stat.color} mb-1`}>
                  {stat.value}
                </div>
                <p className='text-sm font-casual text-muted-foreground'>
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className='relative z-10'>
        <h2 className='text-3xl font-handwritten font-bold text-foreground mb-6 relative inline-block'>
          Quick Actions
          <div className='absolute -bottom-1 left-0 right-0'>
            <HandDrawnDecorations.Underline width={180} className='text-accent/60' />
          </div>
        </h2>
        <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {quickActions.map((action, index) => {
            const IconComponent = action.icon;
            return (
              <Link key={index} href={action.href}>
                <Card className={`transition-all duration-300 cursor-pointer hover-organic ${action.color} group`}>
                  <CardHeader>
                    <div className='flex items-center gap-3 mb-2'>
                      <div className='p-2 rounded-2xl bg-background/50'>
                        <IconComponent size={24} className={`${action.iconColor} group-hover:animate-wiggle`} />
                      </div>
                      <CardTitle className='text-xl font-handwritten'>{action.title}</CardTitle>
                    </div>
                    <CardDescription className='font-casual'>{action.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <Card className='relative z-10'>
        <CardHeader>
          <div className='flex items-center gap-3'>
            <div className='p-2 rounded-2xl bg-primary/10'>
              <HandDrawnIcons.Bell size={24} className='text-primary' />
            </div>
            <div>
              <CardTitle className='font-handwritten text-2xl'>Recent Activity</CardTitle>
              <CardDescription className='font-casual'>
                Latest enrollment requests and system updates
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className='text-center p-8 bg-gradient-to-br from-accent/10 to-secondary/10 rounded-2xl border-2 border-dashed border-accent/30'>
            <HandDrawnIcons.Calendar size={48} className='text-accent/60 mx-auto mb-4 animate-organic-pulse' />
            <p className='font-casual text-muted-foreground text-lg mb-2'>
              Activity feed coming soon...
            </p>
            <p className='font-casual text-muted-foreground/70 text-sm'>
              We&apos;re working on bringing you real-time updates! 🚀
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
