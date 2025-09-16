import React from 'react';
import { motion } from 'framer-motion';

interface ProgressBarProps {
  progress: number;
  currentStep: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress, currentStep }) => {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200"
    >
      <div className="flex items-center justify-between text-sm">
        <span className="text-blue-700 font-medium">{currentStep}</span>
        <span className="text-blue-600">{progress}%</span>
      </div>
      
      <div className="w-full bg-blue-200 rounded-full h-2">
        <motion.div
          className="bg-blue-600 h-2 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        />
      </div>
      
      {/* Progress Steps Visualization */}
      <div className="flex justify-between text-xs text-blue-600">
        <span className={progress >= 10 ? 'font-semibold' : 'opacity-50'}>Connect</span>
        <span className={progress >= 25 ? 'font-semibold' : 'opacity-50'}>Analyze</span>
        <span className={progress >= 50 ? 'font-semibold' : 'opacity-50'}>Select Tool</span>
        <span className={progress >= 75 ? 'font-semibold' : 'opacity-50'}>Process</span>
        <span className={progress >= 100 ? 'font-semibold' : 'opacity-50'}>Complete</span>
      </div>
    </motion.div>
  );
};

export default ProgressBar;