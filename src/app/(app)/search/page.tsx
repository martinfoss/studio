
import type { Metadata } from 'next';
import { searchIcd } from '@/lib/icd-api';
import type { IcdSearchResult } from '@/lib/types';
import { SearchForm } from '@/components/search-form';
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderHeading,
} from '@/components/page-header';
import { SearchResultItem } from './search-result-item';

export const metadata: Metadata = {
  title: 'Search ICD-11',
  description: 'Search for ICD-11 codes by keyword.',
};

type SearchPageProps = {
  searchParams: {
    q?: string;
  };
};

function SearchResults({
  results,
  query,
}: {
  results: IcdSearchResult[];
  query: string;
}) {
  if (results.length === 0) {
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

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const query = searchParams.q || '';
  let results: IcdSearchResult[] = [];

  if (query) {
    results = await searchIcd(query);
  }

  return (
    <>
      <PageHeader className="text-center">
        <PageHeaderHeading>Martins ICD-11 sandbox</PageHeaderHeading>
        <PageHeaderDescription>
          Find any ICD-11 code by searching for keywords.
        </PageHeaderDescription>
        <div className="mt-6 mx-auto max-w-lg">
          <SearchForm initialQuery={query} />
        </div>
      </PageHeader>
      <main className="container py-6">
        {query && <SearchResults results={results} query={query} />}
      </main>
    </>
  );
}
