import React, { useState } from 'react';

export default function ImageGallery({ images = [] }) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  if (!images.length) return (
    <div style={s.empty}><span style={{ fontSize: '3rem' }}>🌾</span><p>No images available</p></div>
  );

  return (
    <div>
      {/* Main image */}
      <div style={s.mainWrap} onClick={() => setLightbox(true)}>
        <img src={images[active]} alt="product" style={s.mainImg} />
        <div style={s.zoomHint}>🔍 Click to zoom</div>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div style={s.thumbRow}>
          {images.map((url, i) => (
            <div key={i}
              style={{ ...s.thumb, ...(i === active ? s.thumbActive : {}) }}
              onClick={() => setActive(i)}
            >
              <img src={url} alt="" style={s.thumbImg} />
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div style={s.overlay} onClick={() => setLightbox(false)}>
          <img src={images[active]} alt="product" style={s.lightboxImg} />
          <button style={s.closeBtn} onClick={() => setLightbox(false)}>✕</button>
        </div>
      )}
    </div>
  );
}

const s = {
  empty: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    gap: '0.5rem', padding: '3rem',
    background: '#F4F6F8',
    border: '1px dashed #D1D5DB',
    borderRadius: 16, color: '#9CA3AF', fontSize: '0.85rem',
  },
  mainWrap: {
    position: 'relative', cursor: 'zoom-in',
    borderRadius: 14, overflow: 'hidden',
    height: 280,
    background: '#F4F6F8',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  mainImg: { width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' },
  zoomHint: {
    position: 'absolute', bottom: 10, right: 10,
    background: 'rgba(255,255,255,0.9)',
    border: '1px solid #E9ECF0',
    borderRadius: 6, padding: '0.2rem 0.6rem',
    fontSize: '0.7rem', color: '#6B7280',
  },
  thumbRow: {
    display: 'flex', gap: '0.5rem', marginTop: '0.6rem',
    overflowX: 'auto', paddingBottom: 4,
  },
  thumb: {
    width: 60, height: 60, borderRadius: 8, overflow: 'hidden',
    cursor: 'pointer', flexShrink: 0,
    border: '2px solid transparent',
    opacity: 0.65, transition: 'opacity 0.2s, border-color 0.2s',
  },
  thumbActive: { borderColor: '#000080', opacity: 1 },
  thumbImg: { width: '100%', height: '100%', objectFit: 'cover' },
  overlay: {
    position: 'fixed', inset: 0, zIndex: 1000,
    background: 'rgba(0,0,0,0.85)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    backdropFilter: 'blur(8px)',
  },
  lightboxImg: {
    maxWidth: '90vw', maxHeight: '85vh',
    borderRadius: 12,
    boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
  },
  closeBtn: {
    position: 'absolute', top: 20, right: 20,
    width: 40, height: 40, borderRadius: '50%',
    background: 'rgba(255,255,255,0.15)',
    border: '1px solid rgba(255,255,255,0.3)',
    color: '#fff', fontSize: '1.1rem',
    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
};
