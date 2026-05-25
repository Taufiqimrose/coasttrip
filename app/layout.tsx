import type { Metadata, Viewport } from 'next';
import { Young_Serif, Figtree } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';

const youngSerif = Young_Serif({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-young-serif',
  display: 'swap',
});

const figtree = Figtree({
  subsets: ['latin'],
  variable: '--font-figtree',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Coast Trip',
  description: 'Pacific Coast Highway — Sacramento to Los Angeles, Jun 29 – Jul 1, 2026',
};

export const viewport: Viewport = {
  themeColor: '#1C1917',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${youngSerif.variable} ${figtree.variable}`}>
      <body className="font-body antialiased bg-[var(--bg-deep)] text-[var(--text-primary)]">
        {children}
        <div className="grain" aria-hidden="true" />
        <Toaster
          theme="dark"
          richColors
          position="top-center"
          toastOptions={{
            style: {
              background: 'var(--bg-surface)',
              border: '1px solid rgba(212, 168, 83, 0.1)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-figtree), system-ui, sans-serif',
            },
          }}
        />
      </body>
    </html>
  );
}
