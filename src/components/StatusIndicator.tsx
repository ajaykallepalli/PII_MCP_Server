import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircleIcon, ExclamationCircleIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

interface StatusIndicatorProps {
  status: 'connecting' | 'connected' | 'error';
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status }) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'connected':
        return {
          icon: <CheckCircleIcon className="h-4 w-4" />,
          text: 'Backend Connected',
          bgColor: 'bg-green-100',
          textColor: 'text-green-800',
          iconColor: 'text-green-600',
        };
      case 'error':
        return {
          icon: <ExclamationCircleIcon className="h-4 w-4" />,
          text: 'Backend Offline',
          bgColor: 'bg-red-100',
          textColor: 'text-red-800',
          iconColor: 'text-red-600',
        };
      case 'connecting':
      default:
        return {
          icon: <ArrowPathIcon className="h-4 w-4 animate-spin" />,
          text: 'Connecting...',
          bgColor: 'bg-yellow-100',
          textColor: 'text-yellow-800',
          iconColor: 'text-yellow-600',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`flex items-center space-x-2 px-3 py-1 rounded-full ${config.bgColor}`}
    >
      <div className={config.iconColor}>
        {config.icon}
      </div>
      <span className={`text-xs font-medium ${config.textColor}`}>
        {config.text}
      </span>
    </motion.div>
  );
};

export default StatusIndicator;