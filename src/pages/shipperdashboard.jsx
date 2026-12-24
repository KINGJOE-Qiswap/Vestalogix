import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import { Link, useNavigate } from "react-router-dom";

export default function ShipperDashboard() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadShipments();
  }, [user]);

  const loadShipments = async () => {
    setLoading(true);
    try {
      const query = user ? supabase.from("shipments").select("*").eq("sender_id", user.id).order("created_at", { ascending: false }) : supabase.from("shipments").select("*").limit(10);
      const { data, error: err } = await query;
      if (err) throw err;
      setShipments(data || []);
    } catch (e) {
      setError(e.message || "Failed to load shipments");
    } finally {
      setLoading(false);
    }
  };

  const createShipment = () => navigate("/new");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <div className="animate-spin inline-block h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mb-4"></div>
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-3xl font-bold">My Shipments</h1>
            <button
              onClick={createShipment}
              className="w-full md:w-auto px-8 py-4 text-lg font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-lg shadow-blue-600/60 transition-all focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
            >
              + New Shipment
            </button>
          </div>
        </div>
        {error && (<div className="mb-6 p-4 rounded-lg bg-red-900/20 border border-red-500/30 text-red-400 text-sm">{error}</div>)}
        <div className="grid gap-4">
          {shipments.length === 0 && (
            <div className="text-center py-12 text-slate-400">
              <p>No shipments yet. Create your first shipment!</p>
              <button onClick={createShipment} className="mt-4 w-full px-8 py-3 text-base font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-lg shadow-blue-600/60 transition-all">Create Shipment</button>
            </div>
          )}
          {shipments.map((s) => (
            <div key={s.id} className="bg-slate-900 p-5 rounded-xl shadow border border-white/10 flex justify-between items-center">
              <div>
                <Link to={`/shipment/${s.id}`} className="font-bold text-blue-400 hover:text-blue-300">{s.tracking_id || s.id}</Link>
                <p className="text-slate-400 text-sm">To {s.destination}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm ${s.status === "Delivered" ? "bg-green-900/30 text-green-400" : s.status === "In Transit" ? "bg-blue-900/30 text-blue-400" : "bg-yellow-900/30 text-yellow-400"}`}>
                {s.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}