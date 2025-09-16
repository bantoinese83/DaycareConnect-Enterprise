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

interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  resource_type: string;
  resource_id: string | null;
  details: any;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  user?: {
    email: string;
    first_name: string;
    last_name: string;
  };
}

interface ApiKey {
  id: string;
  name: string;
  key_prefix: string;
  permissions: string[];
  last_used_at: string | null;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

interface SecuritySettings {
  id?: string;
  corporation_id: string;
  mfa_required: boolean;
  password_policy: {
    min_length: number;
    require_uppercase: boolean;
    require_lowercase: boolean;
    require_numbers: boolean;
    require_symbols: boolean;
    max_age_days: number;
  };
  session_timeout_minutes: number;
  max_concurrent_sessions: number;
  allowed_ip_ranges: string[];
  login_attempt_limit: number;
  lockout_duration_minutes: number;
}

export function SecurityManagement() {
  const { profile } = useAuth();
  const { addNotification } = useNotifications();
  const [activeTab, setActiveTab] = useState<'audit' | 'api_keys' | 'settings' | 'sessions'>('audit');
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateApiKey, setShowCreateApiKey] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchSecurityData();
  }, [profile, activeTab]);

  const fetchSecurityData = async () => {
    if (!profile?.corporation_id) return;

    try {
      setLoading(true);

      if (activeTab === 'audit') {
        // Fetch audit logs with user information
        const { data: auditData, error: auditError } = await supabase
          .from('audit_logs')
          .select(`
            *,
            user:profiles(email, first_name, last_name)
          `)
          .order('created_at', { ascending: false })
          .limit(50);

        if (auditError) throw auditError;
        setAuditLogs((auditData || []) as any);
      }

      if (activeTab === 'api_keys') {
        // Fetch API keys
        const { data: apiData, error: apiError } = await supabase
          .from('api_keys')
          .select('*')
          .eq('corporation_id', profile.corporation_id)
          .order('created_at', { ascending: false });

        if (apiError) throw apiError;
        setApiKeys((apiData || []) as any);
      }

      if (activeTab === 'settings') {
        // Fetch security settings
        const { data: settingsData, error: settingsError } = await supabase
          .from('security_settings')
          .select('*')
          .eq('corporation_id', profile.corporation_id)
          .single();

        if (settingsError && settingsError.code !== 'PGRST116') {
          throw settingsError;
        }

        if (settingsData) {
          setSecuritySettings(settingsData as any);
        } else {
          // Create default settings
          const defaultSettings: SecuritySettings = {
            corporation_id: profile.corporation_id,
            mfa_required: false,
            password_policy: {
              min_length: 8,
              require_uppercase: true,
              require_lowercase: true,
              require_numbers: true,
              require_symbols: true,
              max_age_days: 90
            },
            session_timeout_minutes: 480,
            max_concurrent_sessions: 5,
            allowed_ip_ranges: [],
            login_attempt_limit: 5,
            lockout_duration_minutes: 30
          };
          setSecuritySettings(defaultSettings);
        }
      }
    } catch (error) {
      console.error('Error fetching security data:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load security data'
      });
    } finally {
      setLoading(false);
    }
  };

  const createApiKey = async (name: string, permissions: string[]) => {
    if (!profile?.corporation_id) return;

    try {
      // Generate API key
      const { data: keyData, error: keyError } = await supabase
        .rpc('generate_api_key');

      if (keyError) throw keyError;

      const apiKey = keyData as string;
      const keyPrefix = apiKey.substring(0, 8) + '...';

      // Hash the key (in production, use proper hashing)
      const keyHash = btoa(apiKey);

      const { data, error } = await supabase
        .from('api_keys')
        .insert({
          corporation_id: profile.corporation_id,
          name,
          key_hash: keyHash,
          key_prefix: keyPrefix,
          permissions,
          expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() // 1 year
        })
        .select()
        .single();

      if (error) throw error;

      setApiKeys(prev => [data as any, ...prev]);
      setShowCreateApiKey(false);

      // Show the API key to the user (only time they'll see it)
      alert(`API Key created successfully!\n\nKey: ${apiKey}\n\nSave this key securely - you won't be able to see it again!`);

      addNotification({
        type: 'success',
        title: 'API Key Created',
        message: 'API key has been created successfully'
      });
    } catch (error) {
      console.error('Error creating API key:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to create API key'
      });
    }
  };

  const revokeApiKey = async (keyId: string) => {
    try {
      const { error } = await supabase
        .from('api_keys')
        .update({ is_active: false })
        .eq('id', keyId);

      if (error) throw error;

      setApiKeys(prev => prev.map(key => 
        key.id === keyId ? { ...key, is_active: false } : key
      ));

      addNotification({
        type: 'success',
        title: 'API Key Revoked',
        message: 'API key has been revoked successfully'
      });
    } catch (error) {
      console.error('Error revoking API key:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to revoke API key'
      });
    }
  };

  const updateSecuritySettings = async (settings: SecuritySettings) => {
    if (!profile?.corporation_id) return;

    try {
      const { error } = await supabase
        .from('security_settings')
        .upsert({
          ...settings,
          corporation_id: profile.corporation_id,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;

      setSecuritySettings(settings);

      addNotification({
        type: 'success',
        title: 'Settings Updated',
        message: 'Security settings updated successfully'
      });
    } catch (error) {
      console.error('Error updating security settings:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to update security settings'
      });
    }
  };

  const getActionColor = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create': return 'bg-green-100 text-green-800';
      case 'update': return 'bg-blue-100 text-blue-800';
      case 'delete': return 'bg-red-100 text-red-800';
      case 'login': return 'bg-purple-100 text-purple-800';
      case 'logout': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-3xl font-bold'>Security Management</h1>
        <p className='text-gray-600 mt-2'>
          Manage security settings, audit logs, and API access
        </p>
      </div>

      {/* Tab Navigation */}
      <div className='flex space-x-1 bg-gray-100 p-1 rounded-lg'>
        {[
          { key: 'audit', label: 'Audit Logs' },
          { key: 'api_keys', label: 'API Keys' },
          { key: 'settings', label: 'Security Settings' },
          { key: 'sessions', label: 'User Sessions' }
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

      {/* Audit Logs Tab */}
      {activeTab === 'audit' && (
        <Card>
          <CardHeader>
            <CardTitle>Audit Logs</CardTitle>
            <CardDescription>
              Track all user actions and system events
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-3'>
              {auditLogs.map((log) => (
                <div key={log.id} className='flex justify-between items-center p-3 border rounded-lg'>
                  <div className='flex-1'>
                    <div className='flex items-center space-x-2 mb-1'>
                      <Badge className={getActionColor(log.action)}>
                        {log.action.toUpperCase()}
                      </Badge>
                      <span className='text-sm font-medium'>{log.resource_type}</span>
                      {log.resource_id && (
                        <span className='text-xs text-gray-500'>ID: {log.resource_id.substring(0, 8)}...</span>
                      )}
                    </div>
                    <div className='text-sm text-gray-600'>
                      User: {log.user?.first_name} {log.user?.last_name} ({log.user?.email})
                    </div>
                    <div className='text-xs text-gray-500'>
                      {new Date(log.created_at).toLocaleString()}
                      {log.ip_address && ` • IP: ${log.ip_address}`}
                    </div>
                  </div>
                  {Object.keys(log.details || {}).length > 0 && (
                    <div className='text-xs text-gray-500'>
                      <details>
                        <summary className='cursor-pointer'>Details</summary>
                        <pre className='mt-1 p-2 bg-gray-50 rounded text-xs overflow-auto'>
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      </details>
                    </div>
                  )}
                </div>
              ))}
              {auditLogs.length === 0 && (
                <div className='text-center py-8 text-gray-500'>
                  No audit logs found.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* API Keys Tab */}
      {activeTab === 'api_keys' && (
        <div className='space-y-6'>
          <div className='flex justify-between items-center'>
            <div>
              <h2 className='text-xl font-semibold'>API Keys</h2>
              <p className='text-gray-600'>Manage API keys for third-party integrations</p>
            </div>
            <Button onClick={() => setShowCreateApiKey(true)}>
              Create API Key
            </Button>
          </div>

          <Card>
            <CardContent className='p-6'>
              <div className='space-y-4'>
                {apiKeys.map((key) => (
                  <div key={key.id} className='flex justify-between items-center p-4 border rounded-lg'>
                    <div>
                      <div className='font-medium'>{key.name}</div>
                      <div className='text-sm text-gray-600'>
                        Key: {key.key_prefix}
                      </div>
                      <div className='text-xs text-gray-500'>
                        Created: {new Date(key.created_at).toLocaleDateString()}
                        {key.last_used_at && ` • Last used: ${new Date(key.last_used_at).toLocaleDateString()}`}
                        {key.expires_at && ` • Expires: ${new Date(key.expires_at).toLocaleDateString()}`}
                      </div>
                      <div className='flex space-x-1 mt-1'>
                        {key.permissions.map((perm, index) => (
                          <Badge key={index} variant='outline' className='text-xs'>
                            {perm}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <Badge variant={key.is_active ? 'default' : 'destructive'}>
                        {key.is_active ? 'Active' : 'Revoked'}
                      </Badge>
                      {key.is_active && (
                        <Button
                          variant='destructive'
                          size='sm'
                          onClick={() => {
                            if (confirm('Are you sure you want to revoke this API key?')) {
                              revokeApiKey(key.id);
                            }
                          }}
                        >
                          Revoke
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
                {apiKeys.length === 0 && (
                  <div className='text-center py-8 text-gray-500'>
                    No API keys found. Create your first API key to get started.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Create API Key Modal */}
          {showCreateApiKey && (
            <CreateApiKeyModal
              onClose={() => setShowCreateApiKey(false)}
              onCreate={createApiKey}
            />
          )}
        </div>
      )}

      {/* Security Settings Tab */}
      {activeTab === 'settings' && securitySettings && (
        <div className='space-y-6'>
          <Card>
            <CardHeader>
              <CardTitle>Password Policy</CardTitle>
              <CardDescription>Configure password requirements for your organization</CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                  <Label htmlFor='min_length'>Minimum Length</Label>
                  <Input
                    id='min_length'
                    type='number'
                    value={securitySettings.password_policy.min_length}
                    onChange={(e) => setSecuritySettings({
                      ...securitySettings,
                      password_policy: {
                        ...securitySettings.password_policy,
                        min_length: parseInt(e.target.value) || 8
                      }
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor='max_age'>Max Age (days)</Label>
                  <Input
                    id='max_age'
                    type='number'
                    value={securitySettings.password_policy.max_age_days}
                    onChange={(e) => setSecuritySettings({
                      ...securitySettings,
                      password_policy: {
                        ...securitySettings.password_policy,
                        max_age_days: parseInt(e.target.value) || 90
                      }
                    })}
                  />
                </div>
              </div>

              <div className='space-y-2'>
                <div className='flex items-center space-x-2'>
                  <input
                    type='checkbox'
                    id='require_uppercase'
                    checked={securitySettings.password_policy.require_uppercase}
                    onChange={(e) => setSecuritySettings({
                      ...securitySettings,
                      password_policy: {
                        ...securitySettings.password_policy,
                        require_uppercase: e.target.checked
                      }
                    })}
                  />
                  <Label htmlFor='require_uppercase'>Require uppercase letters</Label>
                </div>
                <div className='flex items-center space-x-2'>
                  <input
                    type='checkbox'
                    id='require_lowercase'
                    checked={securitySettings.password_policy.require_lowercase}
                    onChange={(e) => setSecuritySettings({
                      ...securitySettings,
                      password_policy: {
                        ...securitySettings.password_policy,
                        require_lowercase: e.target.checked
                      }
                    })}
                  />
                  <Label htmlFor='require_lowercase'>Require lowercase letters</Label>
                </div>
                <div className='flex items-center space-x-2'>
                  <input
                    type='checkbox'
                    id='require_numbers'
                    checked={securitySettings.password_policy.require_numbers}
                    onChange={(e) => setSecuritySettings({
                      ...securitySettings,
                      password_policy: {
                        ...securitySettings.password_policy,
                        require_numbers: e.target.checked
                      }
                    })}
                  />
                  <Label htmlFor='require_numbers'>Require numbers</Label>
                </div>
                <div className='flex items-center space-x-2'>
                  <input
                    type='checkbox'
                    id='require_symbols'
                    checked={securitySettings.password_policy.require_symbols}
                    onChange={(e) => setSecuritySettings({
                      ...securitySettings,
                      password_policy: {
                        ...securitySettings.password_policy,
                        require_symbols: e.target.checked
                      }
                    })}
                  />
                  <Label htmlFor='require_symbols'>Require symbols</Label>
                </div>
              </div>

              <Button onClick={() => updateSecuritySettings(securitySettings)}>
                Save Password Policy
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Session Management</CardTitle>
              <CardDescription>Configure session timeout and limits</CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                  <Label htmlFor='session_timeout'>Session Timeout (minutes)</Label>
                  <Input
                    id='session_timeout'
                    type='number'
                    value={securitySettings.session_timeout_minutes}
                    onChange={(e) => setSecuritySettings({
                      ...securitySettings,
                      session_timeout_minutes: parseInt(e.target.value) || 480
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor='max_sessions'>Max Concurrent Sessions</Label>
                  <Input
                    id='max_sessions'
                    type='number'
                    value={securitySettings.max_concurrent_sessions}
                    onChange={(e) => setSecuritySettings({
                      ...securitySettings,
                      max_concurrent_sessions: parseInt(e.target.value) || 5
                    })}
                  />
                </div>
              </div>

              <Button onClick={() => updateSecuritySettings(securitySettings)}>
                Save Session Settings
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Sessions Tab */}
      {activeTab === 'sessions' && (
        <Card>
          <CardHeader>
            <CardTitle>Active User Sessions</CardTitle>
            <CardDescription>Monitor and manage active user sessions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='text-center py-8 text-gray-500'>
              Session management coming soon...
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Create API Key Modal Component
interface CreateApiKeyModalProps {
  onClose: () => void;
  onCreate: (name: string, permissions: string[]) => void;
}

function CreateApiKeyModal({ onClose, onCreate }: CreateApiKeyModalProps) {
  const [name, setName] = useState('');
  const [permissions, setPermissions] = useState<string[]>([]);

  const availablePermissions = [
    'read:employees',
    'write:employees',
    'read:children',
    'write:children',
    'read:enrollments',
    'write:enrollments',
    'read:providers',
    'write:providers',
    'read:reports',
    'admin:all'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && permissions.length > 0) {
      onCreate(name, permissions);
    }
  };

  return (
    <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
      <Card className='w-full max-w-md'>
        <CardHeader>
          <CardTitle>Create API Key</CardTitle>
          <CardDescription>
            Create a new API key for third-party integrations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className='space-y-4'>
            <div>
              <Label htmlFor='api_name'>Name</Label>
              <Input
                id='api_name'
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder='e.g., HR System Integration'
                required
              />
            </div>

            <div>
              <Label>Permissions</Label>
              <div className='space-y-2 mt-2'>
                {availablePermissions.map((permission) => (
                  <div key={permission} className='flex items-center space-x-2'>
                    <input
                      type='checkbox'
                      id={permission}
                      checked={permissions.includes(permission)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setPermissions([...permissions, permission]);
                        } else {
                          setPermissions(permissions.filter(p => p !== permission));
                        }
                      }}
                    />
                    <label htmlFor={permission} className='text-sm'>
                      {permission}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className='flex space-x-2 pt-4'>
              <Button type='submit' className='flex-1'>
                Create Key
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
