'use client';

import Link from 'next/link';
import { searchIcd } from '@/lib/icd-api';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { SearchForm } from '@/components/search-form';
import { Suspense, useEffect, useState } from 'react';
import { PageHeader, PageHeaderDescription, PageHeaderHeading } from '@/components/page-header';
import { BookText, Copy } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { IcdSearchResult } from '@/lib/types';


export default function SearchPage() {
  return (
    <Suspense fallback={<SearchLoading />}>
      <SearchPageComponent />
    </Suspense>
  )
}


function SearchPageComponent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const [suggestions, setSuggestions] = useState<IcdSearchResult[]>([]);

  const handleSuggestions = async (newQuery: string) => {
    if (newQuery.length > 2) {
      const results = await searchIcd(newQuery);
      setSuggestions(results.slice(0, 5));
    } else {
      setSuggestions([]);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader>
        <PageHeaderHeading>ICD-11 Code Search</PageHeaderHeading>
        <PageHeaderDescription>
          Find ICD-11 codes using keywords or code fragments.
        </PageHeaderDescription>
      </PageHeader>
      <div className="container flex-1 px-4 md:px-6 py-6">
        <div className="mx-auto max-w-3xl">
          <SearchForm 
            initialQuery={query}
            onQueryChange={handleSuggestions} 
            suggestions={suggestions}
          />
          <SearchResults query={query} />
        </div>
      </div>
    </div>
  );
}

function SearchLoading() {
  return (
    <div className="flex flex-1 flex-col">
      <PageHeader>
        <PageHeaderHeading>ICD-11 Code Search</PageHeaderHeading>
        <PageHeaderDescription>
          Find ICD-11 codes using keywords or code fragments.
        </PageHeaderDescription>
      </PageHeader>
      <div className="container flex-1 px-4 md:px-6">
        {/* You can add a loading skeleton here if you want */}
      </div>
    </div>
  );
}

function SearchResults({ query }: { query: string }) {
  const [results, setResults] = useState<IcdSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchResults() {
      if (query) {
        setLoading(true);
        const searchResults = await searchIcd(query);
        setResults(searchResults);
        setLoading(false);
      } else {
        setResults([]);
      }
    }
    fetchResults();
  }, [query]);

  const handleCopy = (code: string, title: string) => {
    const cleanTitle = title.replace(/<[^>]*>/g, '');
    navigator.clipboard.writeText(`${code} - ${cleanTitle}`);
    toast({
      title: 'Copied to clipboard!',
      description: `${code} - ${cleanTitle}`,
    });
  };

  if (loading) {
    return (
      <div className="mt-8 text-center text-muted-foreground">
        Searching...
      </div>
    );
  }

  if (!query && results.length === 0) {
    return (
      <div className="mt-8 flex flex-col items-center justify-center space-y-4 rounded-lg border border-dashed p-8 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          <BookText className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold">Start Your Search</h2>
        <p className="text-muted-foreground">
          Enter a term in the search box above to find relevant ICD-11 codes.
        </p>
      </div>
    );
  }

  if (results.length === 0 && query) {
    return (
      <div className="mt-8 text-center text-muted-foreground">
        No results found for &quot;{query}&quot;.
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-2">
      {results.map((result, index) => (
        <Card
          key={`${result.id}-${index}`}
          className="transition-all hover:shadow-md"
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex-1 overflow-hidden">
              <Link href={`/code/${result.id}`} className="block group">
                <h3 className="text-base font-semibold text-primary group-hover:underline truncate">
                  {result.title}
                </h3>
                <p className="text-lg font-mono text-primary/80 pt-1">{result.code}</p>
              </Link>
            </div>
            <div className="pl-4">
              <Button variant="outline" size="sm" onClick={() => handleCopy(result.code, result.title)}>
                <Copy className="mr-2 h-4 w-4" />
                Copy
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
