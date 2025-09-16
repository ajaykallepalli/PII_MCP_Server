import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircleIcon,
  EyeIcon,
  ClipboardDocumentIcon,
  CpuChipIcon,
  SparklesIcon 
} from '@heroicons/react/24/outline';

interface SanitizationResult {
  original_text: string;
  sanitized_text: string;
  tool_used: string;
  tool_description: string;
  method: string;
  success: boolean;
}

interface ResultsDisplayProps {
  result: SanitizationResult;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result }) => {
  const [activeTab, setActiveTab] = useState<'sanitized' | 'original' | 'metadata'>('sanitized');
  const [copied, setCopied] = useState(false);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const getMethodIcon = (method: string) => {
    if (method.includes('gemini') || method.includes('openai')) {
      return <SparklesIcon className="h-4 w-4" />;
    }
    return <CpuChipIcon className="h-4 w-4" />;
  };

  const getMethodColor = (method: string) => {
    if (method.includes('gemini') || method.includes('openai')) {
      return 'text-purple-600 bg-purple-100';
    }
    return 'text-blue-600 bg-blue-100';
  };

  const getMethodName = (method: string) => {
    if (method.includes('gemini')) return 'Google Gemini AI';
    if (method.includes('openai')) return 'OpenAI GPT';
    return 'Pattern-Based';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden"
    >
      {/* Header */}
      <div className="bg-green-50 border-b border-green-200 p-4">
        <div className="flex items-center space-x-3">
          <CheckCircleIcon className="h-6 w-6 text-green-600" />
          <div>
            <h3 className="font-semibold text-green-900">Sanitization Complete</h3>
            <p className="text-sm text-green-700">
              Processed using {getMethodName(result.method)}
            </p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 px-4">
          <button
            onClick={() => setActiveTab('sanitized')}
            className={`py-3 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'sanitized'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Sanitized Text
          </button>
          <button
            onClick={() => setActiveTab('original')}
            className={`py-3 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'original'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-1">
              <EyeIcon className="h-4 w-4" />
              <span>Original</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('metadata')}
            className={`py-3 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'metadata'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Tool Info
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {activeTab === 'sanitized' && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-gray-900">Sanitized Result</h4>
              <button
                onClick={() => handleCopy(result.sanitized_text)}
                className="flex items-center space-x-1 px-3 py-1 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors"
              >
                <ClipboardDocumentIcon className="h-4 w-4" />
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border">
              <pre className="whitespace-pre-wrap text-sm text-gray-900 font-mono">
                {result.sanitized_text}
              </pre>
            </div>
          </motion.div>
        )}

        {activeTab === 'original' && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-gray-900">Original Text</h4>
              <button
                onClick={() => handleCopy(result.original_text)}
                className="flex items-center space-x-1 px-3 py-1 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors"
              >
                <ClipboardDocumentIcon className="h-4 w-4" />
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
            <div className="p-4 bg-red-50 rounded-lg border border-red-200">
              <pre className="whitespace-pre-wrap text-sm text-gray-900 font-mono">
                {result.original_text}
              </pre>
            </div>
          </motion.div>
        )}

        {activeTab === 'metadata' && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Tool Used */}
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">Tool Used</h4>
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="font-mono text-sm text-blue-800">
                    {result.tool_used}
                  </div>
                </div>
              </div>

              {/* Processing Method */}
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">Processing Method</h4>
                <div className={`inline-flex items-center space-x-2 px-3 py-2 rounded-lg ${getMethodColor(result.method)}`}>
                  {getMethodIcon(result.method)}
                  <span className="text-sm font-medium">
                    {getMethodName(result.method)}
                  </span>
                </div>
              </div>
            </div>

            {/* Tool Description */}
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Tool Description</h4>
              <div className="p-4 bg-gray-50 rounded-lg border">
                <p className="text-sm text-gray-700">
                  {result.tool_description}
                </p>
              </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {result.original_text.length}
                </div>
                <div className="text-sm text-gray-500">Original chars</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {result.sanitized_text.length}
                </div>
                <div className="text-sm text-gray-500">Sanitized chars</div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default ResultsDisplay;