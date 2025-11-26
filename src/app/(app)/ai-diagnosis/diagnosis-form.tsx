
'use client';
import { useActionState, useState, useRef, useEffect } from 'react';
import {
  getCodeExplanation,
  getDiagnosticSuggestions,
} from './actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Lightbulb, Loader2, Sparkles, Terminal, Clipboard, Check } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import Link from 'next/link';

type SuggestedDiagnosis = {
  code: string;
  title: string;
  confidence: number;
};

type DiagnosticSuggestionState = {
  suggestedDiagnoses?: SuggestedDiagnosis[];
  reasoning?: string;
  error?: string | null;
}

const initialState: DiagnosticSuggestionState = {
  suggestedDiagnoses: [],
  reasoning: '',
  error: null,
};

function SuggestedCodeItem({
  diagnosis,
  onExplain,
}: {
  diagnosis: SuggestedDiagnosis;
  onExplain: (code: string) => void;
}) {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(diagnosis.code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <li className="flex items-center justify-between rounded-md border bg-card p-3">
      <div className='flex flex-col gap-1 flex-1 min-w-0'>
         <Link
          href={`/code/lookup/${diagnosis.code}`}
          className="text-primary hover:underline font-sans"
        >
          <span className="font-semibold">{diagnosis.code}</span> - <span className='truncate'>{diagnosis.title}</span>
        </Link>
        <p className="text-sm text-muted-foreground">
            Confidence: {(diagnosis.confidence * 100).toFixed(0)}%
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleCopy}
          aria-label="Copy code"
        >
          {isCopied ? (
            <Check className="h-4 w-4 text-green-600" />
          ) : (
            <Clipboard className="h-4 w-4" />
          )}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onExplain(diagnosis.code)}
        >
          <Lightbulb className="mr-2 h-4 w-4" />
          Explain
        </Button>
      </div>
    </li>
  );
}


export function DiagnosisForm() {
  const [state, formAction, isPending] = useActionState(
    getDiagnosticSuggestions,
    initialState
  );
  const [explanation, setExplanation] = useState<{
    code: string;
    text: string;
  } | null>(null);
  const [isExplanationLoading, setIsExplanationLoading] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const [isFormInvalid, setIsFormInvalid] = useState(true);

  const handleInputChange = () => {
    const form = formRef.current;
    if (form) {
      const formData = new FormData(form);
      const patientSymptoms = formData.get('patientSymptoms') as string;
      setIsFormInvalid(!patientSymptoms?.trim());
    }
  };
  
  useEffect(() => {
    handleInputChange();
  }, []);

  const handleExplainCode = async (code: string) => {
    setIsExplanationLoading(true);
    const result = await getCodeExplanation(code);
    if (result && !result.error) {
      setExplanation({ code, text: result.explanation });
    } else {
      setExplanation({
        code,
        text: result.error || 'Could not load explanation.',
      });
    }
    setIsExplanationLoading(false);
  };

  return (
    <>
      <Card>
        <form
          ref={formRef}
          action={formAction}
          onChange={handleInputChange}
        >
          <CardContent className="pt-6">
            <div className="grid w-full items-center gap-6">
              <div className="flex flex-col space-y-2">
                <Label htmlFor="patientSymptoms">Patient Symptoms</Label>
                <Textarea
                  id="patientSymptoms"
                  name="patientSymptoms"
                  placeholder="e.g., persistent cough, fever, shortness of breath..."
                  rows={4}
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end">
             <Button type="submit" disabled={isPending || isFormInvalid}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Suggest Diagnosis
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {state.error && (
        <Alert variant="destructive" className="mt-6">
          <Terminal className="h-4 w-4" />
          <AlertTitle>An Error Occurred</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      {state.reasoning && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              AI-Powered Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
             <div>
              <h3 className="font-semibold mb-2">Suggested Codes</h3>
              {state.suggestedDiagnoses && state.suggestedDiagnoses.length > 0 ? (
                <ul className="space-y-2">
                  {state.suggestedDiagnoses.map((diagnosis: SuggestedDiagnosis) => (
                    <SuggestedCodeItem
                      key={diagnosis.code}
                      diagnosis={diagnosis}
                      onExplain={handleExplainCode}
                    />
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground text-sm">
                  The AI did not find any relevant codes based on the provided
                  information.
                </p>
              )}
            </div>
            <div>
              <h3 className="font-semibold mb-2">Reasoning</h3>
              <p className="text-muted-foreground text-sm">{state.reasoning}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog
        open={!!explanation || isExplanationLoading}
        onOpenChange={(open) => {
          if (!open) {
            setExplanation(null);
            setIsExplanationLoading(false);
          }
        }}
      >
        <DialogContent>
            {isExplanationLoading ? (
              <div className="flex flex-col items-center justify-center p-8 gap-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-muted-foreground">Generating explanation...</p>
              </div>
            ) : (
              <>
                <DialogHeader>
                  <DialogTitle>Explanation for {explanation?.code}</DialogTitle>
                  <DialogDescription>
                    This is an AI-generated explanation and should be used for
                    informational purposes only.
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4 text-sm text-muted-foreground">
                  {explanation?.text}
                </div>
              </>
            )}
        </DialogContent>
      </Dialog>
    </>
  );
}
