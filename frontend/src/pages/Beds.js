import React, { useState, useEffect } from 'react';
import API from '../services/api';
import toast from 'react-hot-toast';
import './Beds.css';

// Import Glass Icons
import { 
  FaBed, FaCheckCircle, FaCircle, FaWrench, FaSyringe,
  FaPlus, FaUserCircle, FaCalendarAlt, FaRupeeSign,
  FaTimes, FaUserMd, FaBuilding, FaDoorOpen, FaChartLine,
  FaBabyCarriage, FaHeartbeat, FaAmbulance, FaCrown,
  FaTools, FaClipboardList
} from 'react-icons/fa';
import { GiHospitalCross, GiHealthNormal } from 'react-icons/gi';
import { MdLocalHospital, MdEmergency, MdChildCare, MdFemale } from 'react-icons/md';

const Beds = () => {
  const [beds, setBeds] = useState([]);
  const [patients, setPatients] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedBed, setSelectedBed] = useState(null);
  const [filterWard, setFilterWard] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [assignForm, setAssignForm] = useState({ patient: '', admittedDate: '', expectedDischarge: '' });

  const [form, setForm] = useState({
    bedNumber: '', ward: 'general', floor: '',
    type: 'standard', status: 'available',
    pricePerDay: 0, notes: ''
  });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [bedRes, patRes, statRes] = await Promise.all([
        API.get('/beds'),
        API.get('/patients'),
        API.get('/beds/stats')
      ]);
      setBeds(bedRes.data);
      setPatients(patRes.data);
      setStats(statRes.data);
    } catch (err) {
      toast.error('Failed to load beds data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/beds', form);
      toast.success('Bed added successfully!');
      setShowModal(false);
      setForm({ bedNumber: '', ward: 'general', floor: '', type: 'standard', status: 'available', pricePerDay: 0, notes: '' });
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add bed');
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/beds/${selectedBed._id}`, { ...assignForm, status: 'occupied' });
      toast.success('Patient assigned to bed!');
      setShowAssignModal(false);
      setAssignForm({ patient: '', admittedDate: '', expectedDischarge: '' });
      fetchAll();
    } catch (err) {
      toast.error('Failed to assign patient');
    }
  };

  const handleDischarge = async (bed) => {
    if (!window.confirm('Discharge patient and free this bed?')) return;
    try {
      await API.put(`/beds/${bed._id}`, { status: 'available', patient: null, patientName: null });
      toast.success('Bed is now available');
      fetchAll();
    } catch (err) {
      toast.error('Failed to discharge');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this bed?')) return;
    try {
      await API.delete(`/beds/${id}`);
      toast.success('Bed deleted');
      fetchAll();
    } catch (err) {
      toast.error('Failed to delete bed');
    }
  };

  const getStatusColor = (status) => {
    const colors = { available: '#10b981', occupied: '#ef4444', maintenance: '#f59e0b', reserved: '#6366f1' };
    return colors[status] || '#6b7280';
  };

  const getStatusIcon = (status) => {
    const icons = {
      available: <FaCheckCircle size={12} />,
      occupied: <FaCircle size={12} />,
      maintenance: <FaTools size={12} />,
      reserved: <FaClipboardList size={12} />
    };
    return icons[status] || <FaBed size={12} />;
  };

  const getWardColor = (ward) => {
    const colors = { 
      general: '#06b6d4', 
      icu: '#ef4444', 
      emergency: '#f59e0b', 
      maternity: '#ec4899', 
      pediatric: '#a855f7', 
      private: '#10b981', 
      semi_private: '#6366f1' 
    };
    return colors[ward] || '#06b6d4';
  };

  const getWardIcon = (ward) => {
    const icons = {
      general: <GiHospitalCross size={14} />,
      icu: <FaHeartbeat size={14} />,
      emergency: <MdEmergency size={14} />,
      maternity: <MdFemale size={14} />,
      pediatric: <MdChildCare size={14} />,
      private: <FaCrown size={14} />,
      semi_private: <FaBuilding size={14} />
    };
    return icons[ward] || <GiHospitalCross size={14} />;
  };

  const filteredBeds = beds.filter(b => {
    const matchWard = filterWard ? b.ward === filterWard : true;
    const matchStatus = filterStatus ? b.status === filterStatus : true;
    return matchWard && matchStatus;
  });

  if (loading) return (
    <div className="beds-loading">
      <div className="beds-spinner"></div>
      <p>Loading beds data...</p>
    </div>
  );

  return (
    <div className="beds-page">
      <div className="beds-stats">
        {[
          { label: 'Total Beds', value: stats.total || 0, color: '#06b6d4', icon: <FaBed size={20} /> },
          { label: 'Available', value: stats.available || 0, color: '#10b981', icon: <FaCheckCircle size={20} /> },
          { label: 'Occupied', value: stats.occupied || 0, color: '#ef4444', icon: <FaCircle size={20} /> },
          { label: 'Maintenance', value: stats.maintenance || 0, color: '#f59e0b', icon: <FaTools size={20} /> },
          { label: 'ICU Beds', value: stats.icu || 0, color: '#a855f7', icon: <FaHeartbeat size={20} /> }
        ].map((s, i) => (
          <div className="beds-stat-card" key={i} style={{ '--c': s.color }}>
            <span className="beds-stat-icon" style={{ color: s.color }}>{s.icon}</span>
            <div className="beds-stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="beds-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="beds-content">
        <div className="beds-toolbar">
          <select className="beds-filter" value={filterWard} onChange={(e) => setFilterWard(e.target.value)}>
            <option value="">All Wards</option>
            <option value="general">General</option>
            <option value="icu">ICU</option>
            <option value="emergency">Emergency</option>
            <option value="maternity">Maternity</option>
            <option value="pediatric">Pediatric</option>
            <option value="private">Private</option>
            <option value="semi_private">Semi Private</option>
          </select>
          <select className="beds-filter" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Status</option>
            <option value="available">Available</option>
            <option value="occupied">Occupied</option>
            <option value="maintenance">Maintenance</option>
            <option value="reserved">Reserved</option>
          </select>
          <button className="beds-btn-primary" onClick={() => setShowModal(true)}>
            <FaPlus size={14} />
            Add Bed
          </button>
        </div>

        {filteredBeds.length === 0 ? (
          <div className="beds-empty">
            <FaBed size={48} style={{ opacity: 0.4 }} />
            <p>No beds found</p>
            <button className="beds-btn-primary" onClick={() => setShowModal(true)}>
              <FaPlus size={14} />
              Add First Bed
            </button>
          </div>
        ) : (
          <div className="beds-grid">
            {filteredBeds.map((bed) => (
              <div className="bed-card" key={bed._id} style={{ '--ward-color': getWardColor(bed.ward) }}>
                <div className="bed-card-top">
                  <div className="bed-number">
                    <FaBed size={16} style={{ marginRight: '8px', color: getWardColor(bed.ward) }} />
                    <strong>{bed.bedNumber}</strong>
                  </div>
                  <span className="bed-status" style={{
                    background: `${getStatusColor(bed.status)}18`,
                    color: getStatusColor(bed.status),
                    border: `1px solid ${getStatusColor(bed.status)}30`
                  }}>
                    {getStatusIcon(bed.status)}
                    <span style={{ marginLeft: '4px' }}>{bed.status}</span>
                  </span>
                </div>

                <div className="bed-details">
                  <div className="bed-detail">
                    <span>{getWardIcon(bed.ward)} Ward</span>
                    <strong style={{ color: getWardColor(bed.ward), textTransform: 'capitalize' }}>
                      {bed.ward.replace('_', ' ')}
                    </strong>
                  </div>
                  <div className="bed-detail">
                    <span><FaDoorOpen size={10} /> Floor</span>
                    <strong>{bed.floor}</strong>
                  </div>
                  <div className="bed-detail">
                    <span><FaBed size={10} /> Type</span>
                    <strong>{bed.type}</strong>
                  </div>
                  <div className="bed-detail">
                    <span><FaRupeeSign size={10} /> Price/Day</span>
                    <strong style={{ color: '#10b981' }}>₹{bed.pricePerDay}</strong>
                  </div>
                </div>

                {bed.patientName && (
                  <div className="bed-patient">
                    <FaUserMd size={14} style={{ color: getWardColor(bed.ward) }} />
                    <div>
                      <div className="bed-patient-name">{bed.patientName}</div>
                      {bed.admittedDate && (
                        <div className="bed-admitted">
                          <FaCalendarAlt size={10} /> Admitted: {new Date(bed.admittedDate).toLocaleDateString('en-IN')}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="bed-actions">
                  {bed.status === 'available' && (
                    <button className="bed-act assign" onClick={() => { setSelectedBed(bed); setShowAssignModal(true); }}>
                      <FaUserMd size={12} /> Assign Patient
                    </button>
                  )}
                  {bed.status === 'occupied' && (
                    <button className="bed-act discharge" onClick={() => handleDischarge(bed)}>
                      <FaCheckCircle size={12} /> Discharge
                    </button>
                  )}
                  <button className="bed-act delete" onClick={() => handleDelete(bed._id)}>
                    <FaTimes size={12} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h3><FaBed size={16} /> Add New Bed</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Bed Number *</label>
                  <input type="text" placeholder="e.g. B-101"
                    value={form.bedNumber} onChange={e => setForm({ ...form, bedNumber: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label><FaDoorOpen size={10} /> Floor *</label>
                  <input type="text" placeholder="e.g. Ground, 1st"
                    value={form.floor} onChange={e => setForm({ ...form, floor: e.target.value })} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Ward *</label>
                  <select value={form.ward} onChange={e => setForm({ ...form, ward: e.target.value })}>
                    <option value="general">General</option>
                    <option value="icu">ICU</option>
                    <option value="emergency">Emergency</option>
                    <option value="maternity">Maternity</option>
                    <option value="pediatric">Pediatric</option>
                    <option value="private">Private</option>
                    <option value="semi_private">Semi Private</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                    <option value="standard">Standard</option>
                    <option value="electric">Electric</option>
                    <option value="icu">ICU</option>
                    <option value="neonatal">Neonatal</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label><FaRupeeSign size={10} /> Price Per Day (₹)</label>
                  <input type="number" min="0" value={form.pricePerDay}
                    onChange={e => setForm({ ...form, pricePerDay: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                    <option value="available">Available</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
              </div>
              <div className="form-group full">
                <label><FaClipboardList size={10} /> Notes</label>
                <textarea placeholder="Additional notes..."
                  value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows="2" />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-submit"><FaPlus size={14} /> Add Bed</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAssignModal && selectedBed && (
        <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
          <div className="modal modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h3><FaUserMd size={16} /> Assign Patient — Bed {selectedBed.bedNumber}</h3>
              <button className="modal-close" onClick={() => setShowAssignModal(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleAssign} className="modal-form">
              <div className="form-group full">
                <label>Select Patient *</label>
                <select value={assignForm.patient} onChange={e => setAssignForm({ ...assignForm, patient: e.target.value })} required>
                  <option value="">Select patient</option>
                  {patients.filter(p => p.admissionStatus === 'inpatient' || p.admissionStatus === 'emergency').map(p => (
                    <option key={p._id} value={p._id}>{p.name} — {p.patientId}</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label><FaCalendarAlt size={10} /> Admitted Date</label>
                  <input type="date" value={assignForm.admittedDate}
                    onChange={e => setAssignForm({ ...assignForm, admittedDate: e.target.value })} />
                </div>
                <div className="form-group">
                  <label><FaCalendarAlt size={10} /> Expected Discharge</label>
                  <input type="date" value={assignForm.expectedDischarge}
                    onChange={e => setAssignForm({ ...assignForm, expectedDischarge: e.target.value })} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowAssignModal(false)}>Cancel</button>
                <button type="submit" className="btn-submit"><FaUserMd size={14} /> Assign Patient</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Beds;
