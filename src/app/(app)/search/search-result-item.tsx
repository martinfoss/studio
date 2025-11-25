
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { IcdSearchResult } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Check, Clipboard } from 'lucide-react';

type SearchResultItemProps = {
  result: IcdSearchResult;
};

export function SearchResultItem({ result }: SearchResultItemProps) {
  const { toast } = useToast();
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    const textToCopy = `${result.code} - ${result.title}`;
    navigator.clipboard.writeText(textToCopy);
    toast({
      title: 'Copied to clipboard',
      description: textToCopy,
    });
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <Card className="transition-all hover:shadow-md">
      <CardContent className="p-3 flex items-center justify-between gap-4">
        <Link href={`/code/lookup/${result.code}`} className="flex-1 min-w-0">
          <div className="flex items-center gap-4">
            <p className="font-semibold text-primary font-mono text-base w-32 shrink-0">
              {result.code}
            </p>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-foreground/90 truncate">
                {result.title}
              </p>
              <p className="text-sm text-muted-foreground mt-1 truncate">
                {result.definition}
              </p>
            </div>
          </div>
        </Link>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleCopy}
          aria-label="Copy code and title"
          className="shrink-0"
        >
          {isCopied ? (
            <Check className="h-5 w-5 text-green-600" />
          ) : (
            <Clipboard className="h-5 w-5" />
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
