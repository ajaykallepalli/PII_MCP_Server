import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PlayIcon, StopIcon } from '@heroicons/react/24/solid';
import ProgressBar from './ProgressBar';

interface SanitizationFormProps {
  initialText: string;
  initialIntent: string;
  onSanitize: (text: string, intent: string) => void;
  isLoading: boolean;
  progress: number;
  currentStep: string;
}

const SanitizationForm: React.FC<SanitizationFormProps> = ({
  initialText,
  initialIntent,
  onSanitize,
  isLoading,
  progress,
  currentStep,
}) => {
  const [text, setText] = useState(initialText);
  const [intent, setIntent] = useState(initialIntent);

  useEffect(() => {
    setText(initialText);
  }, [initialText]);

  useEffect(() => {
    setIntent(initialIntent);
  }, [initialIntent]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !intent.trim() || isLoading) return;
    onSanitize(text, intent);
  };

  const commonIntents = [
    'Anonymize all personal information',
    'Redact financial data',
    'Remove health information',
    'Anonymize workplace data',
    'Remove all sensitive information',
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-xl shadow-lg p-6 border border-gray-200"
    >
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">
          Text Sanitization
        </h2>
        <p className="text-sm text-gray-600">
          Enter text containing sensitive information and specify how you'd like it sanitized.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Text Input */}
        <div>
          <label htmlFor="text" className="block text-sm font-medium text-gray-700 mb-2">
            Text to Sanitize
          </label>
          <textarea
            id="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter text containing sensitive information..."
            className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-colors"
            disabled={isLoading}
          />
          <div className="mt-1 text-xs text-gray-500">
            {text.length} characters
          </div>
        </div>

        {/* Intent Input */}
        <div>
          <label htmlFor="intent" className="block text-sm font-medium text-gray-700 mb-2">
            Sanitization Intent
          </label>
          <input
            type="text"
            id="intent"
            value={intent}
            onChange={(e) => setIntent(e.target.value)}
            placeholder="e.g., Anonymize PII, Redact financial data..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            disabled={isLoading}
          />
          
          {/* Common Intents */}
          <div className="mt-2">
            <div className="text-xs text-gray-500 mb-1">Common intents:</div>
            <div className="flex flex-wrap gap-1">
              {commonIntents.map((commonIntent, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setIntent(commonIntent)}
                  disabled={isLoading}
                  className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded transition-colors disabled:opacity-50"
                >
                  {commonIntent}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        {isLoading && (
          <ProgressBar progress={progress} currentStep={currentStep} />
        )}

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!text.trim() || !intent.trim() || isLoading}
            className="flex items-center space-x-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            {isLoading ? (
              <>
                <StopIcon className="h-4 w-4" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <PlayIcon className="h-4 w-4" />
                <span>Sanitize Text</span>
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default SanitizationForm;