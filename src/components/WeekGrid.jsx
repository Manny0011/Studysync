const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function WeekGrid({ slots = [], ticks = [], weekStart }) {
  const getDayDate = (i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d.toISOString().split('T')[0];
  };

  const isTicked = (slotId, dayIdx) => {
    const dateStr = getDayDate(dayIdx);
    return ticks.some(t => t.slotId?.toString() === slotId?.toString() && t.date?.startsWith(dateStr) && t.ticked);
  };

  const dayCompletion = (dayIdx) => {
    if (!slots.length) return 0;
    const done = slots.filter(s => isTicked(s._id, dayIdx)).length;
    return Math.round((done / slots.length) * 100);
  };

  const today = new Date().getDay();
  const todayIdx = today === 0 ? 6 : today - 1;

  return (
    <div className="card overflow-x-auto">
      <h3 className="text-sm font-bold mb-4" style={{ color: '#e8e4ff' }}>📆 Weekly View</h3>
      <table className="w-full text-xs" style={{ minWidth: '480px' }}>
        <thead>
          <tr>
            <th className="text-left pb-2 pr-3 font-medium" style={{ color: '#8b82b0', minWidth: '120px' }}>Task</th>
            {DAYS.map((d, i) => (
              <th key={d} className="pb-2 px-1 font-semibold text-center"
                style={{ color: i === todayIdx ? '#a78bfa' : '#4a4570', minWidth: '32px' }}>
                {d}
                {i === todayIdx && <div className="w-1 h-1 rounded-full mx-auto mt-0.5" style={{ background: '#7c6aff' }} />}
              </th>
            ))}
            <th className="pb-2 px-1 font-medium text-center" style={{ color: '#8b82b0' }}>%</th>
          </tr>
        </thead>
        <tbody>
          {slots.map(slot => (
            <tr key={slot._id} className="border-t" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
              <td className="py-2 pr-3 font-medium truncate max-w-[120px]" style={{ color: '#c4bce8' }}>{slot.label}</td>
              {DAYS.map((_, dayIdx) => {
                const ticked = isTicked(slot._id, dayIdx);
                return (
                  <td key={dayIdx} className="py-2 px-1 text-center">
                    <div className="w-5 h-5 rounded mx-auto flex items-center justify-center"
                      style={{ background: ticked ? 'linear-gradient(135deg,#22c55e,#16a34a)' : 'rgba(255,255,255,0.04)', border: ticked ? 'none' : '1px solid rgba(255,255,255,0.08)', boxShadow: ticked ? '0 0 6px rgba(34,197,94,0.3)' : 'none' }}>
                      {ticked && <span className="text-white font-bold" style={{ fontSize: '9px' }}>✓</span>}
                    </div>
                  </td>
                );
              })}
              <td className="py-2 px-1 text-center">
                {(() => {
                  const totalDone = DAYS.filter((_, i) => isTicked(slot._id, i)).length;
                  const pct = Math.round((totalDone / 7) * 100);
                  return <span style={{ color: pct >= 80 ? '#22c55e' : pct >= 40 ? '#f59e0b' : '#8b82b0' }}>{pct}%</span>;
                })()}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
            <td className="pt-2 pr-3 font-semibold text-xs" style={{ color: '#8b82b0' }}>Daily %</td>
            {DAYS.map((_, i) => {
              const pct = dayCompletion(i);
              return (
                <td key={i} className="pt-2 px-1 text-center font-bold text-xs"
                  style={{ color: pct >= 80 ? '#22c55e' : pct >= 40 ? '#f59e0b' : i === todayIdx ? '#a78bfa' : '#4a4570' }}>
                  {pct}%
                </td>
              );
            })}
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
