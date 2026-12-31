import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { AssistantWidget } from '@/components/assistant-widget';
import { MotionProvider } from '@/components/ui/motion-primitives';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: { default: 'CaterPro — Catering Marketplace & Event Management', template: '%s | CaterPro' },
  description:
    'Discover fixed-price catering packages from verified hospitality partners, coordinate live event milestones, and pay securely after service completion.',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400;1,500;1,600&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-ivory text-charcoal antialiased">
        <MotionProvider>
          <div className="flex min-h-screen flex-col">
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </div>
          <AssistantWidget />
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              style: {
                borderRadius: '14px',
                border: '1px solid #DFDDD5',
                fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
                boxShadow: '0 14px 36px -14px rgba(20, 51, 40, 0.16)',
              },
            }}
          />
        </MotionProvider>
      </body>
    </html>
  );
}
