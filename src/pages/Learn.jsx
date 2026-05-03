import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import useAuth from '../hooks/useAuth';

// Aaj se week ka start (Monday) calculate karo
function getWeekDates() {
  const today = new Date();
  const day = today.getDay(); // 0=Sun
  const diffToMon = (day === 0 ? -6 : 1 - day);
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + diffToMon + i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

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

  // Is hafte ke topics (daily grouping)
  const [weekTopicForm, setWeekTopicForm] = useState({ topic: '', notes: '' });
  const [weekTopics, setWeekTopics] = useState([]); // [{topic, notes, date, _id, goalId?}]
  const [weekTopicSaved, setWeekTopicSaved] = useState(false);
  const weekDates = getWeekDates();
  const todayStr = new Date().toISOString().split('T')[0];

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

  // Week topics — Goals API se fetch karo (weekly_topic tag wale)
  const fetchWeekTopics = useCallback(async () => {
    try {
      const { data } = await api.get('/goals/week-topics');
      setWeekTopics(data);
    } catch {}
  }, []);

  useEffect(() => { fetchData(); fetchWeekTopics(); }, [fetchData, fetchWeekTopics]);

  // Week topic save — Goals mein bhi add hoga
  const saveWeekTopic = async () => {
    if (!weekTopicForm.topic.trim()) return;
    try {
      const { data } = await api.post('/goals/week-topics', {
        topic: weekTopicForm.topic.trim(),
        notes: weekTopicForm.notes.trim(),
        date: todayStr,
      });
      setWeekTopics(prev => [data, ...prev]);
      setWeekTopicForm({ topic: '', notes: '' });
      setWeekTopicSaved(true);
      setTimeout(() => setWeekTopicSaved(false), 2000);
    } catch {}
  };

  const deleteWeekTopic = async (id) => {
    try {
      await api.delete(`/goals/week-topics/${id}`);
      setWeekTopics(prev => prev.filter(t => t._id !== id));
    } catch {}
  };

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

      {/* ── Is Hafte Ke Topics ── */}
      <div className="card space-y-4">
        <h2 className="font-bold" style={{ color: '#e8e4ff' }}>📅 Is Hafte Ke Topics</h2>
        <p className="text-xs" style={{ color: '#8b82b0' }}>Har din ka topic add karo — Goals mein bhi automatically save hoga.</p>

        {weekTopicSaved && (
          <div className="px-3 py-2 rounded-xl text-sm font-medium animate-fade-in"
            style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)', color: '#22c55e' }}>
            Topic + Goal saved! 🎯
          </div>
        )}

        {/* Add form */}
        <div className="space-y-2">
          <input className="input" placeholder="Aaj ka topic (e.g. Binary Search, useEffect, OS Scheduling)"
            value={weekTopicForm.topic} onChange={e => setWeekTopicForm(f => ({ ...f, topic: e.target.value }))}
            onKeyDown={e => e.key === 'Enter' && saveWeekTopic()} />
          <input className="input" placeholder="Short note (optional)"
            value={weekTopicForm.notes} onChange={e => setWeekTopicForm(f => ({ ...f, notes: e.target.value }))}
            onKeyDown={e => e.key === 'Enter' && saveWeekTopic()} />
          <button onClick={saveWeekTopic} className="btn-primary w-full">+ Add Topic & Goal</button>
        </div>

        {/* 7-din grid */}
        <div className="grid grid-cols-7 gap-1 mt-2">
          {weekDates.map((date, i) => {
            const dayTopics = weekTopics.filter(t => t.date === date);
            const isToday = date === todayStr;
            return (
              <div key={date} className="rounded-xl p-1.5 text-center"
                style={{
                  background: isToday ? 'rgba(124,106,255,0.12)' : 'rgba(255,255,255,0.03)',
                  border: isToday ? '1px solid rgba(124,106,255,0.35)' : '1px solid rgba(255,255,255,0.06)',
                  minHeight: '64px',
                }}>
                <div className="text-xs font-bold mb-1" style={{ color: isToday ? '#a78bfa' : '#4a4570' }}>
                  {DAY_LABELS[i]}
                </div>
                {dayTopics.length > 0 ? (
                  dayTopics.map(t => (
                    <div key={t._id} className="group relative">
                      <div className="text-xs leading-tight truncate" style={{ color: '#c4bce8', fontSize: '0.6rem' }} title={t.topic}>
                        {t.topic}
                      </div>
                      {isToday && (
                        <button onClick={() => deleteWeekTopic(t._id)}
                          className="text-xs opacity-0 group-hover:opacity-100 absolute -top-1 -right-1"
                          style={{ color: '#ef4444', fontSize: '0.6rem' }}>✕</button>
                      )}
                    </div>
                  ))
                ) : (
                  <div style={{ color: '#2a2450', fontSize: '0.6rem' }}>—</div>
                )}
              </div>
            );
          })}
        </div>

        {/* List view of all week topics */}
        {weekTopics.length > 0 && (
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {weekTopics.map(t => (
              <div key={t._id} className="flex items-center gap-2 px-3 py-2 rounded-lg"
                style={{ background: 'rgba(124,106,255,0.06)', border: '1px solid rgba(124,106,255,0.12)' }}>
                <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'rgba(124,106,255,0.15)', color: '#a78bfa', fontSize: '0.6rem', flexShrink: 0 }}>
                  {DAY_LABELS[weekDates.indexOf(t.date)] || t.date}
                </span>
                <span className="flex-1 text-sm" style={{ color: '#e8e4ff' }}>{t.topic}</span>
                {t.notes && <span className="text-xs" style={{ color: '#8b82b0' }}>{t.notes}</span>}
                <button onClick={() => deleteWeekTopic(t._id)} className="text-xs flex-shrink-0" style={{ color: '#ef4444' }}>✕</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Naya Learning Add Karo */}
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

      {/* Tabs - Mine vs Friend */}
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
