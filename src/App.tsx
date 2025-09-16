import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheckIcon, CpuChipIcon, SparklesIcon } from '@heroicons/react/24/outline';
import SanitizationForm from './components/SanitizationForm';
import ResultsDisplay from './components/ResultsDisplay';
import SampleDatasets from './components/SampleDatasets';
import ComparisonView from './components/ComparisonView';
import StatusIndicator from './components/StatusIndicator';

interface SanitizationResult {
  original_text: string;
  sanitized_text: string;
  tool_used: string;
  tool_description: string;
  method: string;
  success: boolean;
}

interface Sample {
  id: string;
  name: string;
  description: string;
  text: string;
  intent: string;
  category: string;
}

const App: React.FC = () => {
  const [currentText, setCurrentText] = useState('');
  const [currentIntent, setCurrentIntent] = useState('');
  const [result, setResult] = useState<SanitizationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const [samples, setSamples] = useState<Sample[]>([]);
  const [backendStatus, setBackendStatus] = useState<'connecting' | 'connected' | 'error'>('connecting');
  const [activeTab, setActiveTab] = useState<'sanitize' | 'compare'>('sanitize');

  // Check backend status on load
  useEffect(() => {
    checkBackendStatus();
    loadSamples();
  }, []);

  const checkBackendStatus = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/health');
      if (response.ok) {
        setBackendStatus('connected');
      } else {
        setBackendStatus('error');
      }
    } catch (error) {
      setBackendStatus('error');
    }
  };

  const loadSamples = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/samples');
      if (response.ok) {
        const data = await response.json();
        setSamples(data.samples);
      }
    } catch (error) {
      console.error('Failed to load samples:', error);
    }
  };

  const handleSample = (sample: Sample) => {
    setCurrentText(sample.text);
    setCurrentIntent(sample.intent);
  };

  const handleSanitize = async (text: string, intent: string) => {
    setIsLoading(true);
    setProgress(0);
    setCurrentStep('');
    setResult(null);

    try {
      const response = await fetch('http://localhost:5001/api/sanitize/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text, intent }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No reader available');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              break;
            }

            try {
              const parsed = JSON.parse(data);
              if (parsed.type === 'progress') {
                setProgress(parsed.progress);
                setCurrentStep(parsed.message);
              } else if (parsed.type === 'result') {
                setResult(parsed.data);
                setProgress(100);
                setCurrentStep('Complete!');
              }
            } catch (e) {
              console.error('Failed to parse SSE data:', e);
            }
          }
        }
      }
    } catch (error) {
      console.error('Sanitization failed:', error);
      setCurrentStep('Error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <ShieldCheckIcon className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">SanitizeAI</h1>
                <p className="text-sm text-gray-500">AI-powered text sanitization</p>
              </div>
            </div>
            <StatusIndicator status={backendStatus} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="mb-8">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('sanitize')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'sanitize'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <SparklesIcon className="h-4 w-4" />
                <span>Sanitize Text</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('compare')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'compare'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <CpuChipIcon className="h-4 w-4" />
                <span>AI vs Pattern Comparison</span>
              </div>
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'sanitize' && (
            <motion.div
              key="sanitize"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              {/* Sample Datasets */}
              {samples.length > 0 && (
                <SampleDatasets samples={samples} onSelectSample={handleSample} />
              )}

              {/* Input Form */}
              <SanitizationForm
                initialText={currentText}
                initialIntent={currentIntent}
                onSanitize={handleSanitize}
                isLoading={isLoading}
                progress={progress}
                currentStep={currentStep}
              />

              {/* Results */}
              {result && (
                <ResultsDisplay result={result} />
              )}
            </motion.div>
          )}

          {activeTab === 'compare' && (
            <motion.div
              key="compare"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <ComparisonView samples={samples} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default App;