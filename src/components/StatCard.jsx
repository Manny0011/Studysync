export default function StatCard({ label, value, icon, color = 'text-primary', accent }) {
  return (
    <div className="card group cursor-default transition-all duration-200 hover:scale-[1.02]"
      style={{ background: accent ? `linear-gradient(135deg, ${accent}15, ${accent}05)` : 'rgba(255,255,255,0.05)',
        border: accent ? `1px solid ${accent}25` : '1px solid rgba(255,255,255,0.08)' }}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium mb-1" style={{ color: '#8b82b0' }}>{label}</p>
          <p className="text-2xl font-extrabold" style={{ color: accent || '#e8e4ff' }}>{value}</p>
        </div>
        <span className="text-xl opacity-80">{icon}</span>
      </div>
    </div>
  );
}
