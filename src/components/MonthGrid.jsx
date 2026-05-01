const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAY_LABELS  = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

function pct(done, total) {
  if (!total) return 0;
  return Math.round((done / total) * 100);
}

function cellColor(p) {
  if (p === 0)   return { bg: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', text: '#4a4570' };
  if (p >= 80)   return { bg: 'rgba(34,197,94,0.18)',   border: '1px solid rgba(34,197,94,0.35)',   text: '#22c55e' };
  if (p >= 50)   return { bg: 'rgba(124,106,255,0.18)', border: '1px solid rgba(124,106,255,0.35)', text: '#a78bfa' };
  return           { bg: 'rgba(245,158,11,0.15)',        border: '1px solid rgba(245,158,11,0.3)',   text: '#f59e0b' };
}

export default function MonthGrid({ data, friendData, myName, friendName, year, month, onPrevMonth, onNextMonth }) {
  if (!data) return null;

  const today = new Date().toISOString().split('T')[0];
  const nowYear  = new Date().getFullYear();
  const nowMonth = new Date().getMonth() + 1;
  const isCurrentMonth = year === nowYear && month === nowMonth;
  const isPastMonth    = year < nowYear || (year === nowYear && month < nowMonth);

  // Build calendar grid — weeks starting Monday
  const firstDay = new Date(year, month - 1, 1);
  const startPad = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // Mon=0
  const daysInMonth = data.daysInMonth;
  const cells = [];
  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  // Month stats
  const myDays   = Object.values(data.summary);
  const myDaysWithData = myDays.filter(d => d.done > 0).length;
  const myAvgPct = myDays.length ? Math.round(myDays.reduce((s,d) => s + pct(d.done, d.total), 0) / myDays.length) : 0;

  const friendDays = friendData ? Object.values(friendData.summary) : [];
  const friendAvgPct = friendDays.length ? Math.round(friendDays.reduce((s,d) => s + pct(d.done, d.total), 0) / friendDays.length) : 0;

  const renderCalendar = (summary, accentColor, name) => (
    <div className="flex-1 min-w-0">
      {/* Name header */}
      <div className="flex items-center gap-2 mb-3">
        <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
          style={{ background: accentColor }}>{name?.[0]}</span>
        <span className="text-xs font-bold" style={{ color: '#e8e4ff' }}>{name}</span>
        <span className="text-xs px-2 py-0.5 rounded-full ml-auto"
          style={{ background: `${accentColor}22`, color: accentColor }}>
          avg {accentColor === '#10b981' ? friendAvgPct : myAvgPct}%
        </span>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 gap-0.5 mb-0.5">
        {DAY_LABELS.map(d => (
          <div key={d} className="text-center" style={{ fontSize: '9px', color: '#4a4570', fontWeight: 600, paddingBottom: 2 }}>{d}</div>
        ))}
      </div>

      {/* Cells */}
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((day, idx) => {
          if (!day) return <div key={`pad-${idx}`} />;
          const dateStr = `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
          const dayData = summary?.[dateStr];
          const p = pct(dayData?.done || 0, dayData?.total || 0);
          const col = cellColor(p);
          const isToday = dateStr === today;
          const isFuture = dateStr > today;

          return (
            <div key={day} className="rounded text-center relative"
              style={{
                background: isFuture ? 'rgba(255,255,255,0.02)' : col.bg,
                border: isToday ? `1px solid ${accentColor}` : (isFuture ? '1px solid rgba(255,255,255,0.04)' : col.border),
                padding: '3px 1px',
                boxShadow: isToday ? `0 0 6px ${accentColor}55` : 'none',
              }}>
              <div style={{ fontSize: '9px', color: isToday ? accentColor : isFuture ? '#2a2745' : '#6b6490', fontWeight: isToday ? 700 : 400, lineHeight: 1 }}>
                {day}
              </div>
              {!isFuture && dayData?.total > 0 && (
                <div style={{ fontSize: '8px', color: isFuture ? '#2a2745' : col.text, fontWeight: 600, lineHeight: 1.2, marginTop: 1 }}>
                  {p}%
                </div>
              )}
              {!isFuture && dayData?.total === 0 && (
                <div style={{ fontSize: '8px', color: '#2a2745', lineHeight: 1.2, marginTop: 1 }}>—</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="card space-y-4">
      {/* Month nav header */}
      <div className="flex items-center justify-between">
        <button onClick={onPrevMonth}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-sm transition"
          style={{ background: 'rgba(255,255,255,0.05)', color: '#8b82b0' }}>‹</button>
        <div className="text-center">
          <h3 className="font-bold" style={{ color: '#e8e4ff' }}>{MONTH_NAMES[month-1]} {year}</h3>
          {isPastMonth && (
            <span className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(245,158,11,0.12)', color: '#f59e0b' }}>📦 Archived Month</span>
          )}
          {isCurrentMonth && (
            <span className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(124,106,255,0.12)', color: '#a78bfa' }}>Current Month</span>
          )}
        </div>
        <button onClick={onNextMonth} disabled={isCurrentMonth}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-sm transition"
          style={{ background: isCurrentMonth ? 'transparent' : 'rgba(255,255,255,0.05)', color: isCurrentMonth ? '#2a2745' : '#8b82b0' }}>›</button>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs" style={{ color: '#6b6490' }}>
        {[
          { col: 'rgba(34,197,94,0.18)',   border: 'rgba(34,197,94,0.35)',   text: '≥80%' },
          { col: 'rgba(124,106,255,0.18)', border: 'rgba(124,106,255,0.35)', text: '50-79%' },
          { col: 'rgba(245,158,11,0.15)',  border: 'rgba(245,158,11,0.3)',   text: '1-49%' },
          { col: 'rgba(255,255,255,0.03)', border: 'rgba(255,255,255,0.05)', text: '0% / no slots' },
        ].map(l => (
          <span key={l.text} className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm inline-block" style={{ background: l.col, border: `1px solid ${l.border}` }} />
            {l.text}
          </span>
        ))}
      </div>

      {/* Dual calendar */}
      <div className="flex gap-6">
        {renderCalendar(data.summary, '#a78bfa', myName)}
        {friendData
          ? renderCalendar(friendData.summary, '#10b981', friendName)
          : (
            <div className="flex-1 flex items-center justify-center" style={{ color: '#4a4570', fontSize: 12 }}>
              👀 Friend not connected
            </div>
          )}
      </div>

      {/* Month summary bar */}
      <div className="grid grid-cols-2 gap-3 pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="rounded-xl p-3 text-center" style={{ background: 'rgba(124,106,255,0.08)', border: '1px solid rgba(124,106,255,0.15)' }}>
          <p className="text-lg font-extrabold" style={{ color: '#a78bfa' }}>{myDaysWithData} <span className="text-xs font-normal">days active</span></p>
          <p className="text-xs mt-0.5" style={{ color: '#6b6490' }}>{myName} · avg {myAvgPct}%</p>
        </div>
        {friendData && (
          <div className="rounded-xl p-3 text-center" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)' }}>
            <p className="text-lg font-extrabold" style={{ color: '#10b981' }}>
              {Object.values(friendData.summary).filter(d => d.done > 0).length} <span className="text-xs font-normal">days active</span>
            </p>
            <p className="text-xs mt-0.5" style={{ color: '#6b6490' }}>{friendName} · avg {friendAvgPct}%</p>
          </div>
        )}
      </div>
    </div>
  );
}
