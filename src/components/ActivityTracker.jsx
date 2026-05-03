// Renamed from EpisodeTracker — now "Activity Tracker"
// Supports configurable count from settings (via props)

const STATUS = {
  completed: { cls: 'text-white', bg: 'linear-gradient(135deg,#22c55e,#16a34a)', label: '✓ Done', border: 'rgba(34,197,94,0.4)' },
  in_progress: { cls: 'text-white', bg: 'linear-gradient(135deg,#f59e0b,#d97706)', label: '⏳ Active', border: 'rgba(245,158,11,0.4)' },
  not_started: { cls: '', bg: 'rgba(255,255,255,0.05)', label: '○ Pending', border: 'rgba(255,255,255,0.08)' },
};

export default function ActivityTracker({ myProgress = {}, friendProgress = {}, myName, friendName, onToggle, activityCount = 9 }) {
  const myDone = Object.values(myProgress).filter(v => v === 'completed').length;
  const friendDone = Object.values(friendProgress).filter(v => v === 'completed').length;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold" style={{ color: '#e8e4ff' }}>📚 Aaj Ki Activities</h3>
        <div className="flex gap-3 text-xs" style={{ color: '#8b82b0' }}>
          <span style={{ color: '#a78bfa' }}>{myName}: {myDone}/{activityCount}</span>
          {friendName && <span style={{ color: '#10b981' }}>{friendName}: {friendDone}/{activityCount}</span>}
        </div>
      </div>

      {/* Progress bars */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div>
          <div className="flex justify-between text-xs mb-1" style={{ color: '#8b82b0' }}>
            <span>{myName}</span><span style={{ color: '#a78bfa' }}>{Math.round(myDone/activityCount*100)}%</span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
            <div className="h-2 rounded-full transition-all duration-700"
              style={{ width: `${Math.round(myDone/activityCount*100)}%`, background: 'linear-gradient(90deg,#7c6aff,#a78bfa)' }} />
          </div>
        </div>
        {friendName && (
          <div>
            <div className="flex justify-between text-xs mb-1" style={{ color: '#8b82b0' }}>
              <span>{friendName}</span><span style={{ color: '#10b981' }}>{Math.round(friendDone/activityCount*100)}%</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <div className="h-2 rounded-full transition-all duration-700"
                style={{ width: `${Math.round(friendDone/activityCount*100)}%`, background: 'linear-gradient(90deg,#10b981,#34d399)' }} />
            </div>
          </div>
        )}
      </div>

      {/* Activity rows */}
      <div className="grid grid-cols-2 gap-1.5 text-xs font-semibold text-center mb-2">
        <div style={{ color: '#a78bfa' }}>{myName || 'You'}</div>
        <div style={{ color: '#10b981' }}>{friendName || 'Friend'}</div>
      </div>
      {Array.from({ length: activityCount }, (_, i) => i + 1).map(act => {
        const myS = STATUS[myProgress[`ep${act}`] || 'not_started'];
        const frS = STATUS[friendProgress[`ep${act}`] || 'not_started'];
        return (
          <div key={act} className="grid gap-2 items-center mb-1.5" style={{ gridTemplateColumns: 'auto 1fr 1fr' }}>
            <span className="text-xs w-16" style={{ color: '#8b82b0' }}>Activity {act}</span>
            <button onClick={() => onToggle && onToggle(act)}
              className={`text-xs px-2 py-1.5 rounded-lg font-semibold transition-all ${myS.cls}`}
              style={{ background: myS.bg, border: `1px solid ${myS.border}` }}>
              {myS.label}
            </button>
            <div className={`text-xs px-2 py-1.5 rounded-lg font-semibold text-center ${frS.cls}`}
              style={{ background: frS.bg, border: `1px solid ${frS.border}` }}>
              {frS.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
