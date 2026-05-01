const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function WeeklyChart({ data = [], myName, friendName }) {
  const maxH = Math.max(...data.flatMap(d => [d.myHours || 0, d.friendHours || 0]), 1);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold" style={{ color: '#e8e4ff' }}>📈 Weekly Chart</h3>
        <div className="flex gap-3 text-xs">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: '#7c6aff' }} />{myName || 'You'}</span>
          {friendName && <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: '#10b981' }} />{friendName}</span>}
        </div>
      </div>
      <div className="flex items-end gap-2 h-32">
        {DAYS.map((day, i) => {
          const d = data[i] || {};
          const myH = ((d.myHours || 0) / maxH) * 100;
          const frH = ((d.friendHours || 0) / maxH) * 100;
          return (
            <div key={day} className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full flex gap-0.5 items-end" style={{ height: '96px' }}>
                <div className="flex-1 rounded-t-md transition-all duration-700"
                  style={{ height: `${myH}%`, background: 'linear-gradient(to top, #5b4de8, #a78bfa)', minHeight: myH > 0 ? '4px' : '0',
                    boxShadow: myH > 0 ? '0 0 8px rgba(124,106,255,0.4)' : 'none' }} />
                {friendName && (
                  <div className="flex-1 rounded-t-md transition-all duration-700"
                    style={{ height: `${frH}%`, background: 'linear-gradient(to top, #059669, #34d399)', minHeight: frH > 0 ? '4px' : '0',
                      boxShadow: frH > 0 ? '0 0 8px rgba(16,185,129,0.4)' : 'none' }} />
                )}
              </div>
              <span className="text-xs" style={{ color: '#4a4570' }}>{day}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
