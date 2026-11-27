import type { Metadata } from 'next';
import { Suspense } from 'react';
import AuthPage from '@/components/auth-page';

export const metadata: Metadata = {
  title: 'Sign in | FedEx Virtual',
  description: 'Sign in or create a FedEx Virtual operations account.',
};

export default function LoginPage() {
  return <Suspense fallback={<main className="auth-screen" aria-label="Loading account access" />}><AuthPage /></Suspense>;
}
