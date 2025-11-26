
'use client';

import * as React from 'react';
import { IcdEntity } from '@/lib/types';
import { getEntityChildren } from '@/lib/icd-api';
import { ChevronRight, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

type TreeNodeProps = {
  node: IcdEntity;
  level: number;
};

function TreeNode({ node, level }: TreeNodeProps) {
  const [children, setChildren] = React.useState<IcdEntity[]>([]);
  const [isOpen, setIsOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [hasFetched, setHasFetched] = React.useState(false);

  const hasChildren = node.child && node.child.length > 0;

  const handleToggle = async () => {
    if (!hasChildren) return;
    
    // Only fetch children once
    if (!hasFetched && !isLoading) {
      setIsLoading(true);
      try {
        const fetchedChildren = await getEntityChildren(node.id);
        setChildren(fetchedChildren);
        setHasFetched(true);
      } catch (error) {
        console.error('Failed to fetch children', error);
      } finally {
        setIsLoading(false);
      }
    }
    setIsOpen(!isOpen);
  };

  return (
    <div>
      <div
        className="flex items-center justify-between rounded-md hover:bg-muted/50 transition-colors"
        style={{ paddingLeft: `${level * 1.5}rem` }}
      >
        <div className="flex items-center flex-1 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleToggle}
            disabled={!hasChildren}
            className="h-8 w-8 shrink-0"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ChevronRight
                className={cn(
                  'h-5 w-5 transform transition-transform duration-200',
                  isOpen && 'rotate-90',
                  !hasChildren && 'opacity-0'
                )}
              />
            )}
          </Button>
          <div className="flex-1 min-w-0 ml-2">
            <Link href={`/code/${node.id}`} className="group">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-sm text-primary group-hover:underline shrink-0">{node.code}</span>
                <p className="text-base text-foreground truncate group-hover:text-primary transition-colors">{node.title}</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
      {isOpen && hasChildren && (
        <div className="mt-1">
          {children.map((childNode) => (
            <TreeNode key={childNode.id} node={childNode} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function IcdCodeTree({ initialNodes }: { initialNodes: IcdEntity[] }) {
  return (
    <div className="border rounded-lg p-2 space-y-1">
      {initialNodes.map((node) => (
        <TreeNode key={node.id} node={node} level={0} />
      ))}
    </div>
  );
}
