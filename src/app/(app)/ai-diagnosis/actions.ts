'use server';
import {
  suggestDiagnosis,
  type DiagnosticSuggestionInput,
} from '@/ai/flows/diagnostic-suggestion';
import { explainCode } from '@/ai/flows/code-explanation';

export async function getDiagnosticSuggestions(
  previousState: any,
  formData: FormData
) {
  const input: DiagnosticSuggestionInput = {
    patientSymptoms: formData.get('patientSymptoms') as string,
  };

  try {
    const result = await suggestDiagnosis(input);
    return { ...result, error: null };
  } catch (error: any) {
    console.error('Error in getDiagnosticSuggestions:', error);
    // Provide a more specific error message if possible
    const errorMessage = error.message?.includes('API key not valid') 
      ? 'The AI feature is not configured correctly. Please check your API key.'
      : 'Failed to get suggestions. Please try again.';
    return { 
      suggestedDiagnoses: [],
      reasoning: '',
      error: errorMessage, 
    };
  }
}

export async function getCodeExplanation(code: string) {
  try {
    const result = await explainCode({ code });
    return result;
  } catch (error) {
    console.error('Error in getCodeExplanation:', error);
    return { error: 'Failed to get explanation. Please try again.' };
  }
}
