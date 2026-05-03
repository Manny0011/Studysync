export default function ActivityFeed({ logs = [] }) {
  if (!logs.length) return (
    <div className="card text-center py-8">
      <div className="text-3xl mb-2">📭</div>
      <p className="text-sm" style={{ color: '#8b82b0' }}>No recent activity</p>
    </div>
  );
  return (
    <div className="card">
      <h3 className="text-sm font-bold mb-4" style={{ color: '#e8e4ff' }}>⚡ Recent Activity</h3>
      <div className="space-y-2">
        {logs.slice(0, 8).map((log, i) => (
          <div key={i} className="flex items-center gap-3 py-2 border-b last:border-0" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{ background: log.isMe ? 'rgba(124,106,255,0.2)' : 'rgba(16,185,129,0.2)', color: log.isMe ? '#a78bfa' : '#34d399' }}>
              {log.userName?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: '#e8e4ff' }}>
                <span style={{ color: log.isMe ? '#a78bfa' : '#34d399' }}>{log.userName}</span> — {log.topic}
              </p>
              <p className="text-xs" style={{ color: '#4a4570' }}>{log.hours}h · {log.timeAgo}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
