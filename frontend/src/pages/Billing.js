import React, { useState, useEffect } from 'react';
import API from '../services/api';
import toast from 'react-hot-toast';
import './Billing.css';

// Import Glass Icons
import { 
  FaFileInvoice, FaCheckCircle, FaTimesCircle, FaHourglassHalf,
  FaRupeeSign, FaClipboardList, FaSearch, FaPlus, FaTimes,
  FaUserCircle, FaCalendarAlt, FaMoneyBillWave, FaCreditCard,
  FaMobileAlt, FaShieldAlt, FaNotesMedical, FaTrash, FaEye,
  FaTag, FaBoxes, FaFlask, FaSyringe, FaBed, FaPercent,
  FaCalculator, FaWallet
} from 'react-icons/fa';
import { GiMedicines, GiHealthNormal } from 'react-icons/gi';
import { MdLocalHospital, MdPayment } from 'react-icons/md';

const Billing = () => {
  const [bills, setBills] = useState([]);
  const [patients, setPatients] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const [form, setForm] = useState({
    patient: '', discount: 0, tax: 0,
    paidAmount: 0, paymentMethod: 'pending',
    insuranceProvider: '', insuranceClaim: 0, notes: '',
    items: [{ description: '', category: 'consultation', quantity: 1, unitPrice: 0, total: 0 }]
  });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [billRes, patRes, statRes] = await Promise.all([
        API.get('/billing'),
        API.get('/patients'),
        API.get('/billing/stats')
      ]);
      setBills(billRes.data);
      setPatients(patRes.data);
      setStats(statRes.data);
    } catch (err) {
      toast.error('Failed to load billing data');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      patient: '', discount: 0, tax: 0,
      paidAmount: 0, paymentMethod: 'pending',
      insuranceProvider: '', insuranceClaim: 0, notes: '',
      items: [{ description: '', category: 'consultation', quantity: 1, unitPrice: 0, total: 0 }]
    });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...form.items];
    newItems[index][field] = value;
    if (field === 'quantity' || field === 'unitPrice') {
      newItems[index].total = (newItems[index].quantity || 0) * (newItems[index].unitPrice || 0);
    }
    setForm({ ...form, items: newItems });
  };

  const addItem = () => {
    setForm({
      ...form,
      items: [...form.items, { description: '', category: 'other', quantity: 1, unitPrice: 0, total: 0 }]
    });
  };

  const removeItem = (index) => {
    if (form.items.length === 1) return;
    const newItems = form.items.filter((_, i) => i !== index);
    setForm({ ...form, items: newItems });
  };

  const getCategoryIcon = (category) => {
    const icons = {
      consultation: <FaUserCircle size={12} />,
      medicine: <GiMedicines size={12} />,
      lab: <FaFlask size={12} />,
      procedure: <FaSyringe size={12} />,
      room: <FaBed size={12} />,
      other: <FaTag size={12} />
    };
    return icons[category] || <FaTag size={12} />;
  };

  const getPaymentMethodIcon = (method) => {
    const icons = {
      cash: <FaMoneyBillWave size={12} />,
      card: <FaCreditCard size={12} />,
      upi: <FaMobileAlt size={12} />,
      insurance: <FaShieldAlt size={12} />,
      pending: <FaHourglassHalf size={12} />
    };
    return icons[method] || <MdPayment size={12} />;
  };

  const getSubtotal = () => form.items.reduce((sum, item) => sum + (item.total || 0), 0);
  const getTotal = () => getSubtotal() - (Number(form.discount) || 0) + (Number(form.tax) || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/billing', { ...form, subtotal: getSubtotal(), totalAmount: getTotal() });
      toast.success('Bill created successfully!');
      setShowModal(false);
      resetForm();
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create bill');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this bill?')) return;
    try {
      await API.delete(`/billing/${id}`);
      toast.success('Bill deleted');
      fetchAll();
    } catch (err) {
      toast.error('Failed to delete bill');
    }
  };

  const getStatusColor = (status) => {
    const colors = { paid: '#10b981', partial: '#f59e0b', unpaid: '#ef4444', cancelled: '#6b7280' };
    return colors[status] || '#6b7280';
  };

  const getStatusIcon = (status) => {
    const icons = {
      paid: <FaCheckCircle size={12} />,
      partial: <FaHourglassHalf size={12} />,
      unpaid: <FaTimesCircle size={12} />,
      cancelled: <FaTimes size={12} />
    };
    return icons[status] || <FaClipboardList size={12} />;
  };

  const filteredBills = bills.filter(b => {
    const matchSearch = b.billNumber?.toLowerCase().includes(search.toLowerCase()) ||
      b.patientName?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus ? b.paymentStatus === filterStatus : true;
    return matchSearch && matchStatus;
  });

  if (loading) return (
    <div className="bill-loading">
      <div className="bill-spinner"></div>
      <p>Loading billing data...</p>
    </div>
  );

  return (
    <div className="billing-page">
      <div className="bill-stats">
        {[
          { label: 'Total Bills', value: stats.total || 0, color: '#06b6d4', icon: <FaFileInvoice size={20} /> },
          { label: 'Paid', value: stats.paid || 0, color: '#10b981', icon: <FaCheckCircle size={20} /> },
          { label: 'Unpaid', value: stats.unpaid || 0, color: '#ef4444', icon: <FaTimesCircle size={20} /> },
          { label: 'Partial', value: stats.partial || 0, color: '#f59e0b', icon: <FaHourglassHalf size={20} /> },
          { label: 'Total Revenue', value: `₹${(stats.totalRevenue || 0).toLocaleString()}`, color: '#10b981', icon: <FaWallet size={20} /> },
          { label: 'Pending', value: `₹${(stats.totalPending || 0).toLocaleString()}`, color: '#ef4444', icon: <FaClipboardList size={20} /> }
        ].map((s, i) => (
          <div className="bill-stat-card" key={i} style={{ '--c': s.color }}>
            <span className="bill-stat-icon" style={{ color: s.color }}>{s.icon}</span>
            <div className="bill-stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="bill-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="bill-content">
        <div className="bill-toolbar">
          <div className="bill-search">
            <FaSearch size={14} style={{ opacity: 0.6 }} />
            <input
              type="text"
              placeholder="Search by bill number or patient..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="bill-filter" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Status</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
            <option value="partial">Partial</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button className="bill-btn-primary" onClick={() => { resetForm(); setShowModal(true); }}>
            <FaPlus size={14} />
            Create Bill
          </button>
        </div>

        {filteredBills.length === 0 ? (
          <div className="bill-empty">
            <FaFileInvoice size={48} style={{ opacity: 0.4 }} />
            <p>No bills found</p>
            <button className="bill-btn-primary" onClick={() => setShowModal(true)}>
              <FaPlus size={14} />
              Create First Bill
            </button>
          </div>
        ) : (
          <div className="bill-table-wrap">
            <table className="bill-table">
              <thead>
                <tr>
                  <th>Bill No.</th>
                  <th>Patient</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Paid</th>
                  <th>Balance</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.map((bill) => (
                  <tr key={bill._id}>
                    <td><span className="bill-num"><FaFileInvoice size={12} style={{ marginRight: '6px' }} />{bill.billNumber}</span></td>
                    <td>
                      <div className="bill-patient-name"><FaUserCircle size={12} style={{ marginRight: '6px' }} />{bill.patientName}</div>
                      <div className="bill-patient-id">{bill.patientId}</div>
                    </td>
                    <td><FaCalendarAlt size={12} style={{ marginRight: '6px' }} />{new Date(bill.billDate).toLocaleDateString('en-IN')}</td>
                    <td><span className="bill-amount"><FaRupeeSign size={10} /> {bill.totalAmount?.toLocaleString()}</span></td>
                    <td><span className="bill-paid"><FaRupeeSign size={10} /> {bill.paidAmount?.toLocaleString()}</span></td>
                    <td><span className="bill-balance" style={{ color: bill.balanceAmount > 0 ? '#ef4444' : '#10b981' }}>
                      <FaRupeeSign size={10} /> {bill.balanceAmount?.toLocaleString()}
                    </span></td>
                    <td><span className="bill-method">{getPaymentMethodIcon(bill.paymentMethod)} <span style={{ marginLeft: '4px' }}>{bill.paymentMethod}</span></span></td>
                    <td>
                      <span className="bill-status" style={{
                        background: `${getStatusColor(bill.paymentStatus)}18`,
                        color: getStatusColor(bill.paymentStatus),
                        border: `1px solid ${getStatusColor(bill.paymentStatus)}30`
                      }}>
                        {getStatusIcon(bill.paymentStatus)}
                        <span style={{ marginLeft: '4px' }}>{bill.paymentStatus}</span>
                      </span>
                    </td>
                    <td>
                      <div className="bill-actions">
                        <button className="bill-act view" onClick={() => setSelectedBill(bill)}><FaEye size={12} /> View</button>
                        <button className="bill-act delete" onClick={() => handleDelete(bill._id)}><FaTrash size={12} /> Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h3><FaFileInvoice size={16} /> Create New Bill</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="modal-section-title"><FaUserCircle size={14} /> Patient & Payment</div>
              <div className="form-row">
                <div className="form-group">
                  <label>Select Patient *</label>
                  <select value={form.patient} onChange={e => setForm({ ...form, patient: e.target.value })} required>
                    <option value="">Select patient</option>
                    {patients.map(p => (
                      <option key={p._id} value={p._id}>{p.name} — {p.patientId}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label><MdPayment size={12} /> Payment Method</label>
                  <select value={form.paymentMethod} onChange={e => setForm({ ...form, paymentMethod: e.target.value })}>
                    <option value="pending">Pending</option>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="upi">UPI</option>
                    <option value="insurance">Insurance</option>
                  </select>
                </div>
              </div>

              <div className="modal-section-title"><FaClipboardList size={14} /> Bill Items</div>
              {form.items.map((item, index) => (
                <div className="bill-item-row" key={index}>
                  <div className="form-group" style={{ flex: 2 }}>
                    <label>Description *</label>
                    <input type="text" placeholder="Service description"
                      value={item.description}
                      onChange={e => handleItemChange(index, 'description', e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>Category</label>
                    <select value={item.category} onChange={e => handleItemChange(index, 'category', e.target.value)}>
                      <option value="consultation">Consultation</option>
                      <option value="medicine">Medicine</option>
                      <option value="lab">Lab</option>
                      <option value="procedure">Procedure</option>
                      <option value="room">Room</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Qty</label>
                    <input type="number" min="1" value={item.quantity}
                      onChange={e => handleItemChange(index, 'quantity', Number(e.target.value))} />
                  </div>
                  <div className="form-group">
                    <label>Unit Price (₹)</label>
                    <input type="number" min="0" value={item.unitPrice}
                      onChange={e => handleItemChange(index, 'unitPrice', Number(e.target.value))} />
                  </div>
                  <div className="form-group">
                    <label>Total</label>
                    <input type="number" value={item.total} readOnly style={{ opacity: 0.6 }} />
                  </div>
                  <button type="button" className="remove-item-btn" onClick={() => removeItem(index)}><FaTimes size={12} /></button>
                </div>
              ))}
              <button type="button" className="add-item-btn" onClick={addItem}><FaPlus size={12} /> Add Item</button>

              <div className="bill-summary">
                <div className="summary-row">
                  <span><FaCalculator size={12} /> Subtotal</span>
                  <strong>₹{getSubtotal().toLocaleString()}</strong>
                </div>
                <div className="summary-row">
                  <span><FaPercent size={12} /> Discount (₹)</span>
                  <input type="number" min="0" value={form.discount}
                    onChange={e => setForm({ ...form, discount: Number(e.target.value) })} />
                </div>
                <div className="summary-row">
                  <span><FaCalculator size={12} /> Tax (₹)</span>
                  <input type="number" min="0" value={form.tax}
                    onChange={e => setForm({ ...form, tax: Number(e.target.value) })} />
                </div>
                <div className="summary-row total">
                  <span><FaRupeeSign size={12} /> Total Amount</span>
                  <strong>₹{getTotal().toLocaleString()}</strong>
                </div>
                <div className="summary-row">
                  <span><FaWallet size={12} /> Paid Amount (₹)</span>
                  <input type="number" min="0" value={form.paidAmount}
                    onChange={e => setForm({ ...form, paidAmount: Number(e.target.value) })} />
                </div>
              </div>

              <div className="form-group full">
                <label><FaNotesMedical size={12} /> Notes</label>
                <textarea placeholder="Additional notes..."
                  value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows="2" />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-submit"><FaFileInvoice size={14} /> Create Bill</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedBill && (
        <div className="modal-overlay" onClick={() => setSelectedBill(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h3><FaFileInvoice size={16} /> {selectedBill.billNumber}</h3>
              <button className="modal-close" onClick={() => setSelectedBill(null)}><FaTimes /></button>
            </div>
            <div className="detail-body">
              <div className="bill-detail-header">
                <div>
                  <h2>{selectedBill.patientName}</h2>
                  <p><FaUserCircle size={12} style={{ marginRight: '4px' }} />{selectedBill.patientId} — <FaCalendarAlt size={12} style={{ marginRight: '4px' }} />{new Date(selectedBill.billDate).toLocaleDateString('en-IN')}</p>
                </div>
                <span className="bill-status" style={{
                  background: `${getStatusColor(selectedBill.paymentStatus)}18`,
                  color: getStatusColor(selectedBill.paymentStatus),
                  border: `1px solid ${getStatusColor(selectedBill.paymentStatus)}30`,
                  padding: '6px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: '600'
                }}>
                  {getStatusIcon(selectedBill.paymentStatus)}
                  <span style={{ marginLeft: '4px' }}>{selectedBill.paymentStatus}</span>
                </span>
              </div>
              <div className="bill-items-list">
                <div className="bill-items-header">
                  <span>Description</span>
                  <span>Category</span>
                  <span>Qty</span>
                  <span>Price</span>
                  <span>Total</span>
                </div>
                {selectedBill.items?.map((item, i) => (
                  <div className="bill-item" key={i}>
                    <span>{item.description}</span>
                    <span>{getCategoryIcon(item.category)} {item.category}</span>
                    <span>{item.quantity}</span>
                    <span>₹{item.unitPrice}</span>
                    <span>₹{item.total}</span>
                  </div>
                ))}
              </div>
              <div className="bill-totals">
                <div className="total-row"><span>Subtotal</span><strong>₹{selectedBill.subtotal?.toLocaleString()}</strong></div>
                <div className="total-row"><span>Discount</span><strong>-₹{selectedBill.discount?.toLocaleString()}</strong></div>
                <div className="total-row"><span>Tax</span><strong>+₹{selectedBill.tax?.toLocaleString()}</strong></div>
                <div className="total-row grand"><span>Total</span><strong>₹{selectedBill.totalAmount?.toLocaleString()}</strong></div>
                <div className="total-row"><span>Paid</span><strong style={{ color: '#10b981' }}>₹{selectedBill.paidAmount?.toLocaleString()}</strong></div>
                <div className="total-row"><span>Balance</span><strong style={{ color: '#ef4444' }}>₹{selectedBill.balanceAmount?.toLocaleString()}</strong></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Billing;
