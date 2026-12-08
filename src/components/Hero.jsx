import React from 'react';
import { Link } from 'react-router-dom';

const stats = [
  { value: '500k+', label: 'Shipments Delivered' },
  { value: '24+', label: 'Countries Covered' },
  { value: '10+', label: 'Years Experience' },
  { value: '24/7', label: 'Customer Support' },
];

export default function Hero() {
  return (
    <section id="hero" className="reveal relative min-h-[700px] flex flex-col items-center justify-center text-center px-4 sm:px-6 lg:px-8 pt-20 pb-12 overflow-hidden">
      <div className="absolute inset-0 -z-10 opacity-30 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-600/10 via-transparent to-transparent" />
        <div className="absolute top-1/4 right-1/10 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/10 w-80 h-80 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />
      </div>

      <span className="inline-block px-3 py-1 rounded-full bg-blue-600/20 border border-blue-600/30 text-blue-400 text-xs font-semibold tracking-wide uppercase mb-6 animate-fade-in-up">
        Trusted Logistics Partner
      </span>

      <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight leading-tight mb-6 animate-fade-in-up">
        Freight &amp; Logistics,{' '}
        <span className="text-blue-400">Reimagined for Africa.</span>
      </h1>

      <p className="text-lg md:text-xl text-slate-300 mb-10 max-w-2xl mx-auto animate-fade-in-up" style={{ animationDelay: '100ms' }}>
        End-to-end freight forwarding, warehousing, and last-mile delivery across
        Africa. Reliable, transparent, and built for modern supply chains.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up" style={{ animationDelay: '200ms' }}>
        <Link
          to="/auth"
          className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white text-base font-semibold rounded-xl transition-colors shadow-lg shadow-blue-600/30 hover:shadow-blue-600/50 flex items-center justify-center gap-2"
        >
          Get Started <span aria-hidden="true">→</span>
        </Link>
        <Link
          to="/tracking"
          className="px-8 py-4 bg-white/10 border border-white/20 hover:bg-white/20 text-white text-base font-semibold rounded-xl transition-colors backdrop-blur-sm flex items-center justify-center gap-2"
        >
          Track a Shipment <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto px-6 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
        {stats.map((stat) => (
          <div key={stat.label} className="bg-slate-800/40 border border-white/10 p-4 rounded-xl backdrop-blur-sm">
            <div className="text-2xl font-bold text-white">{stat.value}</div>
            <div className="text-sm text-slate-400 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
