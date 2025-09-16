'use client';

import { useState, useEffect, useRef } from 'react';
import { useCommunications } from '@/hooks/useCommunications';
import { useAuth } from '@/hooks/useAuth';
import { createCommunication, markCommunicationAsRead } from '@/services/communication';
import { LoadingSpinner } from './LoadingSpinner';
import { EmptyState } from './EmptyState';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Communication, CommunicationWithSenderRecipientChildProvider } from '@/lib/types/supabase';
import { formatDistanceToNow } from 'date-fns'; // Consider adding date-fns for better date formatting

interface CommunicationThreadProps {
  daycareProviderId: string;
  childId?: string; // Optional, if communication is specific to a child
}

export function CommunicationThread({ daycareProviderId, childId }: CommunicationThreadProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const { communications, loading, error, setCommunications } = useCommunications(daycareProviderId, user?.id, childId);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to bottom on new messages
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [communications]);

  useEffect(() => {
    // Mark new messages as read when viewing the thread
    if (user && communications.length > 0) {
      communications.forEach(async (comm) => {
        if (!comm.is_read && comm.recipient_id === user.id) {
          await markCommunicationAsRead(comm.id);
          setCommunications(prev => prev.map(c => c.id === comm.id ? {...c, is_read: true} : c));
        }
      });
    }
  }, [communications, user, setCommunications]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !profile) return;

    // Determine recipient based on roles. For simplicity, we assume 1:1 between employee and provider admin.
    // In a real app, you'd fetch the provider's admin ID or have a more complex routing.
    // For MVP, we'll assume the other end of the conversation is the one we're messaging.
    // This needs refinement for robustness, e.g., fetching provider admin's profile ID.
    const recipientProfileId = profile.role === 'employee' ? daycareProviderId : user.id; // placeholder logic

    const newCommData = {
      sender_id: user.id,
      recipient_id: recipientProfileId, // This needs to be the actual user ID of the provider admin
      daycare_provider_id: daycareProviderId,
      child_id: childId || null,
      message_content: newMessage,
      is_read: false,
    };

    const sentMessage = await createCommunication(newCommData);
    if (sentMessage) {
      // Re-fetch or optimistically update communications
      setCommunications(prev => [
        ...prev,
        {
          ...sentMessage,
          profiles_sender_id: profile, // Optimistic update, replace with actual joined data if re-fetching
          profiles_recipient_id: null, // Placeholder
          children: null, // Placeholder
          daycare_providers: null // Placeholder
        } as CommunicationWithSenderRecipientChildProvider // Cast to ensure type compatibility
      ]);
      setNewMessage('');
    } else {
      alert('Failed to send message.');
    }
  };

  if (authLoading || loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <div className='text-red-500 text-center'>Error: {error}</div>;
  }

  if (!user || !profile) {
    return <EmptyState title='Authentication Required' message='Please log in to view communications.' />;
  }

  // Determine chat participant name
  const getSenderName = (comm: CommunicationWithSenderRecipientChildProvider) => {
    if (comm.sender_id === user.id) return 'You';
    return comm.sender?.first_name ? `${comm.sender.first_name} ${comm.sender.last_name}` : 'Unknown';
  };

  return (
    <Card className='w-full h-full max-w-2xl mx-auto flex flex-col'>
      <CardHeader>
        <CardTitle>Communication with Daycare</CardTitle>
        <p className='text-sm text-gray-500'>Provider: {communications[0]?.daycare_provider?.name || 'Loading...'}</p>
        {childId && <p className='text-sm text-gray-500'>Regarding: {communications[0]?.child?.first_name || 'Loading...'}</p>}
      </CardHeader>
      <CardContent className='flex-grow overflow-y-auto p-4 space-y-4 max-h-[60vh] min-h-[40vh] bg-gray-50 border-y'>
        {communications.length === 0 ? (
          <EmptyState title='No Messages Yet' message='Start a conversation with the daycare provider.' />
        ) : (
          communications.map((comm) => (
            <div
              key={comm.id}
              className={`flex ${comm.sender_id === user.id ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[70%] p-3 rounded-lg ${comm.sender_id === user.id
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-gray-200 text-gray-800 rounded-bl-none'}
                `}
              >
                <p className='font-semibold text-xs mb-1'>{getSenderName(comm)}</p>
                <p>{comm.message_content}</p>
                <p className='text-xs opacity-80 mt-1'>
                  {/* Install date-fns for better formatting: npm install date-fns */}
                  {formatDistanceToNow(new Date(comm.timestamp), { addSuffix: true })}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </CardContent>
      <CardFooter className='p-4 border-t bg-white'>
        <form onSubmit={handleSendMessage} className='flex w-full gap-2'>
          <Input
            type='text'
            placeholder='Type your message...'
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className='flex-grow'
          />
          <Button type='submit'>Send</Button>
        </form>
      </CardFooter>
    </Card>
  );
}
