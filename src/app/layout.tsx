import './globals.css';
import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AuthProvider } from '@/hooks/useAuth';
import { NotificationProvider } from '@/components/NotificationSystem';

export const metadata: Metadata = {
  title: 'DaycareConnect - Enterprise Daycare Platform',
  description: 'Enterprise solution for corporations to manage childcare benefits for employees.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en'>
      <body className='flex flex-col min-h-screen'>
        <AuthProvider>
          <NotificationProvider>
            <Navbar />
            <main className='flex-grow container mx-auto p-4'>{children}</main>
            <Footer />
          </NotificationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
