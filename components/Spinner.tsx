
import React from 'react';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  message?: string;
}

const Spinner: React.FC<SpinnerProps> = ({ size = 'md', message }) => {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-12 h-12 border-4',
    lg: 'w-24 h-24 border-8',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-8">
      <div
        className={`animate-spin rounded-full border-solid border-slate-700 border-t-transparent ${sizeClasses[size]}`}
      ></div>
      {message && <p className="text-slate-600 mt-2 text-center animate-pulse">{message}</p>}
    </div>
  );
};

export default Spinner;
