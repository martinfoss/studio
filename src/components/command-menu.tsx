'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { searchIcd } from '@/lib/icd-api';
import { Button } from '@/components/ui/button';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { useDebounce } from '@/hooks/use-debounce';
import { Search } from 'lucide-react';
import { IcdSearchResult } from '@/lib/types';
import { useLanguage } from '@/context/language-context';

export function CommandMenu() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const debouncedQuery = useDebounce(query, 300);
  const [results, setResults] = React.useState<IcdSearchResult[]>([]);
  const [isPending, startTransition] = React.useTransition();
  const { language } = useLanguage();

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  React.useEffect(() => {
    if (debouncedQuery.length < 3) {
      setResults([]);
      return;
    }

    startTransition(async () => {
      const searchResults = await searchIcd(debouncedQuery, language);
      setResults(searchResults);
    });
  }, [debouncedQuery, language]);

  const runCommand = React.useCallback((command: () => unknown) => {
    setOpen(false);
    command();
  }, []);

  return (
    <>
      <Button
        variant="ghost"
        className="h-9"
        onClick={() => setOpen(true)}
      >
        <Search className="mr-2 h-4 w-4" />
        Search...
        <kbd className="pointer-events-none ml-4 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput
          placeholder="Type a command or search..."
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty
            className={
              isPending ? 'flex items-center justify-center py-6' : 'py-6 text-center text-sm'
            }
          >
            {isPending ? 'Searching...' : 'No results found.'}
          </CommandEmpty>
          {results.length > 0 && (
            <CommandGroup heading="ICD-11 Codes">
              {results.map((result) => (
                <CommandItem
                  key={result.id}
                  value={result.title}
                  onSelect={() => {
                    runCommand(() => router.push(`/code/${result.id}`));
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-primary">{result.code}</span>
                    <span>{result.title}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
