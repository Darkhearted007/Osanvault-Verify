'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(false);

  return (
    <div className="container py-12">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-brand-deepBlue dark:text-white">
            Search Properties
          </h1>
          <p className="text-muted-foreground">
            Search by owner name, location, survey number, document ID, or property ID.
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by owner, location, survey number, document ID..."
              className="flex-1 rounded-md border border-input bg-background px-4 py-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <button
              onClick={() => setResults(true)}
              className="flex items-center gap-2 rounded-md bg-brand-deepBlue px-6 py-3 text-sm font-medium text-white hover:bg-brand-deepBlue/90"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Search
            </button>
          </div>
        </div>

        {/* Filter Options */}
        <div className="mb-8 flex flex-wrap gap-3">
          <select className="rounded-md border border-input bg-background px-3 py-2 text-sm">
            <option value="">All Types</option>
            <option value="land_title">Land Title</option>
            <option value="certificate_of_occupancy">C of O</option>
            <option value="deed_of_assignment">Deed of Assignment</option>
            <option value="survey_plan">Survey Plan</option>
          </select>
          <select className="rounded-md border border-input bg-background px-3 py-2 text-sm">
            <option value="">All States</option>
            <option value="lagos">Lagos</option>
            <option value="abuja">FCT (Abuja)</option>
            <option value="rivers">Rivers</option>
          </select>
          <select className="rounded-md border border-input bg-background px-3 py-2 text-sm">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="revoked">Revoked</option>
          </select>
        </div>

        {/* Results */}
        {results && (
          <div className="space-y-4 animate-fade-in">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="border-0 shadow-sm transition-shadow hover:shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-brand-deepBlue dark:text-white">
                        Certificate of Occupancy - Plot {i}
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Lekki Phase 1, Eti-Osa, Lagos
                      </p>
                      <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                        <span>DOC: OV-DOC-{String(i).padStart(5, '0')}</span>
                        <span>Owner: Chief Adebayo O.</span>
                        <span className="inline-flex items-center gap-1 text-green-600">
                          <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                          Verified
                        </span>
                      </div>
                    </div>
                    <button className="text-sm text-brand-deepBlue hover:underline dark:text-brand-gold">
                      View Details
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!results && (
          <div className="py-16 text-center">
            <svg className="mx-auto mb-4 h-12 w-12 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <p className="text-muted-foreground">Enter a search term to find properties</p>
          </div>
        )}
      </div>
    </div>
  );
}