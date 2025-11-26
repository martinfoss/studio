'use client';

import { useState } from 'react';
import Link from 'next/link';
import { IcdSearchResult } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Check, Clipboard, ChevronRight, ArrowRight } from 'lucide-react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

type SearchResultItemProps = {
  result: IcdSearchResult;
};

export function SearchResultItem({ result }: SearchResultItemProps) {
  const { toast } = useToast();
  const [isCopied, setIsCopied] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation(); // prevent collapsible from toggling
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
    <Collapsible
      asChild
      open={isOpen}
      onOpenChange={setIsOpen}
      key={`${result.id}-${result.code}`}
    >
      <Card className="transition-all hover:shadow-md">
        <CollapsibleTrigger asChild>
          <div className="p-3 cursor-pointer">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-4">
                  <ChevronRight
                    className={cn(
                      'h-5 w-5 transform transition-transform duration-200',
                      isOpen && 'rotate-90'
                    )}
                  />
                  <p className="font-semibold text-primary text-base w-32 shrink-0">
                    {result.code}
                  </p>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground/90 truncate">
                      {result.title}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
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
              </div>
            </div>
          </div>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="px-4 pb-4 space-y-4">
            <Separator />
            <p className="text-sm text-muted-foreground">
              {result.description || 'No description available.'}
            </p>
            <div className="flex justify-end">
              <Button asChild variant="link" size="sm">
                <Link href={`/code/lookup/${result.code}`}>
                  View Details
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
