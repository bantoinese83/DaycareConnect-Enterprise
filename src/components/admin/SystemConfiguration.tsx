'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Badge } from '@/components/ui/badge';
import { useNotifications } from '@/components/NotificationSystem';

interface SystemSetting {
  id: string;
  key: string;
  value: any;
  description: string;
  category: string;
  is_public: boolean;
}

interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  is_enabled: boolean;
  rollout_percentage: number;
  target_roles: string[];
  target_corporations: string[];
}

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  variables: string[];
  is_active: boolean;
}

interface UserPreferences {
  theme: string;
  language: string;
  timezone: string;
  notifications_enabled: boolean;
  email_notifications: {
    enrollment_updates: boolean;
    payment_reminders: boolean;
    system_announcements: boolean;
    weekly_digest: boolean;
  };
}

export function SystemConfiguration() {
  const { profile } = useAuth();
  const { addNotification } = useNotifications();
  const [activeTab, setActiveTab] = useState<'settings' | 'features' | 'templates' | 'preferences'>('settings');
  const [loading, setLoading] = useState(true);
  const [systemSettings, setSystemSettings] = useState<SystemSetting[]>([]);
  const [featureFlags, setFeatureFlags] = useState<FeatureFlag[]>([]);
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([]);
  const [userPreferences, setUserPreferences] = useState<UserPreferences | null>(null);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const supabase = createClient();

  useEffect(() => {
    fetchConfigurationData();
  }, [activeTab]);

  const fetchConfigurationData = async () => {
    try {
      setLoading(true);

      if (activeTab === 'settings') {
        const { data: settings, error: settingsError } = await supabase
          .from('system_settings')
          .select('*')
          .order('category', { ascending: true });

        if (settingsError) throw settingsError;
        setSystemSettings((settings || []) as any);
      }

      if (activeTab === 'features') {
        const { data: features, error: featuresError } = await supabase
          .from('feature_flags')
          .select('*')
          .order('name', { ascending: true });

        if (featuresError) throw featuresError;
        setFeatureFlags((features || []) as any);
      }

      if (activeTab === 'templates') {
        const { data: templates, error: templatesError } = await supabase
          .from('email_templates')
          .select('*')
          .is('corporation_id', null) // Global templates
          .order('name', { ascending: true });

        if (templatesError) throw templatesError;
        setEmailTemplates((templates || []) as any);
      }

      if (activeTab === 'preferences' && profile?.id) {
        const { data: preferences, error: preferencesError } = await supabase
          .from('user_preferences')
          .select('*')
          .eq('user_id', profile.id)
          .single();

        if (preferencesError && preferencesError.code !== 'PGRST116') {
          throw preferencesError;
        }

        if (preferences) {
          setUserPreferences(preferences as any);
        } else {
          // Create default preferences
          const defaultPrefs: UserPreferences = {
            theme: 'light',
            language: 'en',
            timezone: 'UTC',
            notifications_enabled: true,
            email_notifications: {
              enrollment_updates: true,
              payment_reminders: true,
              system_announcements: true,
              weekly_digest: false
            }
          };
          setUserPreferences(defaultPrefs);
        }
      }
    } catch (error) {
      console.error('Error fetching configuration data:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load configuration data'
      });
    } finally {
      setLoading(false);
    }
  };

  const updateSystemSetting = async (settingId: string, newValue: any) => {
    try {
      const { error } = await supabase
        .from('system_settings')
        .update({ 
          value: newValue,
          updated_at: new Date().toISOString()
        })
        .eq('id', settingId);

      if (error) throw error;

      setSystemSettings(prev => 
        prev.map(setting => 
          setting.id === settingId ? { ...setting, value: newValue } : setting
        )
      );

      addNotification({
        type: 'success',
        title: 'Setting Updated',
        message: 'System setting updated successfully'
      });
    } catch (error) {
      console.error('Error updating system setting:', error);
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: 'Failed to update system setting'
      });
    }
  };

  const toggleFeatureFlag = async (flagId: string, enabled: boolean) => {
    try {
      const { error } = await supabase
        .from('feature_flags')
        .update({ 
          is_enabled: enabled,
          updated_at: new Date().toISOString()
        })
        .eq('id', flagId);

      if (error) throw error;

      setFeatureFlags(prev => 
        prev.map(flag => 
          flag.id === flagId ? { ...flag, is_enabled: enabled } : flag
        )
      );

      addNotification({
        type: 'success',
        title: 'Feature Flag Updated',
        message: `Feature ${enabled ? 'enabled' : 'disabled'} successfully`
      });
    } catch (error) {
      console.error('Error updating feature flag:', error);
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: 'Failed to update feature flag'
      });
    }
  };

  const updateEmailTemplate = async (template: EmailTemplate) => {
    try {
      const { error } = await supabase
        .from('email_templates')
        .update({
          subject: template.subject,
          body: template.body,
          is_active: template.is_active,
          updated_at: new Date().toISOString()
        })
        .eq('id', template.id);

      if (error) throw error;

      setEmailTemplates(prev => 
        prev.map(t => t.id === template.id ? template : t)
      );

      setEditingTemplate(null);

      addNotification({
        type: 'success',
        title: 'Template Updated',
        message: 'Email template updated successfully'
      });
    } catch (error) {
      console.error('Error updating email template:', error);
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: 'Failed to update email template'
      });
    }
  };

  const updateUserPreferences = async (preferences: UserPreferences) => {
    if (!profile?.id) return;

    try {
      const { error } = await supabase
        .from('user_preferences')
        .upsert({
          user_id: profile.id,
          ...preferences,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;

      setUserPreferences(preferences);

      addNotification({
        type: 'success',
        title: 'Preferences Updated',
        message: 'Your preferences have been saved'
      });
    } catch (error) {
      console.error('Error updating user preferences:', error);
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: 'Failed to update preferences'
      });
    }
  };

  const getSettingsByCategory = () => {
    const categories: { [key: string]: SystemSetting[] } = {};
    systemSettings.forEach(setting => {
      if (!categories[setting.category]) {
        categories[setting.category] = [];
      }
      categories[setting.category].push(setting);
    });
    return categories;
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-3xl font-bold'>System Configuration</h1>
        <p className='text-gray-600 mt-2'>
          Manage system settings, features, and customization options
        </p>
      </div>

      {/* Tab Navigation */}
      <div className='flex space-x-1 bg-gray-100 p-1 rounded-lg'>
        {[
          { key: 'settings', label: 'System Settings' },
          { key: 'features', label: 'Feature Flags' },
          { key: 'templates', label: 'Email Templates' },
          { key: 'preferences', label: 'User Preferences' }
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

      {/* System Settings Tab */}
      {activeTab === 'settings' && (
        <div className='space-y-6'>
          {Object.entries(getSettingsByCategory()).map(([category, settings]) => (
            <Card key={category}>
              <CardHeader>
                <CardTitle className='capitalize'>{category} Settings</CardTitle>
                <CardDescription>
                  Configure {category} related system settings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  {settings.map((setting) => (
                    <div key={setting.id} className='flex justify-between items-center p-3 border rounded-lg'>
                      <div className='flex-1'>
                        <div className='font-medium'>{setting.key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</div>
                        <div className='text-sm text-gray-600'>{setting.description}</div>
                        <div className='flex items-center space-x-2 mt-1'>
                          <Badge variant={setting.is_public ? 'default' : 'outline'}>
                            {setting.is_public ? 'Public' : 'Private'}
                          </Badge>
                        </div>
                      </div>
                      <div className='w-48'>
                        {typeof setting.value === 'boolean' ? (
                          <select
                            value={setting.value ? 'true' : 'false'}
                            onChange={(e) => updateSystemSetting(setting.id, e.target.value === 'true')}
                            className='w-full px-3 py-2 border rounded-md'
                          >
                            <option value='true'>True</option>
                            <option value='false'>False</option>
                          </select>
                        ) : (
                          <Input
                            value={typeof setting.value === 'string' ? setting.value.replace(/"/g, '') : String(setting.value)}
                            onChange={(e) => {
                              const value = typeof setting.value === 'string' ? `"${e.target.value}"` : 
                                           typeof setting.value === 'number' ? Number(e.target.value) : e.target.value;
                              updateSystemSetting(setting.id, value);
                            }}
                            onBlur={(e) => {
                              // Update on blur to avoid too many updates
                            }}
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Feature Flags Tab */}
      {activeTab === 'features' && (
        <Card>
          <CardHeader>
            <CardTitle>Feature Flags</CardTitle>
            <CardDescription>
              Control feature availability and rollout
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              {featureFlags.map((flag) => (
                <div key={flag.id} className='flex justify-between items-center p-4 border rounded-lg'>
                  <div className='flex-1'>
                    <div className='font-medium'>{flag.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</div>
                    <div className='text-sm text-gray-600 mb-2'>{flag.description}</div>
                    <div className='flex items-center space-x-2'>
                      <Badge variant={flag.is_enabled ? 'default' : 'outline'}>
                        {flag.is_enabled ? 'Enabled' : 'Disabled'}
                      </Badge>
                      <Badge variant='outline'>
                        {flag.rollout_percentage}% rollout
                      </Badge>
                      {flag.target_roles.length > 0 && (
                        <Badge variant='outline'>
                          Roles: {flag.target_roles.join(', ')}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className='flex items-center space-x-2'>
                    <label className='flex items-center space-x-2 cursor-pointer'>
                      <input
                        type='checkbox'
                        checked={flag.is_enabled}
                        onChange={(e) => toggleFeatureFlag(flag.id, e.target.checked)}
                        className='rounded'
                      />
                      <span className='text-sm'>Enable</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Email Templates Tab */}
      {activeTab === 'templates' && (
        <div className='space-y-6'>
          <Card>
            <CardHeader>
              <CardTitle>Email Templates</CardTitle>
              <CardDescription>
                Customize email templates sent by the system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                {emailTemplates.map((template) => (
                  <div key={template.id} className='border rounded-lg p-4'>
                    <div className='flex justify-between items-start mb-3'>
                      <div>
                        <h3 className='font-medium'>{template.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</h3>
                        <p className='text-sm text-gray-600'>Subject: {template.subject}</p>
                      </div>
                      <div className='flex items-center space-x-2'>
                        <Badge variant={template.is_active ? 'default' : 'outline'}>
                          {template.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={() => setEditingTemplate(template)}
                        >
                          Edit
                        </Button>
                      </div>
                    </div>
                    <div className='text-sm text-gray-600 mb-2'>
                      Variables: {template.variables.map(v => `{{${v}}}`).join(', ')}
                    </div>
                    <div className='text-sm bg-gray-50 p-3 rounded max-h-32 overflow-y-auto'>
                      {template.body.substring(0, 200)}...
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Edit Template Modal */}
          {editingTemplate && (
            <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
              <Card className='w-full max-w-2xl max-h-[90vh] overflow-y-auto'>
                <CardHeader>
                  <CardTitle>Edit Email Template</CardTitle>
                  <CardDescription>
                    Customize the email template content and settings
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div>
                    <Label htmlFor='subject'>Subject</Label>
                    <Input
                      id='subject'
                      value={editingTemplate.subject}
                      onChange={(e) => setEditingTemplate({ ...editingTemplate, subject: e.target.value })}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor='body'>Body</Label>
                    <textarea
                      id='body'
                      value={editingTemplate.body}
                      onChange={(e) => setEditingTemplate({ ...editingTemplate, body: e.target.value })}
                      className='w-full px-3 py-2 border rounded-md'
                      rows={12}
                    />
                  </div>
                  
                  <div className='flex items-center space-x-2'>
                    <input
                      type='checkbox'
                      id='is_active'
                      checked={editingTemplate.is_active}
                      onChange={(e) => setEditingTemplate({ ...editingTemplate, is_active: e.target.checked })}
                    />
                    <Label htmlFor='is_active'>Template is active</Label>
                  </div>

                  <div className='text-sm text-gray-600'>
                    <strong>Available Variables:</strong> {editingTemplate.variables.map(v => `{{${v}}}`).join(', ')}
                  </div>
                  
                  <div className='flex space-x-2 pt-4'>
                    <Button onClick={() => updateEmailTemplate(editingTemplate)}>
                      Save Changes
                    </Button>
                    <Button variant='outline' onClick={() => setEditingTemplate(null)}>
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* User Preferences Tab */}
      {activeTab === 'preferences' && userPreferences && (
        <div className='space-y-6'>
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>
                Customize the look and feel of your interface
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div>
                <Label htmlFor='theme'>Theme</Label>
                <select
                  id='theme'
                  value={userPreferences.theme}
                  onChange={(e) => setUserPreferences({ ...userPreferences, theme: e.target.value })}
                  className='w-full px-3 py-2 border rounded-md'
                >
                  <option value='light'>Light</option>
                  <option value='dark'>Dark</option>
                  <option value='auto'>Auto</option>
                </select>
              </div>
              
              <div>
                <Label htmlFor='language'>Language</Label>
                <select
                  id='language'
                  value={userPreferences.language}
                  onChange={(e) => setUserPreferences({ ...userPreferences, language: e.target.value })}
                  className='w-full px-3 py-2 border rounded-md'
                >
                  <option value='en'>English</option>
                  <option value='es'>Spanish</option>
                  <option value='fr'>French</option>
                </select>
              </div>
              
              <div>
                <Label htmlFor='timezone'>Timezone</Label>
                <select
                  id='timezone'
                  value={userPreferences.timezone}
                  onChange={(e) => setUserPreferences({ ...userPreferences, timezone: e.target.value })}
                  className='w-full px-3 py-2 border rounded-md'
                >
                  <option value='UTC'>UTC</option>
                  <option value='America/New_York'>Eastern Time</option>
                  <option value='America/Chicago'>Central Time</option>
                  <option value='America/Denver'>Mountain Time</option>
                  <option value='America/Los_Angeles'>Pacific Time</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>
                Control how and when you receive notifications
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex items-center space-x-2'>
                <input
                  type='checkbox'
                  id='notifications_enabled'
                  checked={userPreferences.notifications_enabled}
                  onChange={(e) => setUserPreferences({ 
                    ...userPreferences, 
                    notifications_enabled: e.target.checked 
                  })}
                />
                <Label htmlFor='notifications_enabled'>Enable notifications</Label>
              </div>
              
              <div className='space-y-2'>
                <h4 className='font-medium'>Email Notifications</h4>
                {Object.entries(userPreferences.email_notifications).map(([key, value]) => (
                  <div key={key} className='flex items-center space-x-2'>
                    <input
                      type='checkbox'
                      id={key}
                      checked={value}
                      onChange={(e) => setUserPreferences({
                        ...userPreferences,
                        email_notifications: {
                          ...userPreferences.email_notifications,
                          [key]: e.target.checked
                        }
                      })}
                    />
                    <Label htmlFor={key}>
                      {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className='flex justify-end'>
            <Button onClick={() => updateUserPreferences(userPreferences)}>
              Save Preferences
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
