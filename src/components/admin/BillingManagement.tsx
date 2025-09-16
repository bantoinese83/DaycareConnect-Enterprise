'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Badge } from '@/components/ui/badge';
import { useNotifications } from '@/components/NotificationSystem';

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  max_employees: number | null;
  max_children: number | null;
  max_providers: number | null;
  features: string[];
  is_active: boolean;
}

interface Subscription {
  id: string;
  corporation_id: string;
  plan_id: string;
  status: string;
  current_period_start: string;
  current_period_end: string;
  trial_end: string | null;
  billing_cycle: 'monthly' | 'yearly';
  plan?: SubscriptionPlan;
}

interface Invoice {
  id: string;
  corporation_id: string;
  invoice_number: string;
  amount_due: number;
  amount_paid: number;
  tax_amount: number;
  status: string;
  due_date: string;
  paid_at: string | null;
  created_at: string;
}

export function BillingManagement() {
  const { profile } = useAuth();
  const { addNotification } = useNotifications();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [availablePlans, setAvailablePlans] = useState<SubscriptionPlan[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPlanSelector, setShowPlanSelector] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchBillingData();
  }, [profile]);

  const fetchBillingData = async () => {
    if (!profile?.corporation_id) return;

    try {
      setLoading(true);

      // Fetch current subscription
      const { data: subData, error: subError } = await supabase
        .from('subscriptions')
        .select(`
          *,
          plan:subscription_plans(*)
        `)
        .eq('corporation_id', profile.corporation_id)
        .eq('status', 'active')
        .single();

      if (subError && subError.code !== 'PGRST116') {
        console.error('Error fetching subscription:', subError);
      } else if (subData) {
        setSubscription(subData as any);
      }

      // Fetch available plans
      const { data: plansData, error: plansError } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('is_active', true)
        .order('price_monthly');

      if (plansError) throw plansError;
      setAvailablePlans((plansData || []) as any);

      // Fetch recent invoices
      const { data: invoicesData, error: invoicesError } = await supabase
        .from('invoices')
        .select('*')
        .eq('corporation_id', profile.corporation_id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (invoicesError) throw invoicesError;
      setInvoices((invoicesData || []) as any);

    } catch (error) {
      console.error('Error fetching billing data:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load billing information'
      });
    } finally {
      setLoading(false);
    }
  };

  const createSubscription = async (planId: string, billingCycle: 'monthly' | 'yearly') => {
    if (!profile?.corporation_id) return;

    try {
      const plan = availablePlans.find(p => p.id === planId);
      if (!plan) return;

      const startDate = new Date();
      const endDate = new Date();
      if (billingCycle === 'monthly') {
        endDate.setMonth(endDate.getMonth() + 1);
      } else {
        endDate.setFullYear(endDate.getFullYear() + 1);
      }

      const { data, error } = await supabase
        .from('subscriptions')
        .insert({
          corporation_id: profile.corporation_id,
          plan_id: planId,
          status: 'trialing',
          current_period_start: startDate.toISOString(),
          current_period_end: endDate.toISOString(),
          trial_end: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days trial
          billing_cycle: billingCycle
        })
        .select(`
          *,
          plan:subscription_plans(*)
        `)
        .single();

      if (error) throw error;

      setSubscription(data as any);
      setShowPlanSelector(false);
      
      addNotification({
        type: 'success',
        title: 'Subscription Created',
        message: 'Your subscription has been created with a 14-day free trial'
      });
    } catch (error) {
      console.error('Error creating subscription:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to create subscription'
      });
    }
  };

  const cancelSubscription = async () => {
    if (!subscription) return;

    try {
      const { error } = await supabase
        .from('subscriptions')
        .update({ status: 'cancelled' })
        .eq('id', subscription.id);

      if (error) throw error;

      setSubscription({ ...subscription, status: 'cancelled' });
      
      addNotification({
        type: 'success',
        title: 'Subscription Cancelled',
        message: 'Your subscription has been cancelled'
      });
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to cancel subscription'
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'trialing': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'past_due': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getInvoiceStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'void': return 'bg-red-100 text-red-800';
      case 'uncollectible': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className='space-y-6'>
      <div className='flex justify-between items-center'>
        <div>
          <h1 className='text-3xl font-bold'>Billing & Subscription</h1>
          <p className='text-gray-600 mt-2'>
            Manage your subscription, billing, and payment methods
          </p>
        </div>
        {!subscription && (
          <Button onClick={() => setShowPlanSelector(true)}>
            Choose Plan
          </Button>
        )}
      </div>

      {/* Current Subscription */}
      {subscription ? (
        <Card>
          <CardHeader>
            <div className='flex justify-between items-start'>
              <div>
                <CardTitle>Current Subscription</CardTitle>
                <CardDescription>
                  Your active subscription details
                </CardDescription>
              </div>
              <Badge className={getStatusColor(subscription.status)}>
                {subscription.status.toUpperCase()}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div>
                <h3 className='font-semibold text-lg'>{subscription.plan?.name}</h3>
                <p className='text-gray-600 mb-4'>{subscription.plan?.description}</p>
                
                <div className='space-y-2 text-sm'>
                  <div className='flex justify-between'>
                    <span>Billing Cycle:</span>
                    <span className='font-medium'>{subscription.billing_cycle}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span>Current Period:</span>
                    <span className='font-medium'>
                      {new Date(subscription.current_period_start).toLocaleDateString()} - {new Date(subscription.current_period_end).toLocaleDateString()}
                    </span>
                  </div>
                  {subscription.trial_end && (
                    <div className='flex justify-between'>
                      <span>Trial Ends:</span>
                      <span className='font-medium text-blue-600'>
                        {new Date(subscription.trial_end).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  <div className='flex justify-between'>
                    <span>Monthly Price:</span>
                    <span className='font-medium'>${subscription.plan?.price_monthly}/month</span>
                  </div>
                  <div className='flex justify-between'>
                    <span>Yearly Price:</span>
                    <span className='font-medium'>${subscription.plan?.price_yearly}/year</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className='font-medium mb-3'>Plan Features</h4>
                <ul className='space-y-2'>
                  {subscription.plan?.features.map((feature, index) => (
                    <li key={index} className='flex items-center text-sm'>
                      <span className='w-2 h-2 bg-green-500 rounded-full mr-2'></span>
                      {feature}
                    </li>
                  ))}
                </ul>
                
                <div className='mt-6 space-y-2'>
                  <Button variant='outline' className='w-full'>
                    Change Plan
                  </Button>
                  <Button 
                    variant='destructive' 
                    className='w-full'
                    onClick={() => {
                      if (confirm('Are you sure you want to cancel your subscription?')) {
                        cancelSubscription();
                      }
                    }}
                  >
                    Cancel Subscription
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className='p-8 text-center'>
            <h3 className='text-lg font-semibold mb-2'>No Active Subscription</h3>
            <p className='text-gray-600 mb-4'>
              Choose a subscription plan to get started with DaycareConnect Enterprise
            </p>
            <Button onClick={() => setShowPlanSelector(true)}>
              View Plans
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Recent Invoices */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Invoices</CardTitle>
          <CardDescription>
            Your billing history and invoice details
          </CardDescription>
        </CardHeader>
        <CardContent>
          {invoices.length > 0 ? (
            <div className='space-y-4'>
              {invoices.map((invoice) => (
                <div key={invoice.id} className='flex justify-between items-center p-4 border rounded-lg'>
                  <div>
                    <div className='font-medium'>{invoice.invoice_number}</div>
                    <div className='text-sm text-gray-600'>
                      Due: {new Date(invoice.due_date).toLocaleDateString()}
                    </div>
                  </div>
                  <div className='text-right'>
                    <div className='font-medium'>${invoice.amount_due.toFixed(2)}</div>
                    <Badge className={getInvoiceStatusColor(invoice.status)}>
                      {invoice.status.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className='text-gray-500 text-center py-4'>No invoices yet</p>
          )}
        </CardContent>
      </Card>

      {/* Plan Selector Modal */}
      {showPlanSelector && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <Card className='w-full max-w-4xl max-h-[90vh] overflow-y-auto'>
            <CardHeader>
              <div className='flex justify-between items-start'>
                <div>
                  <CardTitle>Choose Your Plan</CardTitle>
                  <CardDescription>
                    Select the plan that best fits your organization&apos;s needs
                  </CardDescription>
                </div>
                <Button variant='ghost' onClick={() => setShowPlanSelector(false)}>
                  ✕
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
                {availablePlans.map((plan) => (
                  <Card key={plan.id} className='border-2 hover:border-blue-500 transition-colors'>
                    <CardHeader>
                      <CardTitle>{plan.name}</CardTitle>
                      <CardDescription>{plan.description}</CardDescription>
                      <div className='text-3xl font-bold text-blue-600'>
                        ${plan.price_monthly}<span className='text-sm text-gray-500'>/month</span>
                      </div>
                      <div className='text-sm text-gray-500'>
                        ${plan.price_yearly}/year (Save {Math.round((1 - plan.price_yearly / (plan.price_monthly * 12)) * 100)}%)
                      </div>
                    </CardHeader>
                    <CardContent>
                      <ul className='space-y-2 mb-6'>
                        {plan.features.map((feature, index) => (
                          <li key={index} className='flex items-center text-sm'>
                            <span className='w-2 h-2 bg-green-500 rounded-full mr-2'></span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                      
                      {plan.max_employees && (
                        <div className='text-xs text-gray-500 mb-4'>
                          Up to {plan.max_employees} employees, {plan.max_children} children, {plan.max_providers} providers
                        </div>
                      )}
                      
                      <div className='space-y-2'>
                        <Button 
                          className='w-full'
                          onClick={() => createSubscription(plan.id, 'monthly')}
                        >
                          Start Monthly
                        </Button>
                        <Button 
                          variant='outline'
                          className='w-full'
                          onClick={() => createSubscription(plan.id, 'yearly')}
                        >
                          Start Yearly
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
