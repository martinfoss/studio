'use client';

import { useState } from 'react';
import { IcdEntity } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Lightbulb, Loader2, Network, Sparkles, Users, XCircle } from 'lucide-react';
import { getCodeExplanation } from '../../ai-diagnosis/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';

type CodeDetailsProps = {
  entity: IcdEntity;
  childrenList: { id: string; title: string }[];
};

export function CodeDetails({ entity, childrenList }: CodeDetailsProps) {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExplain = async () => {
    setIsLoading(true);
    setError(null);
    const result = await getCodeExplanation(entity.code);
    if (result.error) {
      setError(result.error);
    } else {
      setExplanation(result.explanation);
    }
    setIsLoading(false);
  };

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="md:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground prose">{entity.description}</p>
          </CardContent>
        </Card>

        <Accordion type="multiple" defaultValue={['inclusions', 'exclusions', 'children']} className="w-full">
          {childrenList.length > 0 && (
            <AccordionItem value="children">
              <AccordionTrigger className="text-lg font-semibold">
                <div className="flex items-center gap-2">
                  <Network className="h-5 w-5" /> Child Codes
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
                  {childrenList.map((child) => (
                    <li key={child.id}>
                      <Link
                        href={`/code/${child.id}`}
                        className="text-primary hover:underline"
                      >
                        {child.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          )}

          {entity.inclusion && entity.inclusion.length > 0 && (
            <AccordionItem value="inclusions">
              <AccordionTrigger className="text-lg font-semibold">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" /> Inclusions
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="list-disc space-y-2 pl-5 text-muted-foreground prose">
                  {entity.inclusion.map((item, index) => (
                    <li key={index} dangerouslySetInnerHTML={{ __html: item.label }} />
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          )}

          {entity.exclusion && entity.exclusion.length > 0 && (
             <AccordionItem value="exclusions">
             <AccordionTrigger className="text-lg font-semibold">
               <div className="flex items-center gap-2">
                 <XCircle className="h-5 w-5" /> Exclusions
               </div>
             </AccordionTrigger>
             <AccordionContent>
               <ul className="list-disc space-y-2 pl-5 text-muted-foreground prose">
                 {entity.exclusion.map((item, index) => (
                   <li key={index} dangerouslySetInnerHTML={{ __html: item.label }} />
                 ))}
               </ul>
             </AccordionContent>
           </AccordionItem>
          )}

        </Accordion>
      </div>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              AI Explanation
            </CardTitle>
            <CardDescription>
              A simplified explanation of this code.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {explanation && !error && (
              <div className="prose prose-sm max-w-none text-muted-foreground">
                <p>{explanation}</p>
              </div>
            )}
            {!explanation && (
              <Button onClick={handleExplain} disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Lightbulb className="mr-2 h-4 w-4" />
                )}
                Explain this code
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
