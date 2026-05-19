import React, { useState, useEffect } from 'react';
import API from '../services/api';
import toast from 'react-hot-toast';
import './Lab.css';

// Import Glass Icons
import { 
  FaFlask, FaHourglassHalf, FaCogs, FaCheckCircle, FaExclamationTriangle,
  FaSearch, FaPlus, FaTimes, FaUserCircle, FaStethoscope,
  FaTag, FaRupeeSign, FaNotesMedical, FaMicroscope,
  FaTint, FaVial, FaXRay, FaMagnet, FaHeartbeat,
  FaClipboardList, FaChartLine
} from 'react-icons/fa';
import { GiHealthNormal, GiBloodDrop, GiTestTubes } from 'react-icons/gi';
import { MdScience, MdBiotech } from 'react-icons/md';

const Lab = () => {
  const [tests, setTests] = useState([]);
  const [patients, setPatients] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [resultForm, setResultForm] = useState({ result: '', normalRange: '', unit: '', notes: '' });

  const [form, setForm] = useState({
    patient: '', testName: '', testCategory: 'blood',
    requestedBy: '', priority: 'normal', price: 0, notes: ''
  });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [testRes, patRes, statRes] = await Promise.all([
        API.get('/lab'),
        API.get('/patients'),
        API.get('/lab/stats')
      ]);
      setTests(testRes.data);
      setPatients(patRes.data);
      setStats(statRes.data);
    } catch (err) {
      toast.error('Failed to load lab data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/lab', form);
      toast.success('Lab test requested successfully!');
      setShowModal(false);
      setForm({ patient: '', testName: '', testCategory: 'blood', requestedBy: '', priority: 'normal', price: 0, notes: '' });
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create test');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await API.put(`/lab/${id}`, { status });
      toast.success(`Test marked as ${status}`);
      fetchAll();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleSubmitResult = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/lab/${selectedTest._id}`, { ...resultForm, status: 'completed' });
      toast.success('Result uploaded successfully!');
      setShowResultModal(false);
      setResultForm({ result: '', normalRange: '', unit: '', notes: '' });
      fetchAll();
    } catch (err) {
      toast.error('Failed to upload result');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this test?')) return;
    try {
      await API.delete(`/lab/${id}`);
      toast.success('Test deleted');
      fetchAll();
    } catch (err) {
      toast.error('Failed to delete test');
    }
  };

  const getPriorityColor = (priority) => {
    const colors = { normal: '#06b6d4', urgent: '#f59e0b', critical: '#ef4444' };
    return colors[priority] || '#06b6d4';
  };

  const getPriorityIcon = (priority) => {
    const icons = {
      normal: <FaClipboardList size={10} />,
      urgent: <FaExclamationTriangle size={10} />,
      critical: <FaExclamationTriangle size={10} />
    };
    return icons[priority] || <FaClipboardList size={10} />;
  };

  const getStatusColor = (status) => {
    const colors = { pending: '#f59e0b', processing: '#6366f1', completed: '#10b981', cancelled: '#6b7280' };
    return colors[status] || '#6b7280';
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: <FaHourglassHalf size={10} />,
      processing: <FaCogs size={10} />,
      completed: <FaCheckCircle size={10} />,
      cancelled: <FaTimes size={10} />
    };
    return icons[status] || <FaHourglassHalf size={10} />;
  };

  const getCategoryIcon = (cat) => {
    const icons = {
      blood: <FaTint size={16} />,
      urine: <FaVial size={16} />,
      xray: <FaXRay size={16} />,
      mri: <FaMagnet size={16} />,
      ecg: <FaHeartbeat size={16} />,
      ultrasound: <FaHeartbeat size={16} />,
      biopsy: <GiTestTubes size={16} />,
      other: <MdScience size={16} />
    };
    return icons[cat] || <MdBiotech size={16} />;
  };

  const getCategoryColor = (cat) => {
    const colors = {
      blood: '#ef4444',
      urine: '#f59e0b',
      xray: '#6366f1',
      mri: '#a855f7',
      ecg: '#10b981',
      ultrasound: '#06b6d4',
      biopsy: '#ec4899',
      other: '#6b7280'
    };
    return colors[cat] || '#06b6d4';
  };

  const filteredTests = tests.filter(t => {
    const matchSearch = t.testId?.toLowerCase().includes(search.toLowerCase()) ||
      t.patientName?.toLowerCase().includes(search.toLowerCase()) ||
      t.testName?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus ? t.status === filterStatus : true;
    return matchSearch && matchStatus;
  });

  if (loading) return (
    <div className="lab-loading">
      <div className="lab-spinner"></div>
      <p>Loading lab data...</p>
    </div>
  );

  return (
    <div className="lab-page">
      <div className="lab-stats">
        {[
          { label: 'Total Tests', value: stats.total || 0, color: '#06b6d4', icon: <MdScience size={20} /> },
          { label: 'Pending', value: stats.pending || 0, color: '#f59e0b', icon: <FaHourglassHalf size={20} /> },
          { label: 'Processing', value: stats.processing || 0, color: '#6366f1', icon: <FaCogs size={20} /> },
          { label: 'Completed', value: stats.completed || 0, color: '#10b981', icon: <FaCheckCircle size={20} /> },
          { label: 'Urgent', value: stats.urgent || 0, color: '#ef4444', icon: <FaExclamationTriangle size={20} /> }
        ].map((s, i) => (
          <div className="lab-stat-card" key={i} style={{ '--c': s.color }}>
            <span className="lab-stat-icon" style={{ color: s.color }}>{s.icon}</span>
            <div className="lab-stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="lab-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="lab-content">
        <div className="lab-toolbar">
          <div className="lab-search">
            <FaSearch size={14} style={{ opacity: 0.6 }} />
            <input type="text" placeholder="Search tests..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="lab-filter" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button className="lab-btn-primary" onClick={() => setShowModal(true)}>
            <FaPlus size={14} />
            New Test Request
          </button>
        </div>

        {filteredTests.length === 0 ? (
          <div className="lab-empty">
            <FaMicroscope size={48} style={{ opacity: 0.4 }} />
            <p>No lab tests found</p>
            <button className="lab-btn-primary" onClick={() => setShowModal(true)}>
              <FaPlus size={14} />
              Create First Test
            </button>
          </div>
        ) : (
          <div className="lab-grid">
            {filteredTests.map((test) => (
              <div className="lab-card" key={test._id}>
                <div className="lab-card-top">
                  <span className="lab-cat-icon" style={{ color: getCategoryColor(test.testCategory) }}>
                    {getCategoryIcon(test.testCategory)}
                  </span>
                  <div className="lab-test-info">
                    <div className="lab-test-name">{test.testName}</div>
                    <div className="lab-test-id">{test.testId}</div>
                  </div>
                  <span className="lab-priority" style={{
                    background: `${getPriorityColor(test.priority)}18`,
                    color: getPriorityColor(test.priority),
                    border: `1px solid ${getPriorityColor(test.priority)}30`
                  }}>
                    {getPriorityIcon(test.priority)}
                    <span style={{ marginLeft: '4px' }}>{test.priority}</span>
                  </span>
                </div>

                <div className="lab-details">
                  <div className="lab-detail">
                    <span><FaUserCircle size={10} /> Patient</span>
                    <strong>{test.patientName}</strong>
                  </div>
                  <div className="lab-detail">
                    <span><FaStethoscope size={10} /> Requested By</span>
                    <strong>{test.requestedBy}</strong>
                  </div>
                  <div className="lab-detail">
                    <span><FaTag size={10} /> Category</span>
                    <strong>{test.testCategory}</strong>
                  </div>
                  <div className="lab-detail">
                    <span><FaRupeeSign size={10} /> Price</span>
                    <strong style={{ color: '#10b981' }}>₹{test.price}</strong>
                  </div>
                </div>

                {test.result && (
                  <div className="lab-result-box">
                    <span><FaMicroscope size={10} /> Result:</span>
                    <strong>{test.result} {test.unit}</strong>
                    {test.normalRange && <span className="normal-range"><GiHealthNormal size={10} /> Normal: {test.normalRange}</span>}
                  </div>
                )}

                <div className="lab-card-footer">
                  <span className="lab-status" style={{
                    background: `${getStatusColor(test.status)}18`,
                    color: getStatusColor(test.status),
                    border: `1px solid ${getStatusColor(test.status)}30`
                  }}>
                    {getStatusIcon(test.status)}
                    <span style={{ marginLeft: '4px' }}>{test.status}</span>
                  </span>
                  <div className="lab-actions">
                    {test.status === 'pending' && (
                      <button className="lab-act process" onClick={() => handleUpdateStatus(test._id, 'processing')}>
                        <FaCogs size={10} /> Process
                      </button>
                    )}
                    {test.status === 'processing' && (
                      <button className="lab-act result" onClick={() => { setSelectedTest(test); setShowResultModal(true); }}>
                        <FaClipboardList size={10} /> Add Result
                      </button>
                    )}
                    <button className="lab-act delete" onClick={() => handleDelete(test._id)}>
                      <FaTimes size={10} /> Delete
                    </button>
                  </div>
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
              <h3><FaMicroscope size={16} /> New Lab Test Request</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group full">
                <label>Select Patient *</label>
                <select value={form.patient} onChange={e => setForm({ ...form, patient: e.target.value })} required>
                  <option value="">Select patient</option>
                  {patients.map(p => <option key={p._id} value={p._id}>{p.name} — {p.patientId}</option>)}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Test Name *</label>
                  <input type="text" placeholder="e.g. CBC, Blood Sugar"
                    value={form.testName} onChange={e => setForm({ ...form, testName: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Category *</label>
                  <select value={form.testCategory} onChange={e => setForm({ ...form, testCategory: e.target.value })}>
                    <option value="blood">Blood</option>
                    <option value="urine">Urine</option>
                    <option value="xray">X-Ray</option>
                    <option value="mri">MRI</option>
                    <option value="ecg">ECG</option>
                    <option value="ultrasound">Ultrasound</option>
                    <option value="biopsy">Biopsy</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Requested By *</label>
                  <input type="text" placeholder="Doctor name"
                    value={form.requestedBy} onChange={e => setForm({ ...form, requestedBy: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Priority</label>
                  <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                    <option value="normal">Normal</option>
                    <option value="urgent">Urgent</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price (₹)</label>
                  <input type="number" min="0" value={form.price}
                    onChange={e => setForm({ ...form, price: parseInt(e.target.value) || 0 })} />
                </div>
                <div className="form-group">
                  <label><FaNotesMedical size={10} /> Notes</label>
                  <input type="text" placeholder="Additional notes"
                    value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-submit">Request Test</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showResultModal && selectedTest && (
        <div className="modal-overlay" onClick={() => setShowResultModal(false)}>
          <div className="modal modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h3><FaClipboardList size={16} /> Upload Test Result</h3>
              <button className="modal-close" onClick={() => setShowResultModal(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleSubmitResult} className="modal-form">
              <div className="form-group full">
                <label><FaFlask size={10} /> Test: {selectedTest.testName} — {selectedTest.patientName}</label>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Result *</label>
                  <input type="text" placeholder="e.g. 120"
                    value={resultForm.result} onChange={e => setResultForm({ ...resultForm, result: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Unit</label>
                  <input type="text" placeholder="e.g. mg/dL"
                    value={resultForm.unit} onChange={e => setResultForm({ ...resultForm, unit: e.target.value })} />
                </div>
              </div>
              <div className="form-group full">
                <label>Normal Range</label>
                <input type="text" placeholder="e.g. 70-100 mg/dL"
                  value={resultForm.normalRange} onChange={e => setResultForm({ ...resultForm, normalRange: e.target.value })} />
              </div>
              <div className="form-group full">
                <label><FaNotesMedical size={10} /> Notes</label>
                <textarea placeholder="Additional observations..."
                  value={resultForm.notes} onChange={e => setResultForm({ ...resultForm, notes: e.target.value })} rows="3" />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowResultModal(false)}>Cancel</button>
                <button type="submit" className="btn-submit"><FaCheckCircle size={14} /> Upload Result</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Lab;
