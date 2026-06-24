'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';

type Method = 'upload' | 'hash';
type Status = 'idle' | 'loading' | 'valid' | 'tampered' | 'not_found';

interface VerifyResult {
  status: 'valid' | 'tampered' | 'not_found';
  riskScore: number;
  document?: {
    id: string;
    title: string;
    type: string;
    state: string;
    registeredAt: string;
    ownerVerified: boolean;
  };
  blockchain?: {
    txHash: string;
    block: number;
    timestamp: string;
    network: string;
  };
  riskFlags: string[];
  ownershipChain: { event: string; date: string; party: string }[];
}

const RISK_SIGNALS = [
  'Duplicate document check',
  'Ownership chain integrity',
  'Omonile conflict zone scan',
  'Forged stamp pattern detection',
  'Document metadata analysis',
  'Multiple claimant history',
  'Government acquisition check',
  'Encumbrance search',
  'Seller identity cross-check',
  'Registry consistency check',
  'Transfer velocity analysis',
  'Dispute court records',
];

function RiskGauge({ score }: { score: number }) {
  const color = score < 30 ? '#22C55E' : score < 65 ? '#F59E0B' : '#EF4444';
  const label = score < 30 ? 'Low Risk' : score < 65 ? 'Medium Risk' : 'High Risk';
  const circumference = 2 * Math.PI * 40;
  const dash = circumference * (1 - score / 100);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative h-24 w-24">
        <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="#E8E0D0" strokeWidth="8" className="dark:stroke-white/10" />
          <circle
            cx="50" cy="50" r="40" fill="none"
            stroke={color} strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={dash}
            strokeLinecap="round"
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-[#0F2240] dark:text-white">{score}</span>
          <span className="text-[10px] text-[#6B7280] dark:text-white/50">/ 100</span>
        </div>
      </div>
      <span className="text-xs font-semibold" style={{ color }}>{label}</span>
    </div>
  );
}

export default function VerifyPage() {
  const [method, setMethod] = useState<Method>('upload');
  const [status, setStatus] = useState<Status>('idle');
  const [file, setFile] = useState<File | null>(null);
  const [hashInput, setHashInput] = useState('');
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [scanStage, setScanStage] = useState(0);

  const runVerification = async () => {
    setStatus('loading');
    setScanStage(0);
    for (let i = 0; i <= RISK_SIGNALS.length; i++) {
      await new Promise(r => setTimeout(r, 200));
      setScanStage(i);
    }
    // Simulate a verified result with low risk
    setResult({
      status: 'valid',
      riskScore: 12,
      document: {
        id: 'OV-A3F7K2',
        title: file?.name?.replace(/\.[^.]+$/, '') || 'Certificate of Occupancy — Plot 12',
        type: 'Certificate of Occupancy',
        state: 'Lagos',
        registeredAt: '2024-11-03T09:14:22Z',
        ownerVerified: true,
      },
      blockchain: {
        txHash: '0x7a3d…f8c1',
        block: 14728391,
        timestamp: '2024-11-03T09:17:45Z',
        network: 'Polygon Amoy',
      },
      riskFlags: [],
      ownershipChain: [
        { event: 'Initial registration', date: 'Nov 2024', party: 'Verified owner (KYC ✓)' },
        { event: 'Document anchored on-chain', date: 'Nov 2024', party: 'Òsánvault Verify' },
      ],
    });
    setStatus('valid');
  };

  const reset = () => {
    setStatus('idle'); setResult(null); setFile(null);
    setHashInput(''); setScanStage(0);
  };

  return (
    <div className="min-h-screen bg-[#F7F4EF] dark:bg-[#0A1628] py-16">
      <div className="container">
        <div className="mx-auto max-w-3xl">

          {/* Header */}
          <div className="mb-10">
            <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-[#6B7280] hover:text-[#0F2240] dark:text-white/50 dark:hover:text-white">
              ← Back
            </Link>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#C9A84C]">Verify Document</p>
            <h1 className="text-3xl font-bold text-[#0F2240] dark:text-white">
              Is this document genuine?
            </h1>
            <p className="mt-2 text-sm text-[#6B7280] dark:text-white/50">
              Upload a property document or paste its SHA-256 hash. We check 12 fraud signals and verify against the Polygon blockchain in seconds.
            </p>
          </div>

          {/* Idle: Input */}
          {status === 'idle' && (
            <div className="rounded-xl border border-[#E8E0D0] bg-white dark:border-white/8 dark:bg-[#0D1B30] overflow-hidden">
              {/* Method tabs */}
              <div className="flex border-b border-[#E8E0D0] dark:border-white/8">
                {(['upload', 'hash'] as Method[]).map(m => (
                  <button
                    key={m}
                    onClick={() => setMethod(m)}
                    className={`flex-1 py-3.5 text-sm font-medium transition-colors ${
                      method === m
                        ? 'border-b-2 border-[#C9A84C] text-[#0F2240] dark:text-white'
                        : 'text-[#6B7280] hover:text-[#0F2240] dark:text-white/50 dark:hover:text-white'
                    }`}
                  >
                    {m === 'upload' ? 'Upload Document' : 'Enter Hash / Document ID'}
                  </button>
                ))}
              </div>

              <div className="p-8">
                {method === 'upload' && (
                  <div className="space-y-6">
                    <label className="block">
                      <div className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed py-14 text-center transition-all cursor-pointer ${
                        file
                          ? 'border-green-300 bg-green-50 dark:border-green-500/30 dark:bg-green-500/5'
                          : 'border-[#D1C9B8] bg-[#F7F4EF] hover:border-[#C9A84C] dark:border-white/10 dark:bg-white/3 dark:hover:border-[#C9A84C]'
                      }`}>
                        {file ? (
                          <>
                            <svg className="mb-3 h-10 w-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="font-medium text-[#0F2240] dark:text-white">{file.name}</p>
                            <p className="text-sm text-[#6B7280] dark:text-white/50">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                          </>
                        ) : (
                          <>
                            <svg className="mb-3 h-10 w-10 text-[#9CA3AF] dark:text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                            <p className="font-medium text-[#0F2240] dark:text-white">Drop document or click to browse</p>
                            <p className="mt-1 text-sm text-[#6B7280] dark:text-white/50">PDF, JPEG, PNG, WebP · max 10MB</p>
                          </>
                        )}
                      </div>
                      <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.webp"
                        onChange={e => { const f = e.target.files?.[0]; if (f) setFile(f); }} />
                    </label>
                    <button
                      disabled={!file}
                      onClick={runVerification}
                      className="w-full rounded-lg bg-[#0F2240] py-3.5 text-sm font-semibold text-white transition-all hover:bg-[#1A3356] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#C9A84C] dark:text-[#0F2240] dark:hover:bg-[#D4B665]"
                    >
                      Verify Document →
                    </button>
                  </div>
                )}

                {method === 'hash' && (
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6B7280] dark:text-white/50">
                        SHA-256 Hash or Document ID
                      </label>
                      <input
                        type="text"
                        value={hashInput}
                        onChange={e => setHashInput(e.target.value)}
                        placeholder="0x7a3df8c1… or OV-A3F7K2"
                        className="w-full rounded-lg border border-[#E8E0D0] bg-[#F7F4EF] px-4 py-3 font-mono text-sm text-[#0F2240] placeholder:text-[#9CA3AF] focus:border-[#C9A84C] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/30"
                      />
                    </div>
                    <button
                      disabled={!hashInput.trim()}
                      onClick={runVerification}
                      className="w-full rounded-lg bg-[#0F2240] py-3.5 text-sm font-semibold text-white transition-all hover:bg-[#1A3356] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#C9A84C] dark:text-[#0F2240]"
                    >
                      Verify Hash →
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Loading: Scanning */}
          {status === 'loading' && (
            <div className="rounded-xl border border-[#E8E0D0] bg-white p-8 dark:border-white/8 dark:bg-[#0D1B30]">
              <div className="mb-6 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center">
                  <svg className="h-12 w-12 animate-spin text-[#C9A84C]" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                    <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M12 2a10 10 0 0110 10" />
                  </svg>
                </div>
                <p className="font-semibold text-[#0F2240] dark:text-white">Running fraud intelligence scan</p>
                <p className="text-sm text-[#6B7280] dark:text-white/50">Checking {RISK_SIGNALS.length} risk signals…</p>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {RISK_SIGNALS.map((signal, i) => (
                  <div key={signal} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs transition-all duration-300 ${
                    i < scanStage
                      ? 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400'
                      : i === scanStage
                      ? 'bg-[#C9A84C]/10 text-[#C9A84C]'
                      : 'bg-[#F7F4EF] text-[#9CA3AF] dark:bg-white/4 dark:text-white/30'
                  }`}>
                    <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{
                      backgroundColor: i < scanStage ? '#22C55E' : i === scanStage ? '#C9A84C' : '#D1C9B8'
                    }} />
                    {signal}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Result */}
          {result && status !== 'loading' && (
            <div className="space-y-4">
              {/* Verdict banner */}
              <div className={`flex items-center gap-4 rounded-xl border p-6 ${
                result.status === 'valid'
                  ? 'border-green-200 bg-green-50 dark:border-green-500/20 dark:bg-green-500/8'
                  : result.status === 'tampered'
                  ? 'border-red-200 bg-red-50 dark:border-red-500/20 dark:bg-red-500/8'
                  : 'border-gray-200 bg-gray-50 dark:border-white/10 dark:bg-white/4'
              }`}>
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                  result.status === 'valid' ? 'bg-green-100 dark:bg-green-500/20'
                  : 'bg-red-100 dark:bg-red-500/20'
                }`}>
                  {result.status === 'valid' ? (
                    <svg className="h-6 w-6 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : (
                    <svg className="h-6 w-6 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  )}
                </div>
                <div className="flex-1">
                  <p className={`font-bold text-lg ${result.status === 'valid' ? 'text-green-800 dark:text-green-400' : 'text-red-800 dark:text-red-400'}`}>
                    {result.status === 'valid' ? 'Document is Authentic' : result.status === 'tampered' ? 'Document May Be Tampered' : 'Document Not Found'}
                  </p>
                  <p className={`text-sm ${result.status === 'valid' ? 'text-green-700 dark:text-green-500/80' : 'text-red-700 dark:text-red-500/80'}`}>
                    {result.status === 'valid'
                      ? 'Hash matches blockchain record · 12/12 fraud signals cleared'
                      : 'Document hash does not match the on-chain record'}
                  </p>
                </div>
                {/* Risk gauge */}
                <RiskGauge score={result.riskScore} />
              </div>

              {/* Two-column details */}
              <div className="grid gap-4 md:grid-cols-2">
                {/* Document details */}
                {result.document && (
                  <div className="rounded-xl border border-[#E8E0D0] bg-white dark:border-white/8 dark:bg-[#0D1B30] overflow-hidden">
                    <div className="border-b border-[#E8E0D0] px-5 py-3.5 dark:border-white/8">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280] dark:text-white/50">Document Details</p>
                    </div>
                    <div className="divide-y divide-[#E8E0D0] dark:divide-white/8">
                      {[
                        { label: 'ID', value: result.document.id },
                        { label: 'Title', value: result.document.title },
                        { label: 'Type', value: result.document.type },
                        { label: 'State', value: result.document.state },
                        { label: 'Registered', value: new Date(result.document.registeredAt).toLocaleDateString() },
                        { label: 'Owner KYC', value: result.document.ownerVerified ? '✓ Verified (BVN/NIN)' : 'Not verified' },
                      ].map(row => (
                        <div key={row.label} className="flex items-center justify-between gap-3 px-5 py-3">
                          <span className="text-xs text-[#6B7280] dark:text-white/50 shrink-0">{row.label}</span>
                          <span className="text-right text-xs font-medium text-[#0F2240] dark:text-white truncate">{row.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Blockchain record */}
                {result.blockchain && (
                  <div className="rounded-xl border border-[#E8E0D0] bg-white dark:border-white/8 dark:bg-[#0D1B30] overflow-hidden">
                    <div className="border-b border-[#E8E0D0] px-5 py-3.5 dark:border-white/8">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280] dark:text-white/50">Blockchain Record</p>
                    </div>
                    <div className="divide-y divide-[#E8E0D0] dark:divide-white/8">
                      {[
                        { label: 'Network', value: result.blockchain.network },
                        { label: 'Tx Hash', value: result.blockchain.txHash, mono: true },
                        { label: 'Block', value: result.blockchain.block.toLocaleString() },
                        { label: 'Anchored', value: new Date(result.blockchain.timestamp).toLocaleString() },
                      ].map(row => (
                        <div key={row.label} className="flex items-center justify-between gap-3 px-5 py-3">
                          <span className="text-xs text-[#6B7280] dark:text-white/50 shrink-0">{row.label}</span>
                          <span className={`text-right text-xs font-medium text-[#0F2240] dark:text-white truncate ${row.mono ? 'font-mono' : ''}`}>{row.value}</span>
                        </div>
                      ))}
                    </div>
                    <div className="px-5 py-4">
                      <a href="#" target="_blank" rel="noopener noreferrer" className="block w-full rounded-lg border border-[#C9A84C]/40 py-2 text-center text-xs font-medium text-[#C9A84C] hover:bg-[#C9A84C]/8 transition-colors">
                        View on Polygonscan →
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Fraud signals grid */}
              <div className="rounded-xl border border-[#E8E0D0] bg-white dark:border-white/8 dark:bg-[#0D1B30] overflow-hidden">
                <div className="border-b border-[#E8E0D0] px-5 py-3.5 dark:border-white/8">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280] dark:text-white/50">Fraud Intelligence — 12 Signal Scan</p>
                </div>
                <div className="grid grid-cols-2 gap-px bg-[#E8E0D0] dark:bg-white/8 sm:grid-cols-3">
                  {RISK_SIGNALS.map(signal => (
                    <div key={signal} className="flex items-center gap-2 bg-white px-4 py-3 dark:bg-[#0D1B30]">
                      <svg className="h-3.5 w-3.5 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-xs text-[#374151] dark:text-white/70">{signal}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ownership chain */}
              <div className="rounded-xl border border-[#E8E0D0] bg-white dark:border-white/8 dark:bg-[#0D1B30] overflow-hidden">
                <div className="border-b border-[#E8E0D0] px-5 py-3.5 dark:border-white/8">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280] dark:text-white/50">Ownership Chain</p>
                </div>
                <div className="divide-y divide-[#E8E0D0] dark:divide-white/8">
                  {result.ownershipChain.map((event, i) => (
                    <div key={i} className="flex items-center gap-4 px-5 py-4">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0F2240]/8 text-xs font-bold text-[#0F2240] dark:bg-white/8 dark:text-white">
                        {i + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-[#0F2240] dark:text-white">{event.event}</p>
                        <p className="text-xs text-[#6B7280] dark:text-white/50">{event.party}</p>
                      </div>
                      <span className="text-xs text-[#9CA3AF] dark:text-white/40">{event.date}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={reset} className="flex-1 rounded-lg border border-[#E8E0D0] bg-white py-3 text-sm font-medium text-[#0F2240] hover:bg-[#F7F4EF] transition-colors dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10">
                  Verify Another
                </button>
                <Link href="/upload" className="flex-1 rounded-lg bg-[#0F2240] py-3 text-center text-sm font-semibold text-white hover:bg-[#1A3356] transition-colors dark:bg-[#C9A84C] dark:text-[#0F2240] dark:hover:bg-[#D4B665]">
                  Register Your Document →
                </Link>
              </div>

              {/* Tokenization bridge CTA */}
              <div className="rounded-xl border border-[#C9A84C]/30 bg-[#C9A84C]/5 p-5">
                <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[#C9A84C]">Next Step — Òsánvault Africa</p>
                <p className="text-sm font-medium text-[#0F2240] dark:text-white">Ready to tokenize this verified property?</p>
                <p className="mt-1 text-xs text-[#6B7280] dark:text-white/50">
                  Verified documents on Òsánvault Verify are eligible for fractional ownership tokenization on the main Òsánvault Africa platform. Your investors can own fractions from anywhere in the world.
                </p>
                <button className="mt-3 text-xs font-semibold text-[#C9A84C] hover:underline">
                  Learn about property tokenization →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
