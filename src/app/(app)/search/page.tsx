import Link from 'next/link';
import { searchIcd } from '@/lib/icd-api';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { SearchForm } from '@/components/search-form';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageHeader, PageHeaderDescription, PageHeaderHeading } from '@/components/page-header';
import { BookText } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Search ICD-11',
  description: 'Search for ICD-11 codes by keyword.',
};

type SearchPageProps = {
  searchParams: {
    q?: string;
  };
};

export default function SearchPage({ searchParams }: SearchPageProps) {
  const query = searchParams.q || '';

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader>
        <PageHeaderHeading>ICD-11 Code Search</PageHeaderHeading>
        <PageHeaderDescription>
          Find ICD-11 codes using keywords or code fragments.
        </PageHeaderDescription>
      </PageHeader>
      <div className="container flex-1 px-4 md:px-6">
        <div className="mx-auto max-w-3xl">
          <SearchForm initialQuery={query} />
          <Suspense fallback={<p>Loading...</p>}>
            <SearchResults query={query} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function SearchResults({ query }: { query: string }) {
  if (!query) {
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

  const results = await searchIcd(query);

  if (!results || results.length === 0) {
    return (
      <div className="mt-8 text-center text-muted-foreground">
        No results found for &quot;{query}&quot;.
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      {results.map((result) => (
        <Card
          key={result.id}
          className="transition-all hover:shadow-md hover:border-primary/30"
        >
          <Link href={`/code/${result.id}`} className="block">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-primary">
                {result.title}
              </CardTitle>
              <CardDescription>{result.code}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {result.definition}
              </p>
            </CardContent>
          </Link>
        </Card>
      ))}
    </div>
  );
}
