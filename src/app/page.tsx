'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { readStreamableValue } from 'ai/react';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Shield, Eye, Loader2 } from 'lucide-react';
import { getSanitizedTextStreamAction } from './actions';

const formSchema = z.object({
  text: z.string().min(1, 'Text is required'),
  sanitizationRequest: z.string().min(1, 'Sanitization request is required'),
});

const sampleDatasets = [
  {
    name: 'Personal Information',
    text: 'Hi, my name is John Smith. You can reach me at john.smith@email.com or call me at (555) 123-4567. I live at 123 Main Street, New York, NY 10001. My date of birth is January 15, 1985.',
    request: 'Anonymize all personal information'
  },
  {
    name: 'Financial Data',
    text: 'Please process payment using card number 4532-1234-5678-9012, expiration 12/25, CVV 123. Wire transfer to IBAN GB29NWBK60161331926819. Bitcoin wallet: 1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
    request: 'Redact all financial information'
  },
  {
    name: 'Health Information',
    text: 'Patient ID: MR12345678. Diagnosed with hypertension by Dr. Sarah Johnson at Memorial Hospital. Prescription: Lisinopril 10mg daily. Insurance: Blue Cross Blue Shield, ID: BC123456789.',
    request: 'Redact health information'
  },
  {
    name: 'Workplace Data',
    text: 'Employee ID: EMP001. Working on Project Phoenix at TechCorp Inc. Department: Engineering. Annual salary: $95,000. Reports to manager Alice Brown.',
    request: 'Anonymize workplace information'
  }
];

const progressSteps = {
  mcp_connect_start: { label: 'Connecting to MCP server...', progress: 10 },
  mcp_connect_finish: { label: 'Connected to MCP server', progress: 25 },
  list_tools: { label: 'Listing available tools...', progress: 40 },
  select_tool: { label: 'Selecting appropriate tool...', progress: 60 },
  tool_exec_start: { label: 'Executing sanitization...', progress: 80 },
  tool_exec_finish: { label: 'Sanitization complete', progress: 100 },
};

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const [result, setResult] = useState<{ sanitizedText: string; toolUsed: string } | null>(null);
  const [rawOutput, setRawOutput] = useState('');

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: '',
      sanitizationRequest: '',
    },
  });

  const loadSampleData = (sample: typeof sampleDatasets[0]) => {
    form.setValue('text', sample.text);
    form.setValue('sanitizationRequest', sample.request);
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    setProgress(0);
    setCurrentStep('');
    setResult(null);
    setRawOutput('');

    try {
      const stream = await getSanitizedTextStreamAction(values);
      
      for await (const chunk of readStreamableValue(stream)) {
        if (chunk) {
          if ('step' in chunk) {
            const stepInfo = progressSteps[chunk.step as keyof typeof progressSteps];
            if (stepInfo) {
              setCurrentStep(stepInfo.label);
              setProgress(stepInfo.progress);
            }
          } else if ('result' in chunk) {
            setResult(chunk.result);
            setRawOutput(JSON.stringify(chunk.result, null, 2));
            setProgress(100);
            setCurrentStep('Complete!');
          }
        }
      }
    } catch (error) {
      console.error('Error:', error);
      setCurrentStep(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="container mx-auto max-w-4xl">
        <header className="text-center py-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold">SanitizeAI</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            AI-powered text sanitization using Model Context Protocol
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Input</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Sample Datasets</label>
                    <div className="grid grid-cols-2 gap-2">
                      {sampleDatasets.map((sample, index) => (
                        <Button
                          key={index}
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => loadSampleData(sample)}
                          className="text-xs"
                        >
                          {sample.name}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <FormField
                    control={form.control}
                    name="text"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Text to Sanitize</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter text containing sensitive information..."
                            className="min-h-32"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="sanitizationRequest"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Sanitization Intent</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Anonymize PII, Redact financial data..."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" disabled={isLoading} className="w-full">
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      'Sanitize Text'
                    )}
                  </Button>
                </form>
              </Form>

              {isLoading && (
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>{currentStep}</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="w-full" />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Output</CardTitle>
            </CardHeader>
            <CardContent>
              {result ? (
                <Tabs defaultValue="sanitized" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="sanitized">Sanitized Text</TabsTrigger>
                    <TabsTrigger value="info">Tool Info</TabsTrigger>
                  </TabsList>
                  <TabsContent value="sanitized" className="space-y-4">
                    <div className="bg-muted p-4 rounded-lg">
                      <p className="whitespace-pre-wrap">{result.sanitizedText}</p>
                    </div>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Eye className="mr-2 h-4 w-4" />
                          View Raw Output
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-96 overflow-auto">
                        <DialogHeader>
                          <DialogTitle>Raw Output</DialogTitle>
                        </DialogHeader>
                        <pre className="text-xs bg-muted p-4 rounded overflow-auto">
                          {rawOutput}
                        </pre>
                      </DialogContent>
                    </Dialog>
                  </TabsContent>
                  <TabsContent value="info" className="space-y-4">
                    <div className="bg-muted p-4 rounded-lg">
                      <h4 className="font-semibold mb-2">Tool Used</h4>
                      <p className="text-sm">{result.toolUsed}</p>
                    </div>
                  </TabsContent>
                </Tabs>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Sanitized text will appear here</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}