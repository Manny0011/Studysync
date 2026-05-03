import { useState, useEffect } from 'react';
import api from '../api/axios';

const today = new Date().toISOString().split('T')[0];

export default function LogStudy() {
  const [form, setForm] = useState({ topic: '', hours: '', activityNo: '', note: '' });
  const [logs, setLogs] = useState([]);
  const [friendLogs, setFriendLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [editId, setEditId] = useState(null);
  const [activityCount, setActivityCount] = useState(9);

  const fetchTodayLogs = async () => {
    const { data } = await api.get(`/logs?date=${today}`);
    setLogs(data);
    try {
      const { data: fd } = await api.get(`/logs/friend?date=${today}`);
      setFriendLogs(fd);
    } catch {}
  };

  useEffect(() => {
    fetchTodayLogs();
    // Try get activity count from settings
    try {
      const stored = localStorage.getItem('ss_activity_count');
      if (stored) setActivityCount(parseInt(stored));
    } catch {}
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      const payload = { ...form, episodeNo: form.activityNo || undefined };
      if (editId) {
        await api.put(`/logs/${editId}`, payload);
        setSuccess('Log updated! ✅'); setEditId(null);
      } else {
        await api.post('/logs', { ...payload, date: today });
        setSuccess('Logged! Keep going 🔥');
      }
      setForm({ topic: '', hours: '', activityNo: '', note: '' });
      fetchTodayLogs();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally { setLoading(false); }
  };

  const handleEdit = (log) => {
    setForm({ topic: log.topic, hours: log.hours, activityNo: log.episodeNo || '', note: log.note || '' });
    setEditId(log._id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this log?')) return;
    await api.delete(`/logs/${id}`);
    fetchTodayLogs();
  };

  const totalToday = logs.reduce((s, l) => s + l.hours, 0);

  return (
    <div className="max-w-lg mx-auto space-y-5 animate-slide-up">
      <div>
        <h1 className="text-2xl font-extrabold gradient-text">Log Study 📝</h1>
        <p className="text-sm mt-0.5" style={{ color: '#8b82b0' }}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      <div className="card-glow space-y-4">
        <h2 className="font-bold" style={{ color: '#e8e4ff' }}>{editId ? '✏️ Edit Log' : '+ Add Log'}</h2>
        {success && (
          <div className="px-3 py-2 rounded-xl text-sm font-medium animate-fade-in"
            style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)', color: '#22c55e' }}>{success}</div>
        )}
        {error && (
          <div className="px-3 py-2 rounded-xl text-sm font-medium"
            style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444' }}>{error}</div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Topic *</label>
            <input className="input" placeholder="e.g. React useState hook" value={form.topic}
              onChange={e => setForm(f => ({ ...f, topic: e.target.value }))} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Hours Spent *</label>
              <input className="input" type="number" step="0.5" min="0.5" max="12" placeholder="2.5"
                value={form.hours} onChange={e => setForm(f => ({ ...f, hours: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Activity No.</label>
              <select className="input" value={form.activityNo} onChange={e => setForm(f => ({ ...f, activityNo: e.target.value }))}>
                <option value="">Select</option>
                {Array.from({ length: activityCount }, (_, i) => i + 1).map(n => (
                  <option key={n} value={n}>Activity {n}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Note (optional, max 300 chars)</label>
            <textarea className="input resize-none" rows={3} maxLength={300} placeholder="What did you learn? Yeh note dashboard pe dikhega hover karne pe..."
              value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} />
            <p className="text-xs text-right mt-0.5" style={{ color: '#4a4570' }}>{form.note.length}/300</p>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary flex-1" disabled={loading}>
              {loading ? 'Saving...' : editId ? 'Update Log' : 'Log It 🚀'}
            </button>
            {editId && (
              <button type="button" className="btn-secondary"
                onClick={() => { setEditId(null); setForm({ topic: '', hours: '', activityNo: '', note: '' }); }}>Cancel</button>
            )}
          </div>
        </form>
      </div>

      {logs.length > 0 && (
        <div className="card space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-bold" style={{ color: '#e8e4ff' }}>Today's Logs</h3>
            <span className="text-sm font-bold" style={{ color: '#a78bfa' }}>{totalToday}h total</span>
          </div>
          {logs.map(log => (
            <div key={log._id} className="rounded-xl p-3 space-y-1"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="flex justify-between items-start gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-sm" style={{ color: '#e8e4ff' }}>{log.topic}</p>
                  <p className="text-xs mt-0.5" style={{ color: '#4a4570' }}>
                    {log.hours}h {log.episodeNo ? `· Activity ${log.episodeNo}` : ''}
                  </p>
                  {log.note && (
                    <p className="text-xs mt-1 italic" style={{ color: '#8b82b0' }}>📝 {log.note}</p>
                  )}
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => handleEdit(log)} className="text-xs px-2 py-1 rounded-lg transition"
                    style={{ background: 'rgba(124,106,255,0.12)', color: '#a78bfa', border: '1px solid rgba(124,106,255,0.2)' }}>Edit</button>
                  <button onClick={() => handleDelete(log._id)} className="text-xs px-2 py-1 rounded-lg transition"
                    style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }}>Del</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {friendLogs.length > 0 && (
        <div className="card space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-bold" style={{ color: '#10b981' }}>👀 Friend's Logs Today</h3>
            <span className="text-sm font-bold" style={{ color: '#10b981' }}>{friendLogs.reduce((s, l) => s + l.hours, 0)}h total</span>
          </div>
          {friendLogs.map(log => (
            <div key={log._id} className="rounded-xl p-3 space-y-1"
              style={{ background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.15)' }}>
              <div className="flex justify-between items-start gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-sm" style={{ color: '#e8e4ff' }}>{log.topic}</p>
                  <p className="text-xs mt-0.5" style={{ color: '#4a4570' }}>
                    {log.hours}h {log.episodeNo ? `· Activity ${log.episodeNo}` : ''}
                  </p>
                  {log.note && (
                    <p className="text-xs mt-1 italic" style={{ color: '#8b82b0' }}>📝 {log.note}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
