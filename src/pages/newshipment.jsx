import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate, useSearchParams } from "react-router-dom";

const SERVICE_OPTIONS = [
  "Air Freight",
  "Sea Freight",
  "Road Transportation",
  "Warehousing & Storage",
  "Customs Clearance",
  "Freight Forwarding",
  "Door-to-Door Delivery",
  "Reverse Logistics",
  "Supply Chain / 3PL",
];

import { calculatePricing, PI_USD_RATE } from "../config/pricing";

export default function NewShipment() {
  const [fd, setFd] = useState({ receiverName: "", origin: "", destination: "", weight: "", shipmentType: "", declaredValue: "", service: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [createdTrackingId, setCreatedTrackingId] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const service = searchParams.get("service");
    if (service && !fd.service) {
      setFd({ ...fd, service: service });
    }
  }, [searchParams, fd.service]);

  const handleChange = (e) => setFd({ ...fd, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const pricing = calculatePricing(parseFloat(fd.weight) || 0);
      const trackingId = "VES" + Date.now().toString(36).toUpperCase();
      const { data, error: err } = await supabase
        .from("shipments")
        .insert({
          tracking_id: trackingId,
          tracking_number: trackingId,
          sender_id: user?.id,
          sender_name: user?.user_metadata?.full_name || "Customer",
          receiver_name: fd.receiverName,
          origin: fd.origin,
          destination: fd.destination,
          weight: parseFloat(fd.weight),
          shipment_type: fd.shipmentType,
          declared_value: parseFloat(fd.declaredValue) || 0,
          status: "Pending",
          created_at: new Date().toISOString(),
          price_base_pi: pricing.base,
          price_weight_pi: pricing.weightCharge,
          price_surcharge_pi: pricing.surcharge,
          price_vat_pi: pricing.vat,
          price_total_pi: pricing.totalPi,
          price_total_usd: pricing.totalUsd,
          pi_usd_rate: PI_USD_RATE
        })
        .select()
        .single();
      if (err) throw err;
      const finalTrackingId = data?.tracking_id || trackingId;
      const { error: trackingError } = await supabase.from("tracking_events").insert({
        shipment_id: data.id,
        tracking_id: finalTrackingId,
        status: "Pending",
        location: fd.origin,
        description: "Shipment created",
        created_at: new Date().toISOString()
      });
      if (trackingError) throw trackingError;
      setCreatedTrackingId(finalTrackingId);
      setSuccess(true);
    } catch (e) { setError(e.message || "Failed to create shipment"); }
    finally { setLoading(false); }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-4 flex items-center justify-center">
        <div className="max-w-md bg-slate-900 rounded-xl shadow-2xl p-8 border border-white/10 text-center">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white font-bold mx-auto mb-6">✓</div>
          <h2 className="text-2xl font-bold mb-4">Shipment Created!</h2>
          <p className="text-slate-400 mb-6">Your shipment has been created.</p>
          <p className="text-blue-400 font-mono font-bold mb-8">Tracking ID: {createdTrackingId}</p>
          <button onClick={() => navigate("/shipper")} className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg">Go to Dashboard</button>
        </div>
      </div>
  );
  }
  return (
    <div className="min-h-screen bg-slate-950 text-white p-4">
      <div className="max-w-md mx-auto bg-slate-900 rounded-xl shadow-2xl p-8 border border-white/10">
        <h2 className="text-2xl font-bold mb-6">Create New Shipment</h2>
        {error && (<div className="mb-6 p-4 rounded-lg bg-red-900/20 border border-red-500/30 text-red-400 text-sm">{error}</div>)}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Service</label>
            <select name="service" value={fd.service} onChange={handleChange} className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all">
              <option value="">Select Service</option>
              {SERVICE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Receiver Full Name</label>
            <input name="receiverName" onChange={handleChange} placeholder="Receiver Full Name" required className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Origin</label>
            <input name="origin" onChange={handleChange} placeholder="Origin City" required className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Destination</label>
            <input name="destination" onChange={handleChange} placeholder="Destination City" required className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Weight (kg)</label>
              <input name="weight" onChange={handleChange} type="number" placeholder="Weight" required className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Type</label>
              <select name="shipmentType" value={fd.shipmentType} onChange={handleChange} className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all">
                <option value="">Select Type</option>
                <option value="Document">Document</option>
                <option value="Parcel">Parcel</option>
                <option value="Fragile">Fragile</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Declared Value (Pi)</label>
            <input name="declaredValue" onChange={handleChange} type="number" step="0.01" min="0" inputMode="decimal" placeholder="0.0" className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all" />
          </div>
          <div className="text-sm text-slate-300 space-y-1">
            {(() => { const p = calculatePricing(parseFloat(fd.weight)||0); return (
              <>
                <div>Base: {p.base.toFixed(8)} PI</div>
                <div>Weight: {p.weightCharge.toFixed(8)} PI</div>
                <div>Surcharge: {p.surcharge.toFixed(8)} PI</div>
                <div>VAT: {p.vat.toFixed(8)} PI</div>
                <div className="font-bold">Total: {p.totalPi.toFixed(8)} PI <span className="text-xs text-slate-500">(${p.totalUsd.toFixed(2)})</span></div>
              </>
            );})()}
          </div>
          <button type="submit" disabled={loading} className={loading ? "w-full py-3 rounded-lg text-white font-semibold opacity-70 cursor-not-allowed bg-blue-600" : "w-full py-3 rounded-lg text-white font-semibold bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30"}>
            {loading ? "Creating..." : "Create Shipment"}
          </button>
        </form>
      </div>
    </div>
  );
}