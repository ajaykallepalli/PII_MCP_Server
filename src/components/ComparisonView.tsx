import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PlayIcon, CpuChipIcon, SparklesIcon } from '@heroicons/react/24/outline';

interface Sample {
  id: string;
  name: string;
  description: string;
  text: string;
  intent: string;
  category: string;
}

interface ComparisonResult {
  original_text: string;
  ai_result: {
    sanitized_text: string;
    method: string;
    tool_used: string;
  };
  pattern_result: {
    sanitized_text: string;
    method: string;
    tool_used: string;
  };
}

interface ComparisonViewProps {
  samples: Sample[];
}

const ComparisonView: React.FC<ComparisonViewProps> = ({ samples }) => {
  const [selectedSample, setSelectedSample] = useState<Sample | null>(null);
  const [customText, setCustomText] = useState('');
  const [customIntent, setCustomIntent] = useState('');
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [useCustom, setUseCustom] = useState(false);

  const handleCompare = async () => {
    const text = useCustom ? customText : selectedSample?.text || '';
    const intent = useCustom ? customIntent : selectedSample?.intent || '';

    if (!text || !intent) return;

    setIsLoading(true);
    setComparison(null);

    try {
      const response = await fetch('http://localhost:5001/api/compare', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text, intent }),
      });

      if (response.ok) {
        const data = await response.json();
        setComparison(data.data);
      }
    } catch (error) {
      console.error('Comparison failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">
          AI vs Pattern-Based Comparison
        </h2>
        <p className="text-sm text-gray-600">
          Compare the results of AI-powered sanitization versus traditional pattern-based methods.
        </p>
      </div>

      {/* Input Selection */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <div className="space-y-4">
          {/* Toggle */}
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-700">Input method:</span>
            <div className="flex space-x-2">
              <button
                onClick={() => setUseCustom(false)}
                className={`px-3 py-1 text-sm rounded ${
                  !useCustom
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Sample Data
              </button>
              <button
                onClick={() => setUseCustom(true)}
                className={`px-3 py-1 text-sm rounded ${
                  useCustom
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Custom Text
              </button>
            </div>
          </div>

          {/* Sample Selection */}
          {!useCustom && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Sample Dataset
              </label>
              <select
                value={selectedSample?.id || ''}
                onChange={(e) => setSelectedSample(samples.find(s => s.id === e.target.value) || null)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Choose a sample...</option>
                {samples.map((sample) => (
                  <option key={sample.id} value={sample.id}>
                    {sample.name} - {sample.description}
                  </option>
                ))}
              </select>
              {selectedSample && (
                <div className="mt-2 p-3 bg-gray-50 rounded text-sm">
                  <div className="font-medium mb-1">Text:</div>
                  <div className="text-gray-700 mb-2">{selectedSample.text}</div>
                  <div className="font-medium mb-1">Intent:</div>
                  <div className="text-blue-600">{selectedSample.intent}</div>
                </div>
              )}
            </div>
          )}

          {/* Custom Input */}
          {useCustom && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Custom Text
                </label>
                <textarea
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Enter text containing sensitive information..."
                  className="w-full h-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sanitization Intent
                </label>
                <input
                  type="text"
                  value={customIntent}
                  onChange={(e) => setCustomIntent(e.target.value)}
                  placeholder="e.g., Anonymize PII, Redact financial data..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          )}

          {/* Compare Button */}
          <div className="flex justify-end">
            <button
              onClick={handleCompare}
              disabled={isLoading || (!useCustom && !selectedSample) || (useCustom && (!customText || !customIntent))}
              className="flex items-center space-x-2 px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors"
            >
              <PlayIcon className="h-4 w-4" />
              <span>{isLoading ? 'Comparing...' : 'Compare Methods'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Comparison Results */}
      {comparison && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* AI Result */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="bg-purple-50 border-b border-purple-200 p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-600 rounded-lg">
                  <SparklesIcon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-purple-900">AI-Powered</h3>
                  <p className="text-sm text-purple-700">
                    {comparison.ai_result.method.includes('gemini') ? 'Google Gemini' : 
                     comparison.ai_result.method.includes('openai') ? 'OpenAI GPT' : 'AI Processing'}
                  </p>
                </div>
              </div>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                <div>
                  <div className="text-sm font-medium text-gray-700 mb-1">Tool Used:</div>
                  <div className="text-sm bg-purple-100 text-purple-800 px-2 py-1 rounded">
                    {comparison.ai_result.tool_used}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-700 mb-1">Result:</div>
                  <div className="p-3 bg-gray-50 rounded border text-sm font-mono">
                    {comparison.ai_result.sanitized_text}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pattern-Based Result */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="bg-blue-50 border-b border-blue-200 p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-600 rounded-lg">
                  <CpuChipIcon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-blue-900">Pattern-Based</h3>
                  <p className="text-sm text-blue-700">Traditional RegEx Patterns</p>
                </div>
              </div>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                <div>
                  <div className="text-sm font-medium text-gray-700 mb-1">Tool Used:</div>
                  <div className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                    {comparison.pattern_result.tool_used}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-700 mb-1">Result:</div>
                  <div className="p-3 bg-gray-50 rounded border text-sm font-mono">
                    {comparison.pattern_result.sanitized_text}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Analysis */}
      {comparison && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg p-6 border border-gray-200"
        >
          <h3 className="font-semibold text-gray-900 mb-4">Analysis</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-lg font-bold text-gray-900">
                {comparison.original_text.length}
              </div>
              <div className="text-sm text-gray-600">Original Characters</div>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <div className="text-lg font-bold text-purple-600">
                {comparison.ai_result.sanitized_text.length}
              </div>
              <div className="text-sm text-purple-600">AI Result Characters</div>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="text-lg font-bold text-blue-600">
                {comparison.pattern_result.sanitized_text.length}
              </div>
              <div className="text-sm text-blue-600">Pattern Result Characters</div>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default ComparisonView;