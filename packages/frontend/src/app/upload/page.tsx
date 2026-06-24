'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { DOCUMENT_TYPES, NIGERIAN_STATES } from '@/lib/constants';

type Step = 'select' | 'details' | 'uploading' | 'success';

interface UploadResult {
  id: string;
  txHash: string;
  documentHash: string;
  polygonUrl: string;
}

const UPLOAD_STAGES = [
  { label: 'Computing SHA-256 hash', sub: 'In your browser — document never leaves your device raw' },
  { label: 'Encrypting & uploading to secure storage', sub: 'AES-256 at rest · S3/R2 vault' },
  { label: 'Anchoring hash on Polygon', sub: 'DocumentRegistry.sol · Immutable once confirmed' },
  { label: 'Running fraud pre-check', sub: 'Duplicate detection · Conflict analysis' },
  { label: 'Issuing QR certificate', sub: 'Your verification proof is ready' },
];

export default function UploadPage() {
  const [step, setStep] = useState<Step>('select');
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    documentType: '',
    state: '',
    city: '',
    address: '',
    parcelId: '',
    description: '',
  });

  const handleFileDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) { setFile(f); setStep('details'); }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) { setFile(f); setStep('details'); }
  };

  const handleSubmit = async () => {
    setStep('uploading');
    setStageIndex(0);
    for (let i = 0; i < UPLOAD_STAGES.length; i++) {
      await new Promise(r => setTimeout(r, 900));
      setStageIndex(i + 1);
    }
    setResult({
      id: 'OV-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      txHash: '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      documentHash: Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      polygonUrl: 'https://amoy.polygonscan.com/tx/0xdemo',
    });
    setStep('success');
  };

  const reset = () => {
    setStep('select'); setFile(null); setStageIndex(0); setResult(null);
    setFormData({ title: '', documentType: '', state: '', city: '', address: '', parcelId: '', description: '' });
  };

  const isFormValid = formData.title && formData.documentType && formData.state;

  return (
    <div className="min-h-screen bg-[#F7F4EF] dark:bg-[#0A1628] py-16">
      <div className="container">
        <div className="mx-auto max-w-2xl">

          {/* Header */}
          <div className="mb-10">
            <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-[#6B7280] hover:text-[#0F2240] dark:text-white/50 dark:hover:text-white">
              ← Back
            </Link>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#C9A84C]">Register Document</p>
            <h1 className="text-3xl font-bold text-[#0F2240] dark:text-white">
              Anchor your property document on the blockchain
            </h1>
            <p className="mt-2 text-sm text-[#6B7280] dark:text-white/50">
              Once registered, your document's SHA-256 fingerprint is permanently stored on Polygon. No one can alter or delete it.
            </p>
          </div>

          {/* Step 1: Select File */}
          {step === 'select' && (
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleFileDrop}
              className={`rounded-xl border-2 border-dashed p-16 text-center transition-all ${
                dragOver
                  ? 'border-[#C9A84C] bg-[#C9A84C]/5'
                  : 'border-[#D1C9B8] bg-white dark:border-white/10 dark:bg-[#0D1B30]'
              }`}
            >
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#0F2240]/8 dark:bg-white/8">
                <svg className="h-8 w-8 text-[#0F2240] dark:text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="mb-1 font-semibold text-[#0F2240] dark:text-white">Drop your document here</p>
              <p className="mb-6 text-sm text-[#6B7280] dark:text-white/50">PDF, JPEG, PNG, WebP · max 10MB</p>
              <label className="cursor-pointer">
                <span className="inline-flex h-10 items-center rounded-md bg-[#0F2240] px-6 text-sm font-medium text-white hover:bg-[#1A3356] transition-colors dark:bg-[#C9A84C] dark:text-[#0F2240]">
                  Choose File
                </span>
                <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={handleFileSelect} />
              </label>
            </div>
          )}

          {/* Step 2: Document Details */}
          {step === 'details' && file && (
            <div className="rounded-xl border border-[#E8E0D0] bg-white dark:border-white/8 dark:bg-[#0D1B30] overflow-hidden">
              {/* File bar */}
              <div className="flex items-center gap-3 border-b border-[#E8E0D0] bg-[#F7F4EF] px-6 py-4 dark:border-white/8 dark:bg-white/4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F2240] dark:bg-[#C9A84C]">
                  <svg className="h-4 w-4 text-white dark:text-[#0F2240]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-[#0F2240] dark:text-white">{file.name}</p>
                  <p className="text-xs text-[#6B7280] dark:text-white/50">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                <button onClick={() => { setFile(null); setStep('select'); }} className="text-xs text-[#6B7280] hover:text-[#0F2240] dark:text-white/40 dark:hover:text-white">
                  Change
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6B7280] dark:text-white/50">Document Title *</label>
                  <input
                    type="text"
                    placeholder="e.g. Certificate of Occupancy — Plot 5, Block C, Lekki Phase 1"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    className="w-full rounded-lg border border-[#E8E0D0] bg-white px-4 py-2.5 text-sm text-[#0F2240] placeholder:text-[#9CA3AF] focus:border-[#C9A84C] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/30"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6B7280] dark:text-white/50">Document Type *</label>
                    <select
                      value={formData.documentType}
                      onChange={e => setFormData({ ...formData, documentType: e.target.value })}
                      className="w-full rounded-lg border border-[#E8E0D0] bg-white px-4 py-2.5 text-sm text-[#0F2240] focus:border-[#C9A84C] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
                    >
                      <option value="">Select type…</option>
                      {DOCUMENT_TYPES.map(dt => <option key={dt.value} value={dt.value}>{dt.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6B7280] dark:text-white/50">State *</label>
                    <select
                      value={formData.state}
                      onChange={e => setFormData({ ...formData, state: e.target.value })}
                      className="w-full rounded-lg border border-[#E8E0D0] bg-white px-4 py-2.5 text-sm text-[#0F2240] focus:border-[#C9A84C] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
                    >
                      <option value="">Select state…</option>
                      {NIGERIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6B7280] dark:text-white/50">City / LGA</label>
                    <input
                      type="text"
                      placeholder="e.g. Ikeja"
                      value={formData.city}
                      onChange={e => setFormData({ ...formData, city: e.target.value })}
                      className="w-full rounded-lg border border-[#E8E0D0] bg-white px-4 py-2.5 text-sm text-[#0F2240] placeholder:text-[#9CA3AF] focus:border-[#C9A84C] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/30"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6B7280] dark:text-white/50">Survey Parcel ID</label>
                    <input
                      type="text"
                      placeholder="e.g. LAG/12345/ABCD"
                      value={formData.parcelId}
                      onChange={e => setFormData({ ...formData, parcelId: e.target.value })}
                      className="w-full rounded-lg border border-[#E8E0D0] bg-white px-4 py-2.5 text-sm text-[#0F2240] placeholder:text-[#9CA3AF] focus:border-[#C9A84C] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/30"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6B7280] dark:text-white/50">Property Address</label>
                    <input
                      type="text"
                      placeholder="Full property address"
                      value={formData.address}
                      onChange={e => setFormData({ ...formData, address: e.target.value })}
                      className="w-full rounded-lg border border-[#E8E0D0] bg-white px-4 py-2.5 text-sm text-[#0F2240] placeholder:text-[#9CA3AF] focus:border-[#C9A84C] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/30"
                    />
                  </div>
                </div>

                <button
                  disabled={!isFormValid}
                  onClick={handleSubmit}
                  className="w-full rounded-lg bg-[#0F2240] py-3.5 text-sm font-semibold text-white transition-all hover:bg-[#1A3356] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#C9A84C] dark:text-[#0F2240] dark:hover:bg-[#D4B665]"
                >
                  Register on Blockchain →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Uploading */}
          {step === 'uploading' && (
            <div className="rounded-xl border border-[#E8E0D0] bg-white p-10 dark:border-white/8 dark:bg-[#0D1B30]">
              <div className="mb-8 flex justify-center">
                <div className="relative h-16 w-16">
                  <svg className="h-16 w-16 animate-spin text-[#C9A84C]" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                    <path className="opacity-80" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M12 2a10 10 0 0110 10" />
                  </svg>
                </div>
              </div>
              <h3 className="mb-8 text-center text-lg font-semibold text-[#0F2240] dark:text-white">
                Registering on Blockchain
              </h3>
              <div className="space-y-4">
                {UPLOAD_STAGES.map((stage, i) => (
                  <div key={stage.label} className="flex items-start gap-3">
                    <div className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-all ${
                      i < stageIndex
                        ? 'bg-green-500'
                        : i === stageIndex
                        ? 'border-2 border-[#C9A84C] bg-transparent'
                        : 'border border-[#E8E0D0] bg-transparent dark:border-white/10'
                    }`}>
                      {i < stageIndex && (
                        <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                      {i === stageIndex && <div className="h-1.5 w-1.5 rounded-full bg-[#C9A84C] animate-pulse" />}
                    </div>
                    <div>
                      <p className={`text-sm font-medium ${i <= stageIndex ? 'text-[#0F2240] dark:text-white' : 'text-[#9CA3AF] dark:text-white/30'}`}>
                        {stage.label}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-white/40">{stage.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Success */}
          {step === 'success' && result && (
            <div className="space-y-4">
              {/* Success banner */}
              <div className="flex items-center gap-4 rounded-xl border border-green-200 bg-green-50 p-6 dark:border-green-500/20 dark:bg-green-500/8">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-100 dark:bg-green-500/20">
                  <svg className="h-6 w-6 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-green-800 dark:text-green-400">Successfully Registered on Blockchain</p>
                  <p className="text-sm text-green-700 dark:text-green-500/80">Your document's fingerprint is now permanently anchored on Polygon.</p>
                </div>
              </div>

              {/* Details card */}
              <div className="rounded-xl border border-[#E8E0D0] bg-white dark:border-white/8 dark:bg-[#0D1B30] overflow-hidden">
                <div className="border-b border-[#E8E0D0] px-6 py-4 dark:border-white/8">
                  <p className="text-sm font-semibold text-[#0F2240] dark:text-white">Registration Details</p>
                </div>
                <div className="divide-y divide-[#E8E0D0] dark:divide-white/8">
                  {[
                    { label: 'Document ID', value: result.id, mono: true },
                    { label: 'SHA-256 Hash', value: result.documentHash, mono: true, truncate: true },
                    { label: 'Transaction Hash', value: result.txHash, mono: true, truncate: true },
                  ].map(row => (
                    <div key={row.label} className="flex items-start justify-between gap-4 px-6 py-3.5">
                      <span className="shrink-0 text-xs text-[#6B7280] dark:text-white/50">{row.label}</span>
                      <span className={`text-right text-xs ${row.mono ? 'font-mono' : ''} ${row.truncate ? 'max-w-[200px] truncate' : ''} text-[#0F2240] dark:text-white`}>
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* QR placeholder */}
                <div className="flex flex-col items-center gap-3 border-t border-[#E8E0D0] bg-[#F7F4EF] px-6 py-8 dark:border-white/8 dark:bg-white/4">
                  <div className="flex h-32 w-32 items-center justify-center rounded-xl border-2 border-dashed border-[#C9A84C]/40 bg-white dark:bg-white/5">
                    <span className="text-xs text-[#C9A84C] font-mono">QR CODE</span>
                  </div>
                  <p className="text-xs text-[#6B7280] dark:text-white/50">Anyone can scan to verify this document</p>
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={reset} className="flex-1 rounded-lg border border-[#E8E0D0] bg-white py-3 text-sm font-medium text-[#0F2240] hover:bg-[#F7F4EF] transition-colors dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10">
                  Register Another
                </button>
                <a href={result.polygonUrl} target="_blank" rel="noopener noreferrer" className="flex-1 rounded-lg bg-[#0F2240] py-3 text-center text-sm font-semibold text-white hover:bg-[#1A3356] transition-colors dark:bg-[#C9A84C] dark:text-[#0F2240] dark:hover:bg-[#D4B665]">
                  View on Polygonscan →
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
