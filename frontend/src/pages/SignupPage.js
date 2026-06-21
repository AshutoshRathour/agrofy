import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const ROLES = [
  { value: 'farmer',      label: '🌱 Farmer',      desc: 'Register & manage crops',       color: '#138808', bg: '#E8F5E9' },
  { value: 'distributor', label: '🚚 Distributor',  desc: 'Handle logistics & transport',  color: '#FF9933', bg: '#FFF3E0' },
  { value: 'retailer',    label: '🏪 Retailer',     desc: 'Sell products to consumers',    color: '#000080', bg: '#E8EAF6' },
];

export default function SignupPage() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: '',
    organization: '', location: '',
  });
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.role) return toast.error('Please select a role');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const user = await signup(form);
      toast.success(`Account created! Welcome, ${user.name}!`);
      navigate(`/${user.role}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card} className="animate-scaleIn">
        <div style={s.triStrip} />
        <div style={s.header}>
          <div style={s.logo}>🌾</div>
          <h1 style={s.title}>Join Agrofy</h1>
          <p style={s.sub}>Create your supply chain account</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Role selector */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">Select Your Role</label>
            <div style={s.roleGrid}>
              {ROLES.map(r => (
                <div key={r.value}
                  style={{
                    ...s.roleTile,
                    ...(form.role === r.value ? {
                      background: r.bg,
                      borderColor: r.color,
                      boxShadow: `0 0 0 3px ${r.color}20`,
                    } : {})
                  }}
                  onClick={() => setForm(f => ({ ...f, role: r.value }))}>
                  <span style={s.roleLabel}>{r.label}</span>
                  <span style={s.roleDesc}>{r.desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="form-grid form-grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" required placeholder="Rajesh Kumar"
                value={form.name} onChange={set('name')} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" required placeholder="you@example.com"
                value={form.email} onChange={set('email')} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" required placeholder="Min 6 characters"
              value={form.password} onChange={set('password')} />
          </div>

          <div className="form-grid form-grid-2">
            <div className="form-group">
              <label className="form-label">Organization (optional)</label>
              <input className="form-input" placeholder="Farm / Company name"
                value={form.organization} onChange={set('organization')} />
            </div>
            <div className="form-group">
              <label className="form-label">Location (optional)</label>
              <input className="form-input" placeholder="City, State"
                value={form.location} onChange={set('location')} />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}
            style={{ marginTop: '0.5rem' }}>
            {loading ? <><span className="spinner spinner-sm" /> Creating account…</> : 'Create Account'}
          </button>
        </form>

        <div style={s.footer}>
          Already have an account?{' '}
          <Link to="/login" style={s.link}>Sign in →</Link>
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
    minHeight: '100vh', display: 'flex', alignItems: 'center',
    justifyContent: 'center', padding: '2rem 1rem',
    background: '#F4F6F8',
  },
  card: {
    width: '100%', maxWidth: 560, borderRadius: 20, padding: '2.5rem 2rem',
    background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
    border: '1px solid #E9ECF0', position: 'relative', overflow: 'hidden',
  },
  triStrip: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 4,
    background: 'linear-gradient(to right, #FF9933 33%, #fff 33%, #fff 66%, #138808 66%)',
  },
  header: { textAlign: 'center', marginBottom: '1.75rem' },
  logo: { fontSize: '2.8rem', marginBottom: '0.5rem' },
  title: { fontFamily: "'Poppins', sans-serif", fontSize: '1.8rem', color: '#000080', marginBottom: '0.25rem' },
  sub: { color: '#6B7280', fontSize: '0.88rem' },
  roleGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem' },
  roleTile: {
    display: 'flex', flexDirection: 'column', gap: '0.2rem',
    padding: '0.8rem 0.6rem', borderRadius: 12, textAlign: 'center',
    background: '#F8F9FA',
    border: '2px solid #E9ECF0',
    cursor: 'pointer', transition: 'all 0.2s',
  },
  roleLabel: { fontSize: '0.88rem', fontWeight: 600, color: '#1F2937' },
  roleDesc: { fontSize: '0.68rem', color: '#9CA3AF' },
  footer: { textAlign: 'center', marginTop: '1.5rem', fontSize: '0.86rem', color: '#6B7280' },
  link: { color: '#138808', fontWeight: 600 },
};
