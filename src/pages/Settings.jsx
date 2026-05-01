import { useState, useEffect } from 'react';
import api from '../api/axios';

// Screenshot wala exact timetable
const DEFAULT_TIMETABLE = [
  { startTime: '05:00', endTime: '05:15', label: 'Uth, fresh, paani, 5 min sunlight' },
  { startTime: '05:15', endTime: '06:30', label: 'DSA — full focus, ek topic + ek problem' },
  { startTime: '06:30', endTime: '08:30', label: 'Cohort — video revision / notes / pre-work' },
  { startTime: '08:30', endTime: '09:00', label: 'Breakfast' },
  { startTime: '09:00', endTime: '11:30', label: 'Cohort — project / code practice' },
  { startTime: '11:30', endTime: '12:00', label: 'Snack + break, stretch' },
  { startTime: '12:00', endTime: '13:30', label: 'Cohort — project / code continue' },
  { startTime: '13:30', endTime: '15:30', label: 'Lunch kha ke so jao — 2 ghante neend' },
  { startTime: '15:30', endTime: '16:00', label: 'Uth, chai, fresh ho' },
  { startTime: '16:00', endTime: '17:30', label: 'Cohort — revision / pending topics' },
  { startTime: '17:30', endTime: '19:30', label: 'Free time / walk / chill / phone' },
  { startTime: '19:30', endTime: '20:00', label: 'Dinner' },
  { startTime: '20:00', endTime: '20:30', label: 'Class ki taiyari' },
  { startTime: '20:30', endTime: '22:30', label: 'Live Class 🔴' },
  { startTime: '22:30', endTime: '23:00', label: 'Class notes quick revision' },
  { startTime: '23:00', endTime: '23:59', label: 'So jao 😴' },
];

export default function Settings() {
  const [slots, setSlots] = useState([]);
  const [form, setForm] = useState({ startTime: '07:00', endTime: '08:00', label: '' });
  const [editId, setEditId] = useState(null);
  const [goals, setGoals] = useState({ dailyGoalHours: 5, dailyGoalTopics: 3, weeklyGoalHours: 30, weeklyGoalTopics: 20 });
  const [activityCount, setActivityCount] = useState(9);
  const [alerts, setAlerts] = useState({});
  const [loadingDefault, setLoadingDefault] = useState(false);

  const showAlert = (key, msg, type = 'success') => {
    setAlerts(a => ({ ...a, [key]: { msg, type } }));
    setTimeout(() => setAlerts(a => { const n = { ...a }; delete n[key]; return n; }), 3000);
  };

  const fetchSlots = async () => {
    const { data } = await api.get('/timetable/slots');
    setSlots(data.filter(s => s.isFixed));
  };

  useEffect(() => {
    fetchSlots();
    api.get('/settings/activity-count').then(r => setActivityCount(r.data.activityCount)).catch(() => {});
    api.get('/dashboard/goals').then(r => {
      if (r.data) setGoals(prev => ({ ...prev, ...r.data }));
    }).catch(() => {});
  }, []);

  const loadDefaultTimetable = async () => {
    if (!confirm(`⚠️ Sabhi existing ${slots.length} slots delete ho jayenge aur default timetable load hoga. Confirm?`)) return;
    setLoadingDefault(true);
    try {
      for (const slot of slots) {
        await api.delete(`/timetable/slots/${slot._id}`);
      }
      for (let i = 0; i < DEFAULT_TIMETABLE.length; i++) {
        await api.post('/timetable/slots', { ...DEFAULT_TIMETABLE[i], isFixed: true, order: i });
      }
      await fetchSlots();
      showAlert('slot', `✅ Default timetable load ho gaya! ${DEFAULT_TIMETABLE.length} slots added.`);
    } catch (err) {
      showAlert('slot', 'Failed to load default timetable', 'error');
    } finally {
      setLoadingDefault(false);
    }
  };

  const resetAllSlots = async () => {
    if (!confirm('⚠️ Sabhi timetable slots permanently delete kar dein?')) return;
    try {
      for (const slot of slots) {
        await api.delete(`/timetable/slots/${slot._id}`);
      }
      await fetchSlots();
      showAlert('slot', '🗑️ Sabhi slots delete ho gaye.');
    } catch {
      showAlert('slot', 'Reset failed', 'error');
    }
  };

  const handleSlotSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/timetable/slots/${editId}`, form);
        showAlert('slot', 'Slot updated! ✅');
      } else {
        await api.post('/timetable/slots', { ...form, isFixed: true, order: slots.length });
        showAlert('slot', 'Slot added! ✅');
      }
      setForm({ startTime: '07:00', endTime: '08:00', label: '' });
      setEditId(null);
      fetchSlots();
    } catch (err) {
      showAlert('slot', err.response?.data?.message || 'Failed', 'error');
    }
  };

  const deleteSlot = async (id) => {
    if (!confirm('Delete this slot?')) return;
    await api.delete(`/timetable/slots/${id}`);
    fetchSlots();
  };

  const handleGoals = async (e) => {
    e.preventDefault();
    await api.put('/dashboard/goals', goals);
    showAlert('goals', 'Goals saved! ✅');
  };

  const saveActivityCount = async () => {
    try {
      await api.put('/settings/activity-count', { activityCount });
      showAlert('activity', `Activity count set to ${activityCount} ✅`);
    } catch {
      showAlert('activity', 'Failed', 'error');
    }
  };

  const Alert = ({ k }) => {
    const a = alerts[k];
    if (!a) return null;
    return (
      <div className="px-3 py-2 rounded-xl text-sm font-medium"
        style={{
          background: a.type === 'error' ? 'rgba(239,68,68,0.12)' : 'rgba(34,197,94,0.12)',
          border: a.type === 'error' ? '1px solid rgba(239,68,68,0.25)' : '1px solid rgba(34,197,94,0.25)',
          color: a.type === 'error' ? '#ef4444' : '#22c55e',
        }}>{a.msg}</div>
    );
  };

  return (
    <div className="max-w-lg mx-auto space-y-6 animate-slide-up">
      <h1 className="text-2xl font-extrabold gradient-text">Settings ⚙️</h1>

      {/* Activity Count */}
      <div className="card space-y-4">
        <h2 className="font-bold" style={{ color: '#e8e4ff' }}>📚 Activity Count</h2>
        <p className="text-xs" style={{ color: '#8b82b0' }}>Kitni activities track karni hain? Dono ke liye sync hoga.</p>
        <Alert k="activity" />
        <div className="flex items-center gap-4">
          <input className="input w-24" type="number" min="1" max="30"
            value={activityCount} onChange={e => setActivityCount(Number(e.target.value))} />
          <span className="text-sm" style={{ color: '#8b82b0' }}>activities total</span>
          <button onClick={saveActivityCount} className="btn-primary ml-auto">Save & Sync</button>
        </div>
      </div>

      {/* Timetable slots */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold" style={{ color: '#e8e4ff' }}>📅 Timetable Slots</h2>
          <div className="flex gap-2">
            <button
              onClick={loadDefaultTimetable}
              disabled={loadingDefault}
              className="text-xs px-3 py-1.5 rounded-lg font-semibold transition-all"
              style={{ background: 'rgba(124,106,255,0.15)', color: '#a78bfa', border: '1px solid rgba(124,106,255,0.3)', opacity: loadingDefault ? 0.6 : 1 }}>
              {loadingDefault ? '⏳ Loading...' : '⚡ Load Default'}
            </button>
            <button
              onClick={resetAllSlots}
              className="text-xs px-3 py-1.5 rounded-lg font-semibold"
              style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }}>
              🗑️ Reset All
            </button>
          </div>
        </div>

        <div className="px-3 py-2 rounded-xl text-xs" style={{ background: 'rgba(124,106,255,0.06)', border: '1px solid rgba(124,106,255,0.15)', color: '#8b82b0' }}>
          💡 <strong style={{ color: '#a78bfa' }}>Load Default</strong> — screenshot wala timetable ({DEFAULT_TIMETABLE.length} slots) directly load hoga. Existing slots pehle delete honge.
        </div>

        <Alert k="slot" />

        {/* Manual add/edit form */}
        <form onSubmit={handleSlotSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Start Time</label>
              <input className="input" type="time" value={form.startTime}
                onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} required />
            </div>
            <div>
              <label className="label">End Time</label>
              <input className="input" type="time" value={form.endTime}
                onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} required />
            </div>
          </div>
          <div>
            <label className="label">Label</label>
            <input className="input" placeholder="e.g. DSA — full focus, ek topic + ek problem"
              value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} required />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary flex-1">{editId ? 'Update Slot' : '+ Add Slot'}</button>
            {editId && (
              <button type="button" className="btn-secondary"
                onClick={() => { setEditId(null); setForm({ startTime: '07:00', endTime: '08:00', label: '' }); }}>
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Slots list */}
        <div className="space-y-1.5">
          {slots.length === 0 && (
            <p className="text-sm text-center py-4" style={{ color: '#4a4570' }}>
              No slots yet. "⚡ Load Default" press karo ⬆️
            </p>
          )}
          {slots.map(slot => (
            <div key={slot._id} className="flex items-center justify-between px-3 py-2.5 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: '#e8e4ff' }}>{slot.label}</p>
                <p className="text-xs" style={{ color: '#4a4570' }}>{slot.startTime} – {slot.endTime}</p>
              </div>
              <div className="flex gap-1 ml-2 flex-shrink-0">
                <button
                  onClick={() => { setEditId(slot._id); setForm({ startTime: slot.startTime, endTime: slot.endTime, label: slot.label }); }}
                  className="text-xs px-2 py-1 rounded-lg"
                  style={{ background: 'rgba(124,106,255,0.12)', color: '#a78bfa', border: '1px solid rgba(124,106,255,0.2)' }}>
                  Edit
                </button>
                <button onClick={() => deleteSlot(slot._id)}
                  className="text-xs px-2 py-1 rounded-lg"
                  style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }}>
                  Del
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Goals */}
      <form onSubmit={handleGoals} className="card space-y-4">
        <h2 className="font-bold" style={{ color: '#e8e4ff' }}>🎯 Study Goals</h2>
        <Alert k="goals" />
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Daily Hours Target', key: 'dailyGoalHours', max: 20 },
            { label: 'Daily Topics Target', key: 'dailyGoalTopics', max: 20 },
            { label: 'Weekly Hours Target', key: 'weeklyGoalHours', max: 100 },
            { label: 'Weekly Topics Target', key: 'weeklyGoalTopics', max: 100 },
          ].map(f => (
            <div key={f.key}>
              <label className="label">{f.label}</label>
              <input className="input" type="number" min="1" max={f.max}
                value={goals[f.key]}
                onChange={e => setGoals(g => ({ ...g, [f.key]: Number(e.target.value) }))} />
            </div>
          ))}
        </div>
        <button type="submit" className="btn-primary w-full">Save Goals</button>
      </form>
    </div>
  );
}
