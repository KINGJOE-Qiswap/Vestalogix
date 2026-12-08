import React from 'react';

export default function About() {
  const features = [
    'Real-time GPS tracking on every shipment',
    'Transparent pricing with no hidden fees',
    '24/7 dedicated customer support',
    'Secure warehousing across key hubs',
  ];

  return (
    <section id="about" className="reveal py-20 bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="absolute inset-0 bg-blue-600/20 rounded-3xl blur-[80px] pointer-events-none" />
            <div className="relative z-10 bg-slate-900/60 border border-white/10 rounded-3xl p-1 md:p-16 backdrop-blur-md shadow-2xl">
              <div className="flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-20 h-20 bg-blue-600/20 border border-blue-600/30 rounded-2xl flex items-center justify-center text-blue-400 text-2xl mb-2">
                  🌍
                </div>
                <div className="text-4xl font-bold text-white">10+</div>
                <div className="text-slate-400 text-sm max-w-xs mx-auto">Years of reliable logistics</div>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Why businesses trust Vestalogix</h2>
              <p className="text-slate-400 text-lg leading-relaxed mb-6">
                We simplify freight and logistics across Africa with technology-driven operations, transparent
                pricing, and a network built for speed and reliability. From the port to the customer's door,
                we handle every mile with care.
              </p>
              <p className="text-slate-400 text-lg leading-relaxed">
                Whether you&rsquo;re shipping a single parcel or managing a full supply chain, our team ensures
                your goods arrive on time, every time.
              </p>
            </div>

            <div className="space-y-4">
              {features.map((feature, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="w-5 h-5 bg-blue-600 rounded-full flex-shrink-0 mt-1 flex items-center justify-center text-white text-[10px]">
                    ✓
                  </div>
                  <span className="text-slate-300">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
