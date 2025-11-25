import { getEntity } from '@/lib/icd-api';
import type { IcdEntity } from '@/lib/types';
import { notFound } from 'next/navigation';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import Link from 'next/link';
import { CodeDetails } from './code-details';

type CodePageProps = {
  params: {
    id: string;
  };
};

// This helper function looks up an entity by its full URL and returns a simplified object.
// It's useful for fetching details of parents/children which are given as URLs.
async function getSimpleEntity(url: string): Promise<{ id: string, title: string } | null> {
  const entityId = url.split('/').pop();
  if (!entityId) return null;
  try {
    const entity = await getEntity(entityId);
    return entity ? { id: entityId, title: entity.title } : null;
  } catch {
    return null;
  }
}

async function getParentHierarchy(entity: IcdEntity) {
  const parents = [];
  let currentParentUrl = entity.parent[0];
  while (currentParentUrl && parents.length < 5) { // Limit depth to prevent infinite loops
    const parent = await getSimpleEntity(currentParentUrl);
    if (parent) {
      parents.unshift(parent);
      const parentEntity = await getEntity(parent.id);
      currentParentUrl = parentEntity?.parent[0];
    } else {
      break;
    }
  }
  return parents;
}


export async function generateMetadata({ params }: CodePageProps) {
  const entityId = params.id.startsWith('lookup/') ? params.id.substring(7) : params.id;
  const entity = await getEntity(entityId);

  if (!entity) {
    return {
      title: 'Code Not Found',
    };
  }

  return {
    title: `${entity.code} - ${entity.title}`,
    description: entity.definition,
  };
}

export default async function CodePage({ params }: CodePageProps) {
  // Handle two types of IDs: direct ID (e.g., 12345) and lookup by code (e.g., lookup/RA01.0)
  const entityId = params.id.startsWith('lookup/') ? params.id.substring(7) : params.id;
  const entity = await getEntity(entityId);

  if (!entity) {
    notFound();
  }
  
  const parents = await getParentHierarchy(entity);

  const children = entity.child ? (await Promise.all(entity.child.map(getSimpleEntity))).filter(Boolean) as {id: string; title: string}[] : [];

  return (
    <div className="flex-1 container p-4 md:p-6 space-y-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/search">Search</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {parents.map((parent) => (
            <React.Fragment key={parent.id}>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href={`/code/${parent.id}`}>{parent.title}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
            </React.Fragment>
          ))}
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{entity.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      
      <CodeDetails entity={entity} childrenList={children} />

    </div>
  );
}

// We need this for React import in the JSX to work.
import * as React from 'react';
