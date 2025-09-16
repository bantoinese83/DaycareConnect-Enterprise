'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useNotifications } from '@/components/NotificationSystem';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  component: React.ComponentType<any>;
}

export function OnboardingFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, profile, loading: authLoading } = useAuth();
  const { addNotification } = useNotifications();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [onboardingData, setOnboardingData] = useState<any>({});
  const supabase = createClient();

  // Determine onboarding steps based on user role
  const getOnboardingSteps = (): OnboardingStep[] => {
    const role = searchParams.get('role') || profile?.role;
    
    const commonSteps = [
      {
        id: 'welcome',
        title: 'Welcome to DaycareConnect',
        description: 'Let\'s get you set up with everything you need',
        component: WelcomeStep
      }
    ];

    switch (role) {
      case 'corporate_admin':
        return [
          ...commonSteps,
          {
            id: 'company_info',
            title: 'Company Information',
            description: 'Tell us about your organization',
            component: CompanyInfoStep
          },
          {
            id: 'subsidy_setup',
            title: 'Subsidy Programs',
            description: 'Set up your childcare benefit programs',
            component: SubsidySetupStep
          },
          {
            id: 'provider_selection',
            title: 'Provider Network',
            description: 'Choose your preferred daycare providers',
            component: ProviderSelectionStep
          },
          {
            id: 'complete',
            title: 'All Set!',
            description: 'Your organization is ready to go',
            component: CompleteStep
          }
        ];
      
      case 'employee':
        return [
          ...commonSteps,
          {
            id: 'profile_setup',
            title: 'Complete Your Profile',
            description: 'Add your personal information',
            component: ProfileSetupStep
          },
          {
            id: 'child_info',
            title: 'Add Your Children',
            description: 'Register your children for daycare services',
            component: ChildInfoStep
          },
          {
            id: 'provider_browse',
            title: 'Explore Providers',
            description: 'Browse available daycare providers',
            component: ProviderBrowseStep
          },
          {
            id: 'complete',
            title: 'Welcome Aboard!',
            description: 'You\'re ready to start using DaycareConnect',
            component: CompleteStep
          }
        ];
      
      case 'provider_admin':
        return [
          ...commonSteps,
          {
            id: 'provider_setup',
            title: 'Provider Information',
            description: 'Set up your daycare facility details',
            component: ProviderSetupStep
          },
          {
            id: 'capacity_setup',
            title: 'Capacity & Scheduling',
            description: 'Configure your availability and capacity',
            component: CapacitySetupStep
          },
          {
            id: 'complete',
            title: 'Ready for Enrollments!',
            description: 'Your daycare is now listed and ready',
            component: CompleteStep
          }
        ];
      
      default:
        return commonSteps;
    }
  };

  const steps = getOnboardingSteps();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirectTo=/onboarding');
    }
  }, [user, authLoading, router]);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const completeOnboarding = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);

      // Mark onboarding as complete
      await supabase
        .from('profiles')
        .update({ onboarding_completed: true })
        .eq('id', user.id);

      addNotification({
        type: 'success',
        title: 'Onboarding Complete!',
        message: 'Welcome to DaycareConnect!'
      });

      // Redirect to appropriate dashboard
      const dashboardUrl = profile?.role === 'corporate_admin' ? '/dashboard/admin' :
                          profile?.role === 'provider_admin' ? '/dashboard/provider' :
                          '/dashboard/children';
      
      router.push(dashboardUrl);
    } catch (error) {
      console.error('Error completing onboarding:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to complete onboarding'
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return null;
  }

  const CurrentStepComponent = steps[currentStep]?.component;

  return (
    <div className='container mx-auto py-8 px-4'>
      <div className='max-w-2xl mx-auto'>
        {/* Progress Bar */}
        <div className='mb-8'>
          <div className='flex justify-between text-sm text-gray-600 mb-2'>
            <span>Step {currentStep + 1} of {steps.length}</span>
            <span>{Math.round(((currentStep + 1) / steps.length) * 100)}% Complete</span>
          </div>
          <div className='w-full bg-gray-200 rounded-full h-2'>
            <div 
              className='bg-blue-600 h-2 rounded-full transition-all duration-300'
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Current Step */}
        <Card>
          <CardHeader className='text-center'>
            <CardTitle className='text-2xl'>{steps[currentStep]?.title}</CardTitle>
            <CardDescription className='text-lg'>
              {steps[currentStep]?.description}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {CurrentStepComponent && (
              <CurrentStepComponent
                data={onboardingData}
                setData={setOnboardingData}
                onNext={nextStep}
                onPrev={prevStep}
                onComplete={completeOnboarding}
                isFirst={currentStep === 0}
                isLast={currentStep === steps.length - 1}
                loading={loading}
              />
            )}
          </CardContent>
        </Card>

        {/* Step Navigation */}
        <div className='flex justify-between mt-6'>
          <Button
            variant='outline'
            onClick={prevStep}
            disabled={currentStep === 0}
          >
            Previous
          </Button>
          
          {currentStep === steps.length - 1 ? (
            <Button onClick={completeOnboarding} disabled={loading}>
              {loading ? 'Completing...' : 'Complete Setup'}
            </Button>
          ) : (
            <Button onClick={nextStep}>
              Next
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// Individual Step Components
function WelcomeStep({ onNext }: any) {
  return (
    <div className='text-center space-y-6'>
      <div className='text-6xl'>🎉</div>
      <div>
        <h3 className='text-xl font-semibold mb-2'>Welcome to DaycareConnect!</h3>
        <p className='text-gray-600'>
          We&apos;ll help you get set up in just a few minutes. Let&apos;s start by gathering some basic information.
        </p>
      </div>
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4 text-sm'>
        <div className='p-4 bg-blue-50 rounded-lg'>
          <div className='text-blue-600 text-2xl mb-2'>👥</div>
          <h4 className='font-medium'>Employee Management</h4>
          <p className='text-gray-600'>Manage your team and their childcare needs</p>
        </div>
        <div className='p-4 bg-green-50 rounded-lg'>
          <div className='text-green-600 text-2xl mb-2'>🏫</div>
          <h4 className='font-medium'>Provider Network</h4>
          <p className='text-gray-600'>Connect with quality daycare providers</p>
        </div>
        <div className='p-4 bg-purple-50 rounded-lg'>
          <div className='text-purple-600 text-2xl mb-2'>💰</div>
          <h4 className='font-medium'>Subsidy Programs</h4>
          <p className='text-gray-600'>Flexible childcare benefit programs</p>
        </div>
      </div>
    </div>
  );
}

function CompanyInfoStep({ data, setData }: any) {
  const [companyData, setCompanyData] = useState({
    name: data.companyName || '',
    billing_email: data.billingEmail || '',
    employee_count: data.employeeCount || '',
    industry: data.industry || ''
  });

  const handleChange = (field: string, value: string) => {
    const updated = { ...companyData, [field]: value };
    setCompanyData(updated);
    setData({ ...data, ...updated });
  };

  return (
    <div className='space-y-4'>
      <div>
        <Label htmlFor='company_name'>Company Name</Label>
        <Input
          id='company_name'
          value={companyData.name}
          onChange={(e) => handleChange('name', e.target.value)}
          placeholder='Enter your company name'
        />
      </div>
      
      <div>
        <Label htmlFor='billing_email'>Billing Email</Label>
        <Input
          id='billing_email'
          type='email'
          value={companyData.billing_email}
          onChange={(e) => handleChange('billing_email', e.target.value)}
          placeholder='billing@company.com'
        />
      </div>
      
      <div>
        <Label htmlFor='employee_count'>Number of Employees</Label>
        <select
          id='employee_count'
          value={companyData.employee_count}
          onChange={(e) => handleChange('employee_count', e.target.value)}
          className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
        >
          <option value=''>Select employee count</option>
          <option value='1-10'>1-10</option>
          <option value='11-50'>11-50</option>
          <option value='51-200'>51-200</option>
          <option value='201-500'>201-500</option>
          <option value='500+'>500+</option>
        </select>
      </div>
      
      <div>
        <Label htmlFor='industry'>Industry</Label>
        <Input
          id='industry'
          value={companyData.industry}
          onChange={(e) => handleChange('industry', e.target.value)}
          placeholder='e.g., Technology, Healthcare, Finance'
        />
      </div>
    </div>
  );
}

function SubsidySetupStep({ data, setData }: any) {
  const [subsidyData, setSubsidyData] = useState({
    program_name: data.programName || 'Childcare Assistance Program',
    subsidy_type: data.subsidyType || 'percentage',
    amount: data.amount || 50,
    max_benefit: data.maxBenefit || 500
  });

  const handleChange = (field: string, value: any) => {
    const updated = { ...subsidyData, [field]: value };
    setSubsidyData(updated);
    setData({ ...data, ...updated });
  };

  return (
    <div className='space-y-4'>
      <div>
        <Label htmlFor='program_name'>Program Name</Label>
        <Input
          id='program_name'
          value={subsidyData.program_name}
          onChange={(e) => handleChange('program_name', e.target.value)}
        />
      </div>
      
      <div>
        <Label htmlFor='subsidy_type'>Subsidy Type</Label>
        <select
          id='subsidy_type'
          value={subsidyData.subsidy_type}
          onChange={(e) => handleChange('subsidy_type', e.target.value)}
          className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
        >
          <option value='percentage'>Percentage of Cost</option>
          <option value='flat_rate'>Flat Monthly Amount</option>
          <option value='tiered'>Tiered by Income</option>
        </select>
      </div>
      
      <div>
        <Label htmlFor='amount'>
          {subsidyData.subsidy_type === 'percentage' ? 'Percentage (%)' : 'Monthly Amount ($)'}
        </Label>
        <Input
          id='amount'
          type='number'
          value={subsidyData.amount}
          onChange={(e) => handleChange('amount', parseFloat(e.target.value) || 0)}
        />
      </div>
      
      <div>
        <Label htmlFor='max_benefit'>Maximum Monthly Benefit ($)</Label>
        <Input
          id='max_benefit'
          type='number'
          value={subsidyData.max_benefit}
          onChange={(e) => handleChange('max_benefit', parseFloat(e.target.value) || 0)}
        />
      </div>
    </div>
  );
}

function ProviderSelectionStep() {
  return (
    <div className='text-center space-y-6'>
      <div className='text-4xl'>🏫</div>
      <div>
        <h3 className='text-xl font-semibold mb-2'>Provider Network</h3>
        <p className='text-gray-600 mb-4'>
          We&apos;ll help you connect with quality daycare providers in your area. You can add providers now or do this later from your dashboard.
        </p>
        <div className='p-4 bg-blue-50 rounded-lg text-left'>
          <h4 className='font-medium mb-2'>What&apos;s Next?</h4>
          <ul className='text-sm text-gray-600 space-y-1'>
            <li>• Browse our network of verified providers</li>
            <li>• Review provider ratings and reviews</li>
            <li>• Contact providers directly through our platform</li>
            <li>• Set up enrollment preferences</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function ProfileSetupStep({ data, setData }: any) {
  const { profile } = useAuth();
  const [profileData, setProfileData] = useState({
    first_name: data.firstName || profile?.first_name || '',
    last_name: data.lastName || profile?.last_name || '',
    phone: data.phone || '',
    department: data.department || ''
  });

  const handleChange = (field: string, value: string) => {
    const updated = { ...profileData, [field]: value };
    setProfileData(updated);
    setData({ ...data, ...updated });
  };

  return (
    <div className='space-y-4'>
      <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
        <div>
          <Label htmlFor='first_name'>First Name</Label>
          <Input
            id='first_name'
            value={profileData.first_name}
            onChange={(e) => handleChange('first_name', e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor='last_name'>Last Name</Label>
          <Input
            id='last_name'
            value={profileData.last_name}
            onChange={(e) => handleChange('last_name', e.target.value)}
          />
        </div>
      </div>
      
      <div>
        <Label htmlFor='phone'>Phone Number</Label>
        <Input
          id='phone'
          type='tel'
          value={profileData.phone}
          onChange={(e) => handleChange('phone', e.target.value)}
          placeholder='(555) 123-4567'
        />
      </div>
      
      <div>
        <Label htmlFor='department'>Department</Label>
        <Input
          id='department'
          value={profileData.department}
          onChange={(e) => handleChange('department', e.target.value)}
          placeholder='e.g., Engineering, Marketing, HR'
        />
      </div>
    </div>
  );
}

function ChildInfoStep() {
  return (
    <div className='text-center space-y-6'>
      <div className='text-4xl'>👶</div>
      <div>
        <h3 className='text-xl font-semibold mb-2'>Add Your Children</h3>
        <p className='text-gray-600 mb-4'>
          You can add your children&apos;s information now to get started, or do this later from your dashboard.
        </p>
        <div className='p-4 bg-green-50 rounded-lg text-left'>
          <h4 className='font-medium mb-2'>Child Information Includes:</h4>
          <ul className='text-sm text-gray-600 space-y-1'>
            <li>• Basic details (name, age, etc.)</li>
            <li>• Allergy and medical information</li>
            <li>• Emergency contact details</li>
            <li>• Special care requirements</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function ProviderBrowseStep() {
  return (
    <div className='text-center space-y-6'>
      <div className='text-4xl'>🔍</div>
      <div>
        <h3 className='text-xl font-semibold mb-2'>Explore Providers</h3>
        <p className='text-gray-600 mb-4'>
          Browse daycare providers in your area and find the perfect fit for your family.
        </p>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4 text-sm'>
          <div className='p-4 bg-purple-50 rounded-lg text-left'>
            <h4 className='font-medium mb-2'>Search & Filter</h4>
            <ul className='text-gray-600 space-y-1'>
              <li>• Location and distance</li>
              <li>• Age groups accepted</li>
              <li>• Operating hours</li>
              <li>• Pricing and availability</li>
            </ul>
          </div>
          <div className='p-4 bg-orange-50 rounded-lg text-left'>
            <h4 className='font-medium mb-2'>Provider Details</h4>
            <ul className='text-gray-600 space-y-1'>
              <li>• Facility photos and tours</li>
              <li>• Staff qualifications</li>
              <li>• Parent reviews and ratings</li>
              <li>• Safety and licensing info</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProviderSetupStep() {
  return (
    <div className='text-center space-y-6'>
      <div className='text-4xl'>🏫</div>
      <div>
        <h3 className='text-xl font-semibold mb-2'>Provider Setup</h3>
        <p className='text-gray-600 mb-4'>
          Let&apos;s set up your daycare facility profile to attract families.
        </p>
        <div className='p-4 bg-blue-50 rounded-lg text-left'>
          <h4 className='font-medium mb-2'>We&apos;ll help you set up:</h4>
          <ul className='text-sm text-gray-600 space-y-1'>
            <li>• Facility information and photos</li>
            <li>• Operating hours and capacity</li>
            <li>• Age groups and programs offered</li>
            <li>• Pricing and enrollment policies</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function CapacitySetupStep() {
  return (
    <div className='text-center space-y-6'>
      <div className='text-4xl'>📅</div>
      <div>
        <h3 className='text-xl font-semibold mb-2'>Capacity & Scheduling</h3>
        <p className='text-gray-600 mb-4'>
          Configure your availability and manage enrollment capacity.
        </p>
        <div className='p-4 bg-green-50 rounded-lg text-left'>
          <h4 className='font-medium mb-2'>Capacity Management:</h4>
          <ul className='text-sm text-gray-600 space-y-1'>
            <li>• Total enrollment capacity</li>
            <li>• Age group specific limits</li>
            <li>• Waitlist management</li>
            <li>• Seasonal availability</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function CompleteStep({ onComplete, loading }: any) {
  return (
    <div className='text-center space-y-6'>
      <div className='text-6xl'>✅</div>
      <div>
        <h3 className='text-xl font-semibold mb-2'>You&apos;re All Set!</h3>
        <p className='text-gray-600 mb-4'>
          Your account is now configured and ready to use. Welcome to DaycareConnect!
        </p>
        <div className='p-4 bg-green-50 rounded-lg text-left'>
          <h4 className='font-medium mb-2'>What&apos;s Next?</h4>
          <ul className='text-sm text-gray-600 space-y-1'>
            <li>• Explore your personalized dashboard</li>
            <li>• Complete your profile setup</li>
            <li>• Start connecting with providers</li>
            <li>• Access helpful resources and guides</li>
          </ul>
        </div>
      </div>
      <Button onClick={onComplete} disabled={loading} className='w-full'>
        {loading ? 'Setting up your dashboard...' : 'Go to Dashboard'}
      </Button>
    </div>
  );
}
