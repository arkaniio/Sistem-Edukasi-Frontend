'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '../store/auth';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { checkAuth, token } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    checkAuth();
    setMounted(true);
  }, [checkAuth]);

  useEffect(() => {
    if (mounted) {
      const path = pathname.replace(/\/$/, '') || '/';
      const isAuthPage = path === '/login' || path === '/register';
      
      console.log('[AuthGuard] Checking auth. Path:', path, 'isAuthPage:', isAuthPage, 'hasToken:', !!token);
      
      if (!token && !isAuthPage) {
        console.log('[AuthGuard] No token and not on auth page. Redirecting to login...');
        router.push('/login');
      } else if (token && isAuthPage) {
        console.log('[AuthGuard] Token found but on auth page. Redirecting to home...');
        router.push('/');
      }
    }
  }, [token, pathname, mounted, router]);

  if (!mounted) return null;

  return <>{children}</>;
}
