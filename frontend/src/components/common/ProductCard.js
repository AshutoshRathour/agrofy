import React from 'react';

const STAGE_META = {
  farmer:      { color: '#138808', bg: '#E8F5E9', label: '🌱 At Farm' },
  distributor: { color: '#FF9933', bg: '#FFF3E0', label: '🚚 In Transit' },
  retailer:    { color: '#000080', bg: '#E8EAF6', label: '🏪 At Store' },
  consumer:    { color: '#F57F17', bg: '#FFF8E1', label: '✅ Delivered' },
};

const fmt = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

export default function ProductCard({ product, onClick }) {
  const meta = STAGE_META[product.currentStage] || STAGE_META.farmer;
  const img = product.imageUrls?.[0] || null;

  return (
    <div style={s.card} onClick={onClick} className="animate-slideUp">
      {/* Image */}
      <div style={s.imgWrap}>
        {img
          ? <img src={img} alt={product.name} style={s.img} />
          : <div style={s.imgPlaceholder}><span style={{ fontSize: '2.5rem' }}>🌾</span></div>
        }
        <div style={{ ...s.stagePill, background: meta.bg, borderColor: meta.color, color: meta.color }}>
          {meta.label}
        </div>
      </div>

      {/* Info */}
      <div style={s.body}>
        <div style={s.topRow}>
          <h4 style={s.name}>{product.name}</h4>
          <span style={s.id}>{product.productId}</span>
        </div>
        <p style={s.category}>{product.category} · {product.farmerLocation}</p>

        <div style={s.statsRow}>
          <Stat label="Qty"      value={`${product.quantity} ${product.unit || 'kg'}`} />
          <Stat label="Harvested" value={fmt(product.harvestDate)} />
          <Stat label="Base Price" value={`₹${product.basePrice}`} />
        </div>

        <div style={s.footer}>
          <div style={s.trustWrap}>
            <div style={s.trustBg}>
              <div style={{
                ...s.trustBar,
                width: `${product.trustScore || 0}%`,
                background: product.trustScore >= 70 ? '#138808' : product.trustScore >= 40 ? '#FF9933' : '#DC2626',
              }} />
            </div>
            <span style={s.trustLabel}>Trust: {product.trustScore || 0}/100</span>
          </div>
          {onClick && <button style={s.viewBtn}>View →</button>}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '0.68rem', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</div>
      <div style={{ fontSize: '0.82rem', color: '#1F2937', fontWeight: 500, marginTop: 2 }}>{value}</div>
    </div>
  );
}

const s = {
  card: {
    background: '#FFFFFF',
    border: '1px solid #E9ECF0',
    borderRadius: 16,
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'transform 0.22s, box-shadow 0.22s',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
  },
  imgWrap: { position: 'relative', height: 160 },
  img: { width: '100%', height: '100%', objectFit: 'cover' },
  imgPlaceholder: {
    width: '100%', height: '100%',
    background: '#F4F6F8',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  stagePill: {
    position: 'absolute', top: 10, right: 10,
    border: '1px solid',
    borderRadius: 999,
    padding: '0.2rem 0.65rem',
    fontSize: '0.72rem', fontWeight: 600,
  },
  body: { padding: '1rem' },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.15rem' },
  name: { fontFamily: "'Poppins', sans-serif", fontSize: '1.05rem', color: '#000080', fontWeight: 600 },
  id: { fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', color: '#9CA3AF' },
  category: { fontSize: '0.78rem', color: '#6B7280', marginBottom: '0.8rem' },
  statsRow: {
    display: 'flex', justifyContent: 'space-between',
    background: '#F8F9FA',
    borderRadius: 8, padding: '0.55rem 0.5rem',
    marginBottom: '0.8rem',
  },
  footer: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  trustWrap: { flex: 1, marginRight: '0.75rem' },
  trustBg: { height: 4, borderRadius: 999, background: '#E9ECF0', overflow: 'hidden', marginBottom: 3 },
  trustBar: { height: '100%', borderRadius: 999, transition: 'width 0.8s ease-out' },
  trustLabel: { fontSize: '0.68rem', color: '#9CA3AF' },
  viewBtn: {
    background: '#E8F5E9',
    border: '1px solid #A5D6A7',
    color: '#138808',
    borderRadius: 7,
    padding: '0.3rem 0.8rem',
    fontSize: '0.78rem', fontWeight: 600,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
};
