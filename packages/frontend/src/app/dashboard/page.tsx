'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface DocumentEntry {
  id: string;
  title: string;
  type: string;
  status: 'active' | 'pending' | 'revoked' | 'disputed';
  createdAt: string;
  blockchainTx: string;
}

const mockDocuments: DocumentEntry[] = [
  {
    id: 'OV-DOC-A1B2C3',
    title: 'Certificate of Occupancy - Plot 5',
    type: 'land_title',
    status: 'active',
    createdAt: '2025-12-15',
    blockchainTx: '0xabc...def',
  },
  {
    id: 'OV-DOC-D4E5F6',
    title: 'Deed of Assignment - Lekki Phase 2',
    type: 'deed_of_assignment',
    status: 'active',
    createdAt: '2026-01-20',
    blockchainTx: '0xdef...abc',
  },
  {
    id: 'OV-DOC-G7H8I9',
    title: 'Survey Plan - Ibeju Lekki',
    type: 'survey_plan',
    status: 'pending',
    createdAt: '2026-03-10',
    blockchainTx: '0xghi...jkl',
  },
];

const statusColors = {
  active: 'success',
  pending: 'warning',
  revoked: 'danger',
  disputed: 'warning',
} as const;

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'documents' | 'verifications'>('overview');

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-brand-deepBlue dark:text-white">My Dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Manage your property documents and view verification history.
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-8 flex gap-2">
        {(['overview', 'documents', 'verifications'] as const).map((tab) => (
          <Button
            key={tab}
            variant={activeTab === tab ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setActiveTab(tab)}
            className="capitalize"
          >
            {tab}
          </Button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Stats Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Documents</p>
                    <p className="text-3xl font-bold text-brand-deepBlue dark:text-white">12</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-deepBlue/10">
                    <svg className="h-6 w-6 text-brand-deepBlue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Verifications</p>
                    <p className="text-3xl font-bold text-brand-deepBlue dark:text-white">47</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-50">
                    <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Fraud Alerts</p>
                    <p className="text-3xl font-bold text-danger-500">2</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-50">
                    <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Properties Mapped</p>
                    <p className="text-3xl font-bold text-brand-deepBlue dark:text-white">8</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-gold/10">
                    <svg className="h-6 w-6 text-brand-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Documents */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Recent Documents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b text-left text-sm text-muted-foreground">
                      <th className="pb-3 font-medium">Document ID</th>
                      <th className="pb-3 font-medium">Title</th>
                      <th className="pb-3 font-medium">Type</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockDocuments.map((doc) => (
                      <tr key={doc.id} className="border-b last:border-0">
                        <td className="py-3 font-mono text-sm">{doc.id}</td>
                        <td className="py-3 text-sm">{doc.title}</td>
                        <td className="py-3 text-sm capitalize">{doc.type.replace(/_/g, ' ')}</td>
                        <td className="py-3">
                          <Badge variant={statusColors[doc.status]}>{doc.status}</Badge>
                        </td>
                        <td className="py-3 text-sm text-muted-foreground">{doc.createdAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Documents Tab */}
      {activeTab === 'documents' && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">My Documents</CardTitle>
            <Button variant="primary" size="sm">Upload New</Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-muted-foreground">
                    <th className="pb-3 font-medium">ID</th>
                    <th className="pb-3 font-medium">Title</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Blockchain</th>
                    <th className="pb-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {mockDocuments.map((doc) => (
                    <tr key={doc.id} className="border-b last:border-0">
                      <td className="py-3 font-mono text-sm">{doc.id}</td>
                      <td className="py-3 text-sm">{doc.title}</td>
                      <td className="py-3">
                        <Badge variant={statusColors[doc.status]}>{doc.status}</Badge>
                      </td>
                      <td className="py-3">
                        <span className="inline-flex items-center gap-1 text-xs text-green-600">
                          <span className="h-2 w-2 rounded-full bg-green-500" />
                          Confirmed
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm">View</Button>
                          <Button variant="ghost" size="sm">QR</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Verifications Tab */}
      {activeTab === 'verifications' && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Verification History</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Your documents have been verified 47 times. No tampering detected.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}