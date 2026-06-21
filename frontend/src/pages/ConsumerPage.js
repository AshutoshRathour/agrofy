import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Timeline from '../components/common/Timeline';
import TrustScoreCard from '../components/common/TrustScoreCard';
import ImageGallery from '../components/common/ImageGallery';
import API from '../utils/api';

export default function ConsumerPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [scanInput, setScanInput] = useState('');

  useEffect(() => {
    if (productId) fetchProduct(productId);
    else setLoading(false);
  }, [productId]);

  const fetchProduct = async (id) => {
    setLoading(true); setError('');
    try {
      const { data } = await API.get(`/consumer/product/${id}`);
      setProduct(data.product);
    } catch (err) {
      setError(err.response?.data?.message || 'Product not found');
    } finally { setLoading(false); }
  };

  const handleScan = (e) => {
    e.preventDefault();
    if (scanInput.trim()) navigate(`/product/${scanInput.trim().toUpperCase()}`);
  };

  const handleReview = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await API.post(`/consumer/product/${productId}/review`, reviewForm);
      toast.success('Thank you for your review! 🌟');
      fetchProduct(productId);
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Review submission failed');
    } finally { setSubmittingReview(false); }
  };

  if (loading) return (
    <div style={s.page}><div className="loading-center"><div className="spinner spinner-lg" /><span>Loading product data…</span></div></div>
  );

  const fmt = (d) => d ? new Date(d).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : '—';

  return (
    <div style={s.page}>
      {/* Branded Header */}
      <header style={s.header}>
        <div style={s.headerInner}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }} onClick={() => navigate('/')}>
            <span style={{ fontSize: '1.6rem' }}>🌾</span>
            <div>
              <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: '1.3rem', fontWeight: 700, color: '#fff' }}>Agrofy</span>
              <span style={{ display: 'block', fontSize: '0.6rem', color: 'rgba(255,255,255,0.5)' }}>Product Traceability</span>
            </div>
          </div>
        </div>
      </header>

      {/* If no product loaded — scan page */}
      {!productId && !product && (
        <div style={s.scanSection}>
          <h1 style={{ fontFamily: "'Poppins', sans-serif", color: '#000080', marginBottom: '0.5rem' }}>
            Verify Product Authenticity
          </h1>
          <p style={{ color: '#6B7280', marginBottom: '2rem' }}>Enter a product ID or scan a QR code to view the full supply chain journey.</p>
          <form onSubmit={handleScan} style={{ display: 'flex', gap: '0.75rem', maxWidth: 500, margin: '0 auto' }}>
            <input className="form-input" placeholder="e.g. AGFY-A1B2C3D4"
              value={scanInput} onChange={e => setScanInput(e.target.value)}
              style={{ flex: 1, textTransform: 'uppercase' }} />
            <button type="submit" className="btn btn-primary">🔍 Verify</button>
          </form>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={s.errorSection}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>❌</div>
          <h2 style={{ color: '#DC2626', marginBottom: '0.5rem' }}>Product Not Found</h2>
          <p style={{ color: '#6B7280' }}>{error}</p>
          <button className="btn btn-secondary" onClick={() => navigate('/product')} style={{ marginTop: '1rem' }}>
            ← Try Another
          </button>
        </div>
      )}

      {/* Product found */}
      {product && (
        <div style={s.content}>
          {/* Authenticity Banner */}
          <div style={s.authBanner} className="animate-scaleIn">
            <div style={s.authIcon}>
              {product.authenticity?.isBlockchainVerified ? '✅' : '⚠️'}
            </div>
            <div>
              <h2 style={{ fontFamily: "'Poppins', sans-serif", color: '#000080', fontSize: '1.3rem' }}>
                {product.authenticity?.isBlockchainVerified ? 'Verified Authentic Product' : 'Unverified Product'}
              </h2>
              <p style={{ color: '#6B7280', fontSize: '0.85rem' }}>
                {product.authenticity?.isBlockchainVerified
                  ? 'This product has been verified on the blockchain and its journey is fully traceable.'
                  : 'This product could not be verified on the blockchain.'
                }
              </p>
            </div>
          </div>

          <div style={s.mainGrid}>
            {/* Left column */}
            <div style={s.leftCol}>
              {/* Product Header */}
              <div style={s.productHeader} className="glass-card tricolor-border">
                <h1 style={{ fontFamily: "'Poppins', sans-serif", color: '#000080', fontSize: '1.6rem' }}>
                  {product.name}
                </h1>
                <p style={{ color: '#6B7280', fontSize: '0.88rem', marginTop: '0.25rem' }}>
                  {product.category} · {product.origin}
                </p>
                <div style={s.metaGrid}>
                  <Meta label="Product ID" value={product.productId} mono />
                  <Meta label="Base Price" value={`₹${product.basePrice}`} />
                  <Meta label="Quantity" value={`${product.quantity} ${product.unit}`} />
                  <Meta label="Harvested" value={fmt(product.harvestDate)} />
                  <Meta label="Farmer" value={product.farmerName} />
                  <Meta label="Stage" value={product.currentStage?.toUpperCase()} />
                </div>
                {product.description && (
                  <p style={{ fontSize: '0.88rem', color: '#374151', marginTop: '1rem', lineHeight: 1.6 }}>
                    {product.description}
                  </p>
                )}
              </div>

              {/* Images */}
              <div className="glass-card">
                <h3 style={s.sectionTitle}>📸 Product Images</h3>
                <ImageGallery images={product.imageUrls || []} />
              </div>

              {/* Manufacturing Info */}
              {product.manufacturingInfo && Object.keys(product.manufacturingInfo).some(k => product.manufacturingInfo[k]) && (
                <div className="glass-card">
                  <h3 style={s.sectionTitle}>🏭 Manufacturing Information</h3>
                  <div style={s.mfgGrid}>
                    {product.manufacturingInfo.batchNumber && <Meta label="Batch No." value={product.manufacturingInfo.batchNumber} />}
                    {product.manufacturingInfo.manufacturingDate && <Meta label="Mfg. Date" value={fmt(product.manufacturingInfo.manufacturingDate)} />}
                    {product.manufacturingInfo.expiryDate && <Meta label="Expiry Date" value={fmt(product.manufacturingInfo.expiryDate)} />}
                    {product.manufacturingInfo.grade && <Meta label="Grade" value={product.manufacturingInfo.grade} />}
                    {product.manufacturingInfo.organicCertified !== undefined && (
                      <Meta label="Organic" value={product.manufacturingInfo.organicCertified ? '✅ Certified' : '❌ No'} />
                    )}
                    {product.manufacturingInfo.certifications?.length > 0 && (
                      <Meta label="Certifications" value={product.manufacturingInfo.certifications.join(', ')} />
                    )}
                  </div>
                </div>
              )}

              {/* Distributor Chain */}
              {product.distributorChain?.length > 0 && (
                <div className="glass-card">
                  <h3 style={s.sectionTitle}>🚚 Distributor Chain</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {product.distributorChain.map((d, i) => (
                      <div key={i} style={s.distChainCard}>
                        <div style={s.distChainNum}>{i + 1}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, color: '#1F2937', fontSize: '0.9rem' }}>{d.distributorName}</div>
                          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                            <span style={{ fontSize: '0.78rem', color: '#FF9933', fontWeight: 600 }}>
                              💰 ₹{d.sellingPrice || '—'}
                            </span>
                            <span style={{ fontSize: '0.78rem', color: '#6B7280' }}>
                              📍 {d.logistics?.pickupLocation || '—'} → {d.logistics?.deliveryLocation || '—'}
                            </span>
                          </div>
                        </div>
                        <span style={{
                          padding: '0.2rem 0.6rem', borderRadius: 999, fontSize: '0.68rem', fontWeight: 600,
                          background: d.status === 'delivered' ? '#E8F5E9' : '#FFF3E0',
                          color: d.status === 'delivered' ? '#138808' : '#FF9933',
                        }}>
                          {d.status?.toUpperCase()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Retail Info */}
              {product.storeName && (
                <div className="glass-card">
                  <h3 style={s.sectionTitle}>🏪 Retail Information</h3>
                  <div style={s.mfgGrid}>
                    <Meta label="Store" value={product.storeName} />
                    <Meta label="Location" value={product.storeLocation} />
                    <Meta label="Selling Price" value={`₹${product.sellingPrice}`} />
                  </div>
                </div>
              )}

              {/* Supply Chain Timeline */}
              <div className="glass-card">
                <h3 style={s.sectionTitle}>🔗 Supply Chain Journey</h3>
                <Timeline stages={product.timeline || []} />
              </div>
            </div>

            {/* Right column */}
            <div style={s.rightCol}>
              {/* Trust Score */}
              <TrustScoreCard
                score={product.trustScore || 0}
                breakdown={product.trustBreakdown || []}
              />

              {/* Blockchain Proof */}
              <div className="glass-card" style={{ textAlign: 'center' }}>
                <h3 style={s.sectionTitle}>⛓ Blockchain Proof</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center' }}>
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.5rem 1rem', borderRadius: 999,
                    background: product.blockchainTxHash ? '#E8F5E9' : '#FEE2E2',
                    color: product.blockchainTxHash ? '#138808' : '#DC2626',
                    fontSize: '0.82rem', fontWeight: 600,
                  }}>
                    {product.blockchainTxHash ? '✅ Recorded on Chain' : '❌ Not on Chain'}
                  </div>
                  {product.blockchainTxHash && (
                    <div style={{ fontSize: '0.68rem', color: '#9CA3AF', wordBreak: 'break-all', fontFamily: "'JetBrains Mono', monospace" }}>
                      {product.blockchainTxHash}
                    </div>
                  )}
                  <div style={{ marginTop: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', color: '#6B7280' }}>
                      Stages: {product.authenticity?.totalStages || 0} |
                      Distributors: {product.authenticity?.totalDistributors || 0}
                    </span>
                  </div>
                </div>
              </div>

              {/* QR Code */}
              {product.qrCode && (
                <div className="glass-card" style={{ textAlign: 'center' }}>
                  <h3 style={s.sectionTitle}>🔳 QR Code</h3>
                  <div style={{ display: 'inline-block', background: '#F8F9FA', borderRadius: 16, padding: '1rem', border: '1px solid #E9ECF0' }}>
                    <img src={product.qrCode} alt="QR Code" style={{ width: 180, height: 180 }} />
                  </div>
                  <p style={{ fontSize: '0.72rem', color: '#138808', marginTop: '0.75rem' }}>
                    Scan to share this product's journey
                  </p>
                </div>
              )}

              {/* Reviews */}
              <div className="glass-card">
                <h3 style={s.sectionTitle}>⭐ Reviews ({product.reviews?.length || 0})</h3>
                {product.reviews?.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem' }}>
                    {product.reviews.slice(0, 5).map((r, i) => (
                      <div key={i} style={{ padding: '0.6rem 0.8rem', background: '#F8F9FA', borderRadius: 8 }}>
                        <div style={{ marginBottom: '0.25rem' }}>
                          {'⭐'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                        </div>
                        {r.comment && <p style={{ fontSize: '0.82rem', color: '#374151' }}>{r.comment}</p>}
                        <p style={{ fontSize: '0.68rem', color: '#9CA3AF', marginTop: '0.2rem' }}>{fmt(r.createdAt)}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: '#9CA3AF', fontSize: '0.85rem', marginBottom: '1rem' }}>No reviews yet. Be the first!</p>
                )}

                {/* Review form */}
                <form onSubmit={handleReview} style={{ borderTop: '1px solid #E9ECF0', paddingTop: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Your Rating</label>
                    <div style={{ display: 'flex', gap: '0.3rem' }}>
                      {[1, 2, 3, 4, 5].map(n => (
                        <button key={n} type="button"
                          onClick={() => setReviewForm(f => ({ ...f, rating: n }))}
                          style={{
                            background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem',
                            filter: n <= reviewForm.rating ? 'none' : 'grayscale(1) opacity(0.3)',
                          }}>⭐</button>
                      ))}
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Comment (Optional)</label>
                    <textarea className="form-textarea" placeholder="Share your experience..."
                      value={reviewForm.comment}
                      onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                      rows={3} />
                  </div>
                  <button type="submit" className="btn btn-primary btn-full" disabled={submittingReview}>
                    {submittingReview ? <><span className="spinner spinner-sm" /> Submitting…</> : '📝 Submit Review'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer style={s.footer}>
        <span>🌾 Agrofy — Transparent Agricultural Supply Chain · Made in India 🇮🇳</span>
      </footer>
    </div>
  );
}

function Meta({ label, value, mono }) {
  return (
    <div style={{ background: '#F8F9FA', padding: '0.6rem 0.8rem', borderRadius: 8, border: '1px solid #E9ECF0' }}>
      <div style={{ fontSize: '0.65rem', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</div>
      <div style={{ fontFamily: mono ? "'JetBrains Mono', monospace" : 'inherit', fontSize: '0.85rem', color: '#1F2937', fontWeight: 500, marginTop: 2 }}>{value}</div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#F4F6F8', display: 'flex', flexDirection: 'column' },
  header: {
    background: '#000080', padding: '0',
    boxShadow: '0 2px 12px rgba(0,0,128,0.12)',
  },
  headerInner: {
    maxWidth: 1200, margin: '0 auto', padding: '0 1.5rem', height: 60,
    display: 'flex', alignItems: 'center',
  },
  scanSection: {
    textAlign: 'center', padding: '5rem 2rem',
    background: '#fff', borderBottom: '1px solid #E9ECF0',
  },
  errorSection: {
    textAlign: 'center', padding: '5rem 2rem', flex: 1,
  },
  content: {
    maxWidth: 1200, margin: '2rem auto', padding: '0 1.5rem', flex: 1,
  },
  authBanner: {
    display: 'flex', alignItems: 'center', gap: '1rem',
    padding: '1.25rem 1.5rem', borderRadius: 16,
    background: '#fff', border: '1px solid #E9ECF0',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
    marginBottom: '1.5rem',
  },
  authIcon: { fontSize: '2.5rem' },
  mainGrid: { display: 'grid', gridTemplateColumns: '1fr 360px', gap: '1.5rem', alignItems: 'start' },
  leftCol: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  rightCol: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  productHeader: {},
  metaGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem', marginTop: '1.25rem' },
  mfgGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem' },
  sectionTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1.1rem', color: '#000080', marginBottom: '1rem' },
  distChainCard: {
    display: 'flex', alignItems: 'center', gap: '0.75rem',
    padding: '0.75rem 1rem', borderRadius: 10,
    background: '#FFF3E0', border: '1px solid #FFCC80',
  },
  distChainNum: {
    width: 28, height: 28, borderRadius: '50%',
    background: '#FF9933', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '0.78rem', fontWeight: 700, flexShrink: 0,
  },
  footer: {
    textAlign: 'center', padding: '1.5rem',
    color: '#9CA3AF', fontSize: '0.78rem',
    borderTop: '1px solid #E9ECF0', marginTop: 'auto',
    background: '#fff',
  },
};
