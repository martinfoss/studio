import type { Metadata } from 'next';
import { SearchForm } from '@/components/search-form';
import { searchIcd } from '@/lib/icd-api';
import type { IcdSearchResult } from '@/lib/types';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderHeading,
} from '@/components/page-header';

export const metadata: Metadata = {
  title: 'Search ICD-11',
  description: 'Search for ICD-11 codes by keyword.',
};

type SearchPageProps = {
  searchParams: {
    q?: string;
    lang?: string;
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
         <Link
         key={`${result.id}-${index}`}
         href={`/code/${result.id}`}
         className="block"
       >
        <Card
          className="transition-all hover:shadow-md"
        >
          <CardContent className="p-4 grid grid-cols-1 md:grid-cols-4 items-center gap-4">
            <div className="md:col-span-3">
              <p className="font-semibold text-foreground/90">
                {result.title}
              </p>
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {result.definition}
              </p>
            </div>
            <p className="font-mono text-primary text-lg justify-self-start md:justify-self-end">
                {result.code}
              </p>
          </CardContent>
        </Card>
        </Link>
      ))}
    </div>
  );
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const query = searchParams.q || '';
  const lang = searchParams.lang || 'en';
  let results: IcdSearchResult[] = [];

  if (query) {
    results = await searchIcd(query, lang);
  }

  return (
    <>
      <PageHeader>
        <PageHeaderHeading>Search the ICD-11</PageHeaderHeading>
        <PageHeaderDescription>
          Find any ICD-11 code by searching for keywords.
        </PageHeaderDescription>
        <div className="mt-6 max-w-lg">
          <SearchForm initialQuery={query} />
        </div>
      </PageHeader>
      <main className="container py-6">
        {query && <SearchResults results={results} query={query} />}
      </main>
    </>
  );
}
