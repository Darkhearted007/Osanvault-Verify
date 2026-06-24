'use client';

import { useState } from 'react';
import Link from 'next/link';
import { NIGERIAN_STATES, DOCUMENT_TYPES } from '@/lib/constants';

type SearchMode = 'quick' | 'advanced';

interface SearchResult {
  id: string;
  title: string;
  type: string;
  state: string;
  city: string;
  parcelId?: string;
  status: 'active' | 'disputed' | 'revoked';
  riskScore: number;
  registeredAt: string;
  verifications: number;
  ownerKyc: boolean;
  txHash: string;
}

const MOCK_RESULTS: SearchResult[] = [
  {
    id: 'OV-A3F7K2',
    title: 'Certificate of Occupancy — Plot 12, Lekki Phase 1',
    type: 'Certificate of Occupancy',
    state: 'Lagos',
    city: 'Lekki',
    parcelId: 'LAG/LK/0012/2019',
    status: 'active',
    riskScore: 12,
    registeredAt: '2024-11-03',
    verifications: 34,
    ownerKyc: true,
    txHash: '0x7a3d…f8c1',
  },
  {
    id: 'OV-B8X2P9',
    title: 'Deed of Assignment — Block C, Ibeju Lekki',
    type: 'Deed of Assignment',
    state: 'Lagos',
    city: 'Ibeju-Lekki',
    parcelId: 'LAG/IB/0334/2022',
    status: 'active',
    riskScore: 28,
    registeredAt: '2025-01-20',
    verifications: 11,
    ownerKyc: true,
    txHash: '0xd41f…3c9a',
  },
  {
    id: 'OV-E2L8R3',
    title: 'Survey Plan — 3 Plots, Ajah Waterfront',
    type: 'Survey Plan',
    state: 'Lagos',
    city: 'Ajah',
    parcelId: 'LAG/AJ/0891/2023',
    status: 'active',
    riskScore: 19,
    registeredAt: '2025-04-11',
    verifications: 6,
    ownerKyc: true,
    txHash: '0xb92a…4d7e',
  },
  {
    id: 'OV-D9R4N7',
    title: "Governor's Consent — Plot 7B, Maitama",
    type: "Governor's Consent",
    state: 'FCT (Abuja)',
    city: 'Maitama',
    parcelId: 'FCT/MA/0072/2021',
    status: 'disputed',
    riskScore: 78,
    registeredAt: '2025-05-02',
    verifications: 7,
    ownerKyc: true,
    txHash: '0x3fe2…a1c8',
  },
  {
    id: 'OV-F6K3T1',
    title: 'Power of Attorney — Rivers State Land',
    type: 'Power of Attorney',
    state: 'Rivers',
    city: 'Port Harcourt',
    status: 'active',
    riskScore: 35,
    registeredAt: '2025-06-08',
    verifications: 2,
    ownerKyc: false,
    txHash: '0x5c1d…8f3b',
  },
];

function RiskPill({ score }: { score: number }) {
  const cfg = score < 30
    ? 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400'
    : score < 65
    ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'
    : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400';
  const label = score < 30 ? 'Low' : score < 65 ? 'Medium' : 'High';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${cfg}`}>
      <span className="h-1.5 w-1.5 rounded-full" style={{
        backgroundColor: score < 30 ? '#22C55E' : score < 65 ? '#F59E0B' : '#EF4444'
      }} />
      {score} · {label} Risk
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const cfg: Record<string, string> = {
    active: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20',
    disputed: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20',
    revoked: 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-white/5 dark:text-white/50 dark:border-white/10',
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${cfg[status] || cfg.revoked}`}>
      {status}
    </span>
  );
}

export default function SearchPage() {
  const [mode, setMode] = useState<SearchMode>('quick');
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ state: '', type: '', status: '', riskMax: '' });
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  const runSearch = async () => {
    if (!query.trim() && !filters.state && !filters.type) return;
    setLoading(true);
    setHasSearched(false);
    await new Promise(r => setTimeout(r, 900));
    // Filter mock results
    let filtered = MOCK_RESULTS;
    if (query.trim()) {
      const q = query.toLowerCase();
      filtered = filtered.filter(r =>
        r.title.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        (r.parcelId?.toLowerCase().includes(q))
      );
    }
    if (filters.state) filtered = filtered.filter(r => r.state === filters.state);
    if (filters.type) filtered = filtered.filter(r => r.type === DOCUMENT_TYPES.find(d => d.value === filters.type)?.label);
    if (filters.status) filtered = filtered.filter(r => r.status === filters.status);
    if (filters.riskMax) filtered = filtered.filter(r => r.riskScore <= parseInt(filters.riskMax));
    setResults(filtered);
    setLoading(false);
    setHasSearched(true);
  };

  return (
    <div className="min-h-screen bg-[#F7F4EF] dark:bg-[#0A1628] py-16">
      <div className="container">
        <div className="mx-auto max-w-4xl">

          {/* Header */}
          <div className="mb-10 text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#C9A84C]">Public Registry</p>
            <h1 className="text-3xl font-bold text-[#0F2240] dark:text-white">
              Search Verified Properties
            </h1>
            <p className="mt-2 text-sm text-[#6B7280] dark:text-white/50">
              Search by document ID, property address, parcel number, or location. All results are blockchain-verified.
            </p>
          </div>

          {/* Search bar */}
          <div className="mb-4 flex gap-2">
            <div className="relative flex-1">
              <svg className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF] dark:text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && runSearch()}
                placeholder="Document ID, parcel number, address, or city…"
                className="w-full rounded-xl border border-[#E8E0D0] bg-white py-3.5 pl-11 pr-4 text-sm text-[#0F2240] placeholder:text-[#9CA3AF] focus:border-[#C9A84C] focus:outline-none dark:border-white/8 dark:bg-[#0D1B30] dark:text-white dark:placeholder:text-white/30"
              />
            </div>
            <button
              onClick={runSearch}
              className="rounded-xl bg-[#0F2240] px-6 text-sm font-semibold text-white hover:bg-[#1A3356] transition-colors dark:bg-[#C9A84C] dark:text-[#0F2240] dark:hover:bg-[#D4B665]"
            >
              Search
            </button>
          </div>

          {/* Mode toggle + filters */}
          <div className="mb-8">
            <button
              onClick={() => setMode(m => m === 'quick' ? 'advanced' : 'quick')}
              className="mb-4 flex items-center gap-1.5 text-xs font-semibold text-[#C9A84C] hover:underline"
            >
              <svg className={`h-3.5 w-3.5 transition-transform ${mode === 'advanced' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
              {mode === 'quick' ? 'Advanced filters' : 'Hide filters'}
            </button>

            {mode === 'advanced' && (
              <div className="grid gap-3 rounded-xl border border-[#E8E0D0] bg-white p-5 dark:border-white/8 dark:bg-[#0D1B30] sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF] dark:text-white/40">State</label>
                  <select value={filters.state} onChange={e => setFilters({ ...filters, state: e.target.value })}
                    className="w-full rounded-lg border border-[#E8E0D0] bg-[#F7F4EF] px-3 py-2 text-xs text-[#0F2240] focus:border-[#C9A84C] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white">
                    <option value="">All States</option>
                    {NIGERIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF] dark:text-white/40">Document Type</label>
                  <select value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}
                    className="w-full rounded-lg border border-[#E8E0D0] bg-[#F7F4EF] px-3 py-2 text-xs text-[#0F2240] focus:border-[#C9A84C] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white">
                    <option value="">All Types</option>
                    {DOCUMENT_TYPES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF] dark:text-white/40">Status</label>
                  <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}
                    className="w-full rounded-lg border border-[#E8E0D0] bg-[#F7F4EF] px-3 py-2 text-xs text-[#0F2240] focus:border-[#C9A84C] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white">
                    <option value="">Any Status</option>
                    <option value="active">Active</option>
                    <option value="disputed">Disputed</option>
                    <option value="revoked">Revoked</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF] dark:text-white/40">Max Risk Score</label>
                  <select value={filters.riskMax} onChange={e => setFilters({ ...filters, riskMax: e.target.value })}
                    className="w-full rounded-lg border border-[#E8E0D0] bg-[#F7F4EF] px-3 py-2 text-xs text-[#0F2240] focus:border-[#C9A84C] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white">
                    <option value="">Any Risk</option>
                    <option value="29">Low only (under 30)</option>
                    <option value="64">Low + Medium (under 65)</option>
                    <option value="100">All</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex items-center justify-center gap-3 py-16 text-[#6B7280] dark:text-white/50">
              <svg className="h-5 w-5 animate-spin text-[#C9A84C]" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              <span className="text-sm">Searching verified registry…</span>
            </div>
          )}

          {/* Results */}
          {!loading && hasSearched && (
            <div>
              <p className="mb-4 text-sm text-[#6B7280] dark:text-white/50">
                {results.length > 0
                  ? `${results.length} verified document${results.length > 1 ? 's' : ''} found`
                  : 'No results found — try a different search term or filters'}
              </p>

              <div className="space-y-3">
                {results.map(r => (
                  <div key={r.id} className="rounded-xl border border-[#E8E0D0] bg-white dark:border-white/8 dark:bg-[#0D1B30] overflow-hidden">
                    <div className="p-5">
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-[#0F2240] dark:text-white">{r.title}</p>
                          <p className="mt-0.5 text-xs text-[#6B7280] dark:text-white/50">
                            {r.id} · {r.type} · {r.city}, {r.state}
                          </p>
                        </div>
                        <StatusBadge status={r.status} />
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <RiskPill score={r.riskScore} />
                        {r.ownerKyc && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-green-600 dark:text-green-400">
                            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                            Owner KYC Verified
                          </span>
                        )}
                        <span className="text-[10px] text-[#9CA3AF] dark:text-white/40">
                          {r.verifications} verification{r.verifications !== 1 ? 's' : ''} · Registered {r.registeredAt}
                        </span>
                        {r.parcelId && (
                          <span className="font-mono text-[10px] text-[#9CA3AF] dark:text-white/40">
                            Parcel: {r.parcelId}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 border-t border-[#E8E0D0] bg-[#F7F4EF] px-5 py-3 dark:border-white/8 dark:bg-white/3">
                      <Link href="/verify">
                        <button className="rounded-lg bg-[#0F2240] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1A3356] transition-colors dark:bg-[#C9A84C] dark:text-[#0F2240] dark:hover:bg-[#D4B665]">
                          Verify this document
                        </button>
                      </Link>
                      <a href={`https://amoy.polygonscan.com/tx/${r.txHash}`} target="_blank" rel="noopener noreferrer"
                        className="rounded-lg border border-[#E8E0D0] px-4 py-1.5 text-xs font-medium text-[#6B7280] hover:bg-white transition-colors dark:border-white/10 dark:text-white/50 dark:hover:bg-white/10">
                        Polygonscan →
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pre-search empty state */}
          {!loading && !hasSearched && (
            <div className="py-12 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#E8E0D0] dark:bg-white/8">
                <svg className="h-8 w-8 text-[#9CA3AF] dark:text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <p className="font-semibold text-[#0F2240] dark:text-white">Search the verified property registry</p>
              <p className="mt-1 text-sm text-[#6B7280] dark:text-white/50">
                Try searching for a document ID like <span className="font-mono text-[#C9A84C]">OV-A3F7K2</span>, a city like{' '}
                <span className="font-mono text-[#C9A84C]">Lekki</span>, or a parcel ID
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {['Lekki', 'OV-A3F7K2', 'Maitama', 'LAG/LK/0012'].map(hint => (
                  <button key={hint} onClick={() => { setQuery(hint); }}
                    className="rounded-full border border-[#E8E0D0] bg-white px-3 py-1.5 text-xs text-[#6B7280] hover:border-[#C9A84C] hover:text-[#C9A84C] transition-colors dark:border-white/10 dark:bg-white/5 dark:text-white/50">
                    {hint}
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
