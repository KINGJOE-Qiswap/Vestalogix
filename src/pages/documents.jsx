import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

const BUCKET = 'documents';

export default function Documents() {
  const { user } = useAuth();
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(null);

  // Upload form state
  const [showUpload, setShowUpload] = useState(true);
  const [fd, setFd] = useState({
    title: '',
    description: '',
    receiverName: '',
    receiverEmail: '',
  });
  const [file, setFile] = useState(null);

  useEffect(() => {
    loadDocs();
  }, [user]);

  const loadDocs = useCallback(async () => {
    if (!user?.email) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const email = (user?.email || '').toLowerCase().trim();
    try {
      const { data, error: err } = await supabase
        .from('documents')
        .select('*')
        .or(`sender_email.eq.${email},receiver_email.eq.${email}`)
        .order('created_at', { ascending: false });
      if (err) throw err;
      setDocs(data || []);
    } catch (e) {
      setError(e.message || 'Failed to load documents');
      setDocs([]);
    } finally {
      setLoading(false);
    }
  }, [user?.email]);

  const handleChange = (e) => setFd({ ...fd, [e.target.name]: e.target.value });
  const handleFile = (e) => setFile(e.target.files?.[0] || null);
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file to upload');
      return;
    }
    if (!user?.email) {
      setError('You must be logged in to upload documents');
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const safeName = String(file.name).replace(/\s+/g, '_');
      const filePath = `uploads/${Date.now()}_${safeName}`;

      const { error: upErr } = await supabase.storage.from(BUCKET).upload(filePath, file);
      if (upErr) throw upErr;

      const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(filePath);

      const { error: insErr } = await supabase.from('documents').insert({
        title: fd.title,
        description: fd.description,
        file_path: filePath,
        file_url: urlData?.publicUrl,
        file_type: file.type,
        file_size: file.size,
        sender_id: user.id,
        sender_name: user.user_metadata?.full_name || 'Sender',
        sender_email: (user.email || '').toLowerCase().trim(),
        receiver_name: fd.receiverName,
        receiver_email: (fd.receiverEmail || '').toLowerCase().trim(),
        status: 'sent',
      });
      if (insErr) throw insErr;

      setFd({ title: '', description: '', receiverName: '', receiverEmail: '' });
      setFile(null);
      setShowUpload(false);
      await loadDocs();
    } catch (e) {
      setError(e.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (filePath, fileName) => {
    if (!filePath) return;
    setDownloading(filePath);
    try {
      const { data, error: err } = await supabase.storage.from(BUCKET).download(filePath);
      if (err) throw err;
      const url = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName || 'document';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e.message || 'Download failed');
    } finally {
      setDownloading(null);
    }
  };

  const fileNameFromPath = (path) => (path ? path.split('/').pop() : 'document');
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <div className="animate-spin inline-block h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mb-4"></div>
          <p className="text-slate-400">Loading documents…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Documents</h1>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowUpload((s) => !s)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                showUpload
                  ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10'
              }`}
            >
              {showUpload ? 'Hide Upload' : 'Upload Document'}
            </button>
            <Link
              to="/new"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Create Shipment
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-900/20 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        {showUpload && (
          <div className="mb-8 bg-slate-900 rounded-2xl shadow border border-white/10 p-6">
            <h2 className="text-lg font-bold text-white mb-4">Upload Document</h2>
            <form onSubmit={handleUpload} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Document Title</label>
                  <input
                    name="title"
                    value={fd.title}
                    onChange={handleChange}
                    placeholder="e.g. Bill of Lading"
                    required
                    className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Receiver Email</label>
                  <input
                    name="receiverEmail"
                    value={fd.receiverEmail}
                    onChange={handleChange}
                    type="email"
                    placeholder="receiver@example.com"
                    required
                    className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Receiver Name</label>
                <input
                  name="receiverName"
                  value={fd.receiverName}
                  onChange={handleChange}
                  placeholder="Receiver Full Name"
                  className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                <input
                  name="description"
                  value={fd.description}
                  onChange={handleChange}
                  placeholder="Optional description"
                  className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">File</label>
                <input
                  type="file"
                  onChange={handleFile}
                  required
                  className="w-full px-4 py-3 bg-slate-800/50 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
              <p className="text-xs text-slate-500">
                The document will be sent to the receiver and appears on both parties' Document pages. Either party can download it.
              </p>
              <button
                type="submit"
                disabled={uploading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {uploading ? 'Uploading…' : 'Upload Document'}
              </button>
            </form>
          </div>
        )}
        <div className="bg-slate-900 rounded-2xl shadow border border-white/10 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-900/50 border-b border-white/10">
              <tr>
                <th className="px-6 py-4 text-slate-400 text-sm font-semibold uppercase">Document</th>
                <th className="px-6 py-4 text-slate-400 text-sm font-semibold uppercase">Type</th>
                <th className="px-6 py-4 text-slate-400 text-sm font-semibold uppercase">Sender</th>
                <th className="px-6 py-4 text-slate-400 text-sm font-semibold uppercase">Receiver</th>
                <th className="px-6 py-4 text-slate-400 text-sm font-semibold uppercase">Status</th>
                <th className="px-6 py-4 text-slate-400 text-sm font-semibold uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {docs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No documents yet. Upload your first document above.
                  </td>
                </tr>
              ) : (
                docs.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 text-white">{d.title || 'Untitled'}</td>
                    <td className="px-6 py-4 text-slate-300 text-sm">{d.file_type || '—'}</td>
                    <td className="px-6 py-4 text-sm">{d.sender_name || '—'}</td>
                    <td className="px-6 py-4 text-sm">
                      {d.receiver_name || '—'} <span className="text-slate-500 text-xs">({d.receiver_email})</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        d.status === 'sent' ? 'bg-blue-900/30 text-blue-400' : 'bg-slate-700 text-slate-300'
                      }`}>
                        {d.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleDownload(d.file_path, fileNameFromPath(d.file_path) || d.title)}
                        disabled={downloading === d.file_path}
                        className={`text-sm underline underline-offset-2 transition-colors ${
                          downloading === d.file_path
                            ? 'text-slate-500 cursor-not-allowed'
                            : 'text-blue-400 hover:text-blue-300'
                        }`}
                      >
                        {downloading === d.file_path ? 'Downloading…' : 'Download'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-6 text-xs text-slate-500 text-center">
          Documents you send by email (listed as receiver) appear here too and are downloadable by either party.
        </p>
      </div>
    </div>
  );
}
