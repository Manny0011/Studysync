import { useState } from 'react';
import api from '../api/axios';

function LogCard({ log, color }) {
  return (
    <div className="rounded-xl p-3 space-y-1"
      style={{ background: `rgba(${color === 'purple' ? '124,106,255' : '16,185,129'},0.05)`, border: `1px solid rgba(${color === 'purple' ? '124,106,255' : '16,185,129'},0.15)` }}>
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
  );
}

function UserColumn({ data, colorAccent, colorRgb }) {
  if (!data) return (
    <div className="card text-center py-8">
      <p className="text-sm" style={{ color: '#8b82b0' }}>👀 No friend connected</p>
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm text-white"
          style={{ background: `linear-gradient(135deg,${colorAccent},${colorAccent}cc)` }}>{data.name?.[0]}</span>
        <span className="font-bold" style={{ color: '#e8e4ff' }}>{data.name}</span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl p-3 text-center"
          style={{ background: `rgba(${colorRgb},0.08)`, border: `1px solid rgba(${colorRgb},0.2)` }}>
          <p className="text-xl font-extrabold" style={{ color: colorAccent }}>{data.hours}h</p>
          <p className="text-xs" style={{ color: '#8b82b0' }}>Hours</p>
        </div>
        <div className="rounded-xl p-3 text-center"
          style={{ background: `rgba(${colorRgb},0.08)`, border: `1px solid rgba(${colorRgb},0.2)` }}>
          <p className="text-xl font-extrabold" style={{ color: colorAccent }}>{data.topics}</p>
          <p className="text-xs" style={{ color: '#8b82b0' }}>Topics</p>
        </div>
      </div>

      {/* Logs */}
      {data.logs?.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs font-semibold" style={{ color: '#8b82b0' }}>Logs ({data.logs.length})</p>
          {data.logs.map(log => (
            <LogCard key={log._id} log={log} color={colorRgb === '124,106,255' ? 'purple' : 'green'} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl p-4 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-sm" style={{ color: '#4a4570' }}>No logs on this day</p>
        </div>
      )}
    </div>
  );
}

export default function PastDashboard() {
  const [selectedDate, setSelectedDate] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() - 1);
  const maxDateStr = maxDate.toISOString().split('T')[0];

  const fetchPastData = async () => {
    if (!selectedDate) return;
    setLoading(true);
    setError('');
    setData(null);
    try {
      const { data: d } = await api.get(`/dashboard/past?date=${selectedDate}`);
      setData(d);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const formatDisplayDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-slide-up">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold gradient-text">📅 Past Dashboard</h1>
        <p className="text-sm mt-0.5" style={{ color: '#8b82b0' }}>
          Kisi bhi date ka data dekho — dono ka
        </p>
      </div>

      {/* Date picker */}
      <div className="card-glow">
        <p className="text-xs font-semibold mb-3" style={{ color: '#8b82b0' }}>Date Select Karo</p>
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <input
              type="date"
              className="input"
              value={selectedDate}
              max={maxDateStr}
              onChange={e => setSelectedDate(e.target.value)}
            />
          </div>
          <button
            onClick={fetchPastData}
            disabled={!selectedDate || loading}
            className="btn-primary px-5 py-2.5 flex-shrink-0"
          >
            {loading ? '⏳ Loading...' : '🔍 Dekho'}
          </button>
        </div>
        {selectedDate && (
          <p className="text-xs mt-2" style={{ color: '#a78bfa' }}>
            📅 {formatDisplayDate(selectedDate)}
          </p>
        )}
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl text-sm"
          style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444' }}>
          {error}
        </div>
      )}

      {/* Results */}
      {data && (
        <>
          <div className="card-glow text-center">
            <p className="text-xs" style={{ color: '#8b82b0' }}>Data for</p>
            <p className="font-bold mt-0.5" style={{ color: '#e8e4ff' }}>{formatDisplayDate(data.date)}</p>
          </div>

          {/* Comparison bar */}
          {data.friend && (
            <div className="card">
              <p className="text-xs font-semibold mb-3" style={{ color: '#8b82b0' }}>⚖️ Head-to-Head</p>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold w-16 text-right" style={{ color: '#a78bfa' }}>{data.me.hours}h</span>
                <div className="flex-1 flex gap-1 h-3 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  {(() => {
                    const total = data.me.hours + data.friend.hours;
                    const myPct = total > 0 ? (data.me.hours / total) * 100 : 50;
                    return (
                      <>
                        <div style={{ width: `${myPct}%`, background: 'linear-gradient(90deg,#7c6aff,#a78bfa)', transition: 'width 0.5s' }} />
                        <div style={{ flex: 1, background: 'linear-gradient(90deg,#10b981,#34d399)' }} />
                      </>
                    );
                  })()}
                </div>
                <span className="text-xs font-bold w-16" style={{ color: '#10b981' }}>{data.friend.hours}h</span>
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-xs" style={{ color: '#a78bfa' }}>{data.me.name}</span>
                <span className="text-xs" style={{ color: '#10b981' }}>{data.friend.name}</span>
              </div>
              <p className="text-center text-xs mt-2 font-semibold" style={{ color: data.me.hours >= data.friend.hours ? '#a78bfa' : '#10b981' }}>
                {data.me.hours === data.friend.hours ? '🤝 Tie!' :
                  data.me.hours > data.friend.hours ? `${data.me.name} aage tha 🏆` : `${data.friend.name} aage tha 🏆`}
              </p>
            </div>
          )}

          {/* Two column layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <UserColumn data={data.me} colorAccent="#a78bfa" colorRgb="124,106,255" />
            <UserColumn data={data.friend} colorAccent="#10b981" colorRgb="16,185,129" />
          </div>
        </>
      )}

      {!data && !loading && !error && (
        <div className="card text-center py-12">
          <div className="text-4xl mb-3">🗓️</div>
          <p className="text-sm" style={{ color: '#8b82b0' }}>Koi date chuno aur data dekho</p>
          <p className="text-xs mt-1" style={{ color: '#4a4570' }}>Dono ka study log, notes, aur comparison yahan milega</p>
        </div>
      )}
    </div>
  );
}
