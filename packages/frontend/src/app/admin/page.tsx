'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function AdminPage() {
  const tabs = ['Overview', 'Users', 'Documents', 'Fraud Alerts', 'Blockchain', 'Settings'];

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-brand-deepBlue dark:text-white">Admin Panel</h1>
        <p className="mt-2 text-muted-foreground">Platform administration and monitoring.</p>
      </div>

      {/* Admin Tabs */}
      <div className="mb-8 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            className="rounded-md bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20"
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Total Users</p>
            <p className="text-3xl font-bold text-brand-deepBlue dark:text-white">3,247</p>
            <p className="mt-1 text-xs text-green-600">+12% this month</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Total Documents</p>
            <p className="text-3xl font-bold text-brand-deepBlue dark:text-white">12,456</p>
            <p className="mt-1 text-xs text-green-600">+8% this month</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Fraud Alerts</p>
            <p className="text-3xl font-bold text-danger-500">892</p>
            <p className="mt-1 text-xs text-yellow-600">34 pending review</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Blockchain TX</p>
            <p className="text-3xl font-bold text-brand-deepBlue dark:text-white">14,203</p>
            <p className="mt-1 text-xs text-green-600">99.9% success rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Fraud Alerts */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Recent Fraud Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-sm text-muted-foreground">
                  <th className="pb-3 font-medium">Document</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Severity</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { doc: 'OV-DOC-A1B2', type: 'Duplicate Document', severity: 'HIGH', status: 'Open', date: '2026-06-17' },
                  { doc: 'OV-DOC-C3D4', type: 'Tampered Document', severity: 'CRITICAL', status: 'Open', date: '2026-06-16' },
                  { doc: 'OV-DOC-E5F6', type: 'Suspicious Transfer', severity: 'MEDIUM', status: 'Resolved', date: '2026-06-15' },
                ].map((alert, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-3 font-mono text-sm">{alert.doc}</td>
                    <td className="py-3 text-sm">{alert.type}</td>
                    <td className="py-3">
                      <Badge variant={alert.severity === 'CRITICAL' ? 'danger' : alert.severity === 'HIGH' ? 'warning' : 'secondary'}>
                        {alert.severity}
                      </Badge>
                    </td>
                    <td className="py-3">
                      <Badge variant={alert.status === 'Open' ? 'warning' : 'success'}>
                        {alert.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-sm text-muted-foreground">{alert.date}</td>
                    <td className="py-3">
                      <button className="text-sm text-brand-deepBlue hover:underline dark:text-brand-gold">Review</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}