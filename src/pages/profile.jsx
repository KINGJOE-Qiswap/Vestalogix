import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

export default function Profile() {
  const { user, signOut } = useAuth();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    full_name: user?.user_metadata?.full_name || '',
    email: user?.email || '',
    phone: user?.user_metadata?.phone || '',
  });
  const navigate = useNavigate();

  useEffect(() => {
    setFormData({
      full_name: user?.user_metadata?.full_name || '',
      email: user?.email || '',
      phone: user?.user_metadata?.phone || '',
    });
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({ id: user.id, ...formData, updated_at: new Date().toISOString() }, { onConflict: 'id' });
      if (error) throw error;
      setEditing(false);
    } catch (err) {
      alert(err.message || 'Failed to update profile');
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/auth', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Profile</h1>
        </div>

        <div className="bg-slate-900 rounded-2xl shadow border border-white/10 p-8">
          <div className="flex items-center gap-6 mb-6">
            <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-blue-600/30">
              {formData.full_name ? formData.full_name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{formData.full_name || 'User'}</h2>
              <p className="text-slate-400 text-sm">{formData.email}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="border border-white/10 rounded-xl p-4">
              <h3 className="text-slate-400 text-xs uppercase tracking-wider mb-3">Account</h3>
              <p className="text-sm text-slate-300">Email: {formData.email}</p>
              <p className="text-sm text-slate-300">Role: {user?.user_metadata?.role || 'customer'}</p>
              <p className="text-sm text-slate-300 mt-2">Member since: {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}</p>
            </div>

            <div className="border border-white/10 rounded-xl p-4">
              <h3 className="text-slate-400 text-xs uppercase tracking-wider mb-3">Edit Profile</h3>
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
                  <input
                    name="full_name"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                  <input
                    name="email"
                    value={formData.email}
                    readOnly
                    className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white text-slate-400"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg transition-colors"
                >
                  Save Changes
                </button>
              </form>
            </div>

            <button
              onClick={handleLogout}
              className="w-full py-3 border border-red-500/30 rounded-xl text-red-400 font-semibold hover:bg-red-500/10 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
