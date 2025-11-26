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
    labResults: formData.get('labResults') as string,
  };

  try {
    const result = await suggestDiagnosis(input);
    return result;
  } catch (error) {
    console.error('Error in getDiagnosticSuggestions:', error);
    return { 
      suggestedIcd11Codes: [],
      reasoning: '',
      error: 'Failed to get suggestions. Please try again.' 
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
