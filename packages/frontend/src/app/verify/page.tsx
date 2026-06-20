'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { VERIFICATION_RESULT } from '@/lib/constants';

type VerificationStatus = 'idle' | 'loading' | 'success' | 'error' | 'tampered' | 'not_found';
type VerificationMethod = 'upload' | 'qr' | 'hash';

interface VerificationData {
  result: string;
  document?: {
    id: string;
    title: string;
    documentType: string;
    status: string;
    createdAt: string;
  };
  blockchainRecord?: {
    txHash: string;
    blockNumber: number;
    timestamp: string;
  };
}

export default function VerifyPage() {
  const [method, setMethod] = useState<VerificationMethod>('upload');
  const [status, setStatus] = useState<VerificationStatus>('idle');
  const [file, setFile] = useState<File | null>(null);
  const [hashInput, setHashInput] = useState('');
  const [result, setResult] = useState<VerificationData | null>(null);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setStatus('idle');
      setResult(null);
      setError('');
    }
  };

  const handleVerify = useCallback(async () => {
    setStatus('loading');
    setError('');

    // Simulate verification API call (will be replaced with actual API)
    setTimeout(() => {
      setStatus('success');
      setResult({
        result: 'valid',
        document: {
          id: 'OV-DOC-12345',
          title: file?.name || 'Document',
          documentType: 'land_title',
          status: 'active',
          createdAt: new Date().toISOString(),
        },
        blockchainRecord: {
          txHash: '0xabc123def456...',
          blockNumber: 12345678,
          timestamp: new Date().toISOString(),
        },
      });
    }, 1500);
  }, [file]);

  const handleHashVerify = useCallback(async () => {
    if (!hashInput.trim()) return;
    setStatus('loading');
    setError('');

    setTimeout(() => {
      setStatus('success');
      setResult({
        result: 'valid',
        document: {
          id: 'OV-DOC-67890',
          title: 'Verified Document',
          documentType: 'deed_of_assignment',
          status: 'active',
          createdAt: new Date().toISOString(),
        },
        blockchainRecord: {
          txHash: '0xdef789abc012...',
          blockNumber: 12345679,
          timestamp: new Date().toISOString(),
        },
      });
    }, 1500);
  }, [hashInput]);

  const resetVerification = () => {
    setStatus('idle');
    setResult(null);
    setError('');
    setFile(null);
    setHashInput('');
  };

  const getResultConfig = () => {
    if (!result) return null;
    const config = VERIFICATION_RESULT[result.result as keyof typeof VERIFICATION_RESULT];
    return config;
  };

  const resultConfig = getResultConfig();

  return (
    <div className="container py-12">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-brand-deepBlue dark:text-white">
            Verify a Document
          </h1>
          <p className="text-muted-foreground">
            Upload a document, enter a hash, or scan a QR code to verify its authenticity on the blockchain.
          </p>
        </div>

        {/* Method Selection */}
        {status === 'idle' && (
          <div className="mb-8 flex justify-center gap-2">
            {(['upload', 'hash', 'qr'] as VerificationMethod[]).map((m) => (
              <Button
                key={m}
                variant={method === m ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setMethod(m)}
              >
                {m === 'upload' ? 'Upload Document' : m === 'hash' ? 'Enter Hash' : 'Scan QR'}
              </Button>
            ))}
          </div>
        )}

        {/* Verification Form */}
        {status === 'idle' && (
          <Card className="border-0 shadow-lg">
            <CardContent className="p-8">
              {method === 'upload' && (
                <div className="space-y-6">
                  <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/30 p-12">
                    {file ? (
                      <div className="text-center">
                        <svg className="mx-auto mb-4 h-12 w-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="mb-1 font-medium text-foreground">{file.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                        <Button variant="ghost" size="sm" className="mt-2" onClick={() => setFile(null)}>
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <>
                        <svg className="mb-4 h-12 w-12 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <p className="mb-2 font-medium text-foreground">
                          Drop your document here or click to browse
                        </p>
                        <p className="mb-4 text-sm text-muted-foreground">
                          Supports PDF, JPEG, PNG, WebP (max 10MB)
                        </p>
                        <label className="cursor-pointer">
                          <span className="inline-flex h-10 items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                            Choose File
                          </span>
                          <input
                            type="file"
                            className="hidden"
                            accept=".pdf,.jpg,.jpeg,.png,.webp"
                            onChange={handleFileChange}
                          />
                        </label>
                      </>
                    )}
                  </div>
                  <Button
                    className="w-full"
                    size="lg"
                    disabled={!file}
                    onClick={handleVerify}
                  >
                    Verify Document
                  </Button>
                </div>
              )}

              {method === 'hash' && (
                <div className="space-y-6">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-foreground">
                      Enter Document Hash (SHA-256)
                    </label>
                    <input
                      type="text"
                      value={hashInput}
                      onChange={(e) => setHashInput(e.target.value)}
                      placeholder="0x..."
                      className="w-full rounded-md border border-input bg-background px-4 py-3 text-sm font-mono placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                  <Button
                    className="w-full"
                    size="lg"
                    disabled={!hashInput.trim()}
                    onClick={handleHashVerify}
                  >
                    Verify Hash
                  </Button>
                </div>
              )}

              {method === 'qr' && (
                <div className="space-y-6">
                  <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/30 p-12">
                    <svg className="mb-4 h-12 w-12 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                    </svg>
                    <p className="mb-2 font-medium text-foreground">
                      Scan QR Code from Certificate
                    </p>
                    <p className="text-sm text-muted-foreground">
                      QR scanning will be available on mobile devices
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Loading State */}
        {status === 'loading' && (
          <Card className="border-0 shadow-lg">
            <CardContent className="flex flex-col items-center justify-center p-12">
              <div className="mb-6 h-16 w-16 animate-spin rounded-full border-4 border-brand-deepBlue border-t-transparent" />
              <p className="text-lg font-medium text-foreground">Verifying Document...</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Checking document hash against the Polygon blockchain
              </p>
            </CardContent>
          </Card>
        )}

        {/* Result */}
        {result && (
          <div className="space-y-6 animate-fade-in">
            <Card className={cn(
              'border-0 shadow-lg',
              result.result === 'valid' && 'border-l-4 border-l-green-500',
              result.result === 'tampered' && 'border-l-4 border-l-red-500',
            )}>
              <CardContent className="p-8">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    'flex h-16 w-16 items-center justify-center rounded-full',
                    result.result === 'valid' ? 'bg-green-100' : 'bg-red-100'
                  )}>
                    {result.result === 'valid' ? (
                      <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    ) : (
                      <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">
                      {result.result === 'valid' ? 'Document is Authentic' : 'Document May Be Tampered'}
                    </h2>
                    <p className="text-muted-foreground">
                      {result.result === 'valid'
                        ? 'This document&apos;s hash matches the blockchain record.'
                        : 'The document&apos;s hash does not match the original blockchain record.'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <h3 className="mb-4 text-lg font-semibold">Document Details</h3>
                <dl className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm text-muted-foreground">Document ID</dt>
                    <dd className="font-mono text-sm">{result.document?.id}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Title</dt>
                    <dd className="text-sm">{result.document?.title}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Type</dt>
                    <dd className="text-sm capitalize">{result.document?.documentType.replace(/_/g, ' ')}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Status</dt>
                    <dd>
                      <Badge variant={result.document?.status === 'active' ? 'success' : 'warning'}>
                        {result.document?.status}
                      </Badge>
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            {result.blockchainRecord && (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-8">
                  <h3 className="mb-4 text-lg font-semibold">Blockchain Record</h3>
                  <dl className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <dt className="text-sm text-muted-foreground">Transaction Hash</dt>
                      <dd className="font-mono text-sm break-all">{result.blockchainRecord.txHash}</dd>
                    </div>
                    <div>
                      <dt className="text-sm text-muted-foreground">Block Number</dt>
                      <dd className="text-sm">{result.blockchainRecord.blockNumber.toLocaleString()}</dd>
                    </div>
                    <div>
                      <dt className="text-sm text-muted-foreground">Timestamp</dt>
                      <dd className="text-sm">{new Date(result.blockchainRecord.timestamp).toLocaleString()}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            )}

            <div className="flex justify-center gap-4">
              <Button variant="outline" onClick={resetVerification}>
                Verify Another Document
              </Button>
              {result.result === 'valid' && (
                <Button variant="primary">
                  Download Certificate
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}