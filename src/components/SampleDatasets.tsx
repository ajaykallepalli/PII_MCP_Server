import React from 'react';
import { motion } from 'framer-motion';
import { 
  UserIcon, 
  CreditCardIcon, 
  HeartIcon, 
  BuildingOfficeIcon,
  ArrowRightIcon 
} from '@heroicons/react/24/outline';

interface Sample {
  id: string;
  name: string;
  description: string;
  text: string;
  intent: string;
  category: string;
}

interface SampleDatasetsProps {
  samples: Sample[];
  onSelectSample: (sample: Sample) => void;
}

const SampleDatasets: React.FC<SampleDatasetsProps> = ({ samples, onSelectSample }) => {
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'pii':
        return <UserIcon className="h-5 w-5" />;
      case 'financial':
        return <CreditCardIcon className="h-5 w-5" />;
      case 'health':
        return <HeartIcon className="h-5 w-5" />;
      case 'workplace':
        return <BuildingOfficeIcon className="h-5 w-5" />;
      default:
        return <UserIcon className="h-5 w-5" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'pii':
        return 'from-blue-500 to-cyan-500';
      case 'financial':
        return 'from-green-500 to-emerald-500';
      case 'health':
        return 'from-red-500 to-pink-500';
      case 'workplace':
        return 'from-purple-500 to-indigo-500';
      default:
        return 'from-gray-500 to-slate-500';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="bg-white rounded-xl shadow-lg p-6 border border-gray-200"
    >
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">
          Sample Datasets
        </h2>
        <p className="text-sm text-gray-600">
          Click on a sample to load it into the form and see the sanitization in action.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {samples.map((sample, index) => (
          <motion.button
            key={sample.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            onClick={() => onSelectSample(sample)}
            className="group relative p-4 bg-gradient-to-r bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg transition-all duration-200 text-left"
          >
            {/* Category Icon */}
            <div className={`inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-r ${getCategoryColor(sample.category)} text-white mb-3`}>
              {getCategoryIcon(sample.category)}
            </div>

            {/* Content */}
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <h3 className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                  {sample.name}
                </h3>
                <ArrowRightIcon className="h-4 w-4 text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
              </div>
              
              <p className="text-sm text-gray-600">
                {sample.description}
              </p>
              
              <div className="mt-3 p-2 bg-gray-100 rounded text-xs text-gray-700 font-mono truncate">
                {sample.text.substring(0, 80)}...
              </div>
              
              <div className="flex items-center space-x-2 mt-2">
                <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                  {sample.intent}
                </span>
              </div>
            </div>

            {/* Hover Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};

export default SampleDatasets;