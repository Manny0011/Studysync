export default function StreakBadge({ current, longest, loggedToday, isFriend }) {
  const color = isFriend ? '#10b981' : '#7c6aff';
  const glow = isFriend ? 'rgba(16,185,129,0.3)' : 'rgba(124,106,255,0.3)';
  return (
    <div className="card" style={{ background: `linear-gradient(135deg, ${color}12, ${color}04)`, border: `1px solid ${color}22` }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
            style={{ background: `${color}20`, boxShadow: `0 0 16px ${glow}` }}>
            {current > 0 ? '🔥' : '💤'}
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold" style={{ color }}>{current}</span>
              <span className="text-sm" style={{ color: '#8b82b0' }}>day streak</span>
            </div>
            <p className="text-xs" style={{ color: '#8b82b0' }}>Longest: {longest} days</p>
          </div>
        </div>
        <div className={`badge ${loggedToday ? 'tag-fresh' : 'tag-default'}`}>
          {loggedToday ? '✓ Logged' : '○ Pending'}
        </div>
      </div>
    </div>
  );
}
