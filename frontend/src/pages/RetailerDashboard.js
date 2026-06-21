import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Navbar from '../components/common/Navbar';
import Timeline from '../components/common/Timeline';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function RetailerDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);
  const [searchId, setSearchId] = useState('');
  const [product, setProduct] = useState(null);
  const [searching, setSearching] = useState(false);
  const [myProducts, setMyProducts] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    sellingPrice: '', stock: '', storeLocation: '', storeName: '', shelfLife: '',
  });

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  useEffect(() => { fetchMine(); }, []);

  const fetchMine = async () => {
    try {
      const { data } = await API.get('/retailer/my-products');
      setMyProducts(data.products);
    } catch {}
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setSearching(true); setProduct(null);
    try {
      const { data } = await API.get(`/retailer/product/${searchId.trim().toUpperCase()}`);
      setProduct(data.product);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Product not found');
    } finally { setSearching(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await API.put(`/retailer/update/${product.productId}`, form);
      toast.success('🏪 Retail data submitted! Product lifecycle complete!');
      setProduct(data.product);
      fetchMine();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSubmitting(false); }
  };

  const canUpdate = product && product.currentStage === 'distributor';
  const alreadyDone = product && ['retailer', 'consumer'].includes(product.currentStage);

  return (
    <div style={{ minHeight: '100vh', background: '#F4F6F8' }}>
      <Navbar />
      <div style={s.container}>
        {/* Sidebar */}
        <aside style={s.sidebar}>
          <div style={s.sideHeader}>
            <div style={s.avatar}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <div style={s.sideUserName}>{user?.name}</div>
              <div style={s.sideRole}>🏪 Retailer</div>
            </div>
          </div>
          <nav style={s.sideNav}>
            {['Add Product', 'My Store'].map((t, i) => (
              <button key={i} style={{ ...s.sideBtn, ...(tab === i ? s.sideBtnActive : {}) }}
                onClick={() => setTab(i)}>
                {i === 0 ? '🔍' : '🏪'} {t}
              </button>
            ))}
          </nav>
          <div style={s.sideStat}>
            <div style={s.statNum}>{myProducts.length}</div>
            <div style={s.statLabel}>Products in Store</div>
          </div>
        </aside>

        {/* Main */}
        <main style={s.main}>
          {/* Add Product tab */}
          {tab === 0 && (
            <div className="animate-fadeIn">
              <div style={s.pageHeader}>
                <h2 style={s.pageTitle}>Add Product to Store</h2>
              </div>

              <form onSubmit={handleSearch} style={s.searchRow}>
                <input className="form-input" placeholder="Enter Product ID (e.g. AGFY-A1B2C3D4)"
                  value={searchId} onChange={e => setSearchId(e.target.value)}
                  style={{ flex: 1, textTransform: 'uppercase' }} />
                <button type="submit" className="btn btn-primary" disabled={searching}>
                  {searching ? <span className="spinner spinner-sm" /> : '🔍 Search'}
                </button>
              </form>

              {product && (
                <div className="animate-slideUp" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {/* Stage warning */}
                  {!canUpdate && !alreadyDone && (
                    <div className="alert alert-info">
                      ⚠ This product is still at <strong>{product.currentStage}</strong> stage. 
                      It must pass through the Distributor before it can be retailed.
                    </div>
                  )}
                  {alreadyDone && (
                    <div className="alert alert-success">
                      ✅ This product has already been processed by a retailer.
                    </div>
                  )}

                  {/* Info */}
                  <div className="glass-card">
                    <h3 style={{ fontFamily: "'Poppins', sans-serif", color: '#000080', marginBottom: '1rem' }}>
                      {product.name}
                    </h3>
                    <div style={s.infoGrid}>
                      <InfoChip label="Product ID" value={product.productId} />
                      <InfoChip label="Origin" value={product.farmerLocation} />
                      <InfoChip label="Quantity" value={`${product.quantity} ${product.unit}`} />
                      <InfoChip label="Base Price" value={`₹${product.basePrice}`} />
                      <InfoChip label="Farmer" value={product.farmerName} />
                      <InfoChip label="Stage" value={product.currentStage?.toUpperCase()} />
                    </div>
                  </div>

                  {/* Timeline */}
                  <div className="glass-card">
                    <h3 style={s.cardTitle}>Supply Chain History</h3>
                    <Timeline stages={product.stages || []} />
                  </div>

                  {/* Retail form */}
                  {canUpdate && (
                    <div className="glass-card">
                      <h3 style={s.cardTitle}>🏪 Add Store Details</h3>
                      <form onSubmit={handleSubmit}>
                        <div className="form-grid form-grid-2">
                          <div className="form-group">
                            <label className="form-label">Store Name *</label>
                            <input className="form-input" required placeholder="e.g. FreshMart Juhu"
                              value={form.storeName} onChange={set('storeName')} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Store Location *</label>
                            <input className="form-input" required placeholder="e.g. Juhu, Mumbai"
                              value={form.storeLocation} onChange={set('storeLocation')} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Selling Price (₹) *</label>
                            <input className="form-input" type="number" required min="1"
                              placeholder={`Base: ₹${product.basePrice}`}
                              value={form.sellingPrice} onChange={set('sellingPrice')} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Stock Available (units) *</label>
                            <input className="form-input" type="number" required min="1" placeholder="e.g. 50"
                              value={form.stock} onChange={set('stock')} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Shelf Life</label>
                            <input className="form-input" placeholder="e.g. 5 days"
                              value={form.shelfLife} onChange={set('shelfLife')} />
                          </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                            {submitting
                              ? <><span className="spinner spinner-sm" /> Submitting…</>
                              : '🏪 Add to Store'
                            }
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* My Store tab */}
          {tab === 1 && (
            <div className="animate-fadeIn">
              <div style={s.pageHeader}>
                <h2 style={s.pageTitle}>My Store Inventory</h2>
              </div>
              {myProducts.length === 0
                ? <div style={{ textAlign: 'center', padding: '4rem' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏪</div>
                    <p style={{ color: '#9CA3AF' }}>No products in your store yet.</p>
                  </div>
                : <div style={s.listGrid} className="stagger">
                    {myProducts.map(p => (
                      <div key={p._id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <h4 style={{ color: '#000080', fontFamily: "'Poppins', sans-serif", marginBottom: 4 }}>{p.name}</h4>
                          <p style={{ fontSize: '0.75rem', color: '#9CA3AF' }}>{p.productId}</p>
                          <p style={{ fontSize: '0.82rem', color: '#000080', marginTop: 4, fontWeight: 500 }}>
                            ₹{p.retail?.sellingPrice} · {p.retail?.stock} units · {p.retail?.storeName}
                          </p>
                        </div>
                        <div style={{ padding: '0.25rem 0.75rem', borderRadius: 999, fontSize: '0.72rem', fontWeight: 600,
                          background: '#E8EAF6', color: '#000080', border: '1px solid #9FA8DA' }}>
                          {p.currentStage}
                        </div>
                      </div>
                    ))}
                  </div>
              }
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function InfoChip({ label, value }) {
  return (
    <div style={{ background: '#F8F9FA', padding: '0.6rem 0.8rem', borderRadius: 8, border: '1px solid #E9ECF0' }}>
      <div style={{ fontSize: '0.65rem', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</div>
      <div style={{ fontSize: '0.85rem', color: '#1F2937', fontWeight: 500, marginTop: 2 }}>{value || '—'}</div>
    </div>
  );
}

const s = {
  container: { display: 'grid', gridTemplateColumns: '260px 1fr', minHeight: 'calc(100vh - 68px)' },
  sidebar: {
    padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem',
    background: '#000080', color: '#fff',
  },
  sideHeader: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  avatar: {
    width: 44, height: 44, borderRadius: '50%',
    background: 'linear-gradient(135deg, #1a237e, #3949AB)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '1.1rem', fontWeight: 700, color: '#fff', flexShrink: 0,
  },
  sideUserName: { fontWeight: 600, color: '#fff', fontSize: '0.95rem' },
  sideRole: { fontSize: '0.78rem', color: '#9FA8DA' },
  sideNav: { display: 'flex', flexDirection: 'column', gap: '0.4rem' },
  sideBtn: {
    display: 'flex', alignItems: 'center', gap: '0.6rem',
    padding: '0.7rem 0.9rem', borderRadius: 10,
    background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.6)',
    fontSize: '0.88rem', cursor: 'pointer', textAlign: 'left',
    transition: 'all 0.2s', fontFamily: "'DM Sans', sans-serif",
  },
  sideBtnActive: {
    background: 'rgba(63,81,181,0.4)', color: '#9FA8DA',
    border: '1px solid rgba(63,81,181,0.6)',
  },
  sideStat: {
    marginTop: 'auto', padding: '1rem',
    background: 'rgba(255,255,255,0.1)', borderRadius: 12, textAlign: 'center',
  },
  statNum: { fontFamily: "'Poppins', sans-serif", fontSize: '2rem', color: '#9FA8DA' },
  statLabel: { fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)' },
  main: { padding: '2rem', overflowY: 'auto' },
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  pageTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1.6rem', color: '#000080' },
  searchRow: { display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' },
  infoGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem' },
  cardTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1.1rem', color: '#000080', marginBottom: '1.25rem' },
  listGrid: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
};
