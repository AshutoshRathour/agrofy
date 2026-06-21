import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const roleColors = {
  farmer:      { accent: '#138808', bg: '#E8F5E9', label: '🌱 Farmer' },
  distributor: { accent: '#FF9933', bg: '#FFF3E0', label: '🚚 Distributor' },
  retailer:    { accent: '#000080', bg: '#E8EAF6', label: '🏪 Retailer' },
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const roleInfo = user ? roleColors[user.role] : null;

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        {/* Brand */}
        <button style={styles.brand} onClick={() => navigate('/')}>
          <span style={styles.brandIcon}>🌾</span>
          <span style={styles.brandText}>Agrofy</span>
          <span style={styles.brandSub}>कृषि ट्रेसेबिलिटी</span>
        </button>

        {/* Desktop user info */}
        {user && (
          <div style={styles.right}>
            <div style={{
              ...styles.userPill,
              background: roleInfo?.bg,
              borderColor: roleInfo?.accent + '40',
            }}>
              <span style={{ ...styles.roleDot, background: roleInfo?.accent }} />
              <span style={{ ...styles.roleLabel, color: roleInfo?.accent }}>{roleInfo?.label}</span>
              <span style={styles.dividerLine} />
              <span style={styles.userName}>{user.name}</span>
            </div>
            <button style={styles.logoutBtn} onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        )}

        {!user && (
          <div style={styles.right}>
            <button style={styles.navLink} onClick={() => navigate('/login')}>Login</button>
            <button style={styles.navCta}  onClick={() => navigate('/signup')}>Sign Up</button>
          </div>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    position: 'sticky', top: 4, zIndex: 100,
    background: '#000080',
    boxShadow: '0 2px 12px rgba(0,0,128,0.15)',
  },
  inner: {
    maxWidth: 1200, margin: '0 auto',
    padding: '0 1.5rem',
    height: 64,
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  brand: {
    display: 'flex', alignItems: 'center', gap: '0.5rem',
    background: 'none', border: 'none', cursor: 'pointer',
  },
  brandIcon: { fontSize: '1.6rem' },
  brandText: {
    fontFamily: "'Poppins', sans-serif",
    fontSize: '1.4rem', fontWeight: 700,
    color: '#FFFFFF',
    letterSpacing: '-0.02em',
  },
  brandSub: {
    fontSize: '0.65rem',
    color: 'rgba(255,255,255,0.6)',
    fontWeight: 400,
    marginLeft: '0.25rem',
    alignSelf: 'flex-end',
    marginBottom: 2,
  },
  right: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  userPill: {
    display: 'flex', alignItems: 'center', gap: '0.5rem',
    border: '1px solid',
    borderRadius: 999,
    padding: '0.35rem 1rem',
    fontSize: '0.82rem',
  },
  roleDot: {
    width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
  },
  roleLabel: { fontWeight: 600 },
  dividerLine: {
    width: 1, height: 12,
    background: 'rgba(0,0,0,0.15)',
    display: 'inline-block',
  },
  userName: { color: '#374151', fontWeight: 500 },
  logoutBtn: {
    background: 'rgba(255,255,255,0.15)',
    border: '1px solid rgba(255,255,255,0.25)',
    color: '#fff',
    borderRadius: 8,
    padding: '0.4rem 1rem',
    fontSize: '0.82rem',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
  navLink: {
    background: 'none', border: 'none',
    color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem', cursor: 'pointer', fontWeight: 500,
  },
  navCta: {
    background: '#FF9933', border: 'none',
    color: '#fff', borderRadius: 8,
    padding: '0.45rem 1.1rem', fontSize: '0.88rem',
    fontWeight: 600, cursor: 'pointer',
  },
};
