import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Providers from './providers';
import Nav from '@/components/nav';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Mission Control',
  description: 'OpenClaw Mission Control Dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans bg-[#09090b] text-white min-h-screen antialiased`}>
        <Providers>
          <Nav />
          <main className="pt-14">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
