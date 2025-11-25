import { getEntity } from '@/lib/icd-api';
import type { IcdEntity } from '@/lib/types';
import { notFound } from 'next/navigation';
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
import { PageHeader, PageHeaderDescription, PageHeaderHeading } from '@/components/page-header';

type CodePageProps = {
  params: {
    id: string;
  };
  searchParams: {
    lang?: string;
  }
};

async function getSimpleEntity(url: string, lang: string): Promise<{ id: string, title: string } | null> {
  const entityId = url.split('/').pop();
  if (!entityId) return null;
  try {
    const entity = await getEntity(entityId, lang);
    return entity ? { id: entityId, title: entity.title.replace(/<[^>]*>/g, '') } : null;
  } catch {
    return null;
  }
}

async function getParentHierarchy(entity: IcdEntity, lang: string) {
  const parents = [];
  if (entity.parent && entity.parent.length > 0) {
    let currentParentUrl = entity.parent[0];
    while (currentParentUrl && parents.length < 5) { // Limit depth to prevent infinite loops
      const parent = await getSimpleEntity(currentParentUrl, lang);
      if (parent) {
        parents.unshift(parent);
        const parentEntity = await getEntity(parent.id, lang);
        currentParentUrl = parentEntity?.parent[0];
      } else {
        break;
      }
    }
  }
  return parents;
}


export async function generateMetadata({ params, searchParams }: CodePageProps) {
  const entityId = params.id.startsWith('lookup/') ? params.id.substring(7) : params.id;
  const entity = await getEntity(entityId, searchParams.lang);

  if (!entity) {
    return {
      title: 'Code Not Found',
    };
  }

  return {
    title: `${entity.code} - ${entity.title.replace(/<[^>]*>/g, '')}`,
    description: entity.definition,
  };
}

export default async function CodePage({ params, searchParams }: CodePageProps) {
  const lang = searchParams.lang || 'en';
  // Handle two types of IDs: direct ID (e.g., 12345) and lookup by code (e.g., lookup/RA01.0)
  const entityId = params.id.startsWith('lookup/') ? params.id.substring(7) : params.id;
  const entity = await getEntity(entityId, lang);

  if (!entity) {
    notFound();
  }
  
  const parents = await getParentHierarchy(entity, lang);

  const children = entity.child ? (await Promise.all(entity.child.map(url => getSimpleEntity(url, lang)))).filter(Boolean) as {id: string; title: string}[] : [];

  return (
    <>
      <PageHeader>
        <div className="container">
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
              <BreadcrumbPage>{entity.title.replace(/<[^>]*>/g, '')}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <PageHeaderHeading className="mt-4">{entity.title.replace(/<[^>]*>/g, '')}</PageHeaderHeading>
        <p className="text-xl font-mono text-primary pt-2">{entity.code}</p>
        </div>
      </PageHeader>
    <main className="container py-6 space-y-8">
      <CodeDetails entity={entity} childrenList={children} />
    </main>
    </>
  );
}

// We need this for React import in the JSX to work.
import * as React from 'react';
