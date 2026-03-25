import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import AuthGuard from '../components/AuthGuard';
import AppLayout from '../components/AppLayout';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Sistem Edukasi Pembelajaran | Platform Akademik',
  description: 'Comprehensive academic management system',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} flex h-screen w-full bg-slate-50 text-slate-900`}>
        <AuthGuard>
          <AppLayout>
            {children}
          </AppLayout>
        </AuthGuard>
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
