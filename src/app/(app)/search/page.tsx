
import { Suspense } from 'react';
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderHeading,
} from '@/components/page-header';
import { SearchPageClient } from './search-page-client';
import { Skeleton } from '@/components/ui/skeleton';

function SearchPageSkeleton() {
  return (
    <div className="mt-6 space-y-2">
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
    </div>
  );
}

export default function SearchPage() {
  return (
    <>
      <PageHeader className="text-center">
        <PageHeaderHeading>ICD-11 Code Search</PageHeaderHeading>
        <PageHeaderDescription>
          Find any ICD-11 code by searching for keywords.
        </PageHeaderDescription>
        <div className="mt-6 mx-auto max-w-lg">
           {/* The SearchForm is now part of SearchPageClient */}
        </div>
      </PageHeader>
      <main className="container py-6 max-w-4xl mx-auto">
        <Suspense fallback={<SearchPageSkeleton />}>
          <SearchPageClient />
        </Suspense>
      </main>
    </>
  );
}
