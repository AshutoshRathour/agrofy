import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { QRCodeSVG } from 'qrcode.react';
import Navbar from '../components/common/Navbar';
import ProductCard from '../components/common/ProductCard';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

const TABS = ['My Products', 'Create Product'];

export default function FarmerDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [images, setImages] = useState([]); // base64
  const [distributors, setDistributors] = useState([]);
  const [selectedDistIds, setSelectedDistIds] = useState([]);
  const fileRef = useRef();

  const [form, setForm] = useState({
    name: '', quantity: '', unit: 'kg', harvestDate: '',
    basePrice: '', farmerLocation: '', description: '', category: 'Vegetable',
    batchNumber: '', manufacturingDate: '', expiryDate: '', grade: '',
    organicCertified: false,
  });

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  useEffect(() => { fetchProducts(); fetchDistributors(); }, []);

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const { data } = await API.get('/products/my');
      setProducts(data.products);
    } catch { toast.error('Failed to load products'); }
    finally { setLoadingProducts(false); }
  };

  const fetchDistributors = async () => {
    try {
      const { data } = await API.get('/products/distributors/available');
      setDistributors(data.distributors || []);
    } catch {}
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files).slice(0, 5);
    Promise.all(files.map(f => new Promise((res) => {
      const reader = new FileReader();
      reader.onload = () => res(reader.result);
      reader.readAsDataURL(f);
    }))).then(setImages);
  };

  const toggleDist = (id) => {
    setSelectedDistIds(prev =>
      prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
    );
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        images,
        distributorIds: selectedDistIds,
        manufacturingInfo: {
          batchNumber: form.batchNumber,
          manufacturingDate: form.manufacturingDate || undefined,
          expiryDate: form.expiryDate || undefined,
          grade: form.grade,
          organicCertified: form.organicCertified,
        }
      };
      const { data } = await API.post('/products/create', payload);
      toast.success(`🌱 Product "${data.product.name}" created! ID: ${data.product.productId}`);
      setProducts(p => [data.product, ...p]);
      setTab(0);
      setForm({ name: '', quantity: '', unit: 'kg', harvestDate: '', basePrice: '', farmerLocation: '', description: '', category: 'Vegetable', batchNumber: '', manufacturingDate: '', expiryDate: '', grade: '', organicCertified: false });
      setImages([]);
      setSelectedDistIds([]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create product');
    } finally { setSubmitting(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F4F6F8' }}>
      <Navbar />
      <div style={s.container}>
        {/* Sidebar */}
        <aside style={s.sidebar}>
          <div style={s.sideHeader}>
            <div style={s.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
            <div>
              <div style={s.sideUserName}>{user?.name}</div>
              <div style={s.sideRole}>🌱 Farmer</div>
            </div>
          </div>
          <nav style={s.sideNav}>
            {TABS.map((t, i) => (
              <button key={i} style={{ ...s.sideBtn, ...(tab === i ? s.sideBtnActive : {}) }}
                onClick={() => { setTab(i); setSelectedProduct(null); }}>
                {i === 0 ? '📦' : '➕'} {t}
              </button>
            ))}
          </nav>
          <div style={s.sideStat}>
            <div style={s.statNum}>{products.length}</div>
            <div style={s.statLabel}>Products Registered</div>
          </div>
        </aside>

        {/* Main */}
        <main style={s.main}>
          {/* Product detail modal */}
          {selectedProduct && (
            <ProductDetail product={selectedProduct} onClose={() => setSelectedProduct(null)} distributors={distributors} onRefresh={fetchProducts} />
          )}

          {/* My Products tab */}
          {tab === 0 && !selectedProduct && (
            <div className="animate-fadeIn">
              <div style={s.pageHeader}>
                <h2 style={s.pageTitle}>My Products</h2>
                <button className="btn btn-primary" onClick={() => setTab(1)}>+ New Product</button>
              </div>
              {loadingProducts
                ? <div className="loading-center"><div className="spinner" /></div>
                : products.length === 0
                  ? <EmptyState onCta={() => setTab(1)} />
                  : (
                    <div style={s.productGrid} className="stagger">
                      {products.map(p => (
                        <ProductCard key={p._id} product={p} onClick={() => setSelectedProduct(p)} />
                      ))}
                    </div>
                  )
              }
            </div>
          )}

          {/* Create Product tab */}
          {tab === 1 && (
            <div className="animate-fadeIn">
              <div style={s.pageHeader}>
                <h2 style={s.pageTitle}>Register New Product</h2>
              </div>
              <div style={s.formCard} className="glass-card">
                <form onSubmit={handleCreate}>
                  <h3 style={s.formSectionTitle}>📋 Basic Information</h3>
                  <div className="form-grid form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Product Name *</label>
                      <input className="form-input" required placeholder="e.g. Alphonso Mango"
                        value={form.name} onChange={set('name')} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Category *</label>
                      <select className="form-select" value={form.category} onChange={set('category')}>
                        {['Vegetable','Fruit','Grain','Spice','Dairy','Other'].map(c => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-grid form-grid-3">
                    <div className="form-group">
                      <label className="form-label">Quantity *</label>
                      <input className="form-input" type="number" required min="1" placeholder="100"
                        value={form.quantity} onChange={set('quantity')} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Unit</label>
                      <select className="form-select" value={form.unit} onChange={set('unit')}>
                        {['kg','g','litre','dozen','piece','quintal'].map(u => <option key={u}>{u}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Base Price (₹) *</label>
                      <input className="form-input" type="number" required min="1" placeholder="50"
                        value={form.basePrice} onChange={set('basePrice')} />
                    </div>
                  </div>

                  <div className="form-grid form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Harvest Date *</label>
                      <input className="form-input" type="date" required
                        value={form.harvestDate} onChange={set('harvestDate')} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Farm Location *</label>
                      <input className="form-input" required placeholder="e.g. Ratnagiri, Maharashtra"
                        value={form.farmerLocation} onChange={set('farmerLocation')} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea className="form-textarea" placeholder="Describe your product quality, variety, farming method..."
                      value={form.description} onChange={set('description')} />
                  </div>

                  {/* Manufacturing Info */}
                  <div style={s.divider} />
                  <h3 style={s.formSectionTitle}>🏭 Manufacturing Information (Optional)</h3>
                  <div className="form-grid form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Batch Number</label>
                      <input className="form-input" placeholder="e.g. BATCH-2025-001"
                        value={form.batchNumber} onChange={set('batchNumber')} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Grade</label>
                      <input className="form-input" placeholder="e.g. A+, Premium"
                        value={form.grade} onChange={set('grade')} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Manufacturing Date</label>
                      <input className="form-input" type="date"
                        value={form.manufacturingDate} onChange={set('manufacturingDate')} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Expiry Date</label>
                      <input className="form-input" type="date"
                        value={form.expiryDate} onChange={set('expiryDate')} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={form.organicCertified}
                        onChange={e => setForm(f => ({ ...f, organicCertified: e.target.checked }))} />
                      <span style={{ fontSize: '0.88rem', color: '#374151' }}>Organic Certified</span>
                    </label>
                  </div>

                  {/* Assign Distributors */}
                  {distributors.length > 0 && (
                    <>
                      <div style={s.divider} />
                      <h3 style={s.formSectionTitle}>🚚 Assign Distributors (Optional)</h3>
                      <div style={s.distGrid}>
                        {distributors.map(d => (
                          <div key={d._id} style={{
                            ...s.distCard,
                            ...(selectedDistIds.includes(d._id) ? s.distCardActive : {})
                          }} onClick={() => toggleDist(d._id)}>
                            <div style={s.distCheck}>{selectedDistIds.includes(d._id) ? '✓' : ''}</div>
                            <div>
                              <div style={{ fontWeight: 600, color: '#1F2937', fontSize: '0.88rem' }}>{d.name}</div>
                              <div style={{ fontSize: '0.72rem', color: '#9CA3AF' }}>{d.organization || d.email}</div>
                              {d.location && <div style={{ fontSize: '0.72rem', color: '#9CA3AF' }}>📍 {d.location}</div>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {/* Image upload */}
                  <div style={s.divider} />
                  <div className="form-group">
                    <label className="form-label">Product Images (up to 5)</label>
                    <div style={s.uploadZone} onClick={() => fileRef.current.click()}>
                      <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={handleImages} />
                      {images.length > 0 ? (
                        <div style={s.previewGrid}>
                          {images.map((src, i) => (
                            <img key={i} src={src} alt="" style={s.previewImg} />
                          ))}
                          <div style={s.previewAdd}>+ Add more</div>
                        </div>
                      ) : (
                        <div style={s.uploadPrompt}>
                          <span style={{ fontSize: '2rem' }}>📸</span>
                          <p style={{ color: '#9CA3AF', fontSize: '0.88rem' }}>
                            Click to upload product images<br />
                            <small>PNG, JPG — will be stored on IPFS</small>
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => setTab(0)}>Cancel</button>
                    <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                      {submitting
                        ? <><span className="spinner spinner-sm" /> Creating…</>
                        : '🌾 Register Product'
                      }
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function ProductDetail({ product, onClose, distributors, onRefresh }) {
  const [assigning, setAssigning] = useState(false);
  const [selIds, setSelIds] = useState([]);

  const handleAssign = async () => {
    if (!selIds.length) return toast.error('Select at least one distributor');
    setAssigning(true);
    try {
      await API.post(`/products/${product.productId}/assign-distributors`, { distributorIds: selIds });
      toast.success('Distributors assigned!');
      setSelIds([]);
      onRefresh();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed');
    } finally { setAssigning(false); }
  };

  const existingDistIds = (product.distributors || []).map(d => d.distributorId?.toString?.() || d.distributorId);
  const availableDists = distributors.filter(d => !existingDistIds.includes(d._id));

  return (
    <div className="animate-scaleIn" style={s.detailOverlay}>
      <div style={s.detailCard}>
        <div style={s.detailHeader}>
          <h2 style={{ fontFamily: "'Poppins', sans-serif", color: '#000080' }}>{product.name}</h2>
          <button style={s.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          <Info label="Product ID" value={product.productId} mono />
          <Info label="Stage" value={product.currentStage?.toUpperCase()} />
          <Info label="Trust Score" value={`${product.trustScore || 0}/100`} />
          <Info label="Base Price" value={`₹${product.basePrice}`} />
        </div>

        {/* Assigned Distributors */}
        {product.distributors?.length > 0 && (
          <div style={{ marginBottom: '1.25rem' }}>
            <h4 style={{ fontSize: '0.85rem', color: '#000080', marginBottom: '0.5rem' }}>Assigned Distributors</h4>
            {product.distributors.map((d, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0.6rem', background: '#FFF3E0', borderRadius: 8, marginBottom: 4, fontSize: '0.82rem' }}>
                <span style={{ color: '#1F2937' }}>{d.distributorName}</span>
                <span style={{ color: '#FF9933', fontWeight: 600 }}>₹{d.sellingPrice || '—'}</span>
              </div>
            ))}
          </div>
        )}

        {/* Assign more */}
        {availableDists.length > 0 && (
          <div style={{ marginBottom: '1.25rem' }}>
            <h4 style={{ fontSize: '0.85rem', color: '#000080', marginBottom: '0.5rem' }}>Assign More Distributors</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', maxHeight: 150, overflowY: 'auto' }}>
              {availableDists.map(d => (
                <label key={d._id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.6rem', background: selIds.includes(d._id) ? '#E8F5E9' : '#F8F9FA', borderRadius: 8, cursor: 'pointer', fontSize: '0.82rem' }}>
                  <input type="checkbox" checked={selIds.includes(d._id)}
                    onChange={() => setSelIds(prev => prev.includes(d._id) ? prev.filter(x => x !== d._id) : [...prev, d._id])} />
                  {d.name} {d.organization ? `(${d.organization})` : ''}
                </label>
              ))}
            </div>
            <button className="btn btn-saffron btn-sm" onClick={handleAssign} disabled={assigning} style={{ marginTop: '0.5rem' }}>
              {assigning ? 'Assigning…' : '🚚 Assign Selected'}
            </button>
          </div>
        )}

        {/* QR Code */}
        {product.qrUrl && (
          <div style={s.qrSection}>
            <p style={s.qrLabel}>Scan QR to view product journey</p>
            <div style={s.qrBox}>
              <QRCodeSVG value={product.qrUrl} size={160} bgColor="transparent" fgColor="#000080" />
            </div>
            <p style={s.qrUrl}>{product.qrUrl}</p>
          </div>
        )}

        <button className="btn btn-secondary btn-full" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

function Info({ label, value, mono }) {
  return (
    <div style={{ background: '#F8F9FA', padding: '0.7rem 0.9rem', borderRadius: 10, border: '1px solid #E9ECF0' }}>
      <div style={{ fontSize: '0.7rem', color: '#9CA3AF', textTransform: 'uppercase', marginBottom: 3 }}>{label}</div>
      <div style={{ fontFamily: mono ? "'JetBrains Mono', monospace" : 'inherit', fontSize: '0.88rem', color: '#1F2937', fontWeight: 500 }}>{value}</div>
    </div>
  );
}

function EmptyState({ onCta }) {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#9CA3AF' }}>
      <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🌱</div>
      <h3 style={{ color: '#000080', marginBottom: '0.5rem' }}>No products yet</h3>
      <p style={{ marginBottom: '1.5rem', fontSize: '0.9rem' }}>Register your first crop to get started</p>
      <button className="btn btn-primary" onClick={onCta}>+ Register Product</button>
    </div>
  );
}

const API_IMPORT = API; // just to avoid unused import warning in some setups

const s = {
  container: { display: 'grid', gridTemplateColumns: '260px 1fr', minHeight: 'calc(100vh - 68px)' },
  sidebar: {
    padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem',
    background: '#000080', color: '#fff',
  },
  sideHeader: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  avatar: {
    width: 44, height: 44, borderRadius: '50%',
    background: 'linear-gradient(135deg, #138808, #4CAF50)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '1.1rem', fontWeight: 700, color: '#fff', flexShrink: 0,
  },
  sideUserName: { fontWeight: 600, color: '#fff', fontSize: '0.95rem' },
  sideRole: { fontSize: '0.78rem', color: '#81C784' },
  sideNav: { display: 'flex', flexDirection: 'column', gap: '0.4rem' },
  sideBtn: {
    display: 'flex', alignItems: 'center', gap: '0.6rem',
    padding: '0.7rem 0.9rem', borderRadius: 10,
    background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.6)',
    fontSize: '0.88rem', cursor: 'pointer', textAlign: 'left',
    transition: 'all 0.2s', fontFamily: "'DM Sans', sans-serif",
  },
  sideBtnActive: {
    background: 'rgba(19,136,8,0.3)', color: '#81C784',
    border: '1px solid rgba(19,136,8,0.5)',
  },
  sideStat: {
    marginTop: 'auto', padding: '1rem',
    background: 'rgba(255,255,255,0.1)', borderRadius: 12, textAlign: 'center',
  },
  statNum: { fontFamily: "'Poppins', sans-serif", fontSize: '2rem', color: '#81C784' },
  statLabel: { fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)' },
  main: { padding: '2rem', overflowY: 'auto' },
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  pageTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1.6rem', color: '#000080' },
  productGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' },
  formCard: { maxWidth: 750 },
  formSectionTitle: {
    fontFamily: "'Poppins', sans-serif", fontSize: '1rem', color: '#000080',
    marginBottom: '1rem', fontWeight: 600,
  },
  divider: { height: 1, background: '#E9ECF0', margin: '1.5rem 0' },
  distGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.5rem' },
  distCard: {
    display: 'flex', alignItems: 'center', gap: '0.5rem',
    padding: '0.6rem 0.8rem', borderRadius: 10,
    background: '#F8F9FA', border: '2px solid #E9ECF0',
    cursor: 'pointer', transition: 'all 0.2s',
  },
  distCardActive: {
    background: '#FFF3E0', borderColor: '#FF9933',
  },
  distCheck: {
    width: 24, height: 24, borderRadius: 6,
    background: '#E9ECF0', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '0.75rem', fontWeight: 700, color: '#FF9933', flexShrink: 0,
  },
  uploadZone: {
    border: '2px dashed #D1D5DB',
    borderRadius: 14, padding: '1.5rem',
    cursor: 'pointer', transition: 'border-color 0.2s',
    minHeight: 120, background: '#FAFBFC',
  },
  uploadPrompt: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' },
  previewGrid: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem' },
  previewImg: { width: 80, height: 80, objectFit: 'cover', borderRadius: 8 },
  previewAdd: {
    width: 80, height: 80, borderRadius: 8,
    border: '1px dashed #D1D5DB',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '0.75rem', color: '#9CA3AF',
  },
  detailOverlay: {
    position: 'fixed', inset: 0, zIndex: 200,
    background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '1rem',
  },
  detailCard: {
    width: '100%', maxWidth: 520, borderRadius: 20, padding: '2rem',
    background: '#fff', boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
    border: '1px solid #E9ECF0', maxHeight: '90vh', overflowY: 'auto',
  },
  detailHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  closeBtn: {
    width: 34, height: 34, borderRadius: '50%',
    background: '#F4F6F8', border: '1px solid #E9ECF0',
    color: '#6B7280', fontSize: '1rem', cursor: 'pointer',
  },
  qrSection: { textAlign: 'center', margin: '1.25rem 0' },
  qrLabel: { fontSize: '0.82rem', color: '#6B7280', marginBottom: '0.75rem' },
  qrBox: {
    display: 'inline-block',
    background: '#F8F9FA',
    border: '1px solid #E9ECF0',
    borderRadius: 14, padding: '1rem',
  },
  qrUrl: { fontSize: '0.72rem', color: '#138808', marginTop: '0.6rem', wordBreak: 'break-all' },
};
