import React from 'react';

export default function Toast({ message, type, onClose }) {
  const isError = type === 'error';
  const bg = isError
    ? 'bg-red-900/20 border-red-500/30 text-red-400'
    : type === 'success'
      ? 'bg-green-900/20 border-green-500/30 text-green-400'
      : 'bg-blue-900/20 border-blue-500/30 text-blue-400';

  return (
    <div className={`mb-3 p-4 rounded-lg border ${bg} flex items-start gap-3`}>
      <div className="flex-1 text-sm leading-relaxed">{message}</div>
      <button
        onClick={onClose}
        className="ml-2 text-slate-400 hover:text-white text-xs font-bold leading-none flex-shrink-0"
      >
        ×
      </button>
    </div>
  );
}