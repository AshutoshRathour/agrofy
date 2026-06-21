import React from 'react';

const scoreColor = (score) => {
  if (score >= 80) return '#138808';
  if (score >= 55) return '#FF9933';
  return '#DC2626';
};

const scoreLabel = (score) => {
  if (score >= 80) return 'Highly Trusted';
  if (score >= 55) return 'Moderately Trusted';
  return 'Low Trust';
};

export default function TrustScoreCard({ score = 0, breakdown = [] }) {
  const color = scoreColor(score);
  const circumference = 2 * Math.PI * 42; // r=42
  const offset = circumference - (score / 100) * circumference;

  return (
    <div style={s.card} className="glass-card animate-scaleIn">
      <h3 style={s.title}>🛡️ Trust Score</h3>

      {/* Circular gauge */}
      <div style={s.gaugeWrap}>
        <svg width="110" height="110" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="55" cy="55" r="42" fill="none"
            stroke="#E9ECF0" strokeWidth="9" />
          <circle cx="55" cy="55" r="42" fill="none"
            stroke={color} strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.2s ease-out, stroke 0.4s' }}
          />
        </svg>
        <div style={s.gaugeCenter}>
          <span style={{ ...s.scoreNum, color }}>{score}</span>
          <span style={s.scoreOf}>/100</span>
        </div>
      </div>

      <div style={{ ...s.scoreLabel, color }}>{scoreLabel(score)}</div>

      {/* Breakdown */}
      {breakdown.length > 0 && (
        <div style={s.breakdownList}>
          {breakdown.map((item, i) => {
            const pct = Math.round((item.score / item.max) * 100);
            const barColor = pct >= 70 ? '#138808' : pct >= 40 ? '#FF9933' : '#DC2626';
            return (
              <div key={i} style={s.breakdownItem}>
                <div style={s.breakdownHeader}>
                  <span style={s.breakdownLabel}>{item.label}</span>
                  <span style={{ ...s.breakdownScore, color: barColor }}>{item.score}/{item.max}</span>
                </div>
                <div style={s.barBg}>
                  <div style={{
                    ...s.barFill,
                    width: `${pct}%`,
                    background: barColor,
                  }} />
                </div>
                <p style={s.breakdownDetail}>{item.detail}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const s = {
  card: { textAlign: 'center' },
  title: {
    fontFamily: "'Poppins', sans-serif",
    fontSize: '1.15rem', fontWeight: 600,
    color: '#000080', marginBottom: '1.25rem',
  },
  gaugeWrap: {
    position: 'relative',
    width: 110, height: 110,
    margin: '0 auto 0.75rem',
  },
  gaugeCenter: {
    position: 'absolute', inset: 0,
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
  },
  scoreNum: {
    fontFamily: "'Poppins', sans-serif",
    fontSize: '1.7rem', fontWeight: 700, lineHeight: 1,
  },
  scoreOf: { fontSize: '0.7rem', color: '#9CA3AF', marginTop: 2 },
  scoreLabel: {
    fontWeight: 600, fontSize: '0.85rem',
    marginBottom: '1.5rem', letterSpacing: '0.03em',
  },
  breakdownList: {
    display: 'flex', flexDirection: 'column', gap: '0.9rem',
    textAlign: 'left',
  },
  breakdownItem: {},
  breakdownHeader: {
    display: 'flex', justifyContent: 'space-between',
    marginBottom: '0.3rem',
  },
  breakdownLabel: { fontSize: '0.78rem', color: '#374151', fontWeight: 500 },
  breakdownScore: { fontSize: '0.75rem', fontWeight: 600 },
  barBg: {
    height: 5, borderRadius: 999,
    background: '#E9ECF0',
    overflow: 'hidden', marginBottom: '0.3rem',
  },
  barFill: {
    height: '100%', borderRadius: 999,
    transition: 'width 1s ease-out',
  },
  breakdownDetail: {
    fontSize: '0.72rem', color: '#9CA3AF',
    lineHeight: 1.4,
  },
};
