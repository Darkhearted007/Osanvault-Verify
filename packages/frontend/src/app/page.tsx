'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const stats = [
  { label: 'Documents Registered', value: '12,450+' },
  { label: 'Verifications Completed', value: '45,200+' },
  { label: 'Fraud Detected', value: '890+' },
  { label: 'Active Users', value: '3,200+' },
];

const features = [
  {
    title: 'Blockchain Security',
    description:
      'Every document is hashed using SHA-256 and stored immutably on the Polygon blockchain. Tamper-proof by design.',
    icon: (
      <svg className="h-6 w-6 text-brand-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
  },
  {
    title: 'Instant Verification',
    description:
      'Upload a document and verify its authenticity in seconds. Just scan the QR code or upload the file to check its integrity.',
    icon: (
      <svg className="h-6 w-6 text-brand-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    title: 'Fraud Detection',
    description:
      'Advanced algorithms detect duplicate documents, forged signatures, and suspicious transfers. Real-time alerts for potential fraud.',
    icon: (
      <svg className="h-6 w-6 text-brand-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    title: 'Ownership History',
    description:
      'Track complete chain of ownership for any property document. Know every transfer, from initial registration to current owner.',
    icon: (
      <svg className="h-6 w-6 text-brand-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
  },
];

const howItWorks = [
  {
    step: '01',
    title: 'Upload Document',
    description: 'Upload your property document (title, deed, survey plan, etc.) to our secure platform.',
  },
  {
    step: '02',
    title: 'Blockchain Registration',
    description: 'A SHA-256 hash of your document is stored immutably on the Polygon blockchain.',
  },
  {
    step: '03',
    title: 'Get QR Certificate',
    description: 'Receive a QR code certificate that proves your document&apos;s authenticity and ownership.',
  },
  {
    step: '04',
    title: 'Verify Anywhere',
    description: 'Anyone can scan the QR or upload the document to instantly verify it&apos;s authentic.',
  },
];

const testimonials = [
  {
    quote: 'ÒsánVault saved us from a major land fraud. We verified a title before purchase and discovered it was already sold to someone else.',
    author: 'Chief Adebayo O.',
    title: 'Property Buyer, Lagos',
  },
  {
    quote: 'As a surveyor, I can now issue digital survey plans that clients can verify instantly. No more forged plans.',
    author: 'Surveyor Emeka N.',
    title: 'NIS Member, Abuja',
  },
  {
    quote: 'We integrated ÒsánVault into our bank&apos;s collateral verification process. Reduced fraud by 80%.',
    author: 'Dr. Funke A.',
    title: 'Risk Manager, GTBank',
  },
];

export default function HomePage() {
  const [email, setEmail] = useState('');

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-deepBlue via-brand-deepBlueDark to-brand-deepBlue py-20 lg:py-28">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10" />
        <div className="container relative z-10">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm text-white/80">
              <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
              Polygon Blockchain Network
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Verify Before You{' '}
              <span className="text-brand-gold">Buy</span>
            </h1>
            <p className="mx-auto mb-8 max-w-2xl text-lg text-white/70">
              Nigeria&apos;s first blockchain-backed property document verification platform.
              Stop land fraud. Verify land titles, deeds, and property documents instantly.
            </p>
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Link href="/verify">
                <Button size="lg" className="bg-brand-gold text-brand-deepBlue hover:bg-brand-goldLight font-semibold">
                  Verify a Document
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10">
                  Get Started Free
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-2 gap-4 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-lg border border-white/10 bg-white/5 p-4 text-center backdrop-blur-sm">
                <div className="text-2xl font-bold text-brand-gold">{stat.value}</div>
                <div className="mt-1 text-sm text-white/60">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-brand-deepBlue dark:text-white">
              Why Choose ÒsánVault?
            </h2>
            <p className="text-muted-foreground">
              Our platform combines blockchain technology with user-friendly tools to make property verification accessible to everyone.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title} className="border-0 bg-white shadow-md dark:bg-brand-deepBlueDark">
                <CardContent className="p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-brand-deepBlue/10 dark:bg-white/10">
                    {feature.icon}
                  </div>
                  <h3 className="mb-2 font-semibold text-brand-deepBlue dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-muted/50 py-20 dark:bg-brand-deepBlueDark/50">
        <div className="container">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-brand-deepBlue dark:text-white">
              How It Works
            </h2>
            <p className="text-muted-foreground">
              Four simple steps to secure your property documents on the blockchain.
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-4">
            {howItWorks.map((item) => (
              <div key={item.step} className="relative text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-deepBlue text-xl font-bold text-brand-gold">
                  {item.step}
                </div>
                <h3 className="mb-2 font-semibold text-brand-deepBlue dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="container">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-brand-deepBlue dark:text-white">
              Trusted by Professionals
            </h2>
            <p className="text-muted-foreground">
              Hear from our users across Nigeria&apos;s real estate ecosystem.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.author} className="border-0 bg-white shadow-md dark:bg-brand-deepBlueDark">
                <CardContent className="p-6">
                  <svg className="mb-4 h-8 w-8 text-brand-gold/50" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10H14.017zM0 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151C7.546 6.068 5.983 8.789 5.983 11H10v10H0z" />
                  </svg>
                  <p className="mb-4 text-sm italic text-muted-foreground">
                    {testimonial.quote}
                  </p>
                  <div>
                    <div className="text-sm font-semibold text-brand-deepBlue dark:text-white">
                      {testimonial.author}
                    </div>
                    <div className="text-xs text-muted-foreground">{testimonial.title}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-brand-deepBlue to-brand-deepBlueDark py-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-white">
              Ready to Secure Your Property Documents?
            </h2>
            <p className="mb-8 text-white/70">
              Join thousands of Nigerians already protecting their property investments with blockchain technology.
            </p>
            <div className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 rounded-md border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-brand-gold"
              />
              <Button className="bg-brand-gold text-brand-deepBlue hover:bg-brand-goldLight font-semibold whitespace-nowrap">
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}