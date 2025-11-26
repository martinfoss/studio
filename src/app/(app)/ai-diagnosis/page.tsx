import type { Metadata } from 'next';
import { DiagnosisForm } from './diagnosis-form';
import { PageHeader, PageHeaderDescription, PageHeaderHeading } from '@/components/page-header';

export const metadata: Metadata = {
  title: 'AI Diagnostic Suggestions',
  description:
    'Get AI-powered suggestions for ICD-11 codes based on symptoms.',
};

export default function AiDiagnosisPage() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      <PageHeader className="text-center">
        <PageHeaderHeading>AI Diagnostic Suggestions</PageHeaderHeading>
        <PageHeaderDescription>
          Enter patient symptoms to receive AI-powered ICD-11
          code suggestions.
        </PageHeaderDescription>
      </PageHeader>
      <main className="flex-1 container py-6">
        <div className="mx-auto max-w-3xl">
          <DiagnosisForm />
        </div>
      </main>
      <footer className="py-4 text-center text-sm text-muted-foreground">
        This tool is for informational purposes only.
      </footer>
    </div>
  );
}
