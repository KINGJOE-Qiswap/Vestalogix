import React from 'react';

export default function Wallet() {
  return (
    <div className="min-h-screen bg-slate-950 text-white p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Wallet</h1>
          <button className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors">
            Add Funds
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-slate-900 rounded-2xl shadow border border-white/10 p-6">
            <p className="text-slate-400 text-sm uppercase tracking-wider mb-1">Available Balance</p>
            <div className="text-3xl font-bold text-white">0.00 <span className="text-lg text-blue-400 font-semibold">Pi</span></div>
          </div>
          <div className="bg-slate-900 rounded-2xl shadow border border-white/10 p-6">
            <p className="text-slate-400 text-sm uppercase tracking-wider mb-1">Pending</p>
            <div className="text-3xl font-bold text-white">0.00 <span className="text-lg text-yellow-400 font-semibold">Pi</span></div>
          </div>
          <div className="bg-slate-900 rounded-2xl shadow border border-white/10 p-6">
            <p className="text-slate-400 text-sm uppercase tracking-wider mb-1">Withdrawn</p>
            <div className="text-3xl font-bold text-white">0.00 <span className="text-lg text-green-400 font-semibold">Pi</span></div>
          </div>
        </div>

        <div className="mt-8 bg-slate-900 rounded-2xl shadow border border-white/10 overflow-hidden">
          <h3 className="px-6 py-4 text-white font-semibold border-b border-white/10">Transaction History</h3>
          <div className="px-6 py-4">
            <p className="text-center py-12 text-slate-500">No transactions yet.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
