import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import toast from 'react-hot-toast';
import './Inventory.css';

// Import Glass Icons
import { 
  FaPills, FaExclamationTriangle, FaTimesCircle, FaBoxes, FaRupeeSign,
  FaSearch, FaPlus, FaExchangeAlt, FaEdit, FaTrash, FaTimes,
  FaCalendarAlt, FaBuilding, FaTag, FaBarcode, FaDollarSign,
  FaMapMarkerAlt, FaClipboardList, FaCheckCircle, FaClock,
  FaUndo, FaSync, FaWarehouse, FaIndustry, FaPercent
} from 'react-icons/fa';
import { GiMedicines, GiHealthNormal } from 'react-icons/gi';
import { MdWarning, MdLocalPharmacy, MdVerified } from 'react-icons/md';

const Inventory = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('medicines');
  const [medicines, setMedicines] = useState([]);
  const [returns, setReturns] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const [form, setForm] = useState({
    name: '', category: '', batchNumber: '', manufacturer: '',
    quantity: '', unit: 'tablets', purchasePrice: '', sellingPrice: '',
    expiryDate: '', supplier: '', location: 'Main Store',
    minStockLevel: '50', description: ''
  });

  const [returnForm, setReturnForm] = useState({
    medicine: '', quantity: '', reason: '', notes: ''
  });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [medRes, retRes, statRes] = await Promise.all([
        API.get('/inventory'),
        API.get('/inventory/returns'),
        API.get('/inventory/stats')
      ]);
      setMedicines(medRes.data);
      setReturns(retRes.data);
      setStats(statRes.data);
    } catch (err) {
      toast.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMedicine = async (e) => {
    e.preventDefault();
    try {
      await API.post('/inventory', form);
      toast.success('Medicine added successfully!');
      setShowAddModal(false);
      setForm({
        name: '', category: '', batchNumber: '', manufacturer: '',
        quantity: '', unit: 'tablets', purchasePrice: '', sellingPrice: '',
        expiryDate: '', supplier: '', location: 'Main Store',
        minStockLevel: '50', description: ''
      });
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add medicine');
    }
  };

  const handleReturn = async (e) => {
    e.preventDefault();
    try {
      await API.post('/inventory/returns', returnForm);
      toast.success('Return request submitted!');
      setShowReturnModal(false);
      setReturnForm({ medicine: '', quantity: '', reason: '', notes: '' });
      fetchAll();
    } catch (err) {
      toast.error('Failed to submit return');
    }
  };

  const handleReturnStatus = async (id, status) => {
    try {
      await API.put(`/inventory/returns/${id}`, { status });
      toast.success(`Return ${status} successfully!`);
      fetchAll();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this medicine?')) return;
    try {
      await API.delete(`/inventory/${id}`);
      toast.success('Medicine deleted');
      fetchAll();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      active: '#10b981',
      expired: '#ef4444',
      low_stock: '#f59e0b',
      out_of_stock: '#6b7280'
    };
    return colors[status] || '#10b981';
  };

  const getStatusIcon = (status) => {
    const icons = {
      active: <FaCheckCircle size={12} />,
      expired: <FaTimesCircle size={12} />,
      low_stock: <MdWarning size={12} />,
      out_of_stock: <FaBoxes size={12} />
    };
    return icons[status] || <FaCheckCircle size={12} />;
  };

  const getReturnReasonColor = (reason) => {
    const colors = {
      expired: '#ef4444',
      damaged: '#f59e0b',
      overstock: '#6366f1',
      quality_issue: '#a855f7',
      wrong_delivery: '#06b6d4'
    };
    return colors[reason] || '#06b6d4';
  };

  const getReturnReasonIcon = (reason) => {
    const icons = {
      expired: <FaTimesCircle size={12} />,
      damaged: <FaTimes size={12} />,
      overstock: <FaBoxes size={12} />,
      quality_issue: <FaExclamationTriangle size={12} />,
      wrong_delivery: <FaExchangeAlt size={12} />
    };
    return icons[reason] || <FaUndo size={12} />;
  };

  const getDaysToExpiry = (date) => {
    const diff = Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const filteredMedicines = medicines.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.batchNumber.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus ? m.status === filterStatus : true;
    return matchSearch && matchStatus;
  });

  if (loading) return (
    <div className="inv-loading">
      <div className="inv-spinner"></div>
      <p>Loading inventory...</p>
    </div>
  );

  return (
    <div className="inventory">
      <div className="inv-stats">
        {[
          { label: 'Total Medicines', value: stats.total || 0, color: '#06b6d4', icon: <GiMedicines size={20} /> },
          { label: 'Low Stock', value: stats.lowStock || 0, color: '#f59e0b', icon: <MdWarning size={20} /> },
          { label: 'Expired', value: stats.expired || 0, color: '#ef4444', icon: <FaTimesCircle size={20} /> },
          { label: 'Out of Stock', value: stats.outOfStock || 0, color: '#6b7280', icon: <FaBoxes size={20} /> },
          { label: 'Total Value', value: `₹${(stats.totalValue || 0).toLocaleString()}`, color: '#10b981', icon: <FaRupeeSign size={20} /> }
        ].map((s, i) => (
          <div className="inv-stat-card" key={i} style={{ '--c': s.color }}>
            <span className="inv-stat-icon" style={{ color: s.color }}>{s.icon}</span>
            <div className="inv-stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="inv-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="inv-tabs">
        <button
          className={`inv-tab ${activeTab === 'medicines' ? 'active' : ''}`}
          onClick={() => setActiveTab('medicines')}
        >
          <FaPills size={14} />
          Medicines
          <span className="tab-count">{medicines.length}</span>
        </button>
        <button
          className={`inv-tab ${activeTab === 'returns' ? 'active' : ''}`}
          onClick={() => setActiveTab('returns')}
        >
          <FaUndo size={14} />
          Stock Returns
          <span className="tab-count" style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444' }}>
            {returns.filter(r => r.status === 'pending').length}
          </span>
        </button>
      </div>

      {activeTab === 'medicines' && (
        <div className="inv-content">
          <div className="inv-toolbar">
            <div className="inv-search">
              <FaSearch size={14} style={{ opacity: 0.6 }} />
              <input
                type="text"
                placeholder="Search medicines or batch..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="inv-filter"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="low_stock">Low Stock</option>
              <option value="expired">Expired</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>
            <button className="inv-btn-primary" onClick={() => setShowAddModal(true)}>
              <FaPlus size={14} />
              Add Medicine
            </button>
            <button className="inv-btn-danger" onClick={() => setShowReturnModal(true)}>
              <FaUndo size={14} />
              Stock Return
            </button>
          </div>

          {filteredMedicines.length === 0 ? (
            <div className="inv-empty">
              <GiMedicines size={48} style={{ opacity: 0.4 }} />
              <p>No medicines found</p>
              <button className="inv-btn-primary" onClick={() => setShowAddModal(true)}>
                <FaPlus size={14} />
                Add First Medicine
              </button>
            </div>
          ) : (
            <div className="inv-table-wrap">
              <table className="inv-table">
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Batch</th>
                    <th>Category</th>
                    <th>Quantity</th>
                    <th>Expiry</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMedicines.map((med) => {
                    const days = getDaysToExpiry(med.expiryDate);
                    return (
                      <tr key={med._id}>
                        <td>
                          <div className="med-name"><FaPills size={12} style={{ marginRight: '6px', color: '#06b6d4' }} />{med.name}</div>
                          <div className="med-supplier"><FaBuilding size={10} style={{ marginRight: '4px' }} />{med.supplier}</div>
                        </td>
                        <td><span className="batch-tag"><FaBarcode size={10} style={{ marginRight: '4px' }} />{med.batchNumber}</span></td>
                        <td>{med.category}</td>
                        <td>
                          <div className="qty-wrap">
                            <span className="qty-num">{med.quantity}</span>
                            <span className="qty-unit">{med.unit}</span>
                          </div>
                        </td>
                        <td>
                          <div className={`expiry-wrap ${days < 30 ? 'danger' : days < 90 ? 'warn' : ''}`}>
                            <FaCalendarAlt size={10} style={{ marginRight: '4px' }} />
                            {new Date(med.expiryDate).toLocaleDateString('en-IN')}
                            {days < 90 && <span className="expiry-days">{days}d</span>}
                          </div>
                        </td>
                        <td>
                          <div className="price-wrap">
                            <span className="sell-price"><FaRupeeSign size={8} /> {med.sellingPrice}</span>
                            <span className="buy-price"><FaRupeeSign size={8} /> {med.purchasePrice}</span>
                          </div>
                        </td>
                        <td>
                          <span className="status-badge" style={{
                            background: `${getStatusColor(med.status)}18`,
                            color: getStatusColor(med.status),
                            border: `1px solid ${getStatusColor(med.status)}30`
                          }}>
                            {getStatusIcon(med.status)}
                            <span style={{ marginLeft: '4px' }}>{med.status.replace('_', ' ')}</span>
                          </span>
                        </td>
                        <td>
                          <div className="action-btns">
                            <button className="act-btn edit" onClick={() => {
                              setSelectedMedicine(med);
                              setReturnForm({ medicine: med._id, quantity: '', reason: '', notes: '' });
                              setShowReturnModal(true);
                            }}><FaUndo size={10} /> Return</button>
                            <button className="act-btn delete" onClick={() => handleDelete(med._id)}><FaTrash size={10} /> Delete</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'returns' && (
        <div className="inv-content">
          <div className="inv-toolbar">
            <h3 style={{ color: 'white', fontFamily: 'Space Grotesk, sans-serif', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FaUndo size={16} /> Stock Return Requests
            </h3>
            <button className="inv-btn-danger" onClick={() => setShowReturnModal(true)}>
              <FaUndo size={14} />
              New Return Request
            </button>
          </div>

          {returns.length === 0 ? (
            <div className="inv-empty">
              <FaUndo size={48} style={{ opacity: 0.4 }} />
              <p>No return requests yet</p>
            </div>
          ) : (
            <div className="returns-grid">
              {returns.map((ret) => (
                <div className="return-card" key={ret._id}>
                  <div className="return-top">
                    <div>
                      <div className="return-name"><FaPills size={12} style={{ marginRight: '6px' }} />{ret.medicineName}</div>
                      <div className="return-batch"><FaBarcode size={10} style={{ marginRight: '4px' }} />Batch: {ret.batchNumber}</div>
                    </div>
                    <span className={`return-status ${ret.status}`}>{ret.status}</span>
                  </div>
                  <div className="return-details">
                    <div className="return-detail">
                      <span><FaBoxes size={10} /> Quantity</span>
                      <strong>{ret.quantity}</strong>
                    </div>
                    <div className="return-detail">
                      <span><FaExclamationTriangle size={10} /> Reason</span>
                      <strong style={{ color: getReturnReasonColor(ret.reason) }}>
                        {getReturnReasonIcon(ret.reason)} {ret.reason.replace('_', ' ')}
                      </strong>
                    </div>
                    <div className="return-detail">
                      <span><FaRupeeSign size={10} /> Refund</span>
                      <strong style={{ color: '#10b981' }}>₹{ret.refundAmount}</strong>
                    </div>
                    <div className="return-detail">
                      <span><FaBuilding size={10} /> Supplier</span>
                      <strong>{ret.supplier}</strong>
                    </div>
                  </div>
                  {ret.notes && <div className="return-notes"><FaClipboardList size={10} style={{ marginRight: '4px' }} />{ret.notes}</div>}
                  <div className="return-footer">
                    <span className="return-date">
                      <FaCalendarAlt size={10} style={{ marginRight: '4px' }} />
                      {new Date(ret.createdAt).toLocaleDateString('en-IN')}
                    </span>
                    {ret.status === 'pending' && user?.role === 'admin' && (
                      <div className="return-actions">
                        <button
                          className="ret-approve"
                          onClick={() => handleReturnStatus(ret._id, 'approved')}
                        ><FaCheckCircle size={10} /> Approve</button>
                        <button
                          className="ret-reject"
                          onClick={() => handleReturnStatus(ret._id, 'rejected')}
                        ><FaTimes size={10} /> Reject</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h3><FaPills size={16} /> Add New Medicine</h3>
              <button className="modal-close" onClick={() => setShowAddModal(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleAddMedicine} className="modal-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Medicine Name *</label>
                  <input type="text" placeholder="e.g. Paracetamol 500mg"
                    value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Category *</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} required>
                    <option value="">Select category</option>
                    <option>Antibiotics</option>
                    <option>Analgesics</option>
                    <option>Antiviral</option>
                    <option>Antifungal</option>
                    <option>Vitamins</option>
                    <option>Cardiovascular</option>
                    <option>Diabetes</option>
                    <option>Surgical</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Batch Number *</label>
                  <input type="text" placeholder="e.g. BATCH2024A"
                    value={form.batchNumber} onChange={e => setForm({ ...form, batchNumber: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Manufacturer *</label>
                  <input type="text" placeholder="e.g. Sun Pharma"
                    value={form.manufacturer} onChange={e => setForm({ ...form, manufacturer: e.target.value })} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Quantity *</label>
                  <input type="number" placeholder="0"
                    value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Unit</label>
                  <select value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
                    <option>tablets</option>
                    <option>capsules</option>
                    <option>bottles</option>
                    <option>vials</option>
                    <option>strips</option>
                    <option>injections</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Purchase Price (₹) *</label>
                  <input type="number" placeholder="0.00"
                    value={form.purchasePrice} onChange={e => setForm({ ...form, purchasePrice: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Selling Price (₹) *</label>
                  <input type="number" placeholder="0.00"
                    value={form.sellingPrice} onChange={e => setForm({ ...form, sellingPrice: e.target.value })} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label><FaCalendarAlt size={10} /> Expiry Date *</label>
                  <input type="date"
                    value={form.expiryDate} onChange={e => setForm({ ...form, expiryDate: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Supplier *</label>
                  <input type="text" placeholder="e.g. MedSupply Co."
                    value={form.supplier} onChange={e => setForm({ ...form, supplier: e.target.value })} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label><FaMapMarkerAlt size={10} /> Storage Location</label>
                  <input type="text" placeholder="e.g. Main Store"
                    value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
                </div>
                <div className="form-group">
                  <label><FaPercent size={10} /> Min Stock Level</label>
                  <input type="number" placeholder="50"
                    value={form.minStockLevel} onChange={e => setForm({ ...form, minStockLevel: e.target.value })} />
                </div>
              </div>
              <div className="form-group full">
                <label><FaClipboardList size={10} /> Description</label>
                <textarea placeholder="Optional description..."
                  value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows="2" />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn-submit"><FaPlus size={14} /> Add Medicine</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showReturnModal && (
        <div className="modal-overlay" onClick={() => setShowReturnModal(false)}>
          <div className="modal modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h3><FaUndo size={16} /> Stock Return Request</h3>
              <button className="modal-close" onClick={() => setShowReturnModal(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleReturn} className="modal-form">
              <div className="form-group full">
                <label>Select Medicine *</label>
                <select
                  value={returnForm.medicine}
                  onChange={e => setReturnForm({ ...returnForm, medicine: e.target.value })}
                  required
                >
                  <option value="">Select medicine</option>
                  {medicines.map(m => (
                    <option key={m._id} value={m._id}>{m.name} — {m.batchNumber}</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Quantity *</label>
                  <input type="number" placeholder="0"
                    value={returnForm.quantity}
                    onChange={e => setReturnForm({ ...returnForm, quantity: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Reason *</label>
                  <select
                    value={returnForm.reason}
                    onChange={e => setReturnForm({ ...returnForm, reason: e.target.value })}
                    required
                  >
                    <option value="">Select reason</option>
                    <option value="expired">Expired</option>
                    <option value="damaged">Damaged</option>
                    <option value="overstock">Overstock</option>
                    <option value="quality_issue">Quality Issue</option>
                    <option value="wrong_delivery">Wrong Delivery</option>
                  </select>
                </div>
              </div>
              <div className="form-group full">
                <label><FaClipboardList size={10} /> Notes</label>
                <textarea placeholder="Additional notes..."
                  value={returnForm.notes}
                  onChange={e => setReturnForm({ ...returnForm, notes: e.target.value })} rows="2" />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowReturnModal(false)}>Cancel</button>
                <button type="submit" className="btn-submit"><FaUndo size={14} /> Submit Return</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
