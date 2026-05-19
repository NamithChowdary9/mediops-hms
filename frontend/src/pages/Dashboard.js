import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import './Dashboard.css';

// Import Glass Icon Components
import GlassIcon from '../components/GlassIcon';
import { 
  FaUsers, FaUserMd, FaPills, FaBed, FaMoneyBillWave, FaBoxes,
  FaPlus, FaSyringe, FaFileInvoice, FaExchangeAlt, FaProcedures,
  FaWalking, FaAmbulance, FaCheckCircle, FaUserNurse, FaFlask,
  FaBolt, FaCreditCard, FaRupeeSign, FaExclamationTriangle,
  FaTimesCircle, FaDatabase, FaChartLine, FaClipboardList,
  FaMicroscope, FaHospitalUser, FaCalendarAlt, FaSync
} from 'react-icons/fa';
import { GiMedicines, GiHealthNormal } from 'react-icons/gi';
import { MdEmergency, MdWarning } from 'react-icons/md';

const AnimatedCounter = ({ target, suffix = '' }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const duration = 1500;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target]);
  return <span>{count.toLocaleString()}{suffix}</span>;
};

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    patients: { total: 0, inpatient: 0, outpatient: 0, emergency: 0, discharged: 0 },
    staff: { total: 0, doctors: 0, nurses: 0, active: 0, onLeave: 0 },
    inventory: { total: 0, lowStock: 0, expired: 0, outOfStock: 0, totalValue: 0 },
    billing: { total: 0, paid: 0, unpaid: 0, totalRevenue: 0, totalPending: 0 },
    lab: { total: 0, pending: 0, completed: 0, urgent: 0 },
    beds: { total: 0, available: 0, occupied: 0, maintenance: 0 }
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [patRes, staffRes, invRes, billRes, labRes, bedRes] = await Promise.all([
        API.get('/patients/stats'),
        API.get('/staff/stats'),
        API.get('/inventory/stats'),
        API.get('/billing/stats'),
        API.get('/lab/stats'),
        API.get('/beds/stats')
      ]);
      setData({
        patients: patRes.data,
        staff: staffRes.data,
        inventory: invRes.data,
        billing: billRes.data,
        lab: labRes.data,
        beds: bedRes.data
      });
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    {
      label: 'Total Patients',
      value: data.patients.total,
      suffix: '',
      sub: `${data.patients.inpatient} inpatient`,
      change: `${data.patients.emergency} emergency`,
      up: true,
      color: '#06b6d4',
      icon: <FaUsers size={24} />
    },
    {
      label: 'Staff On Duty',
      value: data.staff.active,
      suffix: '',
      sub: `${data.staff.doctors} doctors`,
      change: `${data.staff.onLeave} on leave`,
      up: true,
      color: '#6366f1',
      icon: <FaUserMd size={24} />
    },
    {
      label: 'Medicines in Stock',
      value: data.inventory.total,
      suffix: '',
      sub: `${data.inventory.lowStock} low stock`,
      change: `${data.inventory.expired} expired`,
      up: data.inventory.lowStock === 0,
      color: '#a855f7',
      icon: <GiMedicines size={24} />
    },
    {
      label: 'Beds Available',
      value: data.beds.available,
      suffix: `/${data.beds.total}`,
      sub: `${data.beds.occupied} occupied`,
      change: `${data.beds.maintenance} maintenance`,
      up: data.beds.available > 0,
      color: '#f59e0b',
      icon: <FaBed size={24} />
    },
    {
      label: 'Revenue Collected',
      value: data.billing.totalRevenue,
      suffix: '',
      sub: `${data.billing.paid} bills paid`,
      change: `${data.billing.unpaid} unpaid`,
      up: true,
      color: '#10b981',
      icon: <FaRupeeSign size={24} />
    },
    {
      label: 'Pending Returns',
      value: data.inventory.outOfStock,
      suffix: '',
      sub: `${data.inventory.expired} expired items`,
      change: `needs attention`,
      up: false,
      color: '#ef4444',
      icon: <FaExchangeAlt size={24} />
    }
  ];

  const quickActions = [
    { label: 'Register Patient', icon: <FaPlus size={18} />, color: '#06b6d4', path: '/patients' },
    { label: 'Add Medicine', icon: <FaPills size={18} />, color: '#6366f1', path: '/inventory' },
    { label: 'New Lab Test', icon: <FaFlask size={18} />, color: '#a855f7', path: '/lab' },
    { label: 'Generate Bill', icon: <FaFileInvoice size={18} />, color: '#10b981', path: '/billing' },
    { label: 'Stock Return', icon: <FaExchangeAlt size={18} />, color: '#ef4444', path: '/inventory' },
    { label: 'Assign Bed', icon: <FaProcedures size={18} />, color: '#f59e0b', path: '/beds' }
  ];

  if (loading) return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', height: '60vh', gap: '16px',
      color: 'rgba(148,163,184,0.8)', fontFamily: 'Space Grotesk, sans-serif'
    }}>
      <div style={{
        width: '40px', height: '40px',
        border: '3px solid rgba(6,182,212,0.2)',
        borderTopColor: '#06b6d4', borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }}></div>
      <p>Loading dashboard data...</p>
    </div>
  );

  return (
    <div className="dashboard">
      <div className="dash-welcome">
        <div className="welcome-left">
          <h2>
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0]} 
            <span style={{ marginLeft: '8px' }}>👋</span>
          </h2>
          <p>Here's what's happening at MediOps today.</p>
        </div>
        <div className="welcome-right">
          <div className="date-pill">
            <FaCalendarAlt size={14} style={{ marginRight: '6px' }} />
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
          <button
            onClick={fetchDashboardData}
            style={{
              background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)',
              borderRadius: '50px', padding: '8px 16px', color: '#06b6d4',
              fontSize: '13px', cursor: 'pointer', fontFamily: 'Space Grotesk, sans-serif',
              display: 'flex', alignItems: 'center', gap: '6px'
            }}
          >
            <FaSync size={14} />
            Refresh
          </button>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat, i) => (
          <div className="stat-card" key={i} style={{ '--accent': stat.color }}>
            <div className="stat-card-top">
              <div className="stat-icon" style={{ background: `${stat.color}18`, color: stat.color }}>
                {stat.icon}
              </div>
              <span className={`stat-change ${stat.up ? 'up' : 'down'}`}>
                {stat.change}
              </span>
            </div>
            <div className="stat-value" style={{ color: stat.color }}>
              <AnimatedCounter target={stat.value} suffix={stat.suffix} />
            </div>
            <div className="stat-label">{stat.label}</div>
            <div className="stat-sub">{stat.sub}</div>
            <div className="stat-bar">
              <div className="stat-bar-fill" style={{
                background: stat.color,
                width: `${Math.min((stat.value / Math.max(stat.value * 1.5, 1)) * 100, 100)}%`
              }}></div>
            </div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <div className="dash-card">
          <div className="card-head">
            <h3>Hospital Overview</h3>
            <button className="view-all" onClick={fetchDashboardData}>Refresh</button>
          </div>
          <div className="overview-grid">
            {[
              { label: 'Outpatients', value: data.patients.outpatient, color: '#06b6d4', icon: <FaWalking size={16} /> },
              { label: 'Inpatients', value: data.patients.inpatient, color: '#6366f1', icon: <FaProcedures size={16} /> },
              { label: 'Emergency', value: data.patients.emergency, color: '#ef4444', icon: <MdEmergency size={16} /> },
              { label: 'Discharged', value: data.patients.discharged, color: '#10b981', icon: <FaCheckCircle size={16} /> },
              { label: 'Total Nurses', value: data.staff.nurses, color: '#a855f7', icon: <FaUserNurse size={16} /> },
              { label: 'Total Doctors', value: data.staff.doctors, color: '#f59e0b', icon: <FaUserMd size={16} /> },
              { label: 'Lab Pending', value: data.lab.pending, color: '#f59e0b', icon: <FaFlask size={16} /> },
              { label: 'Lab Urgent', value: data.lab.urgent, color: '#ef4444', icon: <FaBolt size={16} /> },
              { label: 'Bills Unpaid', value: data.billing.unpaid, color: '#ef4444', icon: <FaCreditCard size={16} /> },
              { label: 'Pending Amount', value: `₹${(data.billing.totalPending || 0).toLocaleString()}`, color: '#f59e0b', icon: <FaRupeeSign size={16} /> },
              { label: 'Low Stock', value: data.inventory.lowStock, color: '#f59e0b', icon: <MdWarning size={16} /> },
              { label: 'Expired Meds', value: data.inventory.expired, color: '#ef4444', icon: <FaTimesCircle size={16} /> }
            ].map((item, i) => (
              <div className="overview-item" key={i}>
                <span className="overview-icon" style={{ color: item.color }}>{item.icon}</span>
                <div>
                  <div className="overview-value" style={{ color: item.color }}>{item.value}</div>
                  <div className="overview-label">{item.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dash-card quick-card">
          <div className="card-head">
            <h3>Quick Actions</h3>
          </div>
          <div className="quick-grid">
            {quickActions.map((q, i) => (
              <button
                key={i}
                className="quick-btn"
                style={{ '--qa-color': q.color }}
                onClick={() => window.location.href = q.path}
              >
                <span className="quick-icon">{q.icon}</span>
                <span className="quick-label">{q.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="dash-card status-card">
          <div className="card-head">
            <h3>System Status</h3>
            <span className="online-badge">All systems online</span>
          </div>
          <div className="status-list">
            {[
              { name: 'Database', value: data.patients.total >= 0 ? 'Connected' : 'Error', pct: 100, icon: <FaDatabase size={14} /> },
              { name: 'Patient Module', value: `${data.patients.total} records`, pct: 100, icon: <FaUsers size={14} /> },
              { name: 'Inventory Module', value: `${data.inventory.total} items`, pct: 100, icon: <FaBoxes size={14} /> },
              { name: 'Billing Module', value: `${data.billing.total} bills`, pct: 100, icon: <FaMoneyBillWave size={14} /> },
              { name: 'Lab Module', value: `${data.lab.total} tests`, pct: 100, icon: <FaMicroscope size={14} /> },
              { name: 'Beds Module', value: `${data.beds.total} beds`, pct: 100, icon: <FaHospitalUser size={14} /> }
            ].map((s, i) => (
              <div className="status-row" key={i}>
                <div className="status-info">
                  <span className="status-name">{s.icon} {s.name}</span>
                  <span className="status-val">{s.value}</span>
                </div>
                <div className="status-bar">
                  <div className="status-fill" style={{ width: `${s.pct}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
