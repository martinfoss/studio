
'use client';

import { useState, useEffect, useTransition, Suspense } from 'react';
import type { IcdSearchResult } from '@/lib/types';
import { searchIcd } from '@/lib/icd-api';
import { SearchForm } from '@/components/search-form';
import { SearchResultItem } from './search-result-item';
import { useSearchParams } from 'next/navigation';
import { useDebounce } from '@/hooks/use-debounce';
import { Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

function SearchResults({
  results,
  query,
  isLoading,
}: {
  results: IcdSearchResult[];
  query: string;
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center mt-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (results.length === 0 && query) {
    return (
      <div className="text-center text-muted-foreground mt-8">
        No results found for &quot;{query}&quot;.
      </div>
    );
  }
  return (
    <div className="mt-6 space-y-2">
      {results.map((result, index) => (
        <SearchResultItem key={`${result.id}-${index}`} result={result} />
      ))}
    </div>
  );
}

function SearchPageSkeleton() {
    return (
      <div className="mt-6 space-y-2">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

// This component is wrapped in Suspense in the parent
function SearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<IcdSearchResult[]>([]);
  const [isPending, startTransition] = useTransition();

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (debouncedQuery && debouncedQuery.length > 2) {
      startTransition(async () => {
        const searchResults = await searchIcd(debouncedQuery);
        setResults(searchResults);
      });
    } else {
      setResults([]);
    }
  }, [debouncedQuery]);

  useEffect(() => {
    // This effect ensures the input field updates if the user navigates
    // back/forward in browser history.
    setQuery(initialQuery);
  }, [initialQuery]);

  return (
    <>
      <div className="mx-auto max-w-lg">
        <SearchForm initialQuery={query} onQueryChange={setQuery} />
      </div>
      <SearchResults results={results} query={debouncedQuery} isLoading={isPending} />
    </>
  );
}


export function SearchPageClient() {
  return (
    <Suspense fallback={<SearchPageSkeleton />}>
      <SearchContent />
    </Suspense>
  );
}
