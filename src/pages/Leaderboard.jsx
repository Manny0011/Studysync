import { useEffect, useState } from 'react';
import api from '../api/axios';
import useAuth from '../hooks/useAuth';

const CatCard = ({ label, myVal, friendVal, myName, friendName, unit = '' }) => {
  const myWin = myVal > friendVal;
  const tie = myVal === friendVal;
  return (
    <div className="card">
      <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#8b82b0' }}>{label}</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 rounded-xl text-center transition"
          style={{ background: myWin || tie ? 'rgba(124,106,255,0.12)' : 'rgba(255,255,255,0.03)', border: myWin || tie ? '1px solid rgba(124,106,255,0.25)' : '1px solid rgba(255,255,255,0.06)' }}>
          <div className="text-2xl font-extrabold" style={{ color: '#a78bfa' }}>{myVal}{unit}</div>
          <div className="text-xs mt-0.5" style={{ color: '#8b82b0' }}>{myName}</div>
          {(myWin || tie) && <div className="text-lg mt-1">🏆</div>}
        </div>
        <div className="p-3 rounded-xl text-center transition"
          style={{ background: !myWin || tie ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.03)', border: !myWin || tie ? '1px solid rgba(16,185,129,0.25)' : '1px solid rgba(255,255,255,0.06)' }}>
          <div className="text-2xl font-extrabold" style={{ color: '#10b981' }}>{friendVal}{unit}</div>
          <div className="text-xs mt-0.5" style={{ color: '#8b82b0' }}>{friendName}</div>
          {(!myWin || tie) && <div className="text-lg mt-1">🏆</div>}
        </div>
      </div>
    </div>
  );
};

export default function Leaderboard() {
  const { user } = useAuth();
  const [current, setCurrent] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/leaderboard/current'),
      api.get('/dashboard/leaderboard/history'),
    ]).then(([c, h]) => {
      setCurrent(c.data);
      setHistory(h.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="w-10 h-10 rounded-full border-2 animate-spin" style={{ borderColor: 'rgba(124,106,255,0.3)', borderTopColor: '#7c6aff' }} /></div>;

  if (!current) return (
    <div className="text-center py-20" style={{ color: '#8b82b0' }}>
      <div className="text-4xl mb-3">👀</div>
      <p>Waiting for your friend to join...</p>
    </div>
  );

  const myAhead = current.me.score > current.friend.score;
  const tied = current.me.score === current.friend.score;
  const diff = Math.abs(current.me.score - current.friend.score).toFixed(1);

  return (
    <div className="space-y-5 max-w-lg mx-auto animate-slide-up">
      <h1 className="text-2xl font-extrabold gradient-text">Leaderboard 🏆</h1>
      <p className="text-xs" style={{ color: '#4a4570' }}>Resets every 2 months (manually) · {current.weekId}</p>

      {/* Overall score */}
      <div className="card-glow text-center">
        <p className="text-xs uppercase tracking-widest font-semibold mb-3" style={{ color: '#8b82b0' }}>Overall Score</p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-5xl font-extrabold mb-1" style={{ color: '#a78bfa' }}>{current.me.score}</div>
            <div className="text-sm" style={{ color: '#8b82b0' }}>{user?.name}</div>
          </div>
          <div>
            <div className="text-5xl font-extrabold mb-1" style={{ color: '#10b981' }}>{current.friend.score}</div>
            <div className="text-sm" style={{ color: '#8b82b0' }}>{current.friend.name}</div>
          </div>
        </div>
        <div className="mt-4 px-4 py-2 rounded-xl inline-block"
          style={{ background: myAhead ? 'rgba(124,106,255,0.15)' : tied ? 'rgba(255,255,255,0.06)' : 'rgba(16,185,129,0.15)',
            color: myAhead ? '#a78bfa' : tied ? '#8b82b0' : '#10b981' }}>
          <p className="text-sm font-bold">
            {tied ? "It's a tie! 🤝" : myAhead ? `You're ahead by ${diff} pts 🚀` : `${current.friend.name} is ahead by ${diff} pts`}
          </p>
        </div>
        <p className="text-xs mt-2" style={{ color: '#4a4570' }}>Score = (hours × 2) + (topics × 1) + (streak × 0.5)</p>
      </div>

      <CatCard label="Weekly Hours" myVal={current.me.hours} friendVal={current.friend.hours} myName={user?.name} friendName={current.friend.name} unit="h" />
      <CatCard label="Weekly Topics" myVal={current.me.topics} friendVal={current.friend.topics} myName={user?.name} friendName={current.friend.name} />
      <CatCard label="Current Streak" myVal={current.me.streak} friendVal={current.friend.streak} myName={user?.name} friendName={current.friend.name} unit=" 🔥" />

      {history.length > 0 && (
        <div className="card">
          <h3 className="font-bold mb-3" style={{ color: '#e8e4ff' }}>Past History</h3>
          <div className="space-y-2">
            {history.map(h => (
              <div key={h.weekId} className="flex justify-between items-center text-sm py-2 border-b last:border-0" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                <span style={{ color: '#8b82b0' }}>{h.weekId}</span>
                <span className="font-semibold" style={{ color: '#e8e4ff' }}>{h.user1Score} vs {h.user2Score}</span>
                <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                  style={h.winnerId?.toString() === user?._id?.toString()
                    ? { background: 'rgba(124,106,255,0.15)', color: '#a78bfa' }
                    : !h.winnerId ? { background: 'rgba(255,255,255,0.06)', color: '#8b82b0' }
                    : { background: 'rgba(16,185,129,0.15)', color: '#10b981' }}>
                  {!h.winnerId ? 'Tie' : h.winnerId?.toString() === user?._id?.toString() ? 'You won 🏆' : `${current.friend.name} won`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
