
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = "" }) => {
  // Only apply bg-white if no other background class is provided to avoid conflicts
  const hasBackground = className.includes('bg-');
  const backgroundClass = hasBackground ? '' : 'bg-white';
  
  return (
    <div className={`${backgroundClass} rounded-3xl shadow-sm border border-slate-100 p-6 ${className}`}>
      {children}
    </div>
  );
};

export default Card;
