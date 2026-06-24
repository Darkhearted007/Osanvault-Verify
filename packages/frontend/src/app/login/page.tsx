'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store';

type LoginStep = 'credentials' | 'loading' | 'done';

const ROLES_DISPLAY: Record<string, string> = {
  user: 'Property Owner / Buyer',
  surveyor: 'Licensed Surveyor (NIS)',
  lawyer: 'Estate Lawyer',
  government_officer: 'Government Officer',
  admin: 'Administrator',
};

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const [step, setStep] = useState<LoginStep>('credentials');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ email: '', password: '' });

  const handleSubmit = async () => {
    if (!form.email || !form.password) {
      setError('Please enter your email and password.');
      return;
    }
    setError('');
    setStep('loading');
    // Simulate auth — replace with real API call
    await new Promise(r => setTimeout(r, 1400));
    setUser({
      id: 'usr_demo_001',
      email: form.email,
      name: 'Demo User',
      role: 'user',
      isVerified: true,
    });
    setStep('done');
    router.push('/dashboard');
  };

  return (
    <div className="flex min-h-[92vh] items-center justify-center bg-[#F7F4EF] dark:bg-[#0A1628] px-4 py-16">
      <div className="w-full max-w-md">

        {/* Logo mark */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-[#0F2240]">
            <span className="text-lg font-bold text-[#C9A84C]">OV</span>
          </div>
          <h1 className="text-2xl font-bold text-[#0F2240] dark:text-white">Welcome back</h1>
          <p className="mt-1.5 text-sm text-[#6B7280] dark:text-white/50">
            Sign in to your Òsánvault Verify account
          </p>
        </div>

        <div className="rounded-xl border border-[#E8E0D0] bg-white p-8 dark:border-white/8 dark:bg-[#0D1B30]">

          {/* Wallet connect — top option */}
          <button className="mb-6 flex w-full items-center justify-center gap-3 rounded-lg border border-[#E8E0D0] bg-[#F7F4EF] py-3 text-sm font-medium text-[#0F2240] transition-colors hover:bg-[#EDE9E0] dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/8">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="6" width="20" height="14" rx="2" stroke="#C9A84C" strokeWidth="1.5"/>
              <path d="M16 13a1 1 0 110 2 1 1 0 010-2z" fill="#C9A84C"/>
              <path d="M2 10h20" stroke="#C9A84C" strokeWidth="1.5"/>
            </svg>
            Connect Wallet (Web3 Sign-In)
          </button>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-[#E8E0D0] dark:border-white/8" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-3 text-xs text-[#9CA3AF] dark:bg-[#0D1B30] dark:text-white/40">
                or sign in with email
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {/* Email */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6B7280] dark:text-white/50">
                Email Address
              </label>
              <input
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg border border-[#E8E0D0] bg-[#F7F4EF] px-4 py-2.5 text-sm text-[#0F2240] placeholder:text-[#9CA3AF] focus:border-[#C9A84C] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/30"
              />
            </div>

            {/* Password */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wide text-[#6B7280] dark:text-white/50">
                  Password
                </label>
                <button type="button" className="text-xs text-[#C9A84C] hover:underline">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Your password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                  className="w-full rounded-lg border border-[#E8E0D0] bg-[#F7F4EF] px-4 py-2.5 pr-10 text-sm text-[#0F2240] placeholder:text-[#9CA3AF] focus:border-[#C9A84C] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#6B7280] dark:text-white/30 dark:hover:text-white/60"
                >
                  {showPw ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <p className="rounded-lg bg-red-50 px-4 py-2.5 text-xs text-red-600 dark:bg-red-500/10 dark:text-red-400">
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={step === 'loading'}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2240] py-3 text-sm font-semibold text-white transition-all hover:bg-[#1A3356] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#C9A84C] dark:text-[#0F2240] dark:hover:bg-[#D4B665]"
            >
              {step === 'loading' ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Signing in…
                </>
              ) : 'Sign In →'}
            </button>
          </div>

          <p className="mt-6 text-center text-sm text-[#6B7280] dark:text-white/50">
            No account yet?{' '}
            <Link href="/register" className="font-semibold text-[#C9A84C] hover:underline">
              Create one free
            </Link>
          </p>
        </div>

        {/* Trust note */}
        <p className="mt-6 text-center text-xs text-[#9CA3AF] dark:text-white/30">
          Secured by Polygon blockchain · No land data stored without your consent
        </p>
      </div>
    </div>
  );
}
