import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";

export default function AdminDashboard() {
  const [stats, setStats] = useState([
    { label: "Total Shipments", value: "0" },
    { label: "In Transit", value: "0" },
    { label: "Delivered", value: "0" },
    { label: "Pending", value: "0" },
  ]);
  const [recentShipments, setRecentShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadStats();
  }, [user]);

  const loadStats = async () => {
    setLoading(true);
    try {
      const { data: allShipments, error: err } = await supabase.from("shipments").select("*");
      if (err) throw err;
      const shipments = allShipments || [];
      setStats([
        { label: "Total Shipments", value: shipments.length.toString() },
        { label: "In Transit", value: shipments.filter(s => s.status === "In Transit").length.toString() },
        { label: "Delivered", value: shipments.filter(s => s.status === "Delivered").length.toString() },
        { label: "Pending", value: shipments.filter(s => s.status === "Pending").length.toString() },
      ]);
      setRecentShipments(shipments.slice(0, 5));
    } catch (e) {
      console.error("Failed to load stats:", e);
    } finally {
      setLoading(false);
    }
  };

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
        <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {stats.map((s) => (
            <div key={s.label} className="bg-slate-900 p-6 rounded-xl shadow border border-white/10">
              <p className="text-slate-400 text-sm">{s.label}</p>
              <p className="text-2xl font-bold mt-2">{s.value}</p>
            </div>
          ))}
        </div>
        <div className="bg-slate-900 p-6 rounded-xl shadow border border-white/10">
          <h3 className="font-bold mb-4">Recent Shipments</h3>
          <table className="w-full text-left">
            <thead className="text-slate-400 border-b border-white/10">
              <tr>
                <th className="pb-2">ID</th>
                <th className="pb-2">Route</th>
                <th className="pb-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentShipments.length === 0 && (
                <tr><td colSpan="3" className="py-3 text-slate-400 text-center">No shipments</td></tr>
              )}
              {recentShipments.map((s) => (
                <tr key={s.id} className="border-b border-white/10">
                  <td className="py-3">{s.tracking_id || s.id}</td>
                  <td className="py-3">{s.origin} → {s.destination}</td>
                  <td className="py-3">
                    <span className={`px-2 py-1 rounded text-sm ${s.status === "Delivered" ? "bg-green-900/30 text-green-400" : s.status === "In Transit" ? "bg-blue-900/30 text-blue-400" : "bg-yellow-900/30 text-yellow-400"}`}>
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}