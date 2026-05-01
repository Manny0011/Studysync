export default function GoalRing({ label, percent, color = '#7c6aff' }) {
  const r = 32;
  const circ = 2 * Math.PI * r;
  const offset = circ - (percent / 100) * circ;
  const isGood = percent >= 80;
  const isMid = percent >= 40;
  const ringColor = isGood ? '#22c55e' : isMid ? '#f59e0b' : color;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-20 h-20">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="7" />
          <circle cx="40" cy="40" r={r} fill="none" stroke={ringColor} strokeWidth="7"
            strokeDasharray={circ} strokeDashoffset={offset}
            strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.8s ease', filter: `drop-shadow(0 0 6px ${ringColor}80)` }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-extrabold" style={{ color: ringColor }}>{percent}%</span>
        </div>
      </div>
      <span className="text-xs font-medium" style={{ color: '#8b82b0' }}>{label}</span>
    </div>
  );
}
