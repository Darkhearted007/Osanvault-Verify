'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { DOCUMENT_TYPES, NIGERIAN_STATES } from '@/lib/constants';

export default function UploadPage() {
  const [step, setStep] = useState<'select' | 'details' | 'uploading' | 'success' | 'error'>('select');
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [progress, setProgress] = useState(0);
  const [formData, setFormData] = useState({
    title: '',
    documentType: '',
    description: '',
    state: '',
    city: '',
    address: '',
    parcelId: '',
  });
  const [result, setResult] = useState<{
    id: string;
    txHash: string;
    qrData: string;
  } | null>(null);

  const handleFileDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
      setStep('details');
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setStep('details');
    }
  };

  const handleSubmit = async () => {
    setStep('uploading');

    // Simulate upload progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise((r) => setTimeout(r, 300));
      setProgress(i);
    }

    // Simulate success
    setResult({
      id: 'OV-DOC-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      txHash: '0x' + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      qrData: 'osanvault://verify/' + Math.random().toString(36).substring(2),
    });
    setStep('success');
  };

  const resetForm = () => {
    setStep('select');
    setFile(null);
    setProgress(0);
    setFormData({
      title: '',
      documentType: '',
      description: '',
      state: '',
      city: '',
      address: '',
      parcelId: '',
    });
    setResult(null);
  };

  return (
    <div className="container py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-brand-deepBlue dark:text-white">
            Register a Document
          </h1>
          <p className="text-muted-foreground">
            Upload your property document to register it on the Polygon blockchain.
            Once registered, anyone can verify its authenticity.
          </p>
        </div>

        {/* File Selection */}
        {step === 'select' && (
          <Card className="border-0 shadow-lg">
            <CardContent className="p-8">
              <div
                className={cn(
                  'flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-16 transition-colors',
                  dragOver
                    ? 'border-brand-gold bg-brand-gold/5'
                    : 'border-muted-foreground/25 bg-muted/30'
                )}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleFileDrop}
              >
                <svg className="mb-4 h-16 w-16 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="mb-2 text-lg font-medium text-foreground">
                  Drop your document here
                </p>
                <p className="mb-6 text-sm text-muted-foreground">
                  Supports PDF, JPEG, PNG, WebP (max 10MB)
                </p>
                <label className="cursor-pointer">
                  <span className="inline-flex h-11 items-center rounded-md bg-brand-deepBlue px-6 text-sm font-medium text-white hover:bg-brand-deepBlue/90">
                    Choose File
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    onChange={handleFileSelect}
                  />
                </label>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Document Details Form */}
        {step === 'details' && file && (
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Document Details</CardTitle>
              <CardDescription>
                Provide details about your document before registering it on the blockchain.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-lg bg-muted/30 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-deepBlue/10">
                    <svg className="h-5 w-5 text-brand-deepBlue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium">{file.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setFile(null)}>
                    Change
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Input
                    label="Document Title"
                    placeholder="e.g., Certificate of Occupancy for Plot 5"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">Document Type</label>
                  <select
                    value={formData.documentType}
                    onChange={(e) => setFormData({ ...formData, documentType: e.target.value })}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Select type...</option>
                    {DOCUMENT_TYPES.map((dt) => (
                      <option key={dt.value} value={dt.value}>{dt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">State</label>
                  <select
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Select state...</option>
                    {NIGERIAN_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Input
                    label="City"
                    placeholder="e.g., Ikeja"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>
                <div>
                  <Input
                    label="Property Address"
                    placeholder="e.g., 123, Awolowo Road"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    label="Survey Parcel ID (optional)"
                    placeholder="e.g., LAG/12345/ABCD"
                    value={formData.parcelId}
                    onChange={(e) => setFormData({ ...formData, parcelId: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-foreground">Description (optional)</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Additional details about the document..."
                    className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <Button
                className="w-full"
                size="lg"
                disabled={!formData.title || !formData.documentType || !formData.state}
                onClick={handleSubmit}
              >
                Register on Blockchain
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Upload Progress */}
        {step === 'uploading' && (
          <Card className="border-0 shadow-lg">
            <CardContent className="p-12">
              <div className="flex flex-col items-center text-center">
                <div className="mb-6 h-16 w-16 animate-spin rounded-full border-4 border-brand-gold border-t-transparent" />
                <h3 className="mb-2 text-xl font-semibold">Registering on Blockchain</h3>
                <p className="mb-6 text-sm text-muted-foreground">
                  Your document is being hashed with SHA-256 and stored on the Polygon network.
                </p>
                <div className="w-full max-w-md">
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{progress}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-brand-gold transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Success */}
        {step === 'success' && result && (
          <div className="space-y-6 animate-fade-in">
            <Card className="border-0 border-l-4 border-l-green-500 shadow-lg">
              <CardContent className="p-8">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                    <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-green-700">Registration Successful!</h2>
                    <p className="text-muted-foreground">
                      Your document has been registered on the Polygon blockchain.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <h3 className="mb-6 text-lg font-semibold">Registration Details</h3>
                <dl className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm text-muted-foreground">Document ID</dt>
                    <dd className="font-mono text-sm font-medium">{result.id}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Transaction Hash</dt>
                    <dd className="font-mono text-sm break-all">{result.txHash}</dd>
                  </div>
                </dl>

                <div className="mt-8 flex flex-col items-center rounded-lg bg-muted/30 p-8">
                  <div className="mb-4 h-32 w-32 rounded-lg border bg-white p-2">
                    <div className="flex h-full w-full items-center justify-center bg-brand-deepBlue/5">
                      <span className="text-2xl font-bold text-brand-deepBlue">QR</span>
                    </div>
                  </div>
                  <p className="text-sm font-medium">Verification QR Code</p>
                  <p className="text-xs text-muted-foreground">
                    Share this QR code so others can verify your document
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-center gap-4">
              <Button variant="outline" onClick={resetForm}>
                Register Another Document
              </Button>
              <Button variant="primary">
                View Dashboard
              </Button>
              <Button variant="secondary">
                Download Certificate
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}