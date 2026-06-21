import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(`/${user.role}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card} className="animate-scaleIn">
        {/* Tricolor accent */}
        <div style={s.triStrip} />

        {/* Header */}
        <div style={s.header}>
          <div style={s.logo}>🌾</div>
          <h1 style={s.title}>Welcome Back</h1>
          <p style={s.sub}>Sign in to your Agrofy account</p>
        </div>

        <form onSubmit={handleSubmit} style={s.form}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email" required
              placeholder="you@example.com"
              value={form.email} onChange={set('email')}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password" required
              placeholder="••••••••"
              value={form.password} onChange={set('password')}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}
            style={{ marginTop: '0.5rem' }}>
            {loading ? <><span className="spinner spinner-sm" /> Signing in…</> : 'Sign In'}
          </button>
        </form>

        <div style={s.footer}>
          Don't have an account?{' '}
          <Link to="/signup" style={s.link}>Create one →</Link>
        </div>
        <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
          <Link to="/" style={{ ...s.link, fontSize: '0.78rem' }}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: {
    minHeight: '100vh', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
    padding: '2rem 1rem',
    background: '#F4F6F8',
  },
  card: {
    width: '100%', maxWidth: 420,
    borderRadius: 20, padding: '2.5rem 2rem',
    background: '#fff',
    boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
    border: '1px solid #E9ECF0',
    overflow: 'hidden',
    position: 'relative',
  },
  triStrip: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 4,
    background: 'linear-gradient(to right, #FF9933 33%, #fff 33%, #fff 66%, #138808 66%)',
  },
  header: { textAlign: 'center', marginBottom: '2rem' },
  logo: { fontSize: '3rem', marginBottom: '0.75rem' },
  title: {
    fontFamily: "'Poppins', sans-serif",
    fontSize: '1.8rem', color: '#000080',
    marginBottom: '0.35rem',
  },
  sub: { color: '#6B7280', fontSize: '0.88rem' },
  form: { display: 'flex', flexDirection: 'column', gap: 0 },
  footer: {
    textAlign: 'center', marginTop: '1.5rem',
    fontSize: '0.86rem', color: '#6B7280',
  },
  link: { color: '#138808', fontWeight: 600 },
};
