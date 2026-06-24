'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store';
import { NIGERIAN_STATES } from '@/lib/constants';

type Step = 'role' | 'details' | 'security' | 'kyc' | 'loading' | 'done';

const ROLES = [
  {
    value: 'user',
    label: 'Property Owner / Buyer',
    desc: 'Register, protect, and verify your property documents',
    icon: '🏠',
  },
  {
    value: 'surveyor',
    label: 'Licensed Surveyor',
    desc: 'Issue tamper-proof digital survey plans anchored on-chain',
    icon: '📐',
  },
  {
    value: 'lawyer',
    label: 'Estate Lawyer',
    desc: 'Conduct blockchain-backed due diligence for your clients',
    icon: '⚖️',
  },
  {
    value: 'government_officer',
    label: 'Government Officer',
    desc: 'Registry verification and dispute resolution access',
    icon: '🏛️',
  },
];

const STEPS = ['Role', 'Details', 'Security', 'KYC'];

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const [step, setStep] = useState<Step>('role');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    role: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    state: '',
    organization: '',
    password: '',
    confirmPassword: '',
    bvn: '',
    nin: '',
    agreeTerms: false,
  });

  const stepIndex = ['role', 'details', 'security', 'kyc'].indexOf(step);

  const next = () => {
    setError('');
    if (step === 'role') {
      if (!form.role) { setError('Please select your role.'); return; }
      setStep('details');
    } else if (step === 'details') {
      if (!form.firstName || !form.lastName || !form.email || !form.phone) {
        setError('Please fill in all required fields.'); return;
      }
      setStep('security');
    } else if (step === 'security') {
      if (!form.password || form.password.length < 8) {
        setError('Password must be at least 8 characters.'); return;
      }
      if (form.password !== form.confirmPassword) {
        setError('Passwords do not match.'); return;
      }
      setStep('kyc');
    } else if (step === 'kyc') {
      if (!form.agreeTerms) {
        setError('You must agree to the terms to continue.'); return;
      }
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    setStep('loading');
    await new Promise(r => setTimeout(r, 1600));
    setUser({
      id: 'usr_' + Math.random().toString(36).substring(2, 8),
      email: form.email,
      name: `${form.firstName} ${form.lastName}`,
      role: form.role,
      isVerified: false,
    });
    setStep('done');
    router.push('/dashboard');
  };

  const field = (label: string, key: keyof typeof form, opts?: {
    type?: string; placeholder?: string; required?: boolean;
  }) => (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6B7280] dark:text-white/50">
        {label} {opts?.required !== false && <span className="text-[#C9A84C]">*</span>}
      </label>
      <input
        type={opts?.type || 'text'}
        placeholder={opts?.placeholder || ''}
        value={form[key] as string}
        onChange={e => setForm({ ...form, [key]: e.target.value })}
        className="w-full rounded-lg border border-[#E8E0D0] bg-[#F7F4EF] px-4 py-2.5 text-sm text-[#0F2240] placeholder:text-[#9CA3AF] focus:border-[#C9A84C] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/30"
      />
    </div>
  );

  return (
    <div className="flex min-h-[92vh] items-center justify-center bg-[#F7F4EF] dark:bg-[#0A1628] px-4 py-16">
      <div className="w-full max-w-lg">

        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-[#0F2240]">
            <span className="text-lg font-bold text-[#C9A84C]">OV</span>
          </div>
          <h1 className="text-2xl font-bold text-[#0F2240] dark:text-white">Create your account</h1>
          <p className="mt-1.5 text-sm text-[#6B7280] dark:text-white/50">
            Join Nigeria's blockchain property verification platform
          </p>
        </div>

        {/* Step indicator */}
        {step !== 'loading' && step !== 'done' && (
          <div className="mb-6 flex items-center gap-2">
            {STEPS.map((s, i) => (
              <div key={s} className="flex flex-1 items-center gap-2">
                <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all ${
                  i < stepIndex
                    ? 'bg-green-500 text-white'
                    : i === stepIndex
                    ? 'bg-[#0F2240] text-white dark:bg-[#C9A84C] dark:text-[#0F2240]'
                    : 'bg-[#E8E0D0] text-[#9CA3AF] dark:bg-white/10 dark:text-white/30'
                }`}>
                  {i < stepIndex ? (
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : i + 1}
                </div>
                <span className={`text-xs font-medium ${i === stepIndex ? 'text-[#0F2240] dark:text-white' : 'text-[#9CA3AF] dark:text-white/30'}`}>
                  {s}
                </span>
                {i < STEPS.length - 1 && (
                  <div className={`h-px flex-1 ${i < stepIndex ? 'bg-green-500' : 'bg-[#E8E0D0] dark:bg-white/10'}`} />
                )}
              </div>
            ))}
          </div>
        )}

        <div className="rounded-xl border border-[#E8E0D0] bg-white p-8 dark:border-white/8 dark:bg-[#0D1B30]">

          {/* Step 1: Role */}
          {step === 'role' && (
            <div className="space-y-3">
              <p className="mb-4 text-sm font-medium text-[#0F2240] dark:text-white">I am a…</p>
              {ROLES.map(r => (
                <button
                  key={r.value}
                  onClick={() => setForm({ ...form, role: r.value })}
                  className={`flex w-full items-start gap-4 rounded-xl border p-4 text-left transition-all ${
                    form.role === r.value
                      ? 'border-[#C9A84C] bg-[#C9A84C]/5 dark:border-[#C9A84C] dark:bg-[#C9A84C]/8'
                      : 'border-[#E8E0D0] hover:border-[#C9A84C]/40 dark:border-white/8 dark:hover:border-[#C9A84C]/30'
                  }`}
                >
                  <span className="text-2xl">{r.icon}</span>
                  <div>
                    <p className="font-semibold text-[#0F2240] dark:text-white">{r.label}</p>
                    <p className="text-xs text-[#6B7280] dark:text-white/50">{r.desc}</p>
                  </div>
                  {form.role === r.value && (
                    <div className="ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C9A84C]">
                      <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Step 2: Details */}
          {step === 'details' && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {field('First Name', 'firstName', { placeholder: 'Oluwaseun' })}
                {field('Last Name', 'lastName', { placeholder: 'Adeyemi' })}
              </div>
              {field('Email Address', 'email', { type: 'email', placeholder: 'you@example.com' })}
              {field('Phone Number', 'phone', { type: 'tel', placeholder: '+234 800 000 0000' })}
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6B7280] dark:text-white/50">
                  State <span className="text-[#C9A84C]">*</span>
                </label>
                <select
                  value={form.state}
                  onChange={e => setForm({ ...form, state: e.target.value })}
                  className="w-full rounded-lg border border-[#E8E0D0] bg-[#F7F4EF] px-4 py-2.5 text-sm text-[#0F2240] focus:border-[#C9A84C] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
                >
                  <option value="">Select state…</option>
                  {NIGERIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              {(form.role === 'surveyor' || form.role === 'lawyer' || form.role === 'government_officer') &&
                field('Organisation / Firm', 'organization', { placeholder: 'e.g. Adeyemi & Co. Legal', required: false })
              }
            </div>
          )}

          {/* Step 3: Security */}
          {step === 'security' && (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6B7280] dark:text-white/50">
                  Password <span className="text-[#C9A84C]">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    placeholder="Min. 8 characters"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    className="w-full rounded-lg border border-[#E8E0D0] bg-[#F7F4EF] px-4 py-2.5 pr-10 text-sm text-[#0F2240] focus:border-[#C9A84C] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
                  />
                  <button type="button" onClick={() => setShowPw(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                </div>
                {/* Strength bar */}
                {form.password && (
                  <div className="mt-2">
                    <div className="flex gap-1">
                      {[1,2,3,4].map(i => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-all ${
                          form.password.length >= i * 3
                            ? i <= 1 ? 'bg-red-400' : i <= 2 ? 'bg-amber-400' : i <= 3 ? 'bg-blue-400' : 'bg-green-500'
                            : 'bg-[#E8E0D0] dark:bg-white/10'
                        }`} />
                      ))}
                    </div>
                    <p className="mt-1 text-[10px] text-[#9CA3AF] dark:text-white/40">
                      {form.password.length < 4 ? 'Too short' : form.password.length < 7 ? 'Weak' : form.password.length < 10 ? 'Fair' : 'Strong'}
                    </p>
                  </div>
                )}
              </div>
              {field('Confirm Password', 'confirmPassword', { type: 'password', placeholder: 'Re-enter password' })}
            </div>
          )}

          {/* Step 4: KYC */}
          {step === 'kyc' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#C9A84C]/30 bg-[#C9A84C]/5 p-4">
                <p className="mb-1 text-xs font-semibold text-[#C9A84C]">Why we need this</p>
                <p className="text-xs text-[#6B7280] dark:text-white/50">
                  BVN/NIN links your verified identity to every document you register. This is what makes our platform the first in Nigeria to tie a real person to a blockchain property record — and it's what prevents impersonation fraud.
                </p>
              </div>
              {field('BVN (Bank Verification Number)', 'bvn', { placeholder: '22xxxxxxxxx', required: false })}
              {field('NIN (National ID Number)', 'nin', { placeholder: '12345678901', required: false })}
              <p className="text-xs text-[#9CA3AF] dark:text-white/40">
                BVN/NIN can be added later from your dashboard. Your documents will have a lower risk score once verified.
              </p>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.agreeTerms}
                  onChange={e => setForm({ ...form, agreeTerms: e.target.checked })}
                  className="mt-0.5 h-4 w-4 rounded border-[#E8E0D0] accent-[#C9A84C]"
                />
                <span className="text-xs text-[#6B7280] dark:text-white/50">
                  I agree to the{' '}
                  <a href="#" className="text-[#C9A84C] hover:underline">Terms of Service</a>
                  {' '}and{' '}
                  <a href="#" className="text-[#C9A84C] hover:underline">Privacy Policy</a>.
                  I understand my document hashes will be stored on the Polygon blockchain permanently.
                </span>
              </label>
            </div>
          )}

          {/* Loading */}
          {step === 'loading' && (
            <div className="flex flex-col items-center py-8 text-center">
              <svg className="mb-4 h-12 w-12 animate-spin text-[#C9A84C]" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M12 2a10 10 0 0110 10" />
              </svg>
              <p className="font-semibold text-[#0F2240] dark:text-white">Creating your account…</p>
              <p className="mt-1 text-sm text-[#6B7280] dark:text-white/50">Setting up your secure profile</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <p className="mt-4 rounded-lg bg-red-50 px-4 py-2.5 text-xs text-red-600 dark:bg-red-500/10 dark:text-red-400">
              {error}
            </p>
          )}

          {/* Navigation */}
          {step !== 'loading' && step !== 'done' && (
            <div className={`mt-6 flex gap-3 ${stepIndex > 0 ? 'justify-between' : 'justify-end'}`}>
              {stepIndex > 0 && (
                <button
                  onClick={() => {
                    const steps: Step[] = ['role', 'details', 'security', 'kyc'];
                    setStep(steps[stepIndex - 1]);
                    setError('');
                  }}
                  className="rounded-lg border border-[#E8E0D0] px-5 py-2.5 text-sm font-medium text-[#6B7280] hover:bg-[#F7F4EF] transition-colors dark:border-white/10 dark:text-white/50 dark:hover:bg-white/5"
                >
                  ← Back
                </button>
              )}
              <button
                onClick={next}
                className="flex-1 rounded-lg bg-[#0F2240] py-2.5 text-sm font-semibold text-white hover:bg-[#1A3356] transition-colors dark:bg-[#C9A84C] dark:text-[#0F2240] dark:hover:bg-[#D4B665]"
              >
                {step === 'kyc' ? 'Create Account →' : 'Continue →'}
              </button>
            </div>
          )}

          {step === 'role' && (
            <p className="mt-5 text-center text-sm text-[#6B7280] dark:text-white/50">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-[#C9A84C] hover:underline">Sign in</Link>
            </p>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-[#9CA3AF] dark:text-white/30">
          Secured by Polygon blockchain · BVN/NIN encrypted · No raw documents stored
        </p>
      </div>
    </div>
  );
}
