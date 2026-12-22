import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 bg-blue-600/20 rounded-full flex items-center justify-center text-blue-400 text-4xl mb-6">
          ⚠
        </div>
        <h1 className="text-3xl font-bold mb-4">Page Not Found</h1>
        <p className="text-slate-400 mb-8">The page you're looking for doesn't exist.</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-colors"
          >
            Go to Dashboard
          </button>
          <Link
            to="/tracking"
            className="px-6 py-3 border border-white/20 hover:bg-white/10 text-white font-semibold rounded-xl transition-colors"
          >
            Track Shipment
          </Link>
        </div>
      </div>
    </div>
  );
}
