'use client';

import { useState } from 'react';
import Link from 'next/link';

type Tab = 'overview' | 'documents' | 'verifications' | 'alerts';

const MOCK_DOCS = [
  {
    id: 'OV-A3F7K2',
    title: 'Certificate of Occupancy — Plot 12, Lekki Phase 1',
    type: 'Certificate of Occupancy',
    state: 'Lagos',
    status: 'active' as const,
    riskScore: 12,
    registeredAt: '2024-11-03',
    txHash: '0x7a3d…f8c1',
    verifications: 34,
    ownerKyc: true,
  },
  {
    id: 'OV-B8X2P9',
    title: 'Deed of Assignment — Block C, Ibeju Lekki',
    type: 'Deed of Assignment',
    state: 'Lagos',
    status: 'active' as const,
    riskScore: 28,
    registeredAt: '2025-01-20',
    txHash: '0xd41f…3c9a',
    verifications: 11,
    ownerKyc: true,
  },
  {
    id: 'OV-C5Q1M4',
    title: 'Survey Plan — 2.4 Hectares, Epe',
    type: 'Survey Plan',
    state: 'Lagos',
    status: 'pending' as const,
    riskScore: 44,
    registeredAt: '2025-03-10',
    txHash: '0x91bc…7e2d',
    verifications: 3,
    ownerKyc: false,
  },
  {
    id: 'OV-D9R4N7',
    title: 'Governor\'s Consent — Plot 7B, Abuja',
    type: 'Governor\'s Consent',
    state: 'FCT (Abuja)',
    status: 'disputed' as const,
    riskScore: 78,
    registeredAt: '2025-05-02',
    txHash: '0x3fe2…a1c8',
    verifications: 7,
    ownerKyc: true,
  },
];

const MOCK_VERIFICATIONS = [
  { id: 'V-001', docId: 'OV-A3F7K2', docTitle: 'Certificate of Occupancy — Plot 12', result: 'valid', verifiedAt: '2026-06-20T14:22:00Z', verifierType: 'Bank (GTBank)' },
  { id: 'V-002', docId: 'OV-B8X2P9', docTitle: 'Deed of Assignment — Block C', result: 'valid', verifiedAt: '2026-06-18T09:11:00Z', verifierType: 'Individual' },
  { id: 'V-003', docId: 'OV-A3F7K2', docTitle: 'Certificate of Occupancy — Plot 12', result: 'valid', verifiedAt: '2026-06-15T16:45:00Z', verifierType: 'Estate Lawyer' },
  { id: 'V-004', docId: 'OV-D9R4N7', docTitle: 'Governor\'s Consent — Plot 7B', result: 'tampered', verifiedAt: '2026-06-12T11:30:00Z', verifierType: 'Individual' },
  { id: 'V-005', docId: 'OV-C5Q1M4', docTitle: 'Survey Plan — 2.4 Hectares', result: 'valid', verifiedAt: '2026-06-10T08:55:00Z', verifierType: 'Surveyor (NIS)' },
];

const MOCK_ALERTS = [
  {
    id: 'AL-001',
    docId: 'OV-D9R4N7',
    docTitle: 'Governor\'s Consent — Plot 7B, Abuja',
    severity: 'high' as const,
    type: 'Duplicate Claim Detected',
    detail: 'Another party has submitted a document with overlapping GPS coordinates (FCT Parcel ID: ABJ/7822). Dispute flag raised.',
    raisedAt: '2026-06-11T08:00:00Z',
    resolved: false,
  },
  {
    id: 'AL-002',
    docId: 'OV-C5Q1M4',
    docTitle: 'Survey Plan — 2.4 Hectares, Epe',
    severity: 'medium' as const,
    type: 'Owner KYC Incomplete',
    detail: 'BVN/NIN verification pending for this document. Risk score elevated until identity is confirmed.',
    raisedAt: '2026-06-10T10:30:00Z',
    resolved: false,
  },
];

// Mini ring chart
function RiskRing({ score, size = 48 }: { score: number; size?: number }) {
  const color = score < 30 ? '#22C55E' : score < 65 ? '#F59E0B' : '#EF4444';
  const r = size * 0.38;
  const circ = 2 * Math.PI * r;
  const dash = circ * (1 - score / 100);
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#E8E0D0" strokeWidth={size * 0.1} className="dark:stroke-white/10" />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={size * 0.1}
          strokeDasharray={circ} strokeDashoffset={dash} strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[10px] font-bold text-[#0F2240] dark:text-white">{score}</span>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const cfg: Record<string, string> = {
    active: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20',
    pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
    disputed: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20',
    revoked: 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-white/5 dark:text-white/50 dark:border-white/10',
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${cfg[status] || cfg.revoked}`}>
      {status}
    </span>
  );
}

function SeverityDot({ severity }: { severity: 'high' | 'medium' | 'low' }) {
  const cfg = { high: 'bg-red-500', medium: 'bg-amber-400', low: 'bg-yellow-300' };
  return <span className={`inline-block h-2 w-2 rounded-full ${cfg[severity]}`} />;
}

export default function DashboardPage() {
  const [tab, setTab] = useState<Tab>('overview');
  const [expandedDoc, setExpandedDoc] = useState<string | null>(null);

  const totalDocs = MOCK_DOCS.length;
  const activeDocs = MOCK_DOCS.filter(d => d.status === 'active').length;
  const totalVerifications = MOCK_VERIFICATIONS.length;
  const activeAlerts = MOCK_ALERTS.filter(a => !a.resolved).length;
  const avgRisk = Math.round(MOCK_DOCS.reduce((s, d) => s + d.riskScore, 0) / MOCK_DOCS.length);

  return (
    <div className="min-h-screen bg-[#F7F4EF] dark:bg-[#0A1628]">

      {/* Top bar */}
      <div className="border-b border-[#E8E0D0] bg-white dark:border-white/8 dark:bg-[#0D1B30]">
        <div className="container flex items-center justify-between py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C9A84C]">Dashboard</p>
            <h1 className="text-xl font-bold text-[#0F2240] dark:text-white">Property Portfolio</h1>
          </div>
          <Link href="/upload">
            <button className="inline-flex items-center gap-2 rounded-lg bg-[#0F2240] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A3356] transition-colors dark:bg-[#C9A84C] dark:text-[#0F2240] dark:hover:bg-[#D4B665]">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Register Document
            </button>
          </Link>
        </div>
      </div>

      <div className="container py-8">

        {/* Stats row */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Documents', value: totalDocs, sub: `${activeDocs} active`, icon: '📄', color: 'text-[#0F2240] dark:text-white' },
            { label: 'Verifications', value: totalVerifications, sub: 'Total checks run', icon: '✅', color: 'text-green-600 dark:text-green-400' },
            { label: 'Avg Risk Score', value: avgRisk, sub: 'Across portfolio', icon: '🛡', color: avgRisk < 30 ? 'text-green-600' : avgRisk < 65 ? 'text-amber-600' : 'text-red-600' },
            { label: 'Active Alerts', value: activeAlerts, sub: 'Needs attention', icon: '⚠️', color: activeAlerts > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400' },
          ].map(s => (
            <div key={s.label} className="rounded-xl border border-[#E8E0D0] bg-white p-5 dark:border-white/8 dark:bg-[#0D1B30]">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-lg">{s.icon}</span>
                <span className="text-xs text-[#9CA3AF] dark:text-white/40">{s.sub}</span>
              </div>
              <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
              <p className="mt-0.5 text-xs text-[#6B7280] dark:text-white/50">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Alert banner if any */}
        {activeAlerts > 0 && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-500/20 dark:bg-red-500/8">
            <svg className="mt-0.5 h-5 w-5 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <div className="flex-1">
              <p className="text-sm font-semibold text-red-800 dark:text-red-400">{activeAlerts} active fraud alert{activeAlerts > 1 ? 's' : ''} require your attention</p>
              <p className="text-xs text-red-700 dark:text-red-500/80">Review the Alerts tab to resolve flagged documents before they impact your risk score.</p>
            </div>
            <button onClick={() => setTab('alerts')} className="shrink-0 text-xs font-semibold text-red-700 hover:underline dark:text-red-400">
              View Alerts →
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 flex gap-1 rounded-xl border border-[#E8E0D0] bg-white p-1 dark:border-white/8 dark:bg-[#0D1B30]">
          {([
            { key: 'overview', label: 'Overview' },
            { key: 'documents', label: `Documents (${totalDocs})` },
            { key: 'verifications', label: `Verifications (${totalVerifications})` },
            { key: 'alerts', label: `Alerts (${activeAlerts})`, alert: activeAlerts > 0 },
          ] as const).map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-all ${
                tab === t.key
                  ? 'bg-[#0F2240] text-white dark:bg-[#C9A84C] dark:text-[#0F2240]'
                  : 'text-[#6B7280] hover:text-[#0F2240] dark:text-white/50 dark:hover:text-white'
              }`}
            >
              {t.label}
              {t.alert && tab !== t.key && (
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
              )}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW TAB ── */}
        {tab === 'overview' && (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Recent documents — 2/3 width */}
            <div className="lg:col-span-2 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#6B7280] dark:text-white/50">Recent Documents</p>
              {MOCK_DOCS.slice(0, 3).map(doc => (
                <div key={doc.id} className="flex items-center gap-4 rounded-xl border border-[#E8E0D0] bg-white px-5 py-4 dark:border-white/8 dark:bg-[#0D1B30]">
                  <RiskRing score={doc.riskScore} />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-[#0F2240] dark:text-white">{doc.title}</p>
                    <p className="text-xs text-[#6B7280] dark:text-white/50">{doc.type} · {doc.state} · {doc.registeredAt}</p>
                  </div>
                  <StatusBadge status={doc.status} />
                </div>
              ))}
              <button onClick={() => setTab('documents')} className="text-xs font-semibold text-[#C9A84C] hover:underline">
                View all documents →
              </button>
            </div>

            {/* Right column */}
            <div className="space-y-4">
              {/* Risk breakdown */}
              <div className="rounded-xl border border-[#E8E0D0] bg-white p-5 dark:border-white/8 dark:bg-[#0D1B30]">
                <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[#6B7280] dark:text-white/50">Portfolio Risk Breakdown</p>
                {[
                  { label: 'Low Risk (< 30)', count: MOCK_DOCS.filter(d => d.riskScore < 30).length, color: 'bg-green-500' },
                  { label: 'Medium (30–64)', count: MOCK_DOCS.filter(d => d.riskScore >= 30 && d.riskScore < 65).length, color: 'bg-amber-400' },
                  { label: 'High Risk (65+)', count: MOCK_DOCS.filter(d => d.riskScore >= 65).length, color: 'bg-red-500' },
                ].map(r => (
                  <div key={r.label} className="mb-3">
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-[#6B7280] dark:text-white/50">{r.label}</span>
                      <span className="font-semibold text-[#0F2240] dark:text-white">{r.count}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#E8E0D0] dark:bg-white/10">
                      <div className={`h-full rounded-full ${r.color}`} style={{ width: `${(r.count / totalDocs) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Tokenization eligibility */}
              <div className="rounded-xl border border-[#C9A84C]/30 bg-[#C9A84C]/5 p-5">
                <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[#C9A84C]">Tokenization Ready</p>
                <p className="text-2xl font-bold text-[#0F2240] dark:text-white">{MOCK_DOCS.filter(d => d.status === 'active' && d.riskScore < 30).length} of {totalDocs}</p>
                <p className="mt-1 text-xs text-[#6B7280] dark:text-white/50">Documents eligible for fractional tokenization on Òsánvault Africa</p>
                <a href="#" className="mt-3 block text-xs font-semibold text-[#C9A84C] hover:underline">
                  Go to Òsánvault Africa →
                </a>
              </div>

              {/* Blockchain status */}
              <div className="rounded-xl border border-[#E8E0D0] bg-white p-5 dark:border-white/8 dark:bg-[#0D1B30]">
                <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#6B7280] dark:text-white/50">Network Status</p>
                <div className="space-y-2.5">
                  {[
                    { label: 'Polygon Amoy', status: 'Live' },
                    { label: 'DocumentRegistry.sol', status: 'Deployed' },
                    { label: 'Last block', status: '#14,728,399' },
                  ].map(item => (
                    <div key={item.label} className="flex items-center justify-between">
                      <span className="text-xs text-[#6B7280] dark:text-white/50">{item.label}</span>
                      <span className="flex items-center gap-1.5 text-xs font-medium text-green-600 dark:text-green-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── DOCUMENTS TAB ── */}
        {tab === 'documents' && (
          <div className="space-y-3">
            {MOCK_DOCS.map(doc => (
              <div key={doc.id} className="rounded-xl border border-[#E8E0D0] bg-white dark:border-white/8 dark:bg-[#0D1B30] overflow-hidden">
                {/* Row */}
                <button
                  onClick={() => setExpandedDoc(expandedDoc === doc.id ? null : doc.id)}
                  className="flex w-full items-center gap-4 px-5 py-4 text-left hover:bg-[#F7F4EF] dark:hover:bg-white/3 transition-colors"
                >
                  <RiskRing score={doc.riskScore} />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0F2240] dark:text-white">{doc.title}</p>
                    <p className="text-xs text-[#6B7280] dark:text-white/50">{doc.id} · {doc.type} · {doc.state}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden text-right sm:block">
                      <p className="text-xs text-[#6B7280] dark:text-white/50">{doc.verifications} verifications</p>
                      <p className="text-xs text-[#6B7280] dark:text-white/50">{doc.registeredAt}</p>
                    </div>
                    <StatusBadge status={doc.status} />
                    <svg className={`h-4 w-4 text-[#9CA3AF] transition-transform ${expandedDoc === doc.id ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>

                {/* Expanded detail */}
                {expandedDoc === doc.id && (
                  <div className="border-t border-[#E8E0D0] bg-[#F7F4EF] dark:border-white/8 dark:bg-white/3">
                    <div className="grid gap-4 p-5 sm:grid-cols-3">
                      <div>
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF] dark:text-white/40">Transaction Hash</p>
                        <p className="font-mono text-xs text-[#0F2240] dark:text-white">{doc.txHash}</p>
                      </div>
                      <div>
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF] dark:text-white/40">Owner KYC</p>
                        <p className={`text-xs font-medium ${doc.ownerKyc ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'}`}>
                          {doc.ownerKyc ? '✓ Verified (BVN/NIN)' : '⚠ Verification pending'}
                        </p>
                      </div>
                      <div>
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF] dark:text-white/40">Tokenization Status</p>
                        <p className={`text-xs font-medium ${doc.status === 'active' && doc.riskScore < 30 ? 'text-green-600 dark:text-green-400' : 'text-[#9CA3AF] dark:text-white/40'}`}>
                          {doc.status === 'active' && doc.riskScore < 30 ? '✓ Eligible for tokenization' : 'Not yet eligible'}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 border-t border-[#E8E0D0] px-5 py-3 dark:border-white/8">
                      <Link href="/verify">
                        <button className="rounded-lg bg-[#0F2240] px-4 py-2 text-xs font-medium text-white hover:bg-[#1A3356] transition-colors dark:bg-[#C9A84C] dark:text-[#0F2240]">
                          Re-verify
                        </button>
                      </Link>
                      <button className="rounded-lg border border-[#E8E0D0] px-4 py-2 text-xs font-medium text-[#0F2240] hover:bg-white transition-colors dark:border-white/10 dark:text-white dark:hover:bg-white/10">
                        Download QR Certificate
                      </button>
                      <a href={`https://amoy.polygonscan.com/tx/${doc.txHash}`} target="_blank" rel="noopener noreferrer"
                        className="rounded-lg border border-[#E8E0D0] px-4 py-2 text-xs font-medium text-[#0F2240] hover:bg-white transition-colors dark:border-white/10 dark:text-white dark:hover:bg-white/10">
                        View on Polygonscan
                      </a>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── VERIFICATIONS TAB ── */}
        {tab === 'verifications' && (
          <div className="rounded-xl border border-[#E8E0D0] bg-white dark:border-white/8 dark:bg-[#0D1B30] overflow-hidden">
            <div className="border-b border-[#E8E0D0] px-5 py-4 dark:border-white/8">
              <p className="text-sm font-semibold text-[#0F2240] dark:text-white">Verification History</p>
              <p className="text-xs text-[#6B7280] dark:text-white/50">Every time someone verified one of your documents</p>
            </div>
            <div className="divide-y divide-[#E8E0D0] dark:divide-white/8">
              {MOCK_VERIFICATIONS.map(v => (
                <div key={v.id} className="flex items-center gap-4 px-5 py-4">
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    v.result === 'valid' ? 'bg-green-50 dark:bg-green-500/10' : 'bg-red-50 dark:bg-red-500/10'
                  }`}>
                    {v.result === 'valid' ? (
                      <svg className="h-4 w-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-[#0F2240] dark:text-white">{v.docTitle}</p>
                    <p className="text-xs text-[#6B7280] dark:text-white/50">{v.verifierType} · {v.docId}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-xs font-semibold ${v.result === 'valid' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                      {v.result === 'valid' ? 'Authentic' : 'Tampered'}
                    </p>
                    <p className="text-xs text-[#9CA3AF] dark:text-white/40">{new Date(v.verifiedAt).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── ALERTS TAB ── */}
        {tab === 'alerts' && (
          <div className="space-y-4">
            {MOCK_ALERTS.map(alert => (
              <div key={alert.id} className={`rounded-xl border p-5 ${
                alert.severity === 'high'
                  ? 'border-red-200 bg-red-50 dark:border-red-500/20 dark:bg-red-500/5'
                  : 'border-amber-200 bg-amber-50 dark:border-amber-500/20 dark:bg-amber-500/5'
              }`}>
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <SeverityDot severity={alert.severity} />
                    <p className="text-sm font-semibold text-[#0F2240] dark:text-white">{alert.type}</p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    alert.severity === 'high'
                      ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
                  }`}>
                    {alert.severity}
                  </span>
                </div>
                <p className="mb-1 text-xs font-medium text-[#6B7280] dark:text-white/50">Affected: {alert.docTitle}</p>
                <p className="mb-4 text-sm text-[#374151] dark:text-white/70">{alert.detail}</p>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-[#9CA3AF] dark:text-white/40">Raised {new Date(alert.raisedAt).toLocaleDateString()}</p>
                  <div className="flex gap-2">
                    <button className="rounded-lg border border-current px-3 py-1.5 text-xs font-medium text-[#6B7280] hover:bg-white/50 transition-colors dark:text-white/50 dark:hover:bg-white/5">
                      View Document
                    </button>
                    <button className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      alert.severity === 'high'
                        ? 'bg-red-600 text-white hover:bg-red-700'
                        : 'bg-amber-500 text-white hover:bg-amber-600'
                    }`}>
                      Raise Dispute
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {MOCK_ALERTS.length === 0 && (
              <div className="rounded-xl border border-[#E8E0D0] bg-white py-16 text-center dark:border-white/8 dark:bg-[#0D1B30]">
                <p className="text-2xl mb-2">🛡</p>
                <p className="font-semibold text-[#0F2240] dark:text-white">No active alerts</p>
                <p className="text-sm text-[#6B7280] dark:text-white/50">All your documents are clean.</p>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
