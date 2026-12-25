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

        {/* Quick Services */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-white mb-6">Book a Service</h2>
          <p className="text-slate-400 mb-8">Select a service to create a new shipment pre-filled with that service type.</p>
          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-4">
            {DASHBOARD_SERVICES.map((s) => (
              <div key={s.title} className="bg-slate-900 border border-white/10 rounded-xl p-5">
                <h3 className="font-bold text-white mb-1">{s.title}</h3>
                <p className="text-sm text-slate-400 mb-4">{s.shortDescription}</p>
                <Link
                  to={`/new?service=${encodeURIComponent(s.title)}`}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg text-center transition-colors block"
                >
                  Book This Service
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const DASHBOARD_SERVICES = [
  { title: "Air Freight", shortDescription: "Fast, time-sensitive air cargo for domestic and international shipments." },
  { title: "Sea Freight", shortDescription: "Cost-effective ocean shipping for large volumes and heavy cargo worldwide." },
  { title: "Road Transportation", shortDescription: "Reliable trucking and road freight for domestic and cross-border deliveries." },
  { title: "Warehousing & Storage", shortDescription: "Secure, climate-controlled storage with inventory management and flexible terms." },
  { title: "Customs Clearance", shortDescription: "Hassle-free documentation and border compliance handled by experienced brokers." },
  { title: "Freight Forwarding", shortDescription: "End-to-end logistics coordination across air, sea, and road for any shipment." },
  { title: "Door-to-Door Delivery", shortDescription: "Seamless pickup and delivery straight to the customer's doorstep." },
  { title: "Reverse Logistics", shortDescription: "Efficient returns, recycling, and product recovery management." },
  { title: "Supply Chain / 3PL", shortDescription: "Full third-party logistics and supply chain management solutions." },
];