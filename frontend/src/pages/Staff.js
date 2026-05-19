import React, { useState, useEffect } from 'react';
import API from '../services/api';
import toast from 'react-hot-toast';
import './Staff.css';

// Import Glass Icons
import { 
  FaUsers, FaUserMd, FaUserNurse, FaCheckCircle, FaUmbrellaBeach,
  FaSearch, FaPlus, FaEdit, FaTrash, FaEye, FaTimes,
  FaUserCircle, FaPhone, FaEnvelope, FaMapMarkerAlt, FaCalendarAlt,
  FaStethoscope, FaHospitalUser, FaMoneyBillWave, FaGraduationCap,
  FaClock, FaBriefcase, FaShieldAlt, FaIdCard, FaHeartbeat
} from 'react-icons/fa';
import { GiPill, GiMedicalDrip } from 'react-icons/gi';
import { MdLocalHospital, MdScience } from 'react-icons/md';

const Staff = () => {
  const [staff, setStaff] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const [form, setForm] = useState({
    name: '', role: '', specialization: '', department: '',
    phone: '', email: '', address: '', gender: '',
    dateOfBirth: '', salary: '', shift: 'morning',
    status: 'active', experience: '', qualifications: '',
    notes: '',
    emergencyContact: { name: '', phone: '', relation: '' }
  });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [staffRes, statRes] = await Promise.all([
        API.get('/staff'),
        API.get('/staff/stats')
      ]);
      setStaff(staffRes.data);
      setStats(statRes.data);
    } catch (err) {
      toast.error('Failed to load staff');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      name: '', role: '', specialization: '', department: '',
      phone: '', email: '', address: '', gender: '',
      dateOfBirth: '', salary: '', shift: 'morning',
      status: 'active', experience: '', qualifications: '',
      notes: '',
      emergencyContact: { name: '', phone: '', relation: '' }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        qualifications: form.qualifications
          ? form.qualifications.split(',').map(q => q.trim())
          : []
      };
      if (selectedStaff) {
        await API.put(`/staff/${selectedStaff._id}`, payload);
        toast.success('Staff updated successfully!');
      } else {
        await API.post('/staff', payload);
        toast.success('Staff added successfully!');
      }
      setShowModal(false);
      resetForm();
      setSelectedStaff(null);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save staff');
    }
  };

  const handleEdit = (member) => {
    setSelectedStaff(member);
    setForm({
      name: member.name,
      role: member.role,
      specialization: member.specialization || '',
      department: member.department,
      phone: member.phone,
      email: member.email,
      address: member.address || '',
      gender: member.gender,
      dateOfBirth: member.dateOfBirth ? member.dateOfBirth.split('T')[0] : '',
      salary: member.salary || '',
      shift: member.shift,
      status: member.status,
      experience: member.experience || '',
      qualifications: member.qualifications?.join(', ') || '',
      notes: member.notes || '',
      emergencyContact: member.emergencyContact || { name: '', phone: '', relation: '' }
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this staff member?')) return;
    try {
      await API.delete(`/staff/${id}`);
      toast.success('Staff deleted');
      fetchAll();
    } catch (err) {
      toast.error('Failed to delete staff');
    }
  };

  const getRoleIcon = (role) => {
    const icons = {
      doctor: <FaUserMd size={12} />,
      nurse: <FaUserNurse size={12} />,
      pharmacist: <GiPill size={12} />,
      lab: <MdScience size={12} />,
      admin: <FaShieldAlt size={12} />,
      receptionist: <FaPhone size={12} />
    };
    return icons[role] || <FaUserCircle size={12} />;
  };

  const getRoleColor = (role) => {
    const colors = {
      doctor: '#06b6d4',
      nurse: '#a855f7',
      pharmacist: '#10b981',
      lab: '#f59e0b',
      admin: '#6366f1',
      receptionist: '#ec4899',
      other: '#6b7280'
    };
    return colors[role] || '#06b6d4';
  };

  const getStatusColor = (status) => {
    const colors = {
      active: '#10b981',
      inactive: '#6b7280',
      on_leave: '#f59e0b'
    };
    return colors[status] || '#10b981';
  };

  const getStatusIcon = (status) => {
    const icons = {
      active: <FaCheckCircle size={10} />,
      inactive: <FaTimes size={10} />,
      on_leave: <FaUmbrellaBeach size={10} />
    };
    return icons[status] || <FaCheckCircle size={10} />;
  };

  const getShiftColor = (shift) => {
    const colors = {
      morning: '#f59e0b',
      afternoon: '#06b6d4',
      night: '#6366f1',
      rotating: '#a855f7'
    };
    return colors[shift] || '#06b6d4';
  };

  const filteredStaff = staff.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.staffId?.toLowerCase().includes(search.toLowerCase()) ||
      s.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole ? s.role === filterRole : true;
    const matchStatus = filterStatus ? s.status === filterStatus : true;
    return matchSearch && matchRole && matchStatus;
  });

  if (loading) return (
    <div className="staff-loading">
      <div className="staff-spinner"></div>
      <p>Loading staff...</p>
    </div>
  );

  return (
    <div className="staff-page">
      <div className="staff-stats">
        {[
          { label: 'Total Staff', value: stats.total || 0, color: '#06b6d4', icon: <FaUsers size={20} /> },
          { label: 'Doctors', value: stats.doctors || 0, color: '#a855f7', icon: <FaUserMd size={20} /> },
          { label: 'Nurses', value: stats.nurses || 0, color: '#10b981', icon: <FaUserNurse size={20} /> },
          { label: 'Active', value: stats.active || 0, color: '#10b981', icon: <FaCheckCircle size={20} /> },
          { label: 'On Leave', value: stats.onLeave || 0, color: '#f59e0b', icon: <FaUmbrellaBeach size={20} /> }
        ].map((s, i) => (
          <div className="staff-stat-card" key={i} style={{ '--c': s.color }}>
            <span className="staff-stat-icon" style={{ color: s.color }}>{s.icon}</span>
            <div className="staff-stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="staff-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="staff-content">
        <div className="staff-toolbar">
          <div className="staff-search">
            <FaSearch size={14} style={{ opacity: 0.6 }} />
            <input
              type="text"
              placeholder="Search by name, ID or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="staff-filter" value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
            <option value="">All Roles</option>
            <option value="doctor">Doctor</option>
            <option value="nurse">Nurse</option>
            <option value="pharmacist">Pharmacist</option>
            <option value="lab">Lab</option>
            <option value="admin">Admin</option>
            <option value="receptionist">Receptionist</option>
          </select>
          <select className="staff-filter" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="on_leave">On Leave</option>
          </select>
          <button className="staff-btn-primary" onClick={() => { resetForm(); setSelectedStaff(null); setShowModal(true); }}>
            <FaPlus size={14} />
            Add Staff
          </button>
        </div>

        {filteredStaff.length === 0 ? (
          <div className="staff-empty">
            <FaUserMd size={48} style={{ opacity: 0.4 }} />
            <p>No staff members found</p>
            <button className="staff-btn-primary" onClick={() => setShowModal(true)}>
              <FaPlus size={14} />
              Add First Staff Member
            </button>
          </div>
        ) : (
          <div className="staff-grid">
            {filteredStaff.map((member) => (
              <div className="staff-card" key={member._id}>
                <div className="staff-card-top">
                  <div className="staff-avatar" style={{
                    background: `${getRoleColor(member.role)}20`,
                    color: getRoleColor(member.role)
                  }}>
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="staff-info">
                    <div className="staff-name">{member.name}</div>
                    <div className="staff-id"><FaIdCard size={10} style={{ marginRight: '4px' }} />{member.staffId}</div>
                  </div>
                  <span className="staff-status-badge" style={{
                    background: `${getStatusColor(member.status)}18`,
                    color: getStatusColor(member.status),
                    border: `1px solid ${getStatusColor(member.status)}30`
                  }}>
                    {getStatusIcon(member.status)}
                    <span style={{ marginLeft: '4px' }}>{member.status.replace('_', ' ')}</span>
                  </span>
                </div>

                <div className="staff-role-bar">
                  <span className="staff-role-tag" style={{
                    background: `${getRoleColor(member.role)}15`,
                    color: getRoleColor(member.role),
                    border: `1px solid ${getRoleColor(member.role)}25`
                  }}>
                    {getRoleIcon(member.role)}
                    <span style={{ marginLeft: '4px' }}>{member.role}</span>
                  </span>
                  {member.specialization && (
                    <span className="staff-spec"><FaStethoscope size={10} style={{ marginRight: '4px' }} />{member.specialization}</span>
                  )}
                </div>

                <div className="staff-details">
                  <div className="staff-detail">
                    <span><FaHospitalUser size={10} /> Department</span>
                    <strong>{member.department}</strong>
                  </div>
                  <div className="staff-detail">
                    <span><FaPhone size={10} /> Phone</span>
                    <strong>{member.phone}</strong>
                  </div>
                  <div className="staff-detail">
                    <span><FaClock size={10} /> Shift</span>
                    <strong style={{ color: getShiftColor(member.shift) }}>
                      {member.shift}
                    </strong>
                  </div>
                  <div className="staff-detail">
                    <span><FaBriefcase size={10} /> Experience</span>
                    <strong>{member.experience || 0} yrs</strong>
                  </div>
                </div>

                {member.salary && (
                  <div className="staff-salary">
                    <span><FaMoneyBillWave size={10} /> Monthly Salary</span>
                    <strong>₹{member.salary.toLocaleString()}</strong>
                  </div>
                )}

                <div className="staff-actions">
                  <button className="staff-act view" onClick={() => {
                    setSelectedStaff(member);
                    setShowDetail(true);
                  }}><FaEye size={12} /> View</button>
                  <button className="staff-act edit" onClick={() => handleEdit(member)}><FaEdit size={12} /> Edit</button>
                  <button className="staff-act delete" onClick={() => handleDelete(member._id)}><FaTrash size={12} /> Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h3>{selectedStaff ? 'Edit Staff Member' : 'Add New Staff Member'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="modal-section-title"><FaUserCircle size={14} /> Personal Information</div>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input type="text" placeholder="Staff full name"
                    value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Gender *</label>
                  <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} required>
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Phone *</label>
                  <input type="tel" placeholder="Phone number"
                    value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input type="email" placeholder="Email address"
                    value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label><FaCalendarAlt size={10} /> Date of Birth</label>
                  <input type="date"
                    value={form.dateOfBirth} onChange={e => setForm({ ...form, dateOfBirth: e.target.value })} />
                </div>
                <div className="form-group">
                  <label><FaMapMarkerAlt size={10} /> Address</label>
                  <input type="text" placeholder="Address"
                    value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
                </div>
              </div>

              <div className="modal-section-title"><FaBriefcase size={14} /> Professional Information</div>
              <div className="form-row">
                <div className="form-group">
                  <label>Role *</label>
                  <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} required>
                    <option value="">Select role</option>
                    <option value="doctor">Doctor</option>
                    <option value="nurse">Nurse</option>
                    <option value="pharmacist">Pharmacist</option>
                    <option value="lab">Lab Technician</option>
                    <option value="admin">Admin</option>
                    <option value="receptionist">Receptionist</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Department *</label>
                  <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} required>
                    <option value="">Select department</option>
                    <option>General Medicine</option>
                    <option>Surgery</option>
                    <option>Cardiology</option>
                    <option>Orthopedics</option>
                    <option>Pediatrics</option>
                    <option>Gynecology</option>
                    <option>Neurology</option>
                    <option>Oncology</option>
                    <option>Emergency</option>
                    <option>ICU</option>
                    <option>Pharmacy</option>
                    <option>Laboratory</option>
                    <option>Radiology</option>
                    <option>Administration</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label><FaStethoscope size={10} /> Specialization</label>
                  <input type="text" placeholder="e.g. Cardiologist"
                    value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })} />
                </div>
                <div className="form-group">
                  <label><FaBriefcase size={10} /> Experience (years)</label>
                  <input type="number" placeholder="0"
                    value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label><FaClock size={10} /> Shift</label>
                  <select value={form.shift} onChange={e => setForm({ ...form, shift: e.target.value })}>
                    <option value="morning">Morning</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="night">Night</option>
                    <option value="rotating">Rotating</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="on_leave">On Leave</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label><FaMoneyBillWave size={10} /> Monthly Salary (₹)</label>
                  <input type="number" placeholder="0"
                    value={form.salary} onChange={e => setForm({ ...form, salary: e.target.value })} />
                </div>
                <div className="form-group">
                  <label><FaGraduationCap size={10} /> Qualifications (comma separated)</label>
                  <input type="text" placeholder="e.g. MBBS, MD"
                    value={form.qualifications} onChange={e => setForm({ ...form, qualifications: e.target.value })} />
                </div>
              </div>

              <div className="modal-section-title"><FaShieldAlt size={14} /> Emergency Contact</div>
              <div className="form-row">
                <div className="form-group">
                  <label>Contact Name</label>
                  <input type="text" placeholder="Emergency contact name"
                    value={form.emergencyContact.name}
                    onChange={e => setForm({ ...form, emergencyContact: { ...form.emergencyContact, name: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label>Contact Phone</label>
                  <input type="tel" placeholder="Emergency contact phone"
                    value={form.emergencyContact.phone}
                    onChange={e => setForm({ ...form, emergencyContact: { ...form.emergencyContact, phone: e.target.value } })} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Relation</label>
                  <input type="text" placeholder="e.g. Spouse"
                    value={form.emergencyContact.relation}
                    onChange={e => setForm({ ...form, emergencyContact: { ...form.emergencyContact, relation: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label><FaHeartbeat size={10} /> Notes</label>
                  <input type="text" placeholder="Additional notes"
                    value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-submit">
                  {selectedStaff ? 'Update Staff' : 'Add Staff Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDetail && selectedStaff && (
        <div className="modal-overlay" onClick={() => setShowDetail(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Staff Details</h3>
              <button className="modal-close" onClick={() => setShowDetail(false)}><FaTimes /></button>
            </div>
            <div className="detail-body">
              <div className="detail-hero">
                <div className="detail-avatar" style={{
                  background: `${getRoleColor(selectedStaff.role)}20`,
                  color: getRoleColor(selectedStaff.role)
                }}>
                  {selectedStaff.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2>{selectedStaff.name}</h2>
                  <p><FaIdCard size={12} style={{ marginRight: '4px' }} />{selectedStaff.staffId} — {selectedStaff.department}</p>
                  <span className="staff-role-tag" style={{
                    background: `${getRoleColor(selectedStaff.role)}15`,
                    color: getRoleColor(selectedStaff.role),
                    border: `1px solid ${getRoleColor(selectedStaff.role)}25`
                  }}>
                    {getRoleIcon(selectedStaff.role)}
                    <span style={{ marginLeft: '4px' }}>{selectedStaff.role}</span>
                  </span>
                </div>
              </div>
              <div className="detail-grid">
                {[
                  { label: 'Gender', value: selectedStaff.gender, icon: <FaUserCircle size={12} /> },
                  { label: 'Phone', value: selectedStaff.phone, icon: <FaPhone size={12} /> },
                  { label: 'Email', value: selectedStaff.email, icon: <FaEnvelope size={12} /> },
                  { label: 'Shift', value: selectedStaff.shift, icon: <FaClock size={12} /> },
                  { label: 'Experience', value: `${selectedStaff.experience || 0} years`, icon: <FaBriefcase size={12} /> },
                  { label: 'Salary', value: selectedStaff.salary ? `₹${selectedStaff.salary.toLocaleString()}` : 'N/A', icon: <FaMoneyBillWave size={12} /> },
                  { label: 'Status', value: selectedStaff.status, icon: getStatusIcon(selectedStaff.status) },
                  { label: 'Joined', value: new Date(selectedStaff.joiningDate).toLocaleDateString('en-IN'), icon: <FaCalendarAlt size={12} /> }
                ].map((d, i) => (
                  <div className="detail-item" key={i}>
                    <span>{d.icon} {d.label}</span>
                    <strong>{d.value}</strong>
                  </div>
                ))}
              </div>
              {selectedStaff.qualifications?.length > 0 && (
                <div className="detail-section">
                  <h4><FaGraduationCap size={12} /> Qualifications</h4>
                  <div className="qual-tags">
                    {selectedStaff.qualifications.map((q, i) => (
                      <span key={i} className="qual-tag">{q}</span>
                    ))}
                  </div>
                </div>
              )}
              {selectedStaff.emergencyContact?.name && (
                <div className="detail-section">
                  <h4><FaShieldAlt size={12} /> Emergency Contact</h4>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <span>Name</span>
                      <strong>{selectedStaff.emergencyContact.name}</strong>
                    </div>
                    <div className="detail-item">
                      <span>Phone</span>
                      <strong>{selectedStaff.emergencyContact.phone}</strong>
                    </div>
                    <div className="detail-item">
                      <span>Relation</span>
                      <strong>{selectedStaff.emergencyContact.relation}</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Staff;
