import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div style={s.page}>
      {/* Nav */}
      <nav style={s.nav}>
        <div style={s.navInner}>
          <div style={s.brand}>
            <span style={{ fontSize: '1.8rem' }}>🌾</span>
            <div>
              <span style={s.brandText}>Agrofy</span>
              <span style={s.brandHindi}>कृषि आपूर्ति श्रृंखला</span>
            </div>
          </div>
          <div style={s.navLinks}>
            {user ? (
              <button style={s.ctaBtn} onClick={() => navigate(`/${user.role}`)}>Dashboard →</button>
            ) : (
              <>
                <button style={s.ghostBtn} onClick={() => navigate('/login')}>Login</button>
                <button style={s.ctaBtn} onClick={() => navigate('/signup')}>Get Started</button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section style={s.hero}>
        <div style={s.heroInner}>
          <div style={s.heroTag}>🇮🇳 Powered by Blockchain & IPFS</div>
          <h1 style={s.heroTitle}>
            Farm to Table,<br />
            <span style={s.heroAccent}>Fully Traceable.</span>
          </h1>
          <p style={s.heroSub}>
            Agrofy brings radical transparency to India's agricultural supply chain.
            Every product is tracked from the farmer's hands to your table — immutably, openly, and trustfully.
          </p>
          <div style={s.heroActions}>
            <button style={s.ctaBtn} onClick={() => navigate('/signup')}>
              Join as Farmer / Distributor / Retailer
            </button>
            <button style={s.ghostBtn} onClick={() => navigate('/product/demo')}>
              View Sample Product
            </button>
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section style={s.statsBanner}>
        <div style={s.statsInner}>
          {STATS.map((st, i) => (
            <div key={i} style={s.statItem}>
              <div style={s.statNum}>{st.num}</div>
              <div style={s.statDesc}>{st.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={s.section}>
        <h2 style={s.sectionTitle}>How It Works</h2>
        <p style={s.sectionSub}>A transparent 4-step journey from farm to consumer</p>
        <div style={s.stepsGrid}>
          {STEPS.map((step, i) => (
            <div key={i} style={s.stepCard} className="animate-slideUp">
              <div style={{ ...s.stepNum, background: step.color, color: '#fff' }}>{i + 1}</div>
              <div style={s.stepIcon}>{step.icon}</div>
              <h3 style={s.stepTitle}>{step.title}</h3>
              <p style={s.stepDesc}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ ...s.section, background: '#F4F6F8' }}>
        <h2 style={s.sectionTitle}>Why Agrofy?</h2>
        <p style={s.sectionSub}>Built for India's agricultural ecosystem</p>
        <div style={s.featGrid}>
          {FEATURES.map((f, i) => (
            <div key={i} style={s.featCard}>
              <span style={{ ...s.featIcon, background: f.bg, color: f.color }}>{f.icon}</span>
              <div>
                <h4 style={s.featTitle}>{f.title}</h4>
                <p style={s.featDesc}>{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={s.ctaSection}>
        <div style={s.ctaCard} className="tricolor-border">
          <h2 style={{ fontFamily: "'Poppins', sans-serif", color: '#000080', marginBottom: '0.75rem' }}>Ready to get started?</h2>
          <p style={{ color: '#6B7280', marginBottom: '1.5rem' }}>
            Join hundreds of farmers, distributors, and retailers building transparent supply chains across India.
          </p>
          <button style={s.ctaBtn} onClick={() => navigate('/signup')}>Create Free Account</button>
        </div>
      </section>

      <footer style={s.footer}>
        <div style={s.footerInner}>
          <span>🌾 Agrofy © 2025 — Agricultural Supply Chain Traceability Platform</span>
          <span style={{ color: '#D1D5DB' }}>|</span>
          <span>Made in India 🇮🇳</span>
        </div>
      </footer>
    </div>
  );
}

const STATS = [
  { num: '100+', label: 'Farmers Registered' },
  { num: '50+', label: 'Distributors Active' },
  { num: '1000+', label: 'Products Traced' },
  { num: '99.9%', label: 'Blockchain Uptime' },
];

const STEPS = [
  { icon: '🌱', title: 'Farmer Registers', desc: 'Farmer creates a product entry with harvest details, images stored on IPFS, and a unique QR code is generated.', color: '#138808' },
  { icon: '🚚', title: 'Distributor Logs', desc: 'Distributor scans the QR and adds transport details: temperature, vehicle, pickup & delivery times.', color: '#FF9933' },
  { icon: '🏪', title: 'Retailer Confirms', desc: 'Retailer adds store info and final selling price, completing the supply chain lifecycle.', color: '#000080' },
  { icon: '🛒', title: 'Consumer Verifies', desc: 'Consumer scans the QR to view the full journey, trust score, images, and blockchain proof — no login needed.', color: '#F57F17' },
];

const FEATURES = [
  { icon: '⛓', title: 'Blockchain Anchored', desc: 'Every stage is recorded on-chain for tamper-proof history.', bg: '#E8EAF6', color: '#000080' },
  { icon: '📦', title: 'IPFS Image Storage', desc: 'Product images stored decentralized via IPFS/Pinata.', bg: '#FFF3E0', color: '#FF9933' },
  { icon: '🔳', title: 'QR Code Traceability', desc: 'Unique QR per product links directly to the public product page.', bg: '#E8F5E9', color: '#138808' },
  { icon: '🛡', title: 'Trust Score', desc: 'AI-computed trust score with full explainable breakdown.', bg: '#E8F5E9', color: '#138808' },
  { icon: '🔐', title: 'Role-Based Access', desc: 'JWT-authenticated roles for Farmer, Distributor, and Retailer.', bg: '#E8EAF6', color: '#000080' },
  { icon: '📱', title: 'Consumer Public Page', desc: 'No login required for consumers — scan and see instantly.', bg: '#FFF3E0', color: '#FF9933' },
];

const s = {
  page: { minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#fff' },
  nav: {
    position: 'sticky', top: 4, zIndex: 100,
    background: '#000080',
    boxShadow: '0 2px 12px rgba(0,0,128,0.12)',
  },
  navInner: {
    maxWidth: 1200, margin: '0 auto',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '0 2rem', height: 64,
  },
  brand: { display: 'flex', alignItems: 'center', gap: '0.6rem' },
  brandText: {
    fontFamily: "'Poppins', sans-serif",
    fontSize: '1.4rem', fontWeight: 700, color: '#fff', display: 'block', lineHeight: 1.1,
  },
  brandHindi: {
    fontSize: '0.6rem', color: 'rgba(255,255,255,0.6)', display: 'block', fontWeight: 400,
  },
  navLinks: { display: 'flex', gap: '0.75rem', alignItems: 'center' },
  ghostBtn: {
    background: 'rgba(255,255,255,0.1)',
    border: '1px solid rgba(255,255,255,0.25)',
    color: '#fff', borderRadius: 10,
    padding: '0.55rem 1.2rem', fontSize: '0.9rem',
    cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
    transition: 'background 0.2s', fontWeight: 500,
  },
  ctaBtn: {
    background: '#FF9933', border: 'none',
    color: '#fff', borderRadius: 10,
    padding: '0.6rem 1.3rem', fontSize: '0.92rem',
    fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
    transition: 'background 0.2s, box-shadow 0.2s',
  },
  hero: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '5rem 2rem 3rem', textAlign: 'center',
    background: 'linear-gradient(180deg, #000080 0%, #1a237e 40%, #283593 100%)',
    color: '#fff',
  },
  heroInner: { maxWidth: 720 },
  heroTag: {
    display: 'inline-block',
    background: 'rgba(255,153,51,0.2)',
    border: '1px solid rgba(255,153,51,0.4)',
    color: '#FFB74D', borderRadius: 999,
    padding: '0.3rem 1rem', fontSize: '0.8rem',
    marginBottom: '1.5rem', fontWeight: 500,
  },
  heroTitle: {
    fontFamily: "'Poppins', sans-serif",
    fontSize: 'clamp(2.2rem, 6vw, 3.5rem)',
    fontWeight: 700, lineHeight: 1.15,
    color: '#fff', marginBottom: '1.25rem',
  },
  heroAccent: { color: '#FF9933' },
  heroSub: {
    fontSize: 'clamp(1rem, 2vw, 1.15rem)',
    color: 'rgba(255,255,255,0.75)', lineHeight: 1.7,
    marginBottom: '2rem',
  },
  heroActions: { display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' },
  statsBanner: {
    background: '#138808',
    padding: '2rem 1.5rem',
  },
  statsInner: {
    maxWidth: 1100, margin: '0 auto',
    display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem',
    textAlign: 'center',
  },
  statItem: {},
  statNum: { fontFamily: "'Poppins', sans-serif", fontSize: '2rem', fontWeight: 700, color: '#fff' },
  statDesc: { fontSize: '0.85rem', color: 'rgba(255,255,255,0.8)' },
  section: { maxWidth: 1100, margin: '0 auto', padding: '4rem 1.5rem' },
  sectionTitle: {
    fontFamily: "'Poppins', sans-serif",
    fontSize: 'clamp(1.5rem, 3vw, 2rem)',
    textAlign: 'center', marginBottom: '0.5rem', color: '#000080',
  },
  sectionSub: {
    textAlign: 'center', color: '#6B7280', marginBottom: '2.5rem', fontSize: '0.95rem',
  },
  stepsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' },
  stepCard: {
    textAlign: 'center', background: '#fff', border: '1px solid #E9ECF0',
    borderRadius: 16, padding: '2rem 1.5rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  stepNum: {
    width: 32, height: 32, borderRadius: '50%',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.75rem',
  },
  stepIcon: { fontSize: '2.5rem', marginBottom: '0.75rem', display: 'block' },
  stepTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1.1rem', marginBottom: '0.5rem', color: '#000080' },
  stepDesc: { fontSize: '0.85rem', color: '#6B7280', lineHeight: 1.6 },
  featGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem',
    maxWidth: 1100, margin: '0 auto',
  },
  featCard: {
    display: 'flex', gap: '1rem', alignItems: 'flex-start',
    padding: '1.25rem 1.5rem', borderRadius: 14,
    background: '#fff', border: '1px solid #E9ECF0',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  },
  featIcon: {
    fontSize: '1.3rem', flexShrink: 0,
    width: 44, height: 44, borderRadius: 12,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  featTitle: { fontWeight: 600, color: '#1F2937', marginBottom: '0.25rem', fontSize: '0.95rem' },
  featDesc: { fontSize: '0.82rem', color: '#6B7280', lineHeight: 1.5 },
  ctaSection: {
    maxWidth: 700, margin: '2rem auto 3rem', padding: '0 1.5rem',
  },
  ctaCard: {
    textAlign: 'center', padding: '2.5rem',
    background: '#fff', borderRadius: 20,
    boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
    border: '1px solid #E9ECF0',
  },
  footer: {
    textAlign: 'center', padding: '1.5rem',
    color: '#9CA3AF', fontSize: '0.8rem',
    borderTop: '1px solid #E9ECF0',
    background: '#F8F9FA',
  },
  footerInner: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: '0.6rem', flexWrap: 'wrap',
  },
};
