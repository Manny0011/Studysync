import { useState, useEffect } from 'react';
import api from '../api/axios';

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay(); // 0=Sun
}

export default function CalendarView() {
  const today = new Date();
  const [viewDate, setViewDate] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [logs, setLogs] = useState({}); // { 'YYYY-MM-DD': { hours, topics } }
  const [selectedDay, setSelectedDay] = useState(null);
  const [dayLogs, setDayLogs] = useState([]);
  const [loadingDay, setLoadingDay] = useState(false);

  useEffect(() => {
    // Fetch logs summary for the month
    const { year, month } = viewDate;
    const startDate = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const endDate = `${year}-${String(month + 1).padStart(2, '0')}-${getDaysInMonth(year, month)}`;
    api.get(`/dashboard/calendar?startDate=${startDate}&endDate=${endDate}`)
      .then(r => setLogs(r.data || {}))
      .catch(() => {
        // Fallback: fetch from weekly chart or empty
        setLogs({});
      });
  }, [viewDate]);

  const selectDay = async (dateStr) => {
    setSelectedDay(dateStr);
    setLoadingDay(true);
    try {
      const { data } = await api.get(`/logs?date=${dateStr}`);
      setDayLogs(Array.isArray(data) ? data : data.logs || []);
    } catch {
      setDayLogs([]);
    } finally {
      setLoadingDay(false);
    }
  };

  const prevMonth = () => {
    setViewDate(v => {
      if (v.month === 0) return { year: v.year - 1, month: 11 };
      return { year: v.year, month: v.month - 1 };
    });
    setSelectedDay(null);
  };

  const nextMonth = () => {
    const now = new Date();
    setViewDate(v => {
      // Don't go past current month
      if (v.year === now.getFullYear() && v.month === now.getMonth()) return v;
      if (v.month === 11) return { year: v.year + 1, month: 0 };
      return { year: v.year, month: v.month + 1 };
    });
    setSelectedDay(null);
  };

  const { year, month } = viewDate;
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const monthName = new Date(year, month, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  const todayStr = today.toISOString().split('T')[0];
  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();

  const days = [];
  // Empty cells before first day
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  return (
    <div className="card space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold" style={{ color: '#e8e4ff' }}>📆 Study Calendar</h3>
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="text-xs px-2 py-1 rounded-lg"
            style={{ background: 'rgba(255,255,255,0.05)', color: '#8b82b0' }}>‹</button>
          <span className="text-xs font-semibold" style={{ color: '#a78bfa' }}>{monthName}</span>
          <button onClick={nextMonth} className="text-xs px-2 py-1 rounded-lg"
            disabled={isCurrentMonth}
            style={{ background: isCurrentMonth ? 'transparent' : 'rgba(255,255,255,0.05)', color: isCurrentMonth ? '#2a2550' : '#8b82b0' }}>›</button>
        </div>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 gap-1">
        {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
          <div key={d} className="text-center text-xs font-semibold" style={{ color: '#4a4570' }}>{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((d, i) => {
          if (!d) return <div key={`empty-${i}`} />;
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const log = logs[dateStr];
          const isToday = dateStr === todayStr;
          const isFuture = dateStr > todayStr;
          const isSelected = selectedDay === dateStr;
          const hasStudied = log && log.hours > 0;

          return (
            <button
              key={d}
              onClick={() => !isFuture && selectDay(dateStr)}
              disabled={isFuture}
              className="relative flex flex-col items-center justify-center rounded-lg aspect-square text-xs font-medium transition-all"
              style={{
                background: isSelected
                  ? 'rgba(124,106,255,0.3)'
                  : isToday
                  ? 'rgba(124,106,255,0.12)'
                  : hasStudied
                  ? 'rgba(34,197,94,0.08)'
                  : 'rgba(255,255,255,0.02)',
                border: isSelected
                  ? '1px solid rgba(124,106,255,0.6)'
                  : isToday
                  ? '1px solid rgba(124,106,255,0.35)'
                  : hasStudied
                  ? '1px solid rgba(34,197,94,0.2)'
                  : '1px solid transparent',
                color: isFuture ? '#2a2550' : isToday ? '#a78bfa' : '#c4bce8',
                cursor: isFuture ? 'default' : 'pointer',
              }}>
              <span>{d}</span>
              {hasStudied && (
                <span className="text-xs leading-none" style={{ color: '#22c55e', fontSize: '8px' }}>
                  {log.hours}h
                </span>
              )}
              {isToday && (
                <div className="absolute bottom-0.5 w-1 h-1 rounded-full" style={{ background: '#a78bfa' }} />
              )}
            </button>
          );
        })}
      </div>

      {/* Selected day logs */}
      {selectedDay && (
        <div className="pt-2 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <p className="text-xs font-semibold mb-2" style={{ color: '#8b82b0' }}>
            📋 {new Date(selectedDay + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          {loadingDay ? (
            <div className="flex justify-center py-2">
              <div className="w-4 h-4 rounded-full border-2 animate-spin" style={{ borderColor: 'rgba(124,106,255,0.3)', borderTopColor: '#7c6aff' }} />
            </div>
          ) : dayLogs.length > 0 ? (
            <div className="space-y-1.5 max-h-32 overflow-y-auto">
              {dayLogs.map((log, i) => (
                <div key={log._id || i} className="flex justify-between items-center px-2 py-1.5 rounded-lg"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <span className="text-xs truncate" style={{ color: '#c4bce8' }}>{log.topic || log.subject}</span>
                  <div className="flex gap-2 ml-2 flex-shrink-0">
                    {log.hours && <span className="text-xs" style={{ color: '#a78bfa' }}>{log.hours}h</span>}
                    {log.topics && <span className="text-xs" style={{ color: '#10b981' }}>{log.topics} topics</span>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-center py-2" style={{ color: '#4a4570' }}>
              {selectedDay > todayStr ? '🔮 Future date' : '📭 Koi log nahi iss din'}
            </p>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs" style={{ color: '#4a4570' }}>
        <div className="flex items-center gap-1">
          <div className="w-2.5 h-2.5 rounded" style={{ background: 'rgba(34,197,94,0.2)', border: '1px solid rgba(34,197,94,0.3)' }} />
          Studied
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2.5 h-2.5 rounded" style={{ background: 'rgba(124,106,255,0.15)', border: '1px solid rgba(124,106,255,0.4)' }} />
          Today
        </div>
      </div>
    </div>
  );
}
