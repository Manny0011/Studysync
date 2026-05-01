import { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import useAuth from '../hooks/useAuth';
import StatCard from '../components/StatCard';
import StreakBadge from '../components/StreakBadge';
import WeeklyChart from '../components/WeeklyChart';
import GoalRing from '../components/GoalRing';
import ActivityTracker from '../components/ActivityTracker';
import ActivityFeed from '../components/ActivityFeed';
import CalendarView from '../components/CalendarView';

const MOTIVATIONS = [
  "Consistency beats perfection. Every. Single. Time. 💪",
  "The grind you put in today is the gap between you and everyone else tomorrow. 🚀",
  "You don't need motivation, you need discipline. Start before you feel ready. ⚡",
  "Success is just failure that hasn't happened yet — keep going. 🔥",
  "Small daily improvements lead to staggering long-term results. 📈",
  "Champions train. Legends grind. You already know which one you are. 🏆",
  "Your future self will thank you for the work you put in right now. 💎",
  "You are one good decision away from a completely different life. ✨",
  "Don't stop when you're tired. Stop when you're done. 🎯",
  "Bhai, aaj kaam kar — kal tujhe koi rok nahi sakta. 🌙",
  "Ek din mein pura nahi badlega — lekin ek din zaroor badlega. Keep going. 🌠",
  "Chhoti chhoti jeetein — inhi se bada sapna banta hai. 🏅",
  "Aaj ka effort, kal ki kaabiliyat. Never skip. Never quit. 💥",
  "Pressure makes diamonds. Embrace the hard days. 💫",
  "Bhai padh le — Netflix baad mein bhi chalega. 📚",
];

function NotesTooltip({ notes, topic }) {
  const [show, setShow] = useState(false);
  if (!notes) return <span className="text-sm font-medium" style={{ color: '#e8e4ff' }}>{topic}</span>;
  return (
    <div className="relative inline-block"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}>
      <span className="text-sm font-medium cursor-help border-b border-dashed"
        style={{ color: '#e8e4ff', borderColor: 'rgba(167,139,250,0.4)' }}>{topic}</span>
      {show && (
        <div className="absolute z-50 bottom-full left-0 mb-2 w-56 p-3 rounded-xl text-xs animate-fade-in"
          style={{ background: 'rgba(22,19,42,0.97)', border: '1px solid rgba(124,106,255,0.3)', backdropFilter: 'blur(20px)', color: '#c4bce8', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
          <p className="font-semibold mb-1" style={{ color: '#a78bfa' }}>📝 Note</p>
          {notes}
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [chart, setChart] = useState([]);
  const [feed, setFeed] = useState([]);
  const [timetable, setTimetable] = useState({ mySlots: [], myTicks: [], friendSlots: [], friendTicks: [] });
  const [goals, setGoals] = useState([]);
  const [newGoal, setNewGoal] = useState('');
  const [loading, setLoading] = useState(true);
  const [motivation] = useState(() => MOTIVATIONS[new Date().getDate() % MOTIVATIONS.length]);

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchGoals = useCallback(async () => {
    try {
      const { data } = await api.get('/goals');
      setGoals(data);
    } catch {}
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const [s, c, f, slots, ticks, fTT] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/dashboard/weekly-chart'),
        api.get('/dashboard/activity-feed'),
        api.get('/timetable/slots'),
        api.get(`/timetable/ticks?date=${today}`),
        api.get(`/timetable/friend?date=${today}`),
      ]);
      setStats(s.data);
      setChart(c.data);
      setFeed(f.data);
      setTimetable({
        mySlots: slots.data.filter(s => s.isFixed),
        myTicks: ticks.data,
        friendSlots: fTT.data?.slots || [],
        friendTicks: fTT.data?.ticks || [],
      });
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    fetchData();
    fetchGoals();
  }, [fetchData, fetchGoals]);

  const addGoal = async () => {
    if (!newGoal.trim()) return;
    try {
      const { data } = await api.post('/goals', {
        text: newGoal.trim(),
        date: new Date().toISOString().split('T')[0],
      });
      setGoals(prev => [data, ...prev]);
      setNewGoal('');
    } catch {}
  };

  const toggleGoal = async (id) => {
    try {
      const { data } = await api.patch(`/goals/${id}/toggle`);
      setGoals(prev => prev.map(g => g._id === id ? data : g));
    } catch {}
  };

  const deleteGoal = async (id, e) => {
    e.stopPropagation();
    try {
      await api.delete(`/goals/${id}`);
      setGoals(prev => prev.filter(g => g._id !== id));
    } catch {}
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-10 h-10 rounded-full border-2 animate-spin"
        style={{ borderColor: 'rgba(124,106,255,0.3)', borderTopColor: '#7c6aff' }} />
    </div>
  );

  const { myStats, friendStats } = stats || {};
  const myDone = timetable.myTicks.filter(t => t.ticked).length;
  const myTotal = timetable.mySlots.length;
  const myPct = myTotal > 0 ? Math.round((myDone / myTotal) * 100) : 0;
  const frDone = timetable.friendTicks.filter(t => t.ticked).length;
  const frTotal = timetable.friendSlots.length;
  const frPct = frTotal > 0 ? Math.round((frDone / frTotal) * 100) : 0;

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold gradient-text">Dashboard</h1>
          <p className="text-xs mt-0.5" style={{ color: '#8b82b0' }}>
            {currentTime.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          <p className="text-xs font-mono font-semibold" style={{ color: '#7c6aff' }}>
            🕐 {currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
          </p>
        </div>
        <button onClick={fetchData} className="btn-secondary text-sm px-3 py-1.5">🔄 Refresh</button>
      </div>

      {/* Motivation banner */}
      <div className="card-glow">
        <p className="text-sm font-medium text-center" style={{ color: '#c4bce8', lineHeight: 1.6 }}>
          ✨ {motivation}
        </p>
      </div>

      {/* Goals — now backed by MongoDB */}
      <div className="card">
        <h3 className="text-sm font-bold mb-3" style={{ color: '#e8e4ff' }}>💡 Aaj Karna Hai</h3>
        <div className="flex gap-2 mb-3">
          <input className="input flex-1" placeholder="Aaj ka goal ya koi idea likhо..."
            value={newGoal} onChange={e => setNewGoal(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addGoal()} />
          <button onClick={addGoal} className="btn-primary px-4">+</button>
        </div>
        {goals.length > 0 && (
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {goals.map(goal => (
              <div key={goal._id} onClick={() => toggleGoal(goal._id)}
                className="flex items-center gap-2 text-sm px-3 py-2 rounded-lg cursor-pointer transition-all"
                style={{ background: goal.done ? 'rgba(34,197,94,0.08)' : 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0"
                  style={{ background: goal.done ? '#22c55e' : 'rgba(255,255,255,0.08)', border: goal.done ? 'none' : '1px solid rgba(255,255,255,0.15)' }}>
                  {goal.done && <span className="text-white text-xs">✓</span>}
                </div>
                <span className="flex-1" style={{ color: goal.done ? '#8b82b0' : '#e8e4ff', textDecoration: goal.done ? 'line-through' : 'none' }}>
                  {goal.text}
                </span>
                <span className="text-xs flex-shrink-0" style={{ color: '#4a4570' }}>{goal.date}</span>
                <button onClick={(e) => deleteGoal(goal._id, e)}
                  className="text-xs flex-shrink-0 opacity-0 group-hover:opacity-100 transition ml-1"
                  style={{ color: '#ef4444' }}>✕</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Timetable preview */}
      <div className="card">
        <h3 className="text-sm font-bold mb-3" style={{ color: '#e8e4ff' }}>📅 Aaj Ka Timetable</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold" style={{ color: '#a78bfa' }}>{user?.name}</span>
              <span className="text-xs font-bold" style={{ color: myPct >= 80 ? '#22c55e' : myPct >= 40 ? '#f59e0b' : '#ef4444' }}>{myPct}%</span>
            </div>
            <div className="h-1.5 rounded-full mb-2 overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <div className="h-1.5 rounded-full transition-all" style={{ width: `${myPct}%`, background: 'linear-gradient(90deg,#7c6aff,#a78bfa)' }} />
            </div>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {timetable.mySlots.slice(0, 8).map(slot => {
                const ticked = timetable.myTicks.find(t => t.slotId?.toString() === slot._id?.toString())?.ticked;
                return (
                  <div key={slot._id} className="flex items-center gap-2 text-xs py-1">
                    <span style={{ color: ticked ? '#22c55e' : '#4a4570' }}>{ticked ? '✓' : '○'}</span>
                    <span style={{ color: ticked ? '#8b82b0' : '#c4bce8', textDecoration: ticked ? 'line-through' : 'none' }} className="truncate">{slot.label}</span>
                  </div>
                );
              })}
              {timetable.mySlots.length === 0 && <p className="text-xs" style={{ color: '#4a4570' }}>No slots yet — add in Settings ⚙️</p>}
            </div>
          </div>
          <div>
            {friendStats ? (
              <>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold" style={{ color: '#10b981' }}>{friendStats.name}</span>
                  <span className="text-xs font-bold" style={{ color: frPct >= 80 ? '#22c55e' : frPct >= 40 ? '#f59e0b' : '#ef4444' }}>{frPct}%</span>
                </div>
                <div className="h-1.5 rounded-full mb-2 overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <div className="h-1.5 rounded-full transition-all" style={{ width: `${frPct}%`, background: 'linear-gradient(90deg,#10b981,#34d399)' }} />
                </div>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {timetable.friendSlots.slice(0, 8).map(slot => {
                    const ticked = timetable.friendTicks.find(t => t.slotId?.toString() === slot._id?.toString())?.ticked;
                    return (
                      <div key={slot._id} className="flex items-center gap-2 text-xs py-1">
                        <span style={{ color: ticked ? '#10b981' : '#4a4570' }}>{ticked ? '✓' : '○'}</span>
                        <span style={{ color: ticked ? '#8b82b0' : '#c4bce8', textDecoration: ticked ? 'line-through' : 'none' }} className="truncate">{slot.label}</span>
                      </div>
                    );
                  })}
                  {timetable.friendSlots.length === 0 && <p className="text-xs" style={{ color: '#4a4570' }}>Friend hasn't added slots yet</p>}
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-xs text-center" style={{ color: '#4a4570' }}>👀 Waiting for friend...</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-3">
          <h2 className="font-bold flex items-center gap-2" style={{ color: '#e8e4ff' }}>
            <span className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm text-white"
              style={{ background: 'linear-gradient(135deg,#7c6aff,#5b4de8)' }}>{user?.name?.[0]}</span>
            {user?.name} <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(124,106,255,0.15)', color: '#a78bfa' }}>You</span>
          </h2>
          <StreakBadge current={myStats?.currentStreak} longest={myStats?.longestStreak} loggedToday={myStats?.loggedToday} />
          <div className="grid grid-cols-2 gap-2">
            <StatCard label="Today's Hours" value={`${myStats?.todayHours || 0}h`} icon="⏱️" accent="#7c6aff" />
            <StatCard label="Week Hours" value={`${myStats?.weekHours || 0}h`} icon="📅" accent="#7c6aff" />
            <StatCard label="Week Topics" value={myStats?.weekTopics || 0} icon="📌" accent="#7c6aff" />
            <StatCard label="All Time" value={`${myStats?.allTimeHours || 0}h`} icon="🎯" accent="#7c6aff" />
          </div>
          <div className="card">
            <p className="text-xs font-semibold mb-3" style={{ color: '#8b82b0' }}>Goal Progress</p>
            <div className="flex justify-around">
              <GoalRing label="Daily" percent={myStats?.dailyCompletion || 0} color="#7c6aff" />
              <GoalRing label="Weekly" percent={myStats?.weeklyCompletion || 0} color="#7c6aff" />
            </div>
          </div>
          {myStats?.todayLogs?.length > 0 && (
            <div className="card">
              <p className="text-xs font-semibold mb-2" style={{ color: '#8b82b0' }}>Today's Logs</p>
              {myStats.todayLogs.map(l => (
                <div key={l._id} className="flex justify-between items-start text-sm py-1.5 border-b last:border-0"
                  style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                  <NotesTooltip notes={l.note} topic={l.topic} />
                  <span className="text-xs ml-2 flex-shrink-0" style={{ color: '#4a4570' }}>{l.hours}h</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3">
          {friendStats ? (
            <>
              <h2 className="font-bold flex items-center gap-2" style={{ color: '#e8e4ff' }}>
                <span className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm text-white"
                  style={{ background: 'linear-gradient(135deg,#10b981,#059669)' }}>{friendStats?.name?.[0]}</span>
                {friendStats?.name}
                {friendStats?.currentStreak > myStats?.currentStreak && (
                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}>Ahead 🔥</span>
                )}
              </h2>
              <StreakBadge current={friendStats?.currentStreak} longest={friendStats?.longestStreak} loggedToday={friendStats?.loggedToday} isFriend />
              <div className="grid grid-cols-2 gap-2">
                <StatCard label="Today's Hours" value={`${friendStats?.todayHours || 0}h`} icon="⏱️" accent="#10b981" />
                <StatCard label="Week Hours" value={`${friendStats?.weekHours || 0}h`} icon="📅" accent="#10b981" />
                <StatCard label="Week Topics" value={friendStats?.weekTopics || 0} icon="📌" accent="#10b981" />
                <StatCard label="All Time" value={`${friendStats?.allTimeHours || 0}h`} icon="🎯" accent="#10b981" />
              </div>
              <div className="card">
                <p className="text-xs font-semibold mb-3" style={{ color: '#8b82b0' }}>Goal Progress</p>
                <div className="flex justify-around">
                  <GoalRing label="Daily" percent={friendStats?.dailyCompletion || 0} color="#10b981" />
                  <GoalRing label="Weekly" percent={friendStats?.weeklyCompletion || 0} color="#10b981" />
                </div>
              </div>
            </>
          ) : (
            <div className="card text-center py-8">
              <div className="text-3xl mb-2">👀</div>
              <p className="text-sm" style={{ color: '#8b82b0' }}>Waiting for your friend to join...</p>
            </div>
          )}
        </div>
      </div>

      <WeeklyChart data={chart} myName={user?.name} friendName={friendStats?.name} />
      <CalendarView />
      <ActivityTracker
        myProgress={myStats?.episodeProgress}
        friendProgress={friendStats?.episodeProgress}
        myName={user?.name}
        friendName={friendStats?.name}
        activityCount={myStats?.activityCount || 9}
      />
      <ActivityFeed logs={feed} />
    </div>
  );
}
