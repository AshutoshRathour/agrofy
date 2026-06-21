import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Navbar from '../components/common/Navbar';
import Timeline from '../components/common/Timeline';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function DistributorDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState(0); // 0=assigned, 1=scan, 2=my deliveries
  const [assignedProducts, setAssignedProducts] = useState([]);
  const [searchId, setSearchId] = useState('');
  const [product, setProduct] = useState(null);
  const [searching, setSearching] = useState(false);
  const [myProducts, setMyProducts] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [priceUpdating, setPriceUpdating] = useState(null);
  const [priceForm, setPriceForm] = useState({});
  const [form, setForm] = useState({
    transportType: '', temperature: '', humidity: '',
    pickupLocation: '', deliveryLocation: '',
    pickupTime: '', deliveryTime: '', vehicleId: '', notes: '',
  });

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  useEffect(() => { fetchAssigned(); fetchMine(); }, []);

  const fetchAssigned = async () => {
    try {
      const { data } = await API.get('/distributor/assigned-products');
      setAssignedProducts(data.products || []);
    } catch {}
  };

  const fetchMine = async () => {
    try {
      const { data } = await API.get('/distributor/my-products');
      setMyProducts(data.products);
    } catch {}
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchId.trim()) return;
    setSearching(true); setProduct(null);
    try {
      const { data } = await API.get(`/distributor/product/${searchId.trim().toUpperCase()}`);
      setProduct(data.product);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Product not found');
    } finally { setSearching(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await API.put(`/distributor/update/${product.productId}`, form);
      toast.success('✅ Logistics data submitted successfully!');
      setProduct(data.product);
      fetchMine();
      fetchAssigned();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSubmitting(false); }
  };

  const handlePriceUpdate = async (productId) => {
    const price = priceForm[productId];
    if (!price || price <= 0) return toast.error('Enter a valid price');
    setPriceUpdating(productId);
    try {
      await API.put(`/distributor/selling-price/${productId}`, { sellingPrice: Number(price) });
      toast.success('💰 Selling price updated!');
      fetchAssigned();
      fetchMine();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Price update failed');
    } finally { setPriceUpdating(null); }
  };

  const myUserId = user?._id || user?.id;
  const myEntry = product?.distributors?.find(d => 
    (d.distributorId === myUserId) || (d.distributorId?._id === myUserId)
  ) || (product?.distributor === myUserId ? { status: 'in-transit' } : null);

  const alreadyHandled = product && (
    ['retailer', 'consumer'].includes(product.currentStage) || 
    (myEntry && myEntry.status !== 'assigned')
  );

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
              <div style={s.sideRole}>🚚 Distributor</div>
            </div>
          </div>
          <nav style={s.sideNav}>
            {['Assigned Products', 'Scan Product', 'My Deliveries'].map((t, i) => (
              <button key={i} style={{ ...s.sideBtn, ...(tab === i ? s.sideBtnActive : {}) }}
                onClick={() => setTab(i)}>
                {['📋', '🔍', '📦'][i]} {t}
              </button>
            ))}
          </nav>
          <div style={s.sideStat}>
            <div style={s.statNum}>{assignedProducts.length}</div>
            <div style={s.statLabel}>Assigned Products</div>
          </div>
          <div style={{ ...s.sideStat, marginTop: '0.5rem' }}>
            <div style={{ ...s.statNum, color: '#FF9933' }}>{myProducts.length}</div>
            <div style={s.statLabel}>Deliveries Handled</div>
          </div>
        </aside>

        {/* Main */}
        <main style={s.main}>
          {/* Assigned Products Tab */}
          {tab === 0 && (
            <div className="animate-fadeIn">
              <div style={s.pageHeader}>
                <h2 style={s.pageTitle}>Assigned Products</h2>
              </div>
              {assignedProducts.length === 0
                ? <div style={s.emptyState}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
                    <p style={{ color: '#9CA3AF' }}>No products assigned to you yet. Ask a farmer to assign you.</p>
                  </div>
                : <div style={s.assignedGrid} className="stagger">
                    {assignedProducts.map(p => {
                      const myEntry = p.myDistributorEntry;
                      return (
                        <div key={p._id} style={s.assignedCard} className="glass-card">
                          <div style={s.assignedHeader}>
                            <div>
                              <h4 style={{ color: '#000080', fontFamily: "'Poppins', sans-serif" }}>{p.name}</h4>
                              <p style={{ fontSize: '0.72rem', color: '#9CA3AF', marginTop: 2 }}>{p.productId} · {p.category}</p>
                            </div>
                            <span style={{
                              padding: '0.2rem 0.6rem', borderRadius: 999, fontSize: '0.7rem', fontWeight: 600,
                              background: myEntry?.status === 'assigned' ? '#FFF3E0' : '#E8F5E9',
                              color: myEntry?.status === 'assigned' ? '#FF9933' : '#138808',
                              border: `1px solid ${myEntry?.status === 'assigned' ? '#FFCC80' : '#A5D6A7'}`,
                            }}>
                              {myEntry?.status?.toUpperCase() || 'ASSIGNED'}
                            </span>
                          </div>

                          <div style={s.assignedInfoRow}>
                            <InfoChip label="Farmer" value={p.farmerName} />
                            <InfoChip label="Origin" value={p.farmerLocation} />
                            <InfoChip label="Base Price" value={`₹${p.basePrice}`} />
                            <InfoChip label="Qty" value={`${p.quantity} ${p.unit}`} />
                          </div>

                          {/* Selling Price */}
                          <div style={s.priceSection}>
                            <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#374151' }}>
                              Your Selling Price (₹)
                            </label>
                            <div style={s.priceRow}>
                              <input
                                className="form-input"
                                type="number"
                                placeholder={myEntry?.sellingPrice ? `Current: ₹${myEntry.sellingPrice}` : 'Set price'}
                                value={priceForm[p.productId] || ''}
                                onChange={e => setPriceForm(pf => ({ ...pf, [p.productId]: e.target.value }))}
                                style={{ flex: 1 }}
                              />
                              <button
                                className="btn btn-saffron btn-sm"
                                onClick={() => handlePriceUpdate(p.productId)}
                                disabled={priceUpdating === p.productId}
                              >
                                {priceUpdating === p.productId ? '...' : '💰 Update'}
                              </button>
                            </div>
                            {myEntry?.sellingPrice > 0 && (
                              <div style={{ fontSize: '0.75rem', color: '#138808', marginTop: 4 }}>
                                Current: ₹{myEntry.sellingPrice}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
              }
            </div>
          )}

          {/* Scan/Lookup Tab */}
          {tab === 1 && (
            <div className="animate-fadeIn">
              <div style={s.pageHeader}>
                <h2 style={s.pageTitle}>Scan / Enter Product ID</h2>
              </div>

              {/* Search */}
              <form onSubmit={handleSearch} style={s.searchRow}>
                <input className="form-input" placeholder="e.g. AGFY-A1B2C3D4"
                  value={searchId} onChange={e => setSearchId(e.target.value)}
                  style={{ flex: 1, textTransform: 'uppercase' }} />
                <button type="submit" className="btn btn-primary" disabled={searching}>
                  {searching ? <span className="spinner spinner-sm" /> : '🔍 Search'}
                </button>
              </form>

              {/* Product info */}
              {product && (
                <div className="animate-slideUp" style={s.productArea}>
                  {/* Basic info */}
                  <div style={s.infoCard} className="glass-card">
                    <div style={s.infoHeader}>
                      <div>
                        <h3 style={{ fontFamily: "'Poppins', sans-serif", color: '#000080' }}>{product.name}</h3>
                        <p style={{ fontSize: '0.8rem', color: '#9CA3AF', marginTop: 2 }}>
                          {product.productId} · {product.category} · {product.farmerLocation}
                        </p>
                      </div>
                      <div style={{
                        padding: '0.4rem 1rem', borderRadius: 999,
                        background: alreadyHandled ? '#E8EAF6' : '#E8F5E9',
                        color: alreadyHandled ? '#000080' : '#138808',
                        border: `1px solid ${alreadyHandled ? '#9FA8DA' : '#A5D6A7'}`,
                        fontSize: '0.78rem', fontWeight: 600,
                      }}>
                        {alreadyHandled ? '⚠ Already Processed' : '✅ Ready for Pickup'}
                      </div>
                    </div>
                    <div style={s.infoGrid}>
                      <InfoChip label="Farmer" value={product.farmerName} />
                      <InfoChip label="Qty" value={`${product.quantity} ${product.unit}`} />
                      <InfoChip label="Base Price" value={`₹${product.basePrice}`} />
                      <InfoChip label="Harvested" value={new Date(product.harvestDate).toLocaleDateString('en-IN')} />
                    </div>
                  </div>

                  {/* Timeline */}
                  <div style={s.timelineCard} className="glass-card">
                    <h3 style={s.cardTitle}>Supply Chain Timeline</h3>
                    <Timeline stages={product.stages || []} />
                  </div>

                  {/* Logistics form */}
                  {!alreadyHandled && (
                    <div style={s.formCard} className="glass-card">
                      <h3 style={s.cardTitle}>📋 Add Logistics Data</h3>
                      <form onSubmit={handleSubmit}>
                        <div className="form-grid form-grid-2">
                          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                            <label className="form-label" style={{ color: '#000080', fontWeight: 600 }}>Your Selling Price (₹) *</label>
                            <input className="form-input" type="number" required placeholder="e.g. 150"
                              value={form.sellingPrice || ''} onChange={set('sellingPrice')} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Transport Type *</label>
                            <select className="form-select" required value={form.transportType} onChange={set('transportType')}>
                              <option value="">Select type</option>
                              {['Truck', 'Refrigerated Truck', 'Van', 'Rail', 'Ship', 'Air Cargo'].map(t => <option key={t}>{t}</option>)}
                            </select>
                          </div>
                          <div className="form-group">
                            <label className="form-label">Vehicle / Container ID</label>
                            <input className="form-input" placeholder="e.g. TN-01-AB-1234"
                              value={form.vehicleId} onChange={set('vehicleId')} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Temperature (°C)</label>
                            <input className="form-input" type="number" placeholder="e.g. 4"
                              value={form.temperature} onChange={set('temperature')} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Humidity (%)</label>
                            <input className="form-input" type="number" placeholder="e.g. 65"
                              value={form.humidity} onChange={set('humidity')} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Pickup Location *</label>
                            <input className="form-input" required placeholder="e.g. Ratnagiri Mandi"
                              value={form.pickupLocation} onChange={set('pickupLocation')} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Delivery Location *</label>
                            <input className="form-input" required placeholder="e.g. Mumbai Wholesale Market"
                              value={form.deliveryLocation} onChange={set('deliveryLocation')} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Pickup Time</label>
                            <input className="form-input" type="datetime-local"
                              value={form.pickupTime} onChange={set('pickupTime')} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Expected Delivery</label>
                            <input className="form-input" type="datetime-local"
                              value={form.deliveryTime} onChange={set('deliveryTime')} />
                          </div>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Notes</label>
                          <textarea className="form-textarea" placeholder="Any special handling notes..."
                            value={form.notes} onChange={set('notes')} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                            {submitting ? <><span className="spinner spinner-sm" /> Submitting…</> : '🚚 Submit Logistics'}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* My Deliveries Tab */}
          {tab === 2 && (
            <div className="animate-fadeIn">
              <div style={s.pageHeader}>
                <h2 style={s.pageTitle}>My Deliveries</h2>
              </div>
              {myProducts.length === 0
                ? <div style={s.emptyState}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚚</div>
                    <p style={{ color: '#9CA3AF' }}>No products handled yet. Search and process a product first.</p>
                  </div>
                : <div style={s.listGrid} className="stagger">
                    {myProducts.map(p => (
                      <div key={p._id} style={s.listCard} className="glass-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <h4 style={{ color: '#000080', fontFamily: "'Poppins', sans-serif" }}>{p.name}</h4>
                            <p style={{ fontSize: '0.75rem', color: '#9CA3AF', marginTop: 2 }}>{p.productId}</p>
                          </div>
                          <span style={{ padding: '0.25rem 0.75rem', borderRadius: 999, fontSize: '0.72rem', fontWeight: 600,
                            background: '#FFF3E0', color: '#FF9933', border: '1px solid #FFCC80' }}>
                            {p.currentStage}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#6B7280', marginTop: '0.5rem' }}>
                          {p.logistics?.pickupLocation} → {p.logistics?.deliveryLocation}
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
      <div style={{ fontSize: '0.85rem', color: '#1F2937', fontWeight: 500, marginTop: 2 }}>{value}</div>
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
    background: 'linear-gradient(135deg, #FF9933, #FFB74D)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '1.1rem', fontWeight: 700, color: '#fff', flexShrink: 0,
  },
  sideUserName: { fontWeight: 600, color: '#fff', fontSize: '0.95rem' },
  sideRole: { fontSize: '0.78rem', color: '#FFB74D' },
  sideNav: { display: 'flex', flexDirection: 'column', gap: '0.4rem' },
  sideBtn: {
    display: 'flex', alignItems: 'center', gap: '0.6rem',
    padding: '0.7rem 0.9rem', borderRadius: 10,
    background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.6)',
    fontSize: '0.88rem', cursor: 'pointer', textAlign: 'left',
    transition: 'all 0.2s', fontFamily: "'DM Sans', sans-serif",
  },
  sideBtnActive: {
    background: 'rgba(255,153,51,0.3)', color: '#FFB74D',
    border: '1px solid rgba(255,153,51,0.5)',
  },
  sideStat: {
    marginTop: 'auto', padding: '1rem',
    background: 'rgba(255,255,255,0.1)', borderRadius: 12, textAlign: 'center',
  },
  statNum: { fontFamily: "'Poppins', sans-serif", fontSize: '1.8rem', color: '#FFB74D' },
  statLabel: { fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)' },
  main: { padding: '2rem', overflowY: 'auto' },
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  pageTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1.6rem', color: '#000080' },
  emptyState: { textAlign: 'center', padding: '4rem' },
  searchRow: { display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' },
  productArea: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  infoCard: {},
  infoHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' },
  infoGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.6rem' },
  timelineCard: {},
  formCard: {},
  cardTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1.1rem', color: '#000080', marginBottom: '1.25rem' },
  listGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' },
  listCard: {},
  assignedGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' },
  assignedCard: {},
  assignedHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' },
  assignedInfoRow: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', marginBottom: '1rem' },
  priceSection: { borderTop: '1px solid #E9ECF0', paddingTop: '0.75rem' },
  priceRow: { display: 'flex', gap: '0.5rem', marginTop: '0.4rem' },
};
