import { useEffect, useState } from 'react';
import api from '../api/axios';
import useAuth from '../hooks/useAuth';
import ExportPDF from './ExportPDF';

export default function Profile() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats').then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="w-10 h-10 rounded-full border-2 animate-spin" style={{ borderColor: 'rgba(124,106,255,0.3)', borderTopColor: '#7c6aff' }} /></div>;

  const my = stats?.myStats;
  return (
    <div className="max-w-lg mx-auto space-y-5 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold gradient-text">Profile 👤</h1>
        <ExportPDF />
      </div>

      <div className="card-glow flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-extrabold text-white flex-shrink-0"
          style={{ background: 'linear-gradient(135deg,#7c6aff,#5b4de8)', boxShadow: '0 8px 24px rgba(124,106,255,0.4)' }}>
          {user?.name?.[0]}
        </div>
        <div>
          <h2 className="text-xl font-extrabold" style={{ color: '#e8e4ff' }}>{user?.name}</h2>
          <p className="text-sm" style={{ color: '#8b82b0' }}>{user?.email}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="badge tag-fresh">🔥 {my?.currentStreak || 0} day streak</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'All Time Hours', value: `${my?.allTimeHours || 0}h`, icon: '⏱️' },
          { label: 'Longest Streak', value: `${my?.longestStreak || 0} days`, icon: '🔥' },
          { label: 'This Week', value: `${my?.weekHours || 0}h`, icon: '📅' },
          { label: 'Today', value: `${my?.todayHours || 0}h`, icon: '⚡' },
        ].map(s => (
          <div key={s.label} className="card">
            <span className="text-xl">{s.icon}</span>
            <div className="text-2xl font-extrabold mt-1" style={{ color: '#a78bfa' }}>{s.value}</div>
            <div className="text-xs mt-0.5" style={{ color: '#8b82b0' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <h3 className="font-bold mb-3" style={{ color: '#e8e4ff' }}>📄 Export Your Data</h3>
        <p className="text-sm mb-3" style={{ color: '#8b82b0' }}>Download karo apna complete study report — logs, stats, streaks sab kuch.</p>
        <ExportPDF />
      </div>
    </div>
  );
}
