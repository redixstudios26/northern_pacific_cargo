import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FedEx Virtual | Cargo Operations',
  description: 'FedEx Virtual regional cargo airline operations workspace.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
