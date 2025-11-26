// diagnostic-suggestion.ts
'use server';

/**
 * @fileOverview An AI agent that suggests relevant ICD-11 codes based on patient symptoms.
 *
 * - suggestDiagnosis - A function that takes patient information and returns suggested ICD-11 codes.
 * - DiagnosticSuggestionInput - The input type for the suggestDiagnosis function.
 * - DiagnosticSuggestionOutput - The return type for the suggestDiagnosis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DiagnosticSuggestionInputSchema = z.object({
  patientSymptoms: z
    .string()
    .describe("A description of the patient's symptoms."),
});
export type DiagnosticSuggestionInput = z.infer<typeof DiagnosticSuggestionInputSchema>;

const DiagnosticSuggestionOutputSchema = z.object({
  suggestedDiagnoses: z
    .array(
      z.object({
        code: z.string().describe('The suggested ICD-11 code.'),
        title: z.string().describe('The title for the suggested ICD-11 code.'),
        confidence: z
          .number()
          .describe(
            'The confidence score (from 0.0 to 1.0) for the suggestion.'
          ),
      })
    )
    .describe('An array of suggested diagnoses with codes, titles, and confidence scores.'),
  reasoning: z
    .string()
    .describe('The reasoning behind the suggested ICD-11 codes.'),
});
export type DiagnosticSuggestionOutput = z.infer<typeof DiagnosticSuggestionOutputSchema>;

export async function suggestDiagnosis(input: DiagnosticSuggestionInput): Promise<DiagnosticSuggestionOutput> {
  return diagnosticSuggestionFlow(input);
}

const diagnosticSuggestionPrompt = ai.definePrompt({
  name: 'diagnosticSuggestionPrompt',
  input: {schema: DiagnosticSuggestionInputSchema},
  output: {schema: DiagnosticSuggestionOutputSchema},
  prompt: `You are an AI assistant specialized in suggesting relevant ICD-11 codes based on patient information.

  Analyze the provided patient symptoms to identify potential diagnoses. For each potential diagnosis, provide:
  1. The corresponding ICD-11 code.
  2. The official title for that ICD-11 code.
  3. A confidence score from 0.0 to 1.0, representing how certain you are about the suggestion.
  4. Explain the reasoning behind your suggestions.

  Patient Symptoms: {{{patientSymptoms}}}

  Return your response as a valid JSON object.
  If no codes are applicable, return an empty array for suggestedDiagnoses.
  `,
});

const diagnosticSuggestionFlow = ai.defineFlow(
  {
    name: 'diagnosticSuggestionFlow',
    inputSchema: DiagnosticSuggestionInputSchema,
    outputSchema: DiagnosticSuggestionOutputSchema,
  },
  async (input) => {
    if (!input || !input.patientSymptoms?.trim()) {
      return {
        suggestedDiagnoses: [],
        reasoning: 'Please provide patient symptoms to get a suggestion.',
      };
    }
    const {output} = await diagnosticSuggestionPrompt(input);
    return output!;
  }
);
