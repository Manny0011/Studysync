import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import api from '../api/axios';
import { getSocket } from '../api/socket';

const navItems = [
  { to: '/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/log', icon: '📝', label: 'Log Study' },
  { to: '/timetable', icon: '📅', label: 'Timetable' },
  { to: '/chat', icon: '💬', label: 'Chat' },
  { to: '/leaderboard', icon: '🏆', label: 'Leaderboard' },
  { to: '/learn', icon: '🧠', label: 'Kya Seekha' },
  { to: '/past', icon: '🗓️', label: 'Past Data' },
  { to: '/profile', icon: '👤', label: 'Profile' },
  { to: '/settings', icon: '⚙️', label: 'Settings' },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const { data } = await api.get('/chat/unread-count');
        setUnread(data.count);
      } catch {}
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 15000);
    const socket = getSocket();
    if (socket) {
      socket.on('receive_message', () => setUnread(prev => prev + 1));
    }
    return () => {
      clearInterval(interval);
      if (socket) socket.off('receive_message');
    };
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="flex min-h-screen" style={{ background: '#0f0e1a' }}>
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute w-96 h-96 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #7c6aff, transparent)', top: '-10%', left: '-5%', filter: 'blur(80px)', animation: 'float1 10s ease-in-out infinite' }} />
        <div className="absolute w-80 h-80 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #10b981, transparent)', bottom: '10%', right: '5%', filter: 'blur(80px)', animation: 'float2 12s ease-in-out infinite' }} />
        <style>{`
          @keyframes float1 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(20px,-20px)} }
          @keyframes float2 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(-15px,15px)} }
        `}</style>
      </div>

      {/* Sidebar desktop */}
      <aside className="hidden md:flex flex-col w-60 fixed h-full z-20 py-6 px-3"
        style={{ background: 'rgba(255,255,255,0.03)', borderRight: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)' }}>
        <div className="mb-8 px-3">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
              style={{ background: 'linear-gradient(135deg, #7c6aff, #5b4de8)', boxShadow: '0 4px 12px rgba(124,106,255,0.4)' }}>S</div>
            <h1 className="text-lg font-extrabold gradient-text">StudySync</h1>
          </div>
          <p className="text-xs px-1" style={{ color: '#8b82b0' }}>Hey, {user?.name} 👋</p>
        </div>
        <nav className="flex flex-col gap-0.5 flex-1">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative ${
                  isActive
                    ? 'text-white'
                    : 'hover:bg-white/5'
                }`
              }
              style={({ isActive }) => isActive ? {
                background: 'linear-gradient(135deg, rgba(124,106,255,0.2), rgba(124,106,255,0.08))',
                border: '1px solid rgba(124,106,255,0.3)',
                color: '#a78bfa',
              } : { color: '#8b82b0' }}
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
              {item.label === 'Chat' && unread > 0 && (
                <span className="ml-auto text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold"
                  style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}>{unread}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 text-sm transition rounded-xl hover:bg-white/5"
          style={{ color: '#8b82b0' }}>
          <span>🚪</span> Logout
        </button>
      </aside>

      {/* Main content */}
      <main className="flex-1 md:ml-60 pb-20 md:pb-0 relative z-10">
        <div className="max-w-5xl mx-auto p-4 md:p-6">
          {children}
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 flex justify-around py-2 z-20"
        style={{ background: 'rgba(15,14,26,0.95)', borderTop: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)' }}>
        {navItems.slice(0, 5).map(item => (
          <NavLink key={item.to} to={item.to}
            className={({ isActive }) => `flex flex-col items-center gap-0.5 px-2 py-1 text-xs relative transition-all ${isActive ? '' : ''}`}
            style={({ isActive }) => ({ color: isActive ? '#a78bfa' : '#4a4570' })}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
            {item.label === 'Chat' && unread > 0 && (
              <span className="absolute top-0 right-0 bg-danger text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">{unread}</span>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
