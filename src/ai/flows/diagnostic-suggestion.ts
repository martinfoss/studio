// diagnostic-suggestion.ts
'use server';

/**
 * @fileOverview An AI agent that suggests relevant ICD-11 codes based on patient symptoms and lab results.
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
    .optional()
    .describe("A description of the patient's symptoms."),
  labResults: z.string().optional().describe("The patient's lab results."),
});
export type DiagnosticSuggestionInput = z.infer<typeof DiagnosticSuggestionInputSchema>;

const DiagnosticSuggestionOutputSchema = z.object({
  suggestedIcd11Codes: z
    .array(z.string())
    .describe('An array of ICD-11 codes that are suggested based on the input data.'),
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

  Analyze the provided patient information to identify potential diagnoses and suggest corresponding ICD-11 codes.
  Explain the reasoning behind each suggested code.

  {{#if patientSymptoms}}
  Patient Symptoms: {{{patientSymptoms}}}
  {{/if}}

  {{#if labResults}}
  Lab Results: {{{labResults}}}
  {{/if}}

  Based on the provided information, suggest relevant ICD-11 codes and explain your reasoning. Return your response as a valid JSON object.
  If no codes are applicable, return an empty array for suggestedIcd11Codes.
  `,
});

const diagnosticSuggestionFlow = ai.defineFlow(
  {
    name: 'diagnosticSuggestionFlow',
    inputSchema: DiagnosticSuggestionInputSchema,
    outputSchema: DiagnosticSuggestionOutputSchema,
  },
  async (input) => {
    if (!input.patientSymptoms && !input.labResults) {
      return {
        suggestedIcd11Codes: [],
        reasoning: 'Please provide either patient symptoms or lab results to get a suggestion.',
      };
    }
    const {output} = await diagnosticSuggestionPrompt(input);
    return output!;
  }
);
