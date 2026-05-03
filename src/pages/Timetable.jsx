import { useState, useEffect } from 'react';
import api from '../api/axios';
import useAuth from '../hooks/useAuth';
import TimetableRow from '../components/TimetableRow';
import WeekGrid from '../components/WeekGrid';
import MonthGrid from '../components/MonthGrid';

const todayStr = new Date().toISOString().split('T')[0];

export default function Timetable() {
  const { user } = useAuth();
  const [slots, setSlots] = useState([]);
  const [ticks, setTicks] = useState([]);
  const [friendData, setFriendData] = useState(null);
  const [weekData, setWeekData] = useState(null);
  const [monthData, setMonthData] = useState(null);
  const [friendMonthData, setFriendMonthData] = useState(null);
  const [view, setView] = useState('today');
  const [extraTask, setExtraTask] = useState('');
  const [loading, setLoading] = useState(true);

  // Month navigation state
  const now = new Date();
  const [monthYear, setMonthYear] = useState(now.getFullYear());
  const [monthNum, setMonthNum]   = useState(now.getMonth() + 1);

  const fetchAll = async () => {
    try {
      const [s, t, f, w] = await Promise.all([
        api.get('/timetable/slots'),
        api.get(`/timetable/ticks?date=${todayStr}`),
        api.get(`/timetable/friend?date=${todayStr}`),
        api.get('/timetable/week'),
      ]);
      setSlots(s.data);
      setTicks(t.data);
      setFriendData(f.data);
      setWeekData(w.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchMonth = async (y, m) => {
    try {
      const [md, fmd] = await Promise.all([
        api.get(`/timetable/month?year=${y}&month=${m}`),
        api.get(`/timetable/month/friend?year=${y}&month=${m}`),
      ]);
      setMonthData(md.data);
      setFriendMonthData(fmd.data?.slots?.length > 0 ? fmd.data : null);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    if (view === 'month') fetchMonth(monthYear, monthNum);
  }, [view, monthYear, monthNum]);

  const handlePrevMonth = () => {
    if (monthNum === 1) { setMonthYear(y => y - 1); setMonthNum(12); }
    else setMonthNum(m => m - 1);
  };

  const handleNextMonth = () => {
    const curYear  = new Date().getFullYear();
    const curMonth = new Date().getMonth() + 1;
    if (monthYear === curYear && monthNum === curMonth) return;
    if (monthNum === 12) { setMonthYear(y => y + 1); setMonthNum(1); }
    else setMonthNum(m => m + 1);
  };

  const toggleTick = async (slotId) => {
    const existing = ticks.find(t => t.slotId?.toString() === slotId?.toString());
    const newTicked = !existing?.ticked;
    try {
      const { data } = await api.post('/timetable/ticks', { slotId, date: todayStr, ticked: newTicked });
      setTicks(prev => {
        const idx = prev.findIndex(t => t.slotId?.toString() === slotId?.toString());
        if (idx >= 0) { const arr = [...prev]; arr[idx] = data; return arr; }
        return [...prev, data];
      });
    } catch (err) { console.error(err); }
  };

  const addExtraTask = async () => {
    if (!extraTask.trim()) return;
    try {
      await api.post('/timetable/slots', {
        startTime: '00:00', endTime: '00:00',
        label: extraTask.trim(), isFixed: false, forDate: todayStr, order: 999,
      });
      setExtraTask('');
      fetchAll();
    } catch (err) { console.error(err); }
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-10 h-10 rounded-full border-2 animate-spin" style={{ borderColor: 'rgba(124,106,255,0.3)', borderTopColor: '#7c6aff' }} />
    </div>
  );

  const fixedSlots = slots.filter(s => s.isFixed);
  const extraSlots = slots.filter(s => !s.isFixed);
  const done = ticks.filter(t => t.ticked).length;
  const total = slots.length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const views = ['today', 'week', 'month', 'friend'];

  // Friend name
  const friendName = friendData?.slots?.length > 0
    ? (friendMonthData?.slots?.[0]?.userId?.name || 'Friend')
    : 'Friend';

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold gradient-text">Timetable 📅</h1>
        <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)' }}>
          {views.map(v => (
            <button key={v} onClick={() => setView(v)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all capitalize"
              style={view === v
                ? { background: 'linear-gradient(135deg,#7c6aff,#5b4de8)', color: 'white', boxShadow: '0 2px 8px rgba(124,106,255,0.4)' }
                : { color: '#8b82b0' }}>
              {v === 'friend' ? "Friend's" : v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {view === 'today' && (
        <>
          {/* Progress */}
          <div className="card">
            <div className="flex justify-between text-sm font-semibold mb-2" style={{ color: '#e8e4ff' }}>
              <span>{done} / {total} tasks done</span>
              <span style={{ color: pct >= 80 ? '#22c55e' : pct >= 40 ? '#f59e0b' : '#ef4444' }}>{pct}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <div className="h-2.5 rounded-full transition-all duration-700"
                style={{ width: `${pct}%`,
                  background: pct >= 80 ? 'linear-gradient(90deg,#22c55e,#16a34a)' : pct >= 40 ? 'linear-gradient(90deg,#f59e0b,#d97706)' : 'linear-gradient(90deg,#ef4444,#dc2626)',
                  boxShadow: `0 0 10px ${pct >= 80 ? 'rgba(34,197,94,0.4)' : pct >= 40 ? 'rgba(245,158,11,0.4)' : 'rgba(239,68,68,0.4)'}` }} />
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-widest px-1" style={{ color: '#4a4570' }}>Fixed Schedule</p>
            {fixedSlots.length === 0 && (
              <div className="card text-sm" style={{ color: '#8b82b0' }}>No fixed slots yet. Add in Settings ⚙️</div>
            )}
            {fixedSlots.map(slot => (
              <TimetableRow key={slot._id} slot={slot}
                ticked={ticks.find(t => t.slotId?.toString() === slot._id?.toString())?.ticked || false}
                onToggle={toggleTick} />
            ))}
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-widest px-1" style={{ color: '#4a4570' }}>Extra Tasks (Today)</p>
            <div className="flex gap-2">
              <input className="input" placeholder="Add a one-off task..."
                value={extraTask} onChange={e => setExtraTask(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addExtraTask()} />
              <button onClick={addExtraTask} className="btn-primary px-4">+</button>
            </div>
            {extraSlots.map(slot => (
              <TimetableRow key={slot._id} slot={slot}
                ticked={ticks.find(t => t.slotId?.toString() === slot._id?.toString())?.ticked || false}
                onToggle={toggleTick} />
            ))}
          </div>
        </>
      )}

      {view === 'week' && weekData && <WeekGrid slots={weekData.slots} ticks={weekData.ticks} weekStart={weekData.weekStart} />}

      {view === 'month' && (
        <MonthGrid
          data={monthData}
          friendData={friendMonthData}
          myName={user?.name}
          friendName={friendName}
          year={monthYear}
          month={monthNum}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
        />
      )}

      {view === 'friend' && (
        <div className="space-y-1.5">
          <p className="text-xs px-1 mb-2" style={{ color: '#8b82b0' }}>👀 Friend's timetable (read-only)</p>
          {friendData?.slots?.length === 0 && (
            <div className="card text-sm" style={{ color: '#8b82b0' }}>Friend hasn't set up their timetable yet.</div>
          )}
          {friendData?.slots?.map(slot => (
            <TimetableRow key={slot._id} slot={slot}
              ticked={friendData.ticks?.find(t => t.slotId?.toString() === slot._id?.toString())?.ticked || false}
              readOnly />
          ))}
        </div>
      )}
    </div>
  );
}

