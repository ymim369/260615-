'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import FileUploadForm from '@/components/FileUploadForm';
import ResultsView from '@/components/ResultsView';

export default function Home() {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  return (
    <main className="min-h-screen bg-hyundai-light">
      <Header />
      <div className="container mx-auto px-4 py-12">
        {!results ? (
          <FileUploadForm
            onSubmit={setResults}
            onLoading={setLoading}
            isLoading={loading}
          />
        ) : (
          <ResultsView
            data={results}
            onNewRequest={() => setResults(null)}
          />
        )}
      </div>
    </main>
  );
}
