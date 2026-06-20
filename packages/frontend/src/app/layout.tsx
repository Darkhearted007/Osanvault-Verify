import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Header, Footer } from '@/components/layout/header-footer';
import { ThemeProvider } from '@/components/layout/theme-provider';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'ÒsánVault Verify — Verify Before You Buy',
    template: '%s | ÒsánVault Verify',
  },
  description:
    'Blockchain-backed property document verification platform for Nigeria. Verify land titles, deeds, and property documents instantly with SHA-256 blockchain fingerprints.',
  keywords: [
    'property verification',
    'land title',
    'blockchain',
    'Nigeria',
    'document verification',
    'real estate',
    'fraud prevention',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_NG',
    siteName: 'ÒsánVault Verify',
    title: 'ÒsánVault Verify — Verify Before You Buy',
    description:
      'Blockchain-backed property document verification platform for Nigeria.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}