'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Search } from 'lucide-react';
import type { FormEvent } from 'react';

export function SearchForm({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const query = formData.get('q') as string;

    const newParams = new URLSearchParams(searchParams.toString());
    newParams.set('q', query);

    router.push(`/search?${newParams.toString()}`);
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full items-center space-x-2">
      <Input
        type="search"
        name="q"
        placeholder="Search for a diagnosis..."
        className="h-12 text-base"
        defaultValue={initialQuery}
      />
      <Button type="submit" size="lg">
        <Search className="mr-2 h-4 w-4" />
        Search
      </Button>
    </form>
  );
}
