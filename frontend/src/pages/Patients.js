import React, { useState, useEffect } from 'react';
import API from '../services/api';
import toast from 'react-hot-toast';
import './Patients.css';

// Import Glass Icons
import { 
  FaUsers, FaProcedures, FaWalking, FaAmbulance, FaCheckCircle,
  FaSearch, FaPlus, FaEdit, FaTrash, FaEye, FaTimes,
  FaUserCircle, FaCalendarAlt, FaPhone, FaEnvelope, FaMapMarkerAlt,
  FaTint, FaSyringe, FaPills, FaHeartbeat, FaNotesMedical,
  FaAmbulance as FaEmergency, FaShieldAlt, FaIdCard, FaUserMd
} from 'react-icons/fa';
import { GiMedicines, GiHealthNormal } from 'react-icons/gi';
import { MdBloodtype, MdEmergency, MdLocalHospital } from 'react-icons/md';

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const [form, setForm] = useState({
    name: '', age: '', gender: '', phone: '', email: '',
    address: '', bloodGroup: '', admissionStatus: 'outpatient',
    insuranceProvider: '', insuranceNumber: '', notes: '',
    allergies: '', currentMedications: '',
    emergencyContact: { name: '', phone: '', relation: '' }
  });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [patRes, statRes] = await Promise.all([
        API.get('/patients'),
        API.get('/patients/stats')
      ]);
      setPatients(patRes.data);
      setStats(statRes.data);
    } catch (err) {
      toast.error('Failed to load patients');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      name: '', age: '', gender: '', phone: '', email: '',
      address: '', bloodGroup: '', admissionStatus: 'outpatient',
      insuranceProvider: '', insuranceNumber: '', notes: '',
      allergies: '', currentMedications: '',
      emergencyContact: { name: '', phone: '', relation: '' }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: form.name,
        age: parseInt(form.age),
        gender: form.gender,
        phone: form.phone,
        email: form.email || undefined,
        address: form.address || undefined,
        bloodGroup: form.bloodGroup || undefined,
        admissionStatus: form.admissionStatus,
        insuranceProvider: form.insuranceProvider || undefined,
        insuranceNumber: form.insuranceNumber || undefined,
        notes: form.notes || undefined,
        allergies: form.allergies ? form.allergies.split(',').map(a => a.trim()).filter(a => a) : [],
        currentMedications: form.currentMedications ? form.currentMedications.split(',').map(m => m.trim()).filter(m => m) : [],
        emergencyContact: {
          name: form.emergencyContact.name || undefined,
          phone: form.emergencyContact.phone || undefined,
          relation: form.emergencyContact.relation || undefined
        }
      };

      Object.keys(payload).forEach(key => {
        if (payload[key] === undefined) delete payload[key];
        if (typeof payload[key] === 'object' && payload[key] !== null && !Array.isArray(payload[key])) {
          Object.keys(payload[key]).forEach(subKey => {
            if (payload[key][subKey] === undefined) delete payload[key][subKey];
          });
          if (Object.keys(payload[key]).length === 0) delete payload[key];
        }
      });

      if (selectedPatient) {
        await API.put(`/patients/${selectedPatient._id}`, payload);
        toast.success('Patient updated successfully!');
      } else {
        await API.post('/patients', payload);
        toast.success('Patient registered successfully!');
      }
      setShowModal(false);
      resetForm();
      setSelectedPatient(null);
      fetchAll();
    } catch (err) {
      console.error('Save error:', err);
      toast.error(err.response?.data?.message || 'Failed to save patient');
    }
  };

  const handleEdit = (patient) => {
    setSelectedPatient(patient);
    setForm({
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      phone: patient.phone,
      email: patient.email || '',
      address: patient.address || '',
      bloodGroup: patient.bloodGroup || '',
      admissionStatus: patient.admissionStatus,
      insuranceProvider: patient.insuranceProvider || '',
      insuranceNumber: patient.insuranceNumber || '',
      notes: patient.notes || '',
      allergies: patient.allergies?.join(', ') || '',
      currentMedications: patient.currentMedications?.join(', ') || '',
      emergencyContact: patient.emergencyContact || { name: '', phone: '', relation: '' }
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this patient record?')) return;
    try {
      await API.delete(`/patients/${id}`);
      toast.success('Patient deleted');
      fetchAll();
    } catch (err) {
      toast.error('Failed to delete patient');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      outpatient: '#06b6d4',
      inpatient: '#6366f1',
      emergency: '#ef4444',
      discharged: '#10b981'
    };
    return colors[status] || '#06b6d4';
  };

  const getStatusIcon = (status) => {
    const icons = {
      outpatient: <FaWalking size={12} />,
      inpatient: <FaProcedures size={12} />,
      emergency: <MdEmergency size={12} />,
      discharged: <FaCheckCircle size={12} />
    };
    return icons[status] || <FaUsers size={12} />;
  };

  const getBloodColor = (bg) => {
    return bg?.includes('-') ? '#ef4444' : '#f59e0b';
  };

  const filteredPatients = patients.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.patientId?.toLowerCase().includes(search.toLowerCase()) ||
      p.phone?.includes(search);
    const matchStatus = filterStatus ? p.admissionStatus === filterStatus : true;
    return matchSearch && matchStatus;
  });

  if (loading) return (
    <div className="pat-loading">
      <div className="pat-spinner"></div>
      <p>Loading patients...</p>
    </div>
  );

  return (
    <div className="patients">
      <div className="pat-stats">
        {[
          { label: 'Total Patients', value: stats.total || 0, color: '#06b6d4', icon: <FaUsers size={20} /> },
          { label: 'Inpatients', value: stats.inpatient || 0, color: '#6366f1', icon: <FaProcedures size={20} /> },
          { label: 'Outpatients', value: stats.outpatient || 0, color: '#10b981', icon: <FaWalking size={20} /> },
          { label: 'Emergency', value: stats.emergency || 0, color: '#ef4444', icon: <MdEmergency size={20} /> },
          { label: 'Discharged', value: stats.discharged || 0, color: '#f59e0b', icon: <FaCheckCircle size={20} /> }
        ].map((s, i) => (
          <div className="pat-stat-card" key={i} style={{ '--c': s.color }}>
            <span className="pat-stat-icon" style={{ color: s.color }}>{s.icon}</span>
            <div className="pat-stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="pat-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="pat-content">
        <div className="pat-toolbar">
          <div className="pat-search">
            <FaSearch size={14} style={{ opacity: 0.6 }} />
            <input
              type="text"
              placeholder="Search by name, ID or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="pat-filter"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="outpatient">Outpatient</option>
            <option value="inpatient">Inpatient</option>
            <option value="emergency">Emergency</option>
            <option value="discharged">Discharged</option>
          </select>
          <button className="pat-btn-primary" onClick={() => { resetForm(); setSelectedPatient(null); setShowModal(true); }}>
            <FaPlus size={14} />
            Register Patient
          </button>
        </div>

        {filteredPatients.length === 0 ? (
          <div className="pat-empty">
            <FaUserMd size={48} style={{ opacity: 0.4 }} />
            <p>No patients found</p>
            <button className="pat-btn-primary" onClick={() => setShowModal(true)}>
              <FaPlus size={14} />
              Register First Patient
            </button>
          </div>
        ) : (
          <div className="pat-grid">
            {filteredPatients.map((patient) => (
              <div className="pat-card" key={patient._id}>
                <div className="pat-card-top">
                  <div className="pat-avatar" style={{ background: `${getStatusColor(patient.admissionStatus)}20`, color: getStatusColor(patient.admissionStatus) }}>
                    {patient.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="pat-info">
                    <div className="pat-name">{patient.name}</div>
                    <div className="pat-id"><FaIdCard size={10} style={{ marginRight: '4px' }} />{patient.patientId}</div>
                  </div>
                  <span className="pat-status" style={{
                    background: `${getStatusColor(patient.admissionStatus)}18`,
                    color: getStatusColor(patient.admissionStatus),
                    border: `1px solid ${getStatusColor(patient.admissionStatus)}30`
                  }}>
                    {getStatusIcon(patient.admissionStatus)}
                    <span style={{ marginLeft: '4px' }}>{patient.admissionStatus}</span>
                  </span>
                </div>

                <div className="pat-details">
                  <div className="pat-detail">
                    <span><FaHeartbeat size={10} /> Age / Gender</span>
                    <strong>{patient.age} yrs / {patient.gender}</strong>
                  </div>
                  <div className="pat-detail">
                    <span><FaPhone size={10} /> Phone</span>
                    <strong>{patient.phone}</strong>
                  </div>
                  {patient.bloodGroup && (
                    <div className="pat-detail">
                      <span><FaTint size={10} /> Blood Group</span>
                      <strong style={{ color: getBloodColor(patient.bloodGroup) }}>
                        {patient.bloodGroup}
                      </strong>
                    </div>
                  )}
                  {patient.assignedDoctor && (
                    <div className="pat-detail">
                      <span><FaUserMd size={10} /> Doctor</span>
                      <strong>{patient.assignedDoctor.name}</strong>
                    </div>
                  )}
                </div>

                {patient.allergies?.length > 0 && (
                  <div className="pat-allergies">
                    {patient.allergies.slice(0, 3).map((a, i) => (
                      <span key={i} className="allergy-tag"><FaSyringe size={8} style={{ marginRight: '4px' }} />{a}</span>
                    ))}
                  </div>
                )}

                <div className="pat-actions">
                  <button className="pat-act view" onClick={() => { setSelectedPatient(patient); setShowDetail(true); }}>
                    <FaEye size={12} /> View
                  </button>
                  <button className="pat-act edit" onClick={() => handleEdit(patient)}>
                    <FaEdit size={12} /> Edit
                  </button>
                  <button className="pat-act delete" onClick={() => handleDelete(patient._id)}>
                    <FaTrash size={12} /> Delete
                  </button>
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
              <h3>{selectedPatient ? 'Edit Patient' : 'Register New Patient'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="modal-section-title"><FaUserCircle size={14} /> Personal Information</div>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input type="text" placeholder="Patient full name"
                    value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Age *</label>
                  <input type="number" placeholder="Age"
                    value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Gender *</label>
                  <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} required>
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Blood Group</label>
                  <select value={form.bloodGroup} onChange={e => setForm({ ...form, bloodGroup: e.target.value })}>
                    <option value="">Select blood group</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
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
                  <label>Email</label>
                  <input type="email" placeholder="Email address"
                    value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                </div>
              </div>
              <div className="form-group full">
                <label><FaMapMarkerAlt size={10} /> Address</label>
                <input type="text" placeholder="Full address"
                  value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
              </div>

              <div className="modal-section-title"><FaNotesMedical size={14} /> Medical Information</div>
              <div className="form-row">
                <div className="form-group">
                  <label>Admission Status</label>
                  <select value={form.admissionStatus} onChange={e => setForm({ ...form, admissionStatus: e.target.value })}>
                    <option value="outpatient">Outpatient</option>
                    <option value="inpatient">Inpatient</option>
                    <option value="emergency">Emergency</option>
                    <option value="discharged">Discharged</option>
                  </select>
                </div>
                <div className="form-group">
                  <label><FaSyringe size={10} /> Allergies (comma separated)</label>
                  <input type="text" placeholder="e.g. Penicillin, Dust"
                    value={form.allergies} onChange={e => setForm({ ...form, allergies: e.target.value })} />
                </div>
              </div>
              <div className="form-group full">
                <label><FaPills size={10} /> Current Medications (comma separated)</label>
                <input type="text" placeholder="e.g. Metformin, Aspirin"
                  value={form.currentMedications} onChange={e => setForm({ ...form, currentMedications: e.target.value })} />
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
                  <input type="text" placeholder="e.g. Spouse, Parent"
                    value={form.emergencyContact.relation}
                    onChange={e => setForm({ ...form, emergencyContact: { ...form.emergencyContact, relation: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label><FaShieldAlt size={10} /> Insurance Provider</label>
                  <input type="text" placeholder="e.g. Star Health"
                    value={form.insuranceProvider}
                    onChange={e => setForm({ ...form, insuranceProvider: e.target.value })} />
                </div>
              </div>
              <div className="form-group full">
                <label><FaNotesMedical size={10} /> Notes</label>
                <textarea placeholder="Additional notes..."
                  value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-submit">
                  {selectedPatient ? 'Update Patient' : 'Register Patient'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDetail && selectedPatient && (
        <div className="modal-overlay" onClick={() => setShowDetail(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Patient Details</h3>
              <button className="modal-close" onClick={() => setShowDetail(false)}><FaTimes /></button>
            </div>
            <div className="detail-body">
              <div className="detail-hero">
                <div className="detail-avatar" style={{ background: `${getStatusColor(selectedPatient.admissionStatus)}20`, color: getStatusColor(selectedPatient.admissionStatus) }}>
                  {selectedPatient.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2>{selectedPatient.name}</h2>
                  <p><FaIdCard size={12} style={{ marginRight: '4px' }} />{selectedPatient.patientId}</p>
                  <span className="pat-status" style={{
                    background: `${getStatusColor(selectedPatient.admissionStatus)}18`,
                    color: getStatusColor(selectedPatient.admissionStatus),
                    border: `1px solid ${getStatusColor(selectedPatient.admissionStatus)}30`
                  }}>
                    {getStatusIcon(selectedPatient.admissionStatus)}
                    <span style={{ marginLeft: '4px' }}>{selectedPatient.admissionStatus}</span>
                  </span>
                </div>
              </div>
              <div className="detail-grid">
                {[
                  { label: 'Age', value: `${selectedPatient.age} years`, icon: <FaHeartbeat size={12} /> },
                  { label: 'Gender', value: selectedPatient.gender, icon: <FaUserCircle size={12} /> },
                  { label: 'Blood Group', value: selectedPatient.bloodGroup || 'N/A', icon: <FaTint size={12} /> },
                  { label: 'Phone', value: selectedPatient.phone, icon: <FaPhone size={12} /> },
                  { label: 'Email', value: selectedPatient.email || 'N/A', icon: <FaEnvelope size={12} /> },
                  { label: 'Address', value: selectedPatient.address || 'N/A', icon: <FaMapMarkerAlt size={12} /> },
                  { label: 'Insurance', value: selectedPatient.insuranceProvider || 'N/A', icon: <FaShieldAlt size={12} /> },
                  { label: 'Registered', value: new Date(selectedPatient.createdAt).toLocaleDateString('en-IN'), icon: <FaCalendarAlt size={12} /> }
                ].map((d, i) => (
                  <div className="detail-item" key={i}>
                    <span>{d.icon} {d.label}</span>
                    <strong>{d.value}</strong>
                  </div>
                ))}
              </div>
              {selectedPatient.allergies?.length > 0 && (
                <div className="detail-section">
                  <h4><FaSyringe size={12} /> Allergies</h4>
                  <div className="pat-allergies">
                    {selectedPatient.allergies.map((a, i) => (
                      <span key={i} className="allergy-tag">{a}</span>
                    ))}
                  </div>
                </div>
              )}
              {selectedPatient.currentMedications?.length > 0 && (
                <div className="detail-section">
                  <h4><FaPills size={12} /> Current Medications</h4>
                  <div className="pat-allergies">
                    {selectedPatient.currentMedications.map((m, i) => (
                      <span key={i} className="med-tag">{m}</span>
                    ))}
                  </div>
                </div>
              )}
              {selectedPatient.emergencyContact?.name && (
                <div className="detail-section">
                  <h4><FaShieldAlt size={12} /> Emergency Contact</h4>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <span>Name</span>
                      <strong>{selectedPatient.emergencyContact.name}</strong>
                    </div>
                    <div className="detail-item">
                      <span>Phone</span>
                      <strong>{selectedPatient.emergencyContact.phone}</strong>
                    </div>
                    <div className="detail-item">
                      <span>Relation</span>
                      <strong>{selectedPatient.emergencyContact.relation}</strong>
                    </div>
                  </div>
                </div>
              )}
              {selectedPatient.notes && (
                <div className="detail-section">
                  <h4><FaNotesMedical size={12} /> Notes</h4>
                  <p className="detail-notes">{selectedPatient.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Patients;
