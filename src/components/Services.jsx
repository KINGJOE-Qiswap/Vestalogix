import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const services = [
  {
    title: 'Air Freight',
    shortDescription: 'Fast, time-sensitive air cargo for domestic and international shipments.',
    description:
      'Speed up your supply chain with air freight services for urgent, high-value, or time-critical cargo across domestic and international routes.',
    includes: [
      'Domestic and international air cargo',
      'Express and economy options',
      'Real-time tracking with Tracking ID',
      'Airport-to-airport and door-to-door',
      'Customs documentation support',
    ],
    howItWorks: [
      'Book your air freight service',
      'Drop off or schedule pickup',
      'Cargo flown to destination airport',
      'Cleared and delivered to door',
      'Track with Tracking ID',
    ],
    pricing: [
      { label: 'Domestic Air', price: 'From ₦12,000/kg', time: '24-48 hrs' },
      { label: 'International Air', price: 'From ₦25,000/kg', time: '3-7 days' },
    ],
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 2l3-1m0 0l-3 9m-3 9h-7.5m-1.5 0L12 3m4.5 15L12 3" />
      </svg>
    ),
  },
  {
    title: 'Sea Freight',
    shortDescription: 'Cost-effective ocean shipping for large volumes and heavy cargo worldwide.',
    description:
      'Move large volumes and heavy cargo affordably with FCL and LCL ocean shipping to ports around the world.',
    includes: [
      'Full Container Load (FCL)',
      'Less than Container Load (LCL)',
      'Ocean freight worldwide',
      'Port-to-port and door-to-door',
      'Customs documentation support',
    ],
    howItWorks: [
      'Book your sea freight service',
      'Deliver cargo to port of loading',
      'Cargo shipped to destination port',
      'Customs clearance arranged',
      'Delivered to final destination',
    ],
    pricing: [
      { label: 'LCL (per cbm)', price: 'From ₦8,000', time: '2-4 months' },
      { label: 'FCL 20ft container', price: 'From ₦450,000', time: '2-4 months' },
    ],
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-12m2 12l2-12M4 4l2 12m2 12l2-12m5-8L7 12m9 12l2-12" />
      </svg>
    ),
  },
  {
    title: 'Road Transportation',
    shortDescription: 'Reliable trucking and road freight for domestic and cross-border deliveries.',
    description:
      'Reliable trucking and road freight for domestic and cross-border deliveries, from parcels to full truckloads.',
    includes: [
      'Domestic trucking and haulage',
      'Cross-border road freight',
      'Less-than-truckload (LTL)',
      'Full truckload (FTL)',
      'Real-time GPS tracking',
    ],
    howItWorks: [
      'Book your road transport service',
      'We pick up your goods',
      'Cargo transported by road',
      'Delivered to destination',
      'Track your shipment live',
    ],
    pricing: [
      { label: 'Within City', price: 'From ₦3,500', time: 'Same day' },
      { label: 'Interstate', price: 'From ₦15,000', time: '1-3 days' },
    ],
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16m6 16l4-16m2 16l4-16m-11 5H9m12 0h2.25a.75.75 0 00.75-.75v-3a.75.75 0 00-.75-.75H21m-7.5 6h-12a.75.75 0 01-.75-.75V16.5c0-.414.336-.75.75-.75h9a.75.75 0 01.75.75v1.125c0 .414.336.75.75.75H18a.75.75 0 01.75-.75V16.5a.75.75 0 01-.75-.75z" />
      </svg>
    ),
  },
  {
    title: 'Warehousing & Storage',
    shortDescription: 'Secure, climate-controlled storage with inventory management and flexible terms.',
    description:
      'Secure storage in Ikeja, Lagos for businesses, online sellers and individuals before interstate or international shipping.',
    includes: [
      'Pallet storage',
      'Dedicated space 50sqm-500sqm',
      'Inventory tracking',
      'Pick, pack and dispatch',
      'Climate-controlled options',
    ],
    howItWorks: [
      'Contact us for a storage quote',
      'Deliver goods to our Ikeja warehouse',
      'We track your inventory',
      'Pick, pack and dispatch on demand',
      'Retrieve or ship out anytime',
    ],
    pricing: [
      { label: 'Pallet storage', price: 'From ₦15,000/pallet/month', time: '' },
      { label: 'Handling', price: '₦2,500/pallet', time: '' },
      { label: 'Dedicated space', price: 'From ₦9,000/sqm/month (min 3 months)', time: '' },
    ],
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 10v10a2 2 0 002 2h14a2 2 0 002-2V10M3 10l3 4m0 0L6 14m0 0l3 4m-3-4V10m0 0L3 6M6 14l3-4m3 4l3 4m3-4V6m0 0l-3 4M9 6l3 4" />
      </svg>
    ),
  },
  {
    title: 'Customs Clearance',
    shortDescription: 'Hassle-free documentation and border compliance handled by experienced brokers.',
    description:
      'We handle Nigeria Customs Service (Form M, PAAR) and Canada CBSA clearance so shipments are not stuck at the port.',
    includes: [
      'Form M + PAAR support',
      'Duty calculation',
      'SON / NAFDAC guidance if needed',
      'Port to warehouse haulage arrangement',
      'CBSA clearance for Canada',
    ],
    howItWorks: [
      'Submit your shipment documents',
      'We handle Form M and PAAR processing',
      'Duty calculated and paid (PAAR shown first)',
      'Goods cleared and delivered to warehouse',
      'Receive clearance confirmation',
    ],
    pricing: [
      { label: 'Service support', price: 'From ₦30,000', time: '' },
      { label: 'Government duty', price: '5-35% of CIF value + VAT 7.5%', time: '' },
      { label: 'Clearance time', price: '5-15 working days', time: 'if documents complete' },
    ],
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    title: 'Freight Forwarding',
    shortDescription: 'End-to-end logistics coordination across air, sea, and road for any shipment.',
    description:
      'Vestalogix moves parcels and cargo by land, air and sea — within Lagos, across Nigeria, and from Nigeria to Canada and worldwide.',
    includes: [
      'Intrastate (within Lagos by land)',
      'Interstate (state to state by land and air)',
      'International (Nigeria to Canada / worldwide)',
      'Door-to-door pickup',
      'Export documentation',
    ],
    howItWorks: [
      'Request quote on WhatsApp',
      'Drop off in Ikeja or request pickup',
      'Track with Tracking ID',
      'Doorstep delivery',
      'Delivery confirmation',
    ],
    pricing: [
      { label: 'Within Lagos', price: 'From ₦1,500', time: 'Same day, 1-3 hrs' },
      { label: 'Interstate Land', price: 'From ₦3,500', time: '24-72 hrs' },
    ],
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    title: 'Door-to-Door Delivery',
    shortDescription: "Seamless pickup and delivery straight to the customer's doorstep.",
    description:
      'Same-day bike and van delivery across Lagos for documents, parcels, shop orders and business deliveries straight to the door.',
    includes: [
      'Same-day bike delivery',
      'Van delivery for larger parcels',
      'Documents and shop orders',
      'Business deliveries across Lagos',
      'Proof of delivery provided',
    ],
    howItWorks: [
      'Request a delivery quote',
      'We pick up your item',
      'Same-day delivery across Lagos',
      'Delivered to doorstep',
      'Proof of delivery provided',
    ],
    pricing: [
      { label: 'Short distance', price: '₦1,500-₦3,000', time: '' },
      { label: 'Medium distance', price: '₦3,000-₦5,500', time: '' },
      { label: 'Long distance within Lagos', price: '₦5,000-₦10,000+', time: '' },
    ],
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4a2 2 0 012-2h6a2 2 0 012 2v6a2 2 0 01-2 2H9a2 2 0 01-2-2V4z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 16a2 2 0 012-2h14a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6z" />
      </svg>
    ),
  },
  {
    title: 'Reverse Logistics',
    shortDescription: 'Efficient returns, recycling, and product recovery management.',
    description:
      'Manage product returns, recycling, and recovery efficiently with end-to-end reverse logistics from customer back to warehouse.',
    includes: [
      'Customer returns pickup',
      'Product recycling and disposal',
      'Refurbishment and recovery',
      'Return-to-warehouse haulage',
      'Returns tracking and reporting',
    ],
    howItWorks: [
      'Customer initiates a return',
      'We pick up the returned item',
      'Item transported back to warehouse',
      'Inspected and sorted',
      'Restocked, recycled or disposed',
    ],
    pricing: [
      { label: 'Return pickup', price: 'From ₦2,500', time: 'Same day' },
      { label: 'Reverse haulage', price: 'From ₦8,000', time: '1-3 days' },
    ],
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2H7z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l2-2m0 0l2-2m-2 2l-2-2m-2 2l2 2" />
      </svg>
    ),
  },
  {
    title: 'Supply Chain / 3PL',
    shortDescription: 'Full third-party logistics and supply chain management solutions.',
    description:
      'Complete third-party logistics (3PL) and supply chain management — warehousing, transport, fulfillment, and distribution under one roof.',
    includes: [
      'Warehousing and distribution',
      'Transport management',
      'Order fulfillment',
      'Inventory management',
      'Supply chain consulting',
    ],
    howItWorks: [
      'Consultation and needs analysis',
      'Custom 3PL solution design',
      'Warehousing and transport setup',
      'Ongoing fulfillment and distribution',
      'Performance reporting and optimization',
    ],
    pricing: [
      { label: '3PL setup', price: 'From ₦50,000', time: 'One-time' },
      { label: 'Monthly management', price: 'Custom quote', time: 'Ongoing' },
    ],
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26 3.414 1.26 4.686 0L20.5 10.343a2 2 0 000-2.828l-5-5A2 2 0 0016.5 4h-2.5l-1 1v5.172a2 2 0 00-.586 1.414l-5 5c-1.26 1.26-3.414 1.26-4.686 0L5.5 9.343a2 2 0 000-2.828l-5-5A2 2 0 004.914 5H4l-1-1z" />
      </svg>
    ),
  },
];

const WHATSAPP_NUMBER = '2347079697874';

function whatsappUrl(serviceName) {
  const text = `Hi Vestalogix, I would like an exact quote for ${serviceName}.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export default function Services() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  const openService = (service) => {
    setSelectedService(service);
    setModalOpen(true);
  };

  return (
    <>
      <section id="services" className="reveal py-20 bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Comprehensive Logistics Services</h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Everything you need to move goods across Africa — from origin to doorstep, handled with care.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service) => (
            <div
              key={service.title}
              className="group bg-slate-900 border border-white/10 rounded-2xl p-8 hover:border-blue-500/50 hover:bg-slate-800/50 transition-all duration-300 cursor-pointer"
              onClick={() => openService(service)}
            >
              <div className="w-12 h-12 bg-blue-600/20 border border-blue-600/30 rounded-xl flex items-center justify-center text-blue-400 mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                {service.icon}
              </div>
              <h3 className="text-xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors">
                {service.title}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-6">{service.shortDescription}</p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openService(service);
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
              >
                Learn more <span aria-hidden="true">→</span>
              </button>
              <Link
                to={`/new?service=${encodeURIComponent(service.title)}`}
                className="w-full py-3 mt-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl text-center transition-colors shadow-lg shadow-blue-600/30 block"
              >
                Book This Service
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>

      {modalOpen && selectedService && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-slate-900 border border-white/10 rounded-2xl p-6 md:p-10 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white text-2xl"
              aria-label="Close modal"
            >
              ✕
            </button>
            <div className="flex items-center gap-3 mb-2">
              {selectedService.icon}
              <h2 className="text-2xl font-bold text-white">{selectedService.title}</h2>
            </div>
            <p className="text-slate-300 text-lg mb-8">{selectedService.description}</p>

            <div className="space-y-6 mb-8">
              <div>
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                  Includes
                </h3>
                <ul className="space-y-2 text-slate-300 text-sm">
                  {selectedService.includes.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-blue-400 mt-0.5">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  How it works
                </h3>
                <ol className="space-y-3 text-slate-300 text-sm">
                  {selectedService.howItWorks.map((step, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {i + 1}
                      </div>
                      <span>{step}</span>
                    </div>
                  ))}
                </ol>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  Pricing (From prices)
                </h3>
                <p className="text-slate-400 text-xs mb-3">
                  All prices are "From" prices. Final quote confirmed on WhatsApp.
                </p>
                <div className="space-y-3">
                  {selectedService.pricing.map((p, i) => (
                    <div key={i} className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50 border border-white/10">
                      <div>
                        <span className="text-sm text-slate-300 block">{p.label}</span>
                        <span className="text-base font-bold text-white">{p.price}</span>
                      </div>
                      {p.time && (
                        <span className="text-xs text-slate-500">{p.time}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-white/10 space-y-4">
              <a
                href={whatsappUrl(selectedService.title)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 115.368-2.684 3 3 0 01-5.368 2.684z" />
                </svg>
                Get Exact Quote on WhatsApp
              </a>
              <Link
                to="/new"
                className="w-full py-4 bg-white/10 border border-white/20 hover:bg-white/20 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                Create Shipment <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
