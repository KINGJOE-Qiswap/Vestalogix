import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useParams, Link, useNavigate } from "react-router-dom";

export default function TrackingShipment() {
  const [tid, setTid] = useState("");
  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { id: routeId } = useParams();
  const navigate = useNavigate();

  useEffect(() => { if (routeId) loadShipment(routeId); }, [routeId]);

  const loadShipment = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase
        .from("shipments")
        .select("*, tracking_events(*), documents(*), escrow(*)")
        .eq("tracking_id", id)
        .single();
      if (err) throw err;
      setShipment(data);
    } catch (e) { setError(e.message || "Shipment not found"); }
    finally { setLoading(false); }
  };

  const handleTrack = (e) => {
    e.preventDefault();
    if (!tid) return;
    navigate(`/shipment/${tid}`);
  };
  if (routeId) {
    if (loading) return (<div className="min-h-screen flex items-center justify-center bg-slate-950 text-white"><div className="text-center"><div className="animate-spin inline-block h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mb-4"></div><p className="text-slate-400">Loading...</p></div></div>);
    if (error) return (<div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-4"><div className="max-w-md bg-slate-900 rounded-xl shadow-2xl p-8 border border-white/10 text-center"><h3 className="text-xl font-bold text-red-400 mb-4">Not Found</h3><p className="text-slate-400 mb-6">{error}</p><button onClick={() => navigate("/tracking")} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-500">Try Again</button></div></div>);
    if (shipment) return (
      <div className="min-h-screen bg-slate-950 text-white p-4">
        <nav className="max-w-7xl mx-auto mb-8"><Link to="/" className="text-sm text-blue-400 hover:text-white">← Back</Link></nav>
        <div className="max-w-2xl mx-auto bg-slate-900 rounded-xl shadow-2xl p-8 border border-white/10">
          <h2 className="text-2xl font-bold mb-6 text-center">Shipment Details</h2>
          <div className="space-y-4">
            <div className="flex justify-between border-b border-white/10 pb-2"><span className="text-slate-400">Tracking ID</span><span className="font-mono font-bold">{shipment.tracking_id}</span></div>
            <div className="flex justify-between border-b border-white/10 pb-2"><span className="text-slate-400">Sender</span><span>{shipment.sender_name}</span></div>
            <div className="flex justify-between border-b border-white/10 pb-2"><span className="text-slate-400">Receiver</span><span>{shipment.receiver_name}</span></div>
            <div className="flex justify-between border-b border-white/10 pb-2"><span className="text-slate-400">Route</span><span>{shipment.origin} → {shipment.destination}</span></div>
            <div className="flex justify-between border-b border-white/10 pb-2"><span className="text-slate-400">Weight</span><span>{shipment.weight} kg</span></div>
            <div className="flex justify-between border-b border-white/10 pb-2"><span className="text-slate-400">Type</span><span>{shipment.shipment_type}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Status</span><span className={`px-3 py-1 rounded-full text-sm font-bold ${shipment.status === "Delivered" ? "bg-green-900/30 text-green-400" : shipment.status === "In Transit" ? "bg-blue-900/30 text-blue-400" : "bg-yellow-900/30 text-yellow-400"}`}>{shipment.status}</span></div>
          </div>
          {shipment.tracking_events && shipment.tracking_events.length > 0 && (
            <div className="mt-8"><h3 className="text-lg font-bold mb-4">Tracking History</h3><div className="space-y-4">{shipment.tracking_events.map((e, i) => (
              <div key={i} className="flex gap-4"><div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div><div className="pl-2 border-l-2 border-white/10"><p className="text-sm font-bold">{e.location}</p><p className="text-sm text-slate-400">{e.status} • {new Date(e.created_at).toLocaleDateString()}</p>{e.note && (<p className="text-xs text-slate-500 mt-1">{e.note}</p>)}</div></div>
            ))}</div></div>
          )}
          {shipment.documents && shipment.documents.length > 0 && (
            <div className="mt-8"><h3 className="text-lg font-bold mb-4">Documents</h3><div className="grid grid-cols-1 md:grid-cols-2 gap-4">{shipment.documents.map((d) => (
              <div key={d.id} className="bg-slate-800/50 p-4 rounded-lg border border-white/10"><p className="font-bold">{d.title}</p><p className="text-sm text-slate-400">{d.document_type}</p><a href={d.file_url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-400 hover:text-blue-300 mt-2 inline-block">View →</a></div>
            ))}</div></div>
          )}
          {shipment.escrow && (
            <div className="mt-8 p-4 rounded-lg border border-blue-500/30 bg-blue-900/20"><h3 className="font-bold text-blue-400 mb-2">Escrow Payment</h3><p className="text-sm text-slate-400">Amount: {shipment.escrow.amount} Pi</p><p className="text-sm text-slate-400">Status: {shipment.escrow.status}</p></div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4">
      <div className="max-w-md mx-auto bg-slate-900 rounded-xl shadow-2xl p-8 border border-white/10">
        <h2 className="text-2xl font-bold text-center mb-6">Track Your Shipment</h2>
        <p className="text-slate-400 text-center mb-8">Enter your tracking ID</p>
        <form onSubmit={handleTrack} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Tracking ID</label>
            <input name="trackingId" type="text" placeholder="e.g. VES123456" value={tid} onChange={(e) => setTid(e.target.value.toUpperCase())} required className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all" />
          </div>
          <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg transition-colors shadow-lg shadow-blue-600/20">Track Shipment</button>
        </form>
      </div>
    </div>
  );
}