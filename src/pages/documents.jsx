import React from 'react';
import { Link } from 'react-router-dom';

const documents = [
  {
    title: 'Bill of Lading',
    description: 'Legal document between shipper and carrier detailing the type, quantity, and destination of goods.',
    type: 'PDF',
  },
  {
    title: 'Commercial Invoice',
    description: 'Customs document used for international shipments to declare value and contents.',
    type: 'PDF',
  },
  {
    title: 'Packing List',
    description: 'Detailed list of shipment contents, weights, and packaging information.',
    type: 'PDF',
  },
  {
    title: 'Certificate of Origin',
    description: 'Document certifying the country in which the goods were manufactured.',
    type: 'PDF',
  },
  {
    title: 'Insurance Certificate',
    description: 'Proof of cargo insurance coverage for the shipment.',
    type: 'PDF',
  },
];

export default function Documents() {
  return (
    <div className="min-h-screen bg-slate-950 text-white p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Documents</h1>
          <Link
            to="/new"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Create Shipment
          </Link>
        </div>

        <div className="bg-slate-900 rounded-2xl shadow border border-white/10 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-900/50 border-b border-white/10">
              <tr>
                <th className="px-6 py-4 text-slate-400 text-sm font-semibold uppercase">Document</th>
                <th className="px-6 py-4 text-slate-400 text-sm font-semibold uppercase">Description</th>
                <th className="px-6 py-4 text-slate-400 text-sm font-semibold uppercase">Type</th>
                <th className="px-6 py-4 text-slate-400 text-sm font-semibold uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {documents.map((doc) => (
                <tr key={doc.title} className="hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 text-white">{doc.title}</td>
                  <td className="px-6 py-4 text-slate-400">{doc.description}</td>
                  <td className="px-6 py-4 text-slate-300 text-sm">{doc.type}</td>
                  <td className="px-6 py-4">
                    <button className="text-blue-400 text-sm hover:text-blue-300 underline underline-offset-2">
                      Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {documents.length === 0 && (
          <div className="mt-8 text-center py-16 bg-slate-900 rounded-2xl border border-white/10">
            <h3 className="text-xl font-semibold text-slate-300 mb-2">No documents yet</h3>
            <p className="text-slate-500 mb-4">Create a shipment to generate shipping documents.</p>
            <Link
              to="/new"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
            >
              Create Shipment
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
