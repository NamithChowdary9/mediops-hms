import React, { useState, useEffect } from 'react';
import API from '../services/api';
import toast from 'react-hot-toast';
import './Analytics.css';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';

// Import Glass Icons
import { 
  FaUsers, FaUserMd, FaPills, FaRupeeSign, FaFileInvoice, FaBed,
  FaChartLine, FaClock, FaCheckCircle, FaTimesCircle, FaExclamationTriangle,
  FaTint, FaFlask, FaMoneyBillWave, FaCreditCard, FaHourglassHalf,
  FaBoxes, FaCalendarAlt, FaAmbulance, FaHeartbeat, FaClipboardList
} from 'react-icons/fa';
import { GiMedicines, GiHealthNormal } from 'react-icons/gi';
import { MdWarning, MdEmergency, MdAnalytics } from 'react-icons/md';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Title, Tooltip, Legend, Filler
);

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    patients: { total: 0, inpatient: 0, outpatient: 0, emergency: 0, discharged: 0 },
    staff: { total: 0, doctors: 0, nurses: 0, active: 0, onLeave: 0 },
    inventory: { total: 0, lowStock: 0, expired: 0, outOfStock: 0, totalValue: 0 },
    billing: { total: 0, paid: 0, unpaid: 0, partial: 0, totalRevenue: 0, totalPending: 0 },
    lab: { total: 0, pending: 0, processing: 0, completed: 0, urgent: 0 },
    beds: { total: 0, available: 0, occupied: 0, maintenance: 0 }
  });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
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
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: 'rgba(148,163,184,0.9)',
          font: { family: 'Space Grotesk', size: 12 }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(10,14,35,0.95)',
        titleColor: 'white',
        bodyColor: 'rgba(148,163,184,0.9)',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        padding: 12,
        titleFont: { family: 'Space Grotesk', size: 13 },
        bodyFont: { family: 'Space Grotesk', size: 12 }
      }
    },
    scales: {
      x: {
        ticks: { color: 'rgba(100,116,139,0.8)', font: { family: 'Space Grotesk', size: 11 } },
        grid: { color: 'rgba(255,255,255,0.04)' }
      },
      y: {
        ticks: { color: 'rgba(100,116,139,0.8)', font: { family: 'Space Grotesk', size: 11 } },
        grid: { color: 'rgba(255,255,255,0.04)' }
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: 'rgba(148,163,184,0.9)',
          font: { family: 'Space Grotesk', size: 12 },
          padding: 16
        }
      },
      tooltip: {
        backgroundColor: 'rgba(10,14,35,0.95)',
        titleColor: 'white',
        bodyColor: 'rgba(148,163,184,0.9)',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        padding: 12
      }
    },
    cutout: '65%'
  };

  const patientChartData = {
    labels: ['Outpatient', 'Inpatient', 'Emergency', 'Discharged'],
    datasets: [{
      label: 'Patients',
      data: [
        data.patients.outpatient,
        data.patients.inpatient,
        data.patients.emergency,
        data.patients.discharged
      ],
      backgroundColor: [
        'rgba(6,182,212,0.8)',
        'rgba(99,102,241,0.8)',
        'rgba(239,68,68,0.8)',
        'rgba(16,185,129,0.8)'
      ],
      borderColor: [
        '#06b6d4', '#6366f1', '#ef4444', '#10b981'
      ],
      borderWidth: 2,
      borderRadius: 8
    }]
  };

  const staffChartData = {
    labels: ['Doctors', 'Nurses', 'Active', 'On Leave'],
    datasets: [{
      label: 'Staff',
      data: [
        data.staff.doctors,
        data.staff.nurses,
        data.staff.active,
        data.staff.onLeave
      ],
      backgroundColor: [
        'rgba(6,182,212,0.8)',
        'rgba(168,85,247,0.8)',
        'rgba(16,185,129,0.8)',
        'rgba(245,158,11,0.8)'
      ],
      borderColor: ['#06b6d4', '#a855f7', '#10b981', '#f59e0b'],
      borderWidth: 2,
      borderRadius: 8
    }]
  };

  const inventoryChartData = {
    labels: ['Active', 'Low Stock', 'Expired', 'Out of Stock'],
    datasets: [{
      data: [
        data.inventory.total - data.inventory.lowStock - data.inventory.expired - data.inventory.outOfStock,
        data.inventory.lowStock,
        data.inventory.expired,
        data.inventory.outOfStock
      ],
      backgroundColor: [
        'rgba(16,185,129,0.8)',
        'rgba(245,158,11,0.8)',
        'rgba(239,68,68,0.8)',
        'rgba(107,114,128,0.8)'
      ],
      borderColor: ['#10b981', '#f59e0b', '#ef4444', '#6b7280'],
      borderWidth: 2
    }]
  };

  const billingChartData = {
    labels: ['Paid', 'Unpaid', 'Partial'],
    datasets: [{
      data: [data.billing.paid, data.billing.unpaid, data.billing.partial],
      backgroundColor: [
        'rgba(16,185,129,0.8)',
        'rgba(239,68,68,0.8)',
        'rgba(245,158,11,0.8)'
      ],
      borderColor: ['#10b981', '#ef4444', '#f59e0b'],
      borderWidth: 2
    }]
  };

  const labChartData = {
    labels: ['Pending', 'Processing', 'Completed', 'Urgent'],
    datasets: [{
      label: 'Lab Tests',
      data: [
        data.lab.pending,
        data.lab.processing,
        data.lab.completed,
        data.lab.urgent
      ],
      backgroundColor: 'rgba(6,182,212,0.1)',
      borderColor: '#06b6d4',
      borderWidth: 2,
      pointBackgroundColor: '#06b6d4',
      pointBorderColor: '#06b6d4',
      pointRadius: 5,
      fill: true,
      tension: 0.4
    }]
  };

  const bedsChartData = {
    labels: ['Available', 'Occupied', 'Maintenance'],
    datasets: [{
      data: [data.beds.available, data.beds.occupied, data.beds.maintenance],
      backgroundColor: [
        'rgba(16,185,129,0.8)',
        'rgba(239,68,68,0.8)',
        'rgba(245,158,11,0.8)'
      ],
      borderColor: ['#10b981', '#ef4444', '#f59e0b'],
      borderWidth: 2
    }]
  };

  if (loading) return (
    <div className="analytics-loading">
      <div className="analytics-spinner"></div>
      <p>Loading analytics...</p>
    </div>
  );

  return (
    <div className="analytics-page">
      <div className="analytics-summary">
        {[
          { label: 'Total Patients', value: data.patients.total, color: '#06b6d4', icon: <FaUsers size={20} /> },
          { label: 'Total Staff', value: data.staff.total, color: '#a855f7', icon: <FaUserMd size={20} /> },
          { label: 'Total Medicines', value: data.inventory.total, color: '#f59e0b', icon: <GiMedicines size={20} /> },
          { label: 'Total Revenue', value: `₹${(data.billing.totalRevenue || 0).toLocaleString()}`, color: '#10b981', icon: <FaRupeeSign size={20} /> },
          { label: 'Total Bills', value: data.billing.total, color: '#6366f1', icon: <FaFileInvoice size={20} /> },
          { label: 'Total Beds', value: data.beds.total, color: '#ef4444', icon: <FaBed size={20} /> }
        ].map((s, i) => (
          <div className="analytics-stat" key={i} style={{ '--c': s.color }}>
            <span className="analytics-stat-icon" style={{ color: s.color }}>{s.icon}</span>
            <div className="analytics-stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="analytics-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-header">
            <h3><FaUsers size={14} /> Patient Distribution</h3>
            <span className="chart-badge"><FaChartLine size={10} /> Live Data</span>
          </div>
          <div className="chart-wrap">
            <Bar data={patientChartData} options={chartOptions} />
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3><FaUserMd size={14} /> Staff Overview</h3>
            <span className="chart-badge"><FaChartLine size={10} /> Live Data</span>
          </div>
          <div className="chart-wrap">
            <Bar data={staffChartData} options={chartOptions} />
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3><GiMedicines size={14} /> Inventory Status</h3>
            <span className="chart-badge"><FaChartLine size={10} /> Live Data</span>
          </div>
          <div className="chart-wrap chart-wrap-sm">
            <Doughnut data={inventoryChartData} options={doughnutOptions} />
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3><FaRupeeSign size={14} /> Billing Status</h3>
            <span className="chart-badge"><FaChartLine size={10} /> Live Data</span>
          </div>
          <div className="chart-wrap chart-wrap-sm">
            <Doughnut data={billingChartData} options={doughnutOptions} />
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3><FaFlask size={14} /> Lab Tests Overview</h3>
            <span className="chart-badge"><FaChartLine size={10} /> Live Data</span>
          </div>
          <div className="chart-wrap">
            <Line data={labChartData} options={chartOptions} />
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3><FaBed size={14} /> Bed Occupancy</h3>
            <span className="chart-badge"><FaChartLine size={10} /> Live Data</span>
          </div>
          <div className="chart-wrap chart-wrap-sm">
            <Doughnut data={bedsChartData} options={doughnutOptions} />
          </div>
        </div>
      </div>

      <div className="analytics-details">
        <div className="detail-card">
          <h3><FaMoneyBillWave size={14} /> Financial Summary</h3>
          <div className="finance-grid">
            {[
              { label: 'Total Revenue Collected', value: `₹${(data.billing.totalRevenue || 0).toLocaleString()}`, color: '#10b981', icon: <FaRupeeSign size={12} /> },
              { label: 'Total Pending Amount', value: `₹${(data.billing.totalPending || 0).toLocaleString()}`, color: '#ef4444', icon: <FaClock size={12} /> },
              { label: 'Total Bills Generated', value: data.billing.total, color: '#06b6d4', icon: <FaFileInvoice size={12} /> },
              { label: 'Bills Fully Paid', value: data.billing.paid, color: '#10b981', icon: <FaCheckCircle size={12} /> },
              { label: 'Bills Unpaid', value: data.billing.unpaid, color: '#ef4444', icon: <FaTimesCircle size={12} /> },
              { label: 'Partially Paid', value: data.billing.partial, color: '#f59e0b', icon: <FaHourglassHalf size={12} /> }
            ].map((item, i) => (
              <div className="finance-item" key={i}>
                <span className="finance-label">{item.icon} {item.label}</span>
                <strong className="finance-value" style={{ color: item.color }}>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="detail-card">
          <h3><MdWarning size={14} /> Inventory Alerts</h3>
          <div className="alert-list">
            {data.inventory.expired > 0 && (
              <div className="alert-item danger">
                <span className="alert-icon"><FaTimesCircle size={16} /></span>
                <div>
                  <div className="alert-title">{data.inventory.expired} Expired Medicines</div>
                  <div className="alert-sub">Immediate action required</div>
                </div>
              </div>
            )}
            {data.inventory.lowStock > 0 && (
              <div className="alert-item warn">
                <span className="alert-icon"><MdWarning size={16} /></span>
                <div>
                  <div className="alert-title">{data.inventory.lowStock} Low Stock Items</div>
                  <div className="alert-sub">Reorder recommended</div>
                </div>
              </div>
            )}
            {data.inventory.outOfStock > 0 && (
              <div className="alert-item danger">
                <span className="alert-icon"><FaBoxes size={16} /></span>
                <div>
                  <div className="alert-title">{data.inventory.outOfStock} Out of Stock</div>
                  <div className="alert-sub">Urgent restocking needed</div>
                </div>
              </div>
            )}
            {data.lab.urgent > 0 && (
              <div className="alert-item danger">
                <span className="alert-icon"><MdEmergency size={16} /></span>
                <div>
                  <div className="alert-title">{data.lab.urgent} Urgent Lab Tests</div>
                  <div className="alert-sub">Priority processing needed</div>
                </div>
              </div>
            )}
            {data.billing.unpaid > 0 && (
              <div className="alert-item warn">
                <span className="alert-icon"><FaCreditCard size={16} /></span>
                <div>
                  <div className="alert-title">{data.billing.unpaid} Unpaid Bills</div>
                  <div className="alert-sub">Follow up required</div>
                </div>
              </div>
            )}
            {data.inventory.expired === 0 && data.inventory.lowStock === 0 && data.lab.urgent === 0 && data.billing.unpaid === 0 && (
              <div className="alert-item success">
                <span className="alert-icon"><FaCheckCircle size={16} /></span>
                <div>
                  <div className="alert-title">All Systems Normal</div>
                  <div className="alert-sub">No critical alerts at this time</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
