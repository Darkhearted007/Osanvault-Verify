'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore, useThemeStore } from '@/store';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { SITE_NAME } from '@/lib/constants';
import { useState } from 'react';

const navigation = [
  { name: 'Home', href: '/' },
  { name: 'Verify', href: '/verify' },
  { name: 'Upload', href: '/upload', requiresAuth: true },
  { name: 'Dashboard', href: '/dashboard', requiresAuth: true },
];

export function Header() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:bg-brand-deepBlueDark/95">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-deepBlue">
              <span className="text-sm font-bold text-brand-gold">OV</span>
            </div>
            <span className="hidden font-bold text-brand-deepBlue sm:inline-block dark:text-white">
              {SITE_NAME}
            </span>
          </Link>

          <nav className="hidden md:flex md:gap-1">
            {navigation.map((item) => {
              if (item.requiresAuth && !isAuthenticated) return null;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'px-3 py-2 text-sm font-medium rounded-md transition-colors',
                    pathname === item.href
                      ? 'text-brand-deepBlue bg-brand-deepBlue/5'
                      : 'text-muted-foreground hover:text-brand-deepBlue hover:bg-brand-deepBlue/5'
                  )}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="rounded-md p-2 text-muted-foreground hover:text-brand-deepBlue"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            )}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="hidden text-sm font-medium text-muted-foreground hover:text-brand-deepBlue sm:inline-block"
              >
                {user?.name || 'Dashboard'}
              </Link>
              <Button variant="outline" size="sm" onClick={logout}>
                Logout
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="primary" size="sm">
                  Sign Up
                </Button>
              </Link>
            </div>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-md p-2 text-muted-foreground md:hidden"
            aria-label="Open menu"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t bg-white p-4 md:hidden dark:bg-brand-deepBlueDark">
          <nav className="flex flex-col gap-2">
            {navigation.map((item) => {
              if (item.requiresAuth && !isAuthenticated) return null;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'px-3 py-2 text-sm font-medium rounded-md transition-colors',
                    pathname === item.href
                      ? 'text-brand-deepBlue bg-brand-deepBlue/5'
                      : 'text-muted-foreground hover:text-brand-deepBlue'
                  )}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t bg-brand-deepBlue text-white">
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gold">
                <span className="text-sm font-bold text-brand-deepBlue">OV</span>
              </div>
              <span className="font-bold">{SITE_NAME}</span>
            </div>
            <p className="text-sm text-white/70">
              Blockchain-backed property document verification for Nigeria.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-3 text-brand-gold">Platform</h3>
            <ul className="space-y-2 text-sm text-white/70">
              <li><Link href="/verify" className="hover:text-brand-gold transition-colors">Verify Document</Link></li>
              <li><Link href="/upload" className="hover:text-brand-gold transition-colors">Upload Document</Link></li>
              <li><Link href="/search" className="hover:text-brand-gold transition-colors">Search Properties</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-3 text-brand-gold">Resources</h3>
            <ul className="space-y-2 text-sm text-white/70">
              <li><Link href="/about" className="hover:text-brand-gold transition-colors">About Us</Link></li>
              <li><Link href="/docs" className="hover:text-brand-gold transition-colors">Documentation</Link></li>
              <li><Link href="/faq" className="hover:text-brand-gold transition-colors">FAQ</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-3 text-brand-gold">Contact</h3>
            <ul className="space-y-2 text-sm text-white/70">
              <li>Lagos, Nigeria</li>
              <li>hello@osanvault.com</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-white/10 pt-8 text-center text-sm text-white/50">
          &copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}