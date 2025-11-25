import type { Metadata } from 'next';
import { DiagnosisForm } from './diagnosis-form';
import { PageHeader, PageHeaderDescription, PageHeaderHeading } from '@/components/page-header';

export const metadata: Metadata = {
  title: 'AI Diagnostic Suggestions',
  description:
    'Get AI-powered suggestions for ICD-11 codes based on symptoms and lab results.',
};

export default function AiDiagnosisPage() {
  return (
    <div className="flex flex-1 flex-col">
      <PageHeader>
        <PageHeaderHeading>AI Diagnostic Suggestions</PageHeaderHeading>
        <PageHeaderDescription>
          Enter patient symptoms and lab results to receive AI-powered ICD-11
          code suggestions. This tool is for informational purposes only.
        </PageHeaderDescription>
      </PageHeader>
      <main className="flex-1 container py-6">
        <div className="mx-auto max-w-3xl">
          <DiagnosisForm />
        </div>
      </main>
    </div>
  );
}
