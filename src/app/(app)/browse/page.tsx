import type { Metadata } from 'next';
import { PageHeader, PageHeaderDescription, PageHeaderHeading } from '@/components/page-header';
import { getRootEntities } from '@/lib/icd-api';
import { IcdCodeTree } from './icd-code-tree';

export const metadata: Metadata = {
  title: 'Browse ICD-11',
  description: 'Browse the hierarchical structure of the ICD-11 classification.',
};

export default async function BrowsePage() {
  const rootEntities = await getRootEntities();

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)]">
      <PageHeader className="text-center">
        <PageHeaderHeading>Browse ICD-11</PageHeaderHeading>
        <PageHeaderDescription>
          Explore the hierarchical structure of the ICD-11 classification by drilling down through the chapters.
        </PageHeaderDescription>
      </PageHeader>
      <main className="flex-1 container py-6">
        <div className="mx-auto max-w-4xl">
           <IcdCodeTree initialNodes={rootEntities} />
        </div>
      </main>
    </div>
  );
}
