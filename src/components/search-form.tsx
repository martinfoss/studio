'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';
import { searchIcd } from '@/lib/icd-api';
import { IcdSearchResult } from '@/lib/types';
import Link from 'next/link';
import { useLanguage } from '@/context/language-context';

export function SearchForm({ initialQuery = '' }: { initialQuery?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const debouncedQuery = useDebounce(query, 300);
  const [suggestions, setSuggestions] = useState<IcdSearchResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchParams = useSearchParams();
  const { language } = useLanguage();

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (debouncedQuery.length > 2) {
      searchIcd(debouncedQuery, language).then((results) => {
        setSuggestions(results.slice(0, 5));
        setShowSuggestions(true);
      });
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [debouncedQuery, language]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    params.set('q', query);
    router.push(`/search?${params.toString()}`);
    setShowSuggestions(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search for codes or terms..."
            className="w-full pl-10"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.length > 2 && setShowSuggestions(true)}
          />
        </div>
      </form>
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full mt-2 w-full rounded-md border bg-card text-card-foreground shadow-lg z-10">
          <ul className="py-2">
            {suggestions.map((suggestion, index) => (
              <li key={`${suggestion.id}-${index}`}>
                <Link
                  href={`/search?q=${encodeURIComponent(suggestion.title.replace(/<[^>]*>/g, ''))}`}
                  className="block px-4 py-2 text-sm hover:bg-accent"
                  onClick={() => setShowSuggestions(false)}
                >
                  <span className="font-mono text-primary mr-2">
                    {suggestion.code}
                  </span>
                  {suggestion.title.replace(/<[^>]*>/g, '')}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
