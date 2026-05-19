import React, { useState, useEffect } from 'react';
import API from '../services/api';
import toast from 'react-hot-toast';
import './Pharmacy.css';

// Import Glass Icons
import { 
  FaPills, FaCheckCircle, FaExclamationTriangle, FaTimesCircle,
  FaRupeeSign, FaSearch, FaInfoCircle, FaCalendarAlt,
  FaBoxes, FaBuilding, FaTag, FaTruck, FaChartLine,
  FaClock, FaHourglassHalf, FaBatteryQuarter, FaBatteryFull
} from 'react-icons/fa';
import { GiMedicines, GiHealthNormal } from 'react-icons/gi';
import { MdWarning, MdLocalPharmacy } from 'react-icons/md';

const Pharmacy = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => { fetchMedicines(); }, []);

  const fetchMedicines = async () => {
    try {
      setLoading(true);
      const res = await API.get('/inventory');
      setMedicines(res.data);
    } catch (err) {
      toast.error('Failed to load pharmacy data');
    } finally {
      setLoading(false);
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
      active: <FaBatteryFull size={12} />,
      low_stock: <FaBatteryQuarter size={12} />,
      expired: <FaTimesCircle size={12} />,
      out_of_stock: <FaTimesCircle size={12} />
    };
    return icons[status] || <FaCheckCircle size={12} />;
  };

  const getDaysToExpiry = (date) => Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24));

  const categories = [...new Set(medicines.map(m => m.category))];

  const filteredMedicines = medicines.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.manufacturer?.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCategory ? m.category === filterCategory : true;
    const matchStatus = filterStatus ? m.status === filterStatus : true;
    return matchSearch && matchCat && matchStatus;
  });

  if (loading) return (
    <div className="pharm-loading">
      <div className="pharm-spinner"></div>
      <p>Loading pharmacy data...</p>
    </div>
  );

  return (
    <div className="pharmacy-page">
      <div className="pharm-stats">
        {[
          { label: 'Total Medicines', value: medicines.length, color: '#06b6d4', icon: <GiMedicines size={20} /> },
          { label: 'Active', value: medicines.filter(m => m.status === 'active').length, color: '#10b981', icon: <FaCheckCircle size={20} /> },
          { label: 'Low Stock', value: medicines.filter(m => m.status === 'low_stock').length, color: '#f59e0b', icon: <MdWarning size={20} /> },
          { label: 'Expired', value: medicines.filter(m => m.status === 'expired').length, color: '#ef4444', icon: <FaTimesCircle size={20} /> },
          { label: 'Total Value', value: `₹${medicines.reduce((s, m) => s + (m.quantity * m.sellingPrice), 0).toLocaleString()}`, color: '#10b981', icon: <FaRupeeSign size={20} /> }
        ].map((s, i) => (
          <div className="pharm-stat-card" key={i} style={{ '--c': s.color }}>
            <span className="pharm-stat-icon" style={{ color: s.color }}>{s.icon}</span>
            <div className="pharm-stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="pharm-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="pharm-content">
        <div className="pharm-toolbar">
          <div className="pharm-search">
            <FaSearch size={14} style={{ opacity: 0.6 }} />
            <input type="text" placeholder="Search medicines..."
              value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="pharm-filter" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="pharm-filter" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="low_stock">Low Stock</option>
            <option value="expired">Expired</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
        </div>

        <div className="pharm-note">
          <FaInfoCircle size={14} style={{ color: '#06b6d4' }} />
          <span>Pharmacy shows medicines from Inventory. To add or manage medicines, go to the Inventory module.</span>
        </div>

        {filteredMedicines.length === 0 ? (
          <div className="pharm-empty">
            <GiMedicines size={48} style={{ opacity: 0.4 }} />
            <p>No medicines found</p>
          </div>
        ) : (
          <div className="pharm-grid">
            {filteredMedicines.map((med) => {
              const days = getDaysToExpiry(med.expiryDate);
              return (
                <div className="pharm-card" key={med._id}>
                  <div className="pharm-card-top">
                    <div className="pharm-med-icon"><GiMedicines size={24} color="#06b6d4" /></div>
                    <div className="pharm-med-info">
                      <div className="pharm-med-name">{med.name}</div>
                      <div className="pharm-med-mfr"><FaBuilding size={10} style={{ marginRight: '4px' }} />{med.manufacturer}</div>
                    </div>
                    <span className="pharm-status" style={{
                      background: `${getStatusColor(med.status)}18`,
                      color: getStatusColor(med.status),
                      border: `1px solid ${getStatusColor(med.status)}30`
                    }}>
                      {getStatusIcon(med.status)}
                      <span style={{ marginLeft: '4px' }}>{med.status.replace('_', ' ')}</span>
                    </span>
                  </div>

                  <div className="pharm-details">
                    <div className="pharm-detail">
                      <span><FaTag size={10} /> Category</span>
                      <strong>{med.category}</strong>
                    </div>
                    <div className="pharm-detail">
                      <span><FaBoxes size={10} /> Quantity</span>
                      <strong>{med.quantity} {med.unit}</strong>
                    </div>
                    <div className="pharm-detail">
                      <span><FaCalendarAlt size={10} /> Batch</span>
                      <strong>{med.batchNumber}</strong>
                    </div>
                    <div className="pharm-detail">
                      <span><FaTruck size={10} /> Supplier</span>
                      <strong>{med.supplier}</strong>
                    </div>
                  </div>

                  <div className="pharm-pricing">
                    <div className="pharm-price">
                      <span><FaRupeeSign size={10} /> Selling Price</span>
                      <strong style={{ color: '#10b981' }}>₹{med.sellingPrice}</strong>
                    </div>
                    <div className="pharm-price">
                      <span><FaRupeeSign size={10} /> Purchase Price</span>
                      <strong>₹{med.purchasePrice}</strong>
                    </div>
                  </div>

                  <div className={`pharm-expiry ${days < 0 ? 'expired' : days < 30 ? 'danger' : days < 90 ? 'warn' : 'ok'}`}>
                    <FaCalendarAlt size={12} style={{ marginRight: '6px' }} />
                    Expires: {new Date(med.expiryDate).toLocaleDateString('en-IN')}
                    {days < 90 && (
                      <span className="expiry-countdown">
                        {days < 0 ? (
                          <><FaTimesCircle size={10} /> EXPIRED</>
                        ) : (
                          <><FaHourglassHalf size={10} /> {days}d left</>
                        )}
                      </span>
                    )}
                  </div>

                  <div className="pharm-stock-bar">
                    <div className="pharm-stock-fill" style={{
                      width: `${Math.min((med.quantity / (med.minStockLevel * 3)) * 100, 100)}%`,
                      background: getStatusColor(med.status)
                    }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Pharmacy;
