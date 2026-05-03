import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', friendEmail: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await signup(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: '#0f0e1a' }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute w-96 h-96 rounded-full opacity-15" style={{ background: 'radial-gradient(circle,#7c6aff,transparent)', top: '-10%', left: '-10%', filter: 'blur(80px)' }} />
        <div className="absolute w-80 h-80 rounded-full opacity-10" style={{ background: 'radial-gradient(circle,#10b981,transparent)', bottom: '5%', right: '5%', filter: 'blur(80px)' }} />
      </div>
      <div className="w-full max-w-md relative z-10 animate-slide-up">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-bold mx-auto mb-4"
            style={{ background: 'linear-gradient(135deg,#7c6aff,#5b4de8)', boxShadow: '0 8px 24px rgba(124,106,255,0.4)' }}>S</div>
          <h1 className="text-3xl font-extrabold gradient-text">StudySync</h1>
          <p className="text-sm mt-1" style={{ color: '#8b82b0' }}>Apna account banao</p>
        </div>
        <div className="card-glow space-y-5">
          {error && (
            <div className="px-3 py-2 rounded-xl text-sm font-medium"
              style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444' }}>{error}</div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Name</label>
              <input className="input" placeholder="Aapka naam" value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="aapka@email.com" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" type="password" placeholder="Min 6 characters" value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required minLength={6} />
            </div>
            <div>
              <label className="label">Friend's Email (optional)</label>
              <input className="input" type="email" placeholder="Dost ka email" value={form.friendEmail}
                onChange={e => setForm(f => ({ ...f, friendEmail: e.target.value }))} />
            </div>
            <button type="submit" className="btn-primary w-full justify-center py-3" disabled={loading}>
              {loading ? 'Creating account...' : 'Signup 🎉'}
            </button>
          </form>
        </div>
        <p className="text-center text-sm mt-4" style={{ color: '#8b82b0' }}>
          Already account hai? <Link to="/login" className="font-semibold" style={{ color: '#a78bfa' }}>Login karo</Link>
        </p>
      </div>
    </div>
  );
}
