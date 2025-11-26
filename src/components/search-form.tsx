
'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export function SearchForm({
  initialQuery = '',
  onQueryChange,
}: {
  initialQuery?: string;
  onQueryChange: (query: string) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
    onQueryChange(newQuery);
    
    // Update URL without reloading the page
    const params = new URLSearchParams(window.location.search);
    if (newQuery) {
      params.set('q', newQuery);
    } else {
      params.delete('q');
    }
    router.replace(`/search?${params.toString()}`, { scroll: false });
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // The parent component handles the search now, so we just prevent default
  };

  return (
    <div className="relative" ref={containerRef}>
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search for codes or terms..."
            className="w-full pl-10 bg-card"
            value={query}
            onChange={handleChange}
          />
        </div>
      </form>
    </div>
  );
}
