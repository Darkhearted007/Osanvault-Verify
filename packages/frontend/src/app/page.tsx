'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

const FRAUD_STATS = [
  { value: '$4B', label: 'lost to land fraud annually in Nigeria' },
  { value: '97%', label: 'of Nigerian land has no formal title' },
  { value: '₦36T', label: 'locked in dead capital from title disputes' },
  { value: '1,577+', label: 'fraud petitions in Lagos since 2020' },
];

const FEATURES = [
  {
    eyebrow: 'SHA-256 + Polygon',
    title: 'Immutable document fingerprint',
    body: 'Every document is cryptographically hashed and anchored on-chain. No registry official, no developer, no government can alter or delete it.',
    accent: '#C9A84C',
  },
  {
    eyebrow: 'AI Fraud Engine',
    title: 'Risk score before you buy',
    body: 'Duplicate detection, Omonile conflict zones, ownership chain anomalies, forged stamp patterns — combined into a single 0–100 risk score.',
    accent: '#E05A2B',
  },
  {
    eyebrow: 'KYC + Title Linked',
    title: 'Person and property, one record',
    body: 'BVN/NIN-verified owner identity is anchored to the document hash. No more impersonation. No more ghost sellers.',
    accent: '#2A7A4B',
  },
  {
    eyebrow: 'Open Verification API',
    title: 'Banks and lenders can check instantly',
    body: 'Any institution — mortgage bank, fintech lender, notary — can call our public API to verify a property title in milliseconds, not weeks.',
    accent: '#1E3A5F',
  },
];

const DOCUMENT_TYPES = [
  'Certificate of Occupancy',
  'Deed of Assignment',
  'Survey Plan',
  'Governor\'s Consent',
  'Power of Attorney',
  'Building Plan Approval',
];

const STEPS = [
  { label: 'Upload document', sub: 'PDF, JPEG, PNG accepted' },
  { label: 'SHA-256 hash computed', sub: 'In your browser, never leaves your device raw' },
  { label: 'Hash anchored on Polygon', sub: 'Immutable, public, permanent' },
  { label: 'Risk score generated', sub: 'Fraud engine checks 12 signal types' },
  { label: 'QR certificate issued', sub: 'Anyone can verify with a scan' },
];

export default function HomePage() {
  const [activeDoc, setActiveDoc] = useState(0);
  const [ticker, setTicker] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTicker(n => n + 1), 2800);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    setActiveDoc(ticker % DOCUMENT_TYPES.length);
  }, [ticker]);

  return (
    <div className="flex flex-col bg-white dark:bg-[#0A1628]">

      {/* ── HERO ── */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden bg-[#0F2240]">
        {/* Subtle grid lines */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

        {/* Gold accent bar — the signature element */}
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-[#C9A84C] to-transparent" />

        <div className="container relative z-10 py-24">
          <div className="max-w-4xl">

            {/* Network pill */}
            <div className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-white/60 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
              Live on Polygon — Amoy Testnet
              <span className="ml-1 h-3 w-px bg-white/20" />
              <span className="text-white/40">DocumentRegistry.sol deployed</span>
            </div>

            {/* Headline */}
            <h1 className="mb-6 text-5xl font-bold leading-[1.1] tracking-tight text-white lg:text-7xl">
              Verify Before
              <br />
              <span className="text-[#C9A84C]">You Buy.</span>
            </h1>

            {/* Rotating document type */}
            <p className="mb-3 text-lg text-white/50">
              Nigeria's only blockchain-anchored verification for your
            </p>
            <div className="mb-10 h-10 overflow-hidden">
              {DOCUMENT_TYPES.map((doc, i) => (
                <div
                  key={doc}
                  className="h-10 flex items-center text-2xl font-semibold text-[#C9A84C] transition-all duration-500"
                  style={{
                    transform: `translateY(${(i - activeDoc) * 40}px)`,
                    opacity: i === activeDoc ? 1 : 0,
                    position: i === 0 ? 'relative' : 'absolute',
                  }}
                >
                  {doc}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-4">
              <Link href="/verify">
                <button className="inline-flex h-13 items-center rounded-md bg-[#C9A84C] px-8 py-4 text-sm font-semibold text-[#0F2240] transition-all hover:bg-[#D4B665] active:scale-[0.98]">
                  Verify a Document →
                </button>
              </Link>
              <Link href="/register">
                <button className="inline-flex h-13 items-center rounded-md border border-white/15 bg-white/5 px-8 py-4 text-sm font-medium text-white transition-all hover:bg-white/10">
                  Register Your Property
                </button>
              </Link>
            </div>
          </div>

          {/* Fraud stat — right column on desktop */}
          <div className="mt-16 lg:absolute lg:right-12 lg:top-1/2 lg:-translate-y-1/2 lg:mt-0 lg:w-72">
            <div className="rounded-xl border border-white/8 bg-white/4 p-6 backdrop-blur-sm">
              <p className="mb-1 text-xs font-medium uppercase tracking-widest text-[#C9A84C]">The Problem</p>
              <p className="text-4xl font-bold text-white">$4B</p>
              <p className="mt-1 text-sm text-white/50">lost annually to Nigerian land fraud</p>
              <div className="mt-4 h-px bg-white/8" />
              <p className="mt-4 text-xs text-white/40">
                Only 3% of Nigerian land has a formal title. Òsánvault Verify creates the missing trust layer.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS TICKER ── */}
      <section className="border-y border-[#E8E0D0] bg-[#F7F4EF] dark:border-white/8 dark:bg-[#0A1628]">
        <div className="container grid grid-cols-2 gap-px md:grid-cols-4">
          {FRAUD_STATS.map((s) => (
            <div key={s.value} className="py-8 px-6 text-center">
              <div className="text-3xl font-bold text-[#0F2240] dark:text-white">{s.value}</div>
              <div className="mt-1 text-xs text-[#6B7280] dark:text-white/50">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-24 bg-white dark:bg-[#0A1628]">
        <div className="container">
          <div className="mb-16 max-w-xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#C9A84C]">The Process</p>
            <h2 className="text-4xl font-bold text-[#0F2240] dark:text-white leading-tight">
              From document to<br />blockchain proof in minutes
            </h2>
          </div>

          <div className="relative">
            {/* Connecting line */}
            <div className="absolute left-6 top-8 bottom-8 w-px bg-[#E8E0D0] dark:bg-white/8 hidden md:block" />

            <div className="space-y-0">
              {STEPS.map((step, i) => (
                <div key={step.label} className="flex gap-8 group">
                  <div className="relative flex flex-col items-center">
                    <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#C9A84C] bg-white dark:bg-[#0A1628] text-sm font-bold text-[#C9A84C]">
                      {String(i + 1).padStart(2, '0')}
                    </div>
                  </div>
                  <div className="pb-10 pt-2.5">
                    <p className="font-semibold text-[#0F2240] dark:text-white">{step.label}</p>
                    <p className="mt-0.5 text-sm text-[#6B7280] dark:text-white/50">{step.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-24 bg-[#F7F4EF] dark:bg-[#0D1B30]">
        <div className="container">
          <div className="mb-16 max-w-xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#C9A84C]">What We Built</p>
            <h2 className="text-4xl font-bold text-[#0F2240] dark:text-white leading-tight">
              What nobody else<br />has built yet
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {FEATURES.map((f) => (
              <div key={f.title} className="group rounded-xl border border-[#E8E0D0] bg-white p-8 transition-shadow hover:shadow-lg dark:border-white/8 dark:bg-[#0A1628]">
                <div className="mb-1 text-xs font-semibold uppercase tracking-widest" style={{ color: f.accent }}>
                  {f.eyebrow}
                </div>
                <h3 className="mb-3 text-xl font-bold text-[#0F2240] dark:text-white">{f.title}</h3>
                <p className="text-sm leading-relaxed text-[#6B7280] dark:text-white/55">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHO IT'S FOR ── */}
      <section className="py-24 bg-white dark:bg-[#0A1628]">
        <div className="container">
          <div className="mb-16 max-w-xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#C9A84C]">Who Uses This</p>
            <h2 className="text-4xl font-bold text-[#0F2240] dark:text-white leading-tight">
              Built for every player<br />in the chain
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { role: 'Property Buyers', desc: 'Verify a title before wiring a single naira. Know if a C of O is real, if the land has been sold before, and if the seller is who they say they are.' },
              { role: 'Diaspora Investors', desc: 'Buy Nigerian land from London, Toronto, or Houston with the same confidence as being on the ground. Every document verified, on-chain, in minutes.' },
              { role: 'Estate Lawyers', desc: 'Issue digital due diligence reports backed by blockchain proof. No more disputed paper searches. Your opinion, anchored to an immutable record.' },
              { role: 'Banks & Mortgage Lenders', desc: 'Call our API to verify collateral before approving any property-backed loan. Automated, instant, auditable.' },
              { role: 'Estate Surveyors', desc: 'Issue digital survey plans registered on-chain. Clients can verify your work is unaltered from the moment you issued it.' },
              { role: 'Real Estate Developers', desc: 'Register every allocation on-chain. Eliminate double-allocation disputes. Every buyer gets cryptographic proof of their plot.' },
            ].map((item) => (
              <div key={item.role} className="rounded-xl border border-[#E8E0D0] p-6 dark:border-white/8">
                <p className="mb-2 font-semibold text-[#0F2240] dark:text-white">{item.role}</p>
                <p className="text-sm text-[#6B7280] leading-relaxed dark:text-white/55">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 bg-[#0F2240]">
        <div className="container text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#C9A84C]">Get Started</p>
          <h2 className="mb-4 text-4xl font-bold text-white">
            The document either checks out<br />or it doesn't. Find out now.
          </h2>
          <p className="mb-10 text-white/50 max-w-lg mx-auto">
            No login required to verify. Upload any Nigerian property document and get a blockchain-anchored result in under 60 seconds.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/verify">
              <button className="inline-flex items-center rounded-md bg-[#C9A84C] px-8 py-4 text-sm font-semibold text-[#0F2240] hover:bg-[#D4B665] transition-all">
                Verify a Document Free →
              </button>
            </Link>
            <Link href="/register">
              <button className="inline-flex items-center rounded-md border border-white/15 bg-white/5 px-8 py-4 text-sm font-medium text-white hover:bg-white/10 transition-all">
                Register & Protect Your Property
              </button>
            </Link>
          </div>
          <p className="mt-8 text-xs text-white/30">
            Powered by Polygon blockchain · SHA-256 document hashing · Built by Òsánvault Africa Ltd.
          </p>
        </div>
      </section>

    </div>
  );
}
