import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";

export default function CarrierDashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    loadJobs();
  }, [user]);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const { data, error: err } = await supabase
        .from("shipments")
        .select("*")
        .eq("status", "Pending")
        .order("created_at", { ascending: false });
      if (err) throw err;
      setJobs(data || []);
    } catch (e) {
      setError(e.message || "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  };

  const acceptJob = async (id) => {
    try {
      const { error: err } = await supabase
        .from("shipments")
        .update({ status: "In Transit", carrier_id: user?.id })
        .eq("id", id);
      if (err) throw err;
      loadJobs();
    } catch (e) {
      setError(e.message || "Failed to accept job");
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
        <h1 className="text-3xl font-bold mb-8">Carrier Dashboard - Available Jobs</h1>
        {error && (<div className="mb-6 p-4 rounded-lg bg-red-900/20 border border-red-500/30 text-red-400 text-sm">{error}</div>)}
        <div className="grid gap-4">
          {jobs.length === 0 && (
            <div className="text-center py-12 text-slate-400">
              <p>No available jobs at the moment.</p>
            </div>
          )}
          {jobs.map((job) => (
            <div key={job.id} className="bg-slate-900 p-6 rounded-xl shadow border border-white/10 flex justify-between items-center">
              <div>
                <p className="font-bold text-blue-400">{job.tracking_id || job.id} - {job.origin} → {job.destination}</p>
                <p className="text-slate-400 text-sm">Available for pickup</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-green-600">{job.declared_value || 0} Pi</p>
                <button onClick={() => acceptJob(job.id)} className="mt-2 bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-blue-500">Accept Job</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}