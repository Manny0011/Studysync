// PDF Export — frontend-only using print styles
// This component generates a printable HTML report
import { useState, useEffect } from 'react';
import api from '../api/axios';
import useAuth from '../hooks/useAuth';

export default function ExportPDF() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      api.get('/logs'),
    ]).then(([s, l]) => {
      setStats(s.data);
      setLogs(l.data);
    }).finally(() => setLoading(false));
  }, []);

  const handleExport = () => {
    setGenerating(true);
    const my = stats?.myStats;
    const friend = stats?.friendStats;
    
    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>StudySync Report — ${user?.name}</title>
<style>
  body { font-family: -apple-system, sans-serif; padding: 40px; color: #111; max-width: 800px; margin: 0 auto; }
  h1 { font-size: 28px; color: #7c6aff; margin-bottom: 4px; }
  h2 { font-size: 16px; color: #555; border-bottom: 2px solid #7c6aff; padding-bottom: 6px; margin-top: 30px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 16px 0; }
  .stat { background: #f8f7ff; border-radius: 10px; padding: 14px; text-align: center; }
  .stat-val { font-size: 28px; font-weight: 800; color: #7c6aff; }
  .stat-label { font-size: 11px; color: #888; margin-top: 2px; text-transform: uppercase; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
  th { text-align: left; padding: 8px 10px; background: #f8f7ff; color: #555; font-weight: 600; }
  td { padding: 7px 10px; border-bottom: 1px solid #eee; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 20px; font-size: 11px; font-weight: 600; }
  .purple { background: #ede9ff; color: #7c6aff; }
  .green { background: #d1fae5; color: #059669; }
  @media print { body { padding: 20px; } }
</style>
</head>
<body>
<h1>📊 StudySync Report</h1>
<p style="color:#888;font-size:13px">Generated: ${new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}</p>

<h2>My Stats — ${user?.name}</h2>
<div class="grid">
  <div class="stat"><div class="stat-val">${my?.allTimeHours || 0}h</div><div class="stat-label">All Time Hours</div></div>
  <div class="stat"><div class="stat-val">${my?.currentStreak || 0}🔥</div><div class="stat-label">Current Streak</div></div>
  <div class="stat"><div class="stat-val">${my?.weekHours || 0}h</div><div class="stat-label">This Week</div></div>
  <div class="stat"><div class="stat-val">${my?.longestStreak || 0}</div><div class="stat-label">Longest Streak</div></div>
</div>

${friend ? `<h2>Friend Stats — ${friend.name}</h2>
<div class="grid">
  <div class="stat"><div class="stat-val" style="color:#10b981">${friend.allTimeHours || 0}h</div><div class="stat-label">All Time Hours</div></div>
  <div class="stat"><div class="stat-val" style="color:#10b981">${friend.currentStreak || 0}🔥</div><div class="stat-label">Current Streak</div></div>
</div>` : ''}

<h2>Study Logs (Recent ${Math.min(logs.length, 50)})</h2>
<table>
<thead><tr><th>Date</th><th>Topic</th><th>Hours</th><th>Activity</th><th>Note</th></tr></thead>
<tbody>
${logs.slice(0, 50).map(l => `
<tr>
  <td>${new Date(l.date).toLocaleDateString('en-IN')}</td>
  <td><strong>${l.topic}</strong></td>
  <td>${l.hours}h</td>
  <td>${l.episodeNo ? `Activity ${l.episodeNo}` : '—'}</td>
  <td style="color:#666;font-size:12px">${l.note || '—'}</td>
</tr>`).join('')}
</tbody>
</table>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `StudySync_Report_${user?.name}_${new Date().toISOString().split('T')[0]}.html`;
    a.click();
    URL.revokeObjectURL(url);
    setGenerating(false);
  };

  if (loading) return null;

  return (
    <button onClick={handleExport} disabled={generating} className="btn-secondary">
      {generating ? '⏳ Generating...' : '📄 Export PDF'}
    </button>
  );
}
