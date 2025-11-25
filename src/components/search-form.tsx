'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Search } from 'lucide-react';
import { FormEvent, useState, useEffect, useRef } from 'react';
import { IcdSearchResult } from '@/lib/types';
import Link from 'next/link';

type SearchFormProps = {
  initialQuery: string;
  onQueryChange: (query: string) => void;
  suggestions: IcdSearchResult[];
};

export function SearchForm({ initialQuery, onQueryChange, suggestions }: SearchFormProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (formRef.current && !formRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowSuggestions(false);
    router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
    onQueryChange(newQuery);
    setShowSuggestions(true);
  };

  return (
    <form onSubmit={onSubmit} className="relative" ref={formRef}>
      <div className="flex w-full items-center space-x-2">
        <Input
          type="search"
          name="q"
          placeholder="Search for a diagnosis..."
          className="h-12 text-base"
          value={query}
          onChange={handleInputChange}
          onFocus={() => setShowSuggestions(true)}
          autoComplete="off"
        />
        <Button type="submit" size="lg">
          <Search className="mr-2 h-4 w-4" />
          Search
        </Button>
      </div>
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full mt-2 w-full rounded-md border bg-card text-card-foreground shadow-lg z-10">
          <ul className="py-2">
            {suggestions.map((suggestion, index) => (
              <li key={`${suggestion.id}-${index}`}>
                <Link
                  href={`/search?q=${encodeURIComponent(suggestion.title.replace(/<[^>]*>/g, ''))}`}
                  className="block px-4 py-2 text-sm hover:bg-accent"
                  onClick={() => {
                    setQuery(suggestion.title.replace(/<[^>]*>/g, ''));
                    setShowSuggestions(false);
                  }}
                >
                  {suggestion.title.replace(/<[^>]*>/g, '')} <span className="text-muted-foreground">{suggestion.code}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
