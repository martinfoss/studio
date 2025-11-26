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
import * as React from 'react';

type CodePageProps = {
  params: {
    id: string;
  };
};

async function getSimpleEntity(url: string): Promise<{ id: string, title: string } | null> {
  if (!url) return null;
  const entityId = url.split('/').pop();
  if (!entityId) return null;
  try {
    const entity = await getEntity(entityId);
    return entity ? { id: entity.id, title: entity.title } : null;
  } catch {
    return null;
  }
}

async function getParentHierarchy(entity: IcdEntity) {
  const parents = [];
  let currentEntity: IcdEntity | null = entity;

  // Stop if we've found 5 parents or if the current entity has no parent.
  while (currentEntity && currentEntity.parent && currentEntity.parent.length > 0 && parents.length < 5) {
      const parentUrl = currentEntity.parent[0];
      const parentId = parentUrl.split('/').pop();

      if (!parentId) break;

      const parentEntity = await getEntity(parentId);
      if (parentEntity) {
          parents.unshift({ id: parentEntity.id, title: parentEntity.title });
          currentEntity = parentEntity;
      } else {
          // If a parent can't be fetched, stop traversing.
          break;
      }
  }
  return parents;
}


export async function generateMetadata({ params }: CodePageProps) {
  // Handle two types of IDs: direct ID (e.g., 12345) and lookup by code (e.g., lookup/RA01.0)
  const entityId = params.id.startsWith('lookup/') ? params.id.substring(7) : params.id;
  const entity = await getEntity(entityId);

  if (!entity) {
    return {
      title: 'Code Not Found',
    };
  }

  return {
    title: `${entity.code} - ${entity.title}`,
    description: entity.description,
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
  const children = entity.child ? (await Promise.all(entity.child.map(url => getSimpleEntity(url)))).filter(Boolean) as {id: string; title: string}[] : [];

  return (
    <>
      <PageHeader>
        <div className="container">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/">Home</Link>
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
        <PageHeaderHeading className="mt-4">{entity.title}</PageHeaderHeading>
        <p className="text-xl font-mono text-primary pt-2">{entity.code}</p>
        </div>
      </PageHeader>
    <main className="container py-6 space-y-8">
      <CodeDetails entity={entity} childrenList={children} />
    </main>
    </>
  );
}
