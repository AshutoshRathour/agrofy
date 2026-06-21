import React from 'react';

const STAGE_META = {
  farmer:      { icon: '🌱', label: 'Farmer',      color: '#138808', bg: '#E8F5E9' },
  distributor: { icon: '🚚', label: 'Distributor', color: '#FF9933', bg: '#FFF3E0' },
  retailer:    { icon: '🏪', label: 'Retailer',    color: '#000080', bg: '#E8EAF6' },
  consumer:    { icon: '🛒', label: 'Consumer',    color: '#F57F17', bg: '#FFF8E1' },
};

const fmt = (d) =>
  d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

export default function Timeline({ stages = [] }) {
  if (!stages.length) return (
    <div style={s.empty}>No supply chain data yet.</div>
  );

  return (
    <div style={s.wrapper}>
      {stages.map((stage, i) => {
        const meta = STAGE_META[stage.stage] || STAGE_META.farmer;
        const isLast = i === stages.length - 1;
        return (
          <div key={i} style={s.row}>
            {/* Connector line + dot */}
            <div style={s.lineCol}>
              <div style={{ ...s.dot, background: meta.color, boxShadow: `0 0 8px ${meta.color}44` }}>
                <span style={s.dotIcon}>{meta.icon}</span>
              </div>
              {!isLast && <div style={{ ...s.line, background: `linear-gradient(to bottom, ${meta.color}50, ${meta.color}10)` }} />}
            </div>

            {/* Content card */}
            <div style={{ ...s.card, borderLeftColor: meta.color, background: meta.bg }} className="animate-slideUp">
              <div style={s.cardHeader}>
                <div style={{ ...s.stageLabel, color: meta.color }}>{meta.label} Stage</div>
                <div style={s.timestamp}>{fmt(stage.timestamp)}</div>
              </div>
              <div style={s.actorName}>by {stage.actorName}</div>

              {/* Stage-specific data */}
              {stage.stage === 'farmer' && stage.data && (
                <div style={s.dataGrid}>
                  {stage.data.location    && <DataPill label="Origin" value={stage.data.location} />}
                  {stage.data.quantity    && <DataPill label="Qty" value={`${stage.data.quantity} kg`} />}
                  {stage.data.basePrice   && <DataPill label="Base Price" value={`₹${stage.data.basePrice}`} />}
                  {stage.data.harvestDate && <DataPill label="Harvested" value={fmt(stage.data.harvestDate)} />}
                </div>
              )}
              {stage.stage === 'distributor' && stage.data && (
                <div style={s.dataGrid}>
                  {stage.data.transportType    && <DataPill label="Transport" value={stage.data.transportType} />}
                  {stage.data.temperature      && <DataPill label="Temp" value={`${stage.data.temperature}°C`} />}
                  {stage.data.pickupLocation   && <DataPill label="Pickup" value={stage.data.pickupLocation} />}
                  {stage.data.deliveryLocation && <DataPill label="Delivery" value={stage.data.deliveryLocation} />}
                </div>
              )}
              {stage.stage === 'retailer' && stage.data && (
                <div style={s.dataGrid}>
                  {stage.data.storeName     && <DataPill label="Store" value={stage.data.storeName} />}
                  {stage.data.sellingPrice  && <DataPill label="Price" value={`₹${stage.data.sellingPrice}`} />}
                  {stage.data.stock         && <DataPill label="Stock" value={`${stage.data.stock} units`} />}
                  {stage.data.storeLocation && <DataPill label="Location" value={stage.data.storeLocation} />}
                </div>
              )}

              {stage.txHash && (
                <div style={s.txHash}>
                  ⛓ {stage.txHash.slice(0, 20)}…{stage.txHash.slice(-8)}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DataPill({ label, value }) {
  return (
    <div style={dp.pill}>
      <span style={dp.label}>{label}</span>
      <span style={dp.value}>{value}</span>
    </div>
  );
}

const s = {
  wrapper: { display: 'flex', flexDirection: 'column', gap: 0 },
  empty: { color: '#9CA3AF', textAlign: 'center', padding: '2rem', fontSize: '0.9rem' },
  row: { display: 'flex', gap: '1rem', paddingBottom: '1rem' },
  lineCol: { display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, paddingTop: 4 },
  dot: {
    width: 40, height: 40, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, zIndex: 1,
  },
  dotIcon: { fontSize: '1.1rem' },
  line: { width: 2, flex: 1, marginTop: 4, minHeight: 24 },
  card: {
    flex: 1,
    border: '1px solid #E9ECF0',
    borderLeft: '3px solid',
    borderRadius: 12,
    padding: '0.9rem 1.1rem',
    marginBottom: 4,
  },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' },
  stageLabel: { fontWeight: 600, fontSize: '0.9rem' },
  timestamp: { fontSize: '0.72rem', color: '#9CA3AF' },
  actorName: { fontSize: '0.78rem', color: '#6B7280', marginBottom: '0.65rem' },
  dataGrid: { display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.5rem' },
  txHash: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.68rem', color: '#9CA3AF',
    marginTop: '0.5rem',
  },
};

const dp = {
  pill: {
    background: 'rgba(0,0,0,0.04)',
    border: '1px solid #E9ECF0',
    borderRadius: 6, padding: '0.2rem 0.55rem',
    display: 'flex', flexDirection: 'column',
  },
  label: { fontSize: '0.62rem', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.04em' },
  value: { fontSize: '0.78rem', color: '#1F2937', fontWeight: 500 },
};
