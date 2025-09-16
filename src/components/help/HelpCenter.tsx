'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Badge } from '@/components/ui/badge';

interface HelpArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  target_roles: string[];
  view_count: number;
  created_at: string;
}

export function HelpCenter() {
  const { profile } = useAuth();
  const [articles, setArticles] = useState<HelpArticle[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<HelpArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedArticle, setSelectedArticle] = useState<HelpArticle | null>(null);
  const supabase = createClient();

  const categories = [
    { id: 'all', name: 'All Articles', icon: '📚' },
    { id: 'getting-started', name: 'Getting Started', icon: '🚀' },
    { id: 'children', name: 'Children & Profiles', icon: '👶' },
    { id: 'providers', name: 'Providers', icon: '🏫' },
    { id: 'admin', name: 'Administration', icon: '⚙️' },
    { id: 'security', name: 'Security', icon: '🔒' }
  ];

  useEffect(() => {
    fetchArticles();
  }, []);

  useEffect(() => {
    filterArticles();
  }, [articles, searchQuery, selectedCategory, profile]);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('help_articles')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setArticles((data || []) as any);
    } catch (error) {
      console.error('Error fetching help articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterArticles = () => {
    let filtered = articles;

    // Filter by role
    if (profile?.role) {
      filtered = filtered.filter(article => 
        article.target_roles.length === 0 || article.target_roles.includes(profile.role)
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(article => article.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(article =>
        article.title.toLowerCase().includes(query) ||
        article.content.toLowerCase().includes(query) ||
        article.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    setFilteredArticles(filtered);
  };

  const incrementViewCount = async (articleId: string) => {
    try {
      await supabase
        .from('help_articles')
        .update({ view_count: (articles.find(a => a.id === articleId)?.view_count || 0) + 1 })
        .eq('id', articleId);
    } catch (error) {
      console.error('Error updating view count:', error);
    }
  };

  const openArticle = (article: HelpArticle) => {
    setSelectedArticle(article);
    incrementViewCount(article.id);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (selectedArticle) {
    return (
      <div className='space-y-6'>
        <div className='flex items-center space-x-4'>
          <Button variant='outline' onClick={() => setSelectedArticle(null)}>
            ← Back to Help Center
          </Button>
          <div>
            <h1 className='text-3xl font-bold'>{selectedArticle.title}</h1>
            <div className='flex items-center space-x-2 mt-2'>
              <Badge variant='outline'>{selectedArticle.category}</Badge>
              <span className='text-sm text-gray-500'>
                {selectedArticle.view_count} views
              </span>
            </div>
          </div>
        </div>

        <Card>
          <CardContent className='p-8'>
            <div 
              className='prose max-w-none'
              dangerouslySetInnerHTML={{ __html: selectedArticle.content.replace(/\n/g, '<br>') }}
            />
          </CardContent>
        </Card>

        <div className='flex space-x-1'>
          {selectedArticle.tags.map((tag, index) => (
            <Badge key={index} variant='outline' className='text-xs'>
              {tag}
            </Badge>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-3xl font-bold'>Help Center</h1>
        <p className='text-gray-600 mt-2'>
          Find answers to your questions and learn how to get the most out of DaycareConnect
        </p>
      </div>

      {/* Search */}
      <div className='flex space-x-4'>
        <div className='flex-1'>
          <Input
            placeholder='Search help articles...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button onClick={() => setSearchQuery('')} variant='outline'>
          Clear
        </Button>
      </div>

      {/* Categories */}
      <div className='flex flex-wrap gap-2'>
        {categories.map((category) => (
          <Button
            key={category.id}
            variant={selectedCategory === category.id ? 'default' : 'outline'}
            onClick={() => setSelectedCategory(category.id)}
            className='flex items-center space-x-1'
          >
            <span>{category.icon}</span>
            <span>{category.name}</span>
          </Button>
        ))}
      </div>

      {/* Quick Actions for Role */}
      {profile?.role && (
        <Card>
          <CardHeader>
            <CardTitle>Quick Start for {profile.role.replace('_', ' ').toUpperCase()}</CardTitle>
            <CardDescription>
              Common tasks and helpful resources for your role
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
              {profile.role === 'employee' && (
                <>
                  <div className='p-4 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors'>
                    <div className='text-blue-600 text-2xl mb-2'>👶</div>
                    <h4 className='font-medium'>Add Your Children</h4>
                    <p className='text-sm text-gray-600'>Register your children for daycare services</p>
                  </div>
                  <div className='p-4 bg-green-50 rounded-lg cursor-pointer hover:bg-green-100 transition-colors'>
                    <div className='text-green-600 text-2xl mb-2'>🏫</div>
                    <h4 className='font-medium'>Find Providers</h4>
                    <p className='text-sm text-gray-600'>Browse and connect with daycare providers</p>
                  </div>
                  <div className='p-4 bg-purple-50 rounded-lg cursor-pointer hover:bg-purple-100 transition-colors'>
                    <div className='text-purple-600 text-2xl mb-2'>💰</div>
                    <h4 className='font-medium'>Apply for Subsidies</h4>
                    <p className='text-sm text-gray-600'>Learn about available benefit programs</p>
                  </div>
                </>
              )}
              
              {profile.role === 'corporate_admin' && (
                <>
                  <div className='p-4 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors'>
                    <div className='text-blue-600 text-2xl mb-2'>👥</div>
                    <h4 className='font-medium'>Manage Employees</h4>
                    <p className='text-sm text-gray-600'>Add and manage employee accounts</p>
                  </div>
                  <div className='p-4 bg-green-50 rounded-lg cursor-pointer hover:bg-green-100 transition-colors'>
                    <div className='text-green-600 text-2xl mb-2'>💰</div>
                    <h4 className='font-medium'>Set Up Subsidies</h4>
                    <p className='text-sm text-gray-600'>Create and manage benefit programs</p>
                  </div>
                  <div className='p-4 bg-purple-50 rounded-lg cursor-pointer hover:bg-purple-100 transition-colors'>
                    <div className='text-purple-600 text-2xl mb-2'>📊</div>
                    <h4 className='font-medium'>View Reports</h4>
                    <p className='text-sm text-gray-600'>Access analytics and usage reports</p>
                  </div>
                </>
              )}
              
              {profile.role === 'provider_admin' && (
                <>
                  <div className='p-4 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors'>
                    <div className='text-blue-600 text-2xl mb-2'>🏫</div>
                    <h4 className='font-medium'>Manage Facility</h4>
                    <p className='text-sm text-gray-600'>Update your daycare information</p>
                  </div>
                  <div className='p-4 bg-green-50 rounded-lg cursor-pointer hover:bg-green-100 transition-colors'>
                    <div className='text-green-600 text-2xl mb-2'>📝</div>
                    <h4 className='font-medium'>Handle Enrollments</h4>
                    <p className='text-sm text-gray-600'>Process enrollment requests</p>
                  </div>
                  <div className='p-4 bg-purple-50 rounded-lg cursor-pointer hover:bg-purple-100 transition-colors'>
                    <div className='text-purple-600 text-2xl mb-2'>💬</div>
                    <h4 className='font-medium'>Communicate</h4>
                    <p className='text-sm text-gray-600'>Message parents and families</p>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Articles */}
      <div className='grid gap-4'>
        {filteredArticles.map((article) => (
          <Card key={article.id} className='cursor-pointer hover:shadow-md transition-shadow'>
            <CardContent className='p-6' onClick={() => openArticle(article)}>
              <div className='flex justify-between items-start mb-2'>
                <h3 className='text-lg font-semibold'>{article.title}</h3>
                <div className='flex items-center space-x-2'>
                  <Badge variant='outline'>{article.category}</Badge>
                  <span className='text-xs text-gray-500'>{article.view_count} views</span>
                </div>
              </div>
              
              <p className='text-gray-600 mb-3'>
                {article.content.substring(0, 150)}...
              </p>
              
              <div className='flex space-x-1'>
                {article.tags.slice(0, 3).map((tag, index) => (
                  <Badge key={index} variant='outline' className='text-xs'>
                    {tag}
                  </Badge>
                ))}
                {article.tags.length > 3 && (
                  <Badge variant='outline' className='text-xs'>
                    +{article.tags.length - 3} more
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredArticles.length === 0 && (
        <Card>
          <CardContent className='p-8 text-center'>
            <div className='text-4xl mb-4'>🔍</div>
            <h3 className='text-lg font-semibold mb-2'>No articles found</h3>
            <p className='text-gray-600'>
              Try adjusting your search terms or browse different categories.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Contact Support */}
      <Card>
        <CardHeader>
          <CardTitle>Still need help?</CardTitle>
          <CardDescription>
            Can&apos;t find what you&apos;re looking for? Our support team is here to help.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div className='text-center p-4 border rounded-lg'>
              <div className='text-2xl mb-2'>📧</div>
              <h4 className='font-medium'>Email Support</h4>
              <p className='text-sm text-gray-600 mb-2'>Get help via email</p>
              <Button variant='outline' size='sm'>
                Contact Support
              </Button>
            </div>
            <div className='text-center p-4 border rounded-lg'>
              <div className='text-2xl mb-2'>💬</div>
              <h4 className='font-medium'>Live Chat</h4>
              <p className='text-sm text-gray-600 mb-2'>Chat with our team</p>
              <Button variant='outline' size='sm'>
                Start Chat
              </Button>
            </div>
            <div className='text-center p-4 border rounded-lg'>
              <div className='text-2xl mb-2'>📞</div>
              <h4 className='font-medium'>Phone Support</h4>
              <p className='text-sm text-gray-600 mb-2'>Call us directly</p>
              <Button variant='outline' size='sm'>
                (555) 123-4567
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
