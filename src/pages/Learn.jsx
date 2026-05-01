import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import useAuth from '../hooks/useAuth';

export default function Learn() {
  const { user } = useAuth();
  const [form, setForm] = useState({ topic: '', content: '', tags: '' });
  const [entries, setEntries] = useState([]);
  const [friendEntries, setFriendEntries] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const [filterTag, setFilterTag] = useState('');
  const [activeTab, setActiveTab] = useState('mine'); // 'mine' | 'friend'
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const [mine, tags, friend] = await Promise.all([
        api.get('/learnings'),
        api.get('/learnings/tags'),
        api.get('/learnings/friend'),
      ]);
      setEntries(mine.data);
      setAllTags(tags.data);
      setFriendEntries(friend.data);
    } catch {}
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const save = async () => {
    if (!form.topic.trim() || !form.content.trim()) return;
    try {
      const tagsArr = form.tags.split(',').map(t => t.trim()).filter(Boolean);
      const { data } = await api.post('/learnings', {
        topic: form.topic.trim(),
        content: form.content.trim(),
        tags: tagsArr,
        date: new Date().toISOString().split('T')[0],
      });
      setEntries(prev => [data, ...prev]);
      setAllTags(prev => [...new Set([...prev, ...tagsArr])].sort());
      setForm({ topic: '', content: '', tags: '' });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {}
  };

  const deleteEntry = async (id) => {
    try {
      await api.delete(`/learnings/${id}`);
      setEntries(prev => prev.filter(e => e._id !== id));
    } catch {}
  };

  const displayEntries = activeTab === 'mine'
    ? (filterTag ? entries.filter(e => e.tags.includes(filterTag)) : entries)
    : (filterTag ? friendEntries.filter(e => e.tags.includes(filterTag)) : friendEntries);

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-10 h-10 rounded-full border-2 animate-spin"
        style={{ borderColor: 'rgba(124,106,255,0.3)', borderTopColor: '#7c6aff' }} />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-slide-up">
      <div>
        <h1 className="text-2xl font-extrabold gradient-text">Kya Seekha 🧠</h1>
        <p className="text-sm mt-0.5" style={{ color: '#8b82b0' }}>Aaj tune kya seekha? MongoDB mein safe hai — kabhi nahi jayega.</p>
      </div>

      {/* Add entry */}
      <div className="card-glow space-y-4">
        <h2 className="font-bold" style={{ color: '#e8e4ff' }}>+ Naya Learning Add Karo</h2>
        {saved && (
          <div className="px-3 py-2 rounded-xl text-sm font-medium animate-fade-in"
            style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)', color: '#22c55e' }}>
            Saved! 🎉 Keep learning!
          </div>
        )}
        <div>
          <label className="label">Topic / Title *</label>
          <input className="input" placeholder="e.g. React useEffect cleanup"
            value={form.topic} onChange={e => setForm(f => ({ ...f, topic: e.target.value }))} />
        </div>
        <div>
          <label className="label">Kya Seekha? *</label>
          <textarea className="input resize-none" rows={4}
            placeholder="Apne words mein explain karo — future self ke liye..."
            value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} />
        </div>
        <div>
          <label className="label">Tags (comma separated)</label>
          <input className="input" placeholder="e.g. React, JavaScript, DSA"
            value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} />
        </div>
        <button onClick={save} className="btn-primary w-full">Save Learning 🚀</button>
      </div>

      {/* Tabs — Mine vs Friend */}
      <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)' }}>
        {[['mine', `Mera (${entries.length})`], ['friend', `Friend ka (${friendEntries.length})`]].map(([v, label]) => (
          <button key={v} onClick={() => { setActiveTab(v); setFilterTag(''); }}
            className="flex-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all"
            style={activeTab === v
              ? { background: 'linear-gradient(135deg,#7c6aff,#5b4de8)', color: 'white', boxShadow: '0 2px 8px rgba(124,106,255,0.4)' }
              : { color: '#8b82b0' }}>
            {label}
          </button>
        ))}
      </div>

      {/* Tag filter */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setFilterTag('')}
            className="badge transition"
            style={!filterTag
              ? { background: 'rgba(124,106,255,0.2)', color: '#a78bfa', border: '1px solid rgba(124,106,255,0.4)' }
              : { background: 'rgba(255,255,255,0.05)', color: '#8b82b0', border: '1px solid rgba(255,255,255,0.08)' }}>
            All
          </button>
          {allTags.map(tag => (
            <button key={tag} onClick={() => setFilterTag(tag === filterTag ? '' : tag)}
              className="badge transition"
              style={filterTag === tag
                ? { background: 'rgba(124,106,255,0.2)', color: '#a78bfa', border: '1px solid rgba(124,106,255,0.4)' }
                : { background: 'rgba(255,255,255,0.05)', color: '#8b82b0', border: '1px solid rgba(255,255,255,0.08)' }}>
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Entries */}
      {displayEntries.length === 0 && (
        <div className="card text-center py-10">
          <div className="text-4xl mb-3">🧠</div>
          <p className="text-sm" style={{ color: '#8b82b0' }}>
            {activeTab === 'mine' ? 'Abhi kuch nahi seekha? Chalo shuru karo!' : 'Friend ne abhi kuch save nahi kiya.'}
          </p>
        </div>
      )}

      <div className="space-y-3">
        {displayEntries.map(entry => (
          <div key={entry._id}
            className="card cursor-pointer transition-all"
            onClick={() => setExpandedId(expandedId === entry._id ? null : entry._id)}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h3 className="font-bold text-sm" style={{ color: '#e8e4ff' }}>{entry.topic}</h3>
                  {entry.tags?.map(tag => (
                    <span key={tag} className="badge tag-dsa" style={{ fontSize: '0.65rem' }}>{tag}</span>
                  ))}
                </div>
                <p className="text-xs" style={{ color: '#4a4570' }}>
                  {entry.date} {activeTab === 'friend' && entry.userId !== user?._id ? '· Friend' : '· You'}
                </p>
                {expandedId === entry._id ? (
                  <p className="text-sm mt-3 leading-relaxed animate-fade-in"
                    style={{ color: '#c4bce8', whiteSpace: 'pre-wrap' }}>{entry.content}</p>
                ) : (
                  <p className="text-sm mt-1 line-clamp-2" style={{ color: '#8b82b0' }}>{entry.content}</p>
                )}
              </div>
              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                <span style={{ color: '#4a4570', fontSize: '12px' }}>{expandedId === entry._id ? '▲' : '▼'}</span>
                {activeTab === 'mine' && (
                  <button onClick={e => { e.stopPropagation(); deleteEntry(entry._id); }}
                    className="text-xs px-2 py-0.5 rounded-lg"
                    style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }}>
                    Del
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
