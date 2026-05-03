import { Link } from 'react-router-dom';

const features = [
  { icon: '📊', title: 'Dashboard', desc: 'Dono ka progress ek hi jagah — timetable, stats, goals sab.' },
  { icon: '🏆', title: 'Leaderboard', desc: 'Score ke saath compete karo — 2 mahine ka long game.' },
  { icon: '📅', title: 'Timetable', desc: 'Apni schedule fix karo, tick karo, track karo.' },
  { icon: '🧠', title: 'Kya Seekha', desc: 'Daily learnings note karo — topic wise, date wise organized.' },
  { icon: '💡', title: 'Smart Goals', desc: 'Aaj kya karna hai — idea daalo, track karo, complete karo.' },
  { icon: '💬', title: 'Chat', desc: 'Study partner ke saath real-time baat karo.' },
];

export default function Landing() {
  return (
    <div className="min-h-screen" style={{ background: '#0f0e1a' }}>
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute w-[600px] h-[600px] rounded-full opacity-10" style={{ background: 'radial-gradient(circle,#7c6aff,transparent)', top: '-20%', left: '-15%', filter: 'blur(100px)' }} />
        <div className="absolute w-96 h-96 rounded-full opacity-8" style={{ background: 'radial-gradient(circle,#10b981,transparent)', bottom: '10%', right: '-5%', filter: 'blur(100px)' }} />
      </div>

      <div className="max-w-4xl mx-auto px-6 py-16 relative z-10">
        {/* Hero */}
        <div className="text-center mb-20 animate-slide-up">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold mx-auto mb-6"
            style={{ background: 'linear-gradient(135deg,#7c6aff,#5b4de8)', boxShadow: '0 12px 32px rgba(124,106,255,0.5)' }}>S</div>
          <h1 className="text-5xl font-extrabold mb-4">
            <span className="gradient-text">StudySync</span>
          </h1>
          <p className="text-xl mb-2" style={{ color: '#c4bce8' }}>Dono milke padho. Dono milke badho.</p>
          <p className="text-sm mb-10" style={{ color: '#8b82b0' }}>Apne study partner ke saath progress track karo, compete karo, aur motivate raho.</p>
          <div className="flex gap-4 justify-center">
            <Link to="/signup" className="btn-primary px-8 py-3 text-base">Get Started 🚀</Link>
            <Link to="/login" className="btn-secondary px-8 py-3 text-base">Login</Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <div key={i} className="card hover:scale-[1.02] transition-all duration-200"
              style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold mb-1" style={{ color: '#e8e4ff' }}>{f.title}</h3>
              <p className="text-sm" style={{ color: '#8b82b0', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
