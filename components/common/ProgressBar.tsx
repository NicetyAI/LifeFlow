
import React from 'react';
import { motion } from 'framer-motion';

interface ProgressBarProps {
  progress: number;
  color?: string;
  height?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ 
  progress, 
  color = "bg-primary",
  height = "h-2.5"
}) => (
  <div className={`w-full bg-slate-100 rounded-full ${height} overflow-hidden`}>
    <motion.div 
      initial={{ width: 0 }} 
      animate={{ width: `${Math.min(100, Math.max(0, progress))}%` }} 
      className={`h-full ${color} transition-all duration-700 ease-out`}
    />
  </div>
);

export default ProgressBar;
