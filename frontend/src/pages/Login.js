import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../services/api';
import toast from 'react-hot-toast';
import './Login.css';

// Import Glass Icons
import { 
  FaEnvelope, FaLock, FaEye, FaEyeSlash, FaArrowRight,
  FaShieldAlt, FaRobot, FaChartLine, FaExchangeAlt,
  FaClipboardList, FaBolt, FaUserMd, FaHospitalUser,
  FaPills, FaFlask, FaUserNurse, FaCrown
} from 'react-icons/fa';
import { MdMedicalServices, MdAnalytics } from 'react-icons/md';
import { GiArtificialIntelligence, GiMedicines } from 'react-icons/gi';

const TypeWriter = ({ texts }) => {
  const [display, setDisplay] = useState('');
  const [idx, setIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = texts[idx];
    const timeout = setTimeout(() => {
      if (!deleting) {
        setDisplay(current.slice(0, charIdx + 1));
        setCharIdx(c => c + 1);
        if (charIdx + 1 === current.length) {
          setTimeout(() => setDeleting(true), 1800);
        }
      } else {
        setDisplay(current.slice(0, charIdx - 1));
        setCharIdx(c => c - 1);
        if (charIdx - 1 === 0) {
          setDeleting(false);
          setIdx(i => (i + 1) % texts.length);
        }
      }
    }, deleting ? 40 : 80);
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, idx, texts]);

  return <span className="typewriter">{display}<span className="cursor">|</span></span>;
};

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await loginUser({ email, password });
      login(data);
      toast.success(`Welcome back, ${data.name}!`);
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    toast.success('Password reset link sent to your email');
  };

  return (
    <div className="login-page">
      <div className="bg-animation">
        <div className="orb orb1"></div>
        <div className="orb orb2"></div>
        <div className="orb orb3"></div>
        <div className="orb orb4"></div>
        <div className="grid-overlay"></div>
      </div>

      <div className="floating-shapes">
        <div className="shape shape1"></div>
        <div className="shape shape2"></div>
        <div className="shape shape3"></div>
        <div className="shape shape4"></div>
        <div className="shape shape5"></div>
      </div>

      <div className="login-container">
        <div className="login-left">
          <div className="left-content">
            <div className="logo-wrap">
              <div className="logo-icon">
                <svg viewBox="0 0 40 40" fill="none">
                  <rect width="40" height="40" rx="12" fill="url(#lg1)"/>
                  <path d="M20 8v24M8 20h24" stroke="white" strokeWidth="3.5" strokeLinecap="round"/>
                  <defs>
                    <linearGradient id="lg1" x1="0" y1="0" x2="40" y2="40">
                      <stop stopColor="#06b6d4"/>
                      <stop offset="1" stopColor="#6366f1"/>
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <span className="logo-text">MediOps</span>
            </div>

            <h1 className="hero-title">
              Next-Gen<br />
              <span className="gradient-text">Hospital OS</span>
            </h1>

            <p className="hero-sub">
              <TypeWriter texts={[
                'Manage patients intelligently.',
                'Track inventory in real-time.',
                'Empower your medical team.',
                'AI-driven clinical insights.',
                'Smart stock return system.'
              ]} />
            </p>

            <div className="stats-row">
              {[
                { num: '10K+', label: 'Patients Managed', icon: <FaHospitalUser size={14} /> },
                { num: '99.9%', label: 'Uptime', icon: <FaBolt size={14} /> },
                { num: '50+', label: 'Departments', icon: <FaClipboardList size={14} /> }
              ].map((s, i) => (
                <div className="stat-pill" key={i}>
                  <span className="stat-icon" style={{ color: '#06b6d4' }}>{s.icon}</span>
                  <span className="stat-num">{s.num}</span>
                  <span className="stat-label">{s.label}</span>
                </div>
              ))}
            </div>

            <div className="features-grid">
              {[
                { icon: <GiMedicines size={18} />, title: 'Smart Inventory', desc: 'AI-powered stock prediction', color: '#06b6d4' },
                { icon: <FaExchangeAlt size={18} />, title: 'Return System', desc: 'Track expired & damaged items', color: '#10b981' },
                { icon: <MdAnalytics size={18} />, title: 'Live Analytics', desc: 'Real-time hospital dashboard', color: '#a855f7' },
                { icon: <GiArtificialIntelligence size={18} />, title: 'AI Assistant', desc: 'Ask anything about your hospital', color: '#f59e0b' },
                { icon: <FaShieldAlt size={18} />, title: 'Role Access', desc: '5-tier security system', color: '#6366f1' },
                { icon: <FaBolt size={18} />, title: 'Real-time', desc: 'Socket.io live updates', color: '#ef4444' }
              ].map((f, i) => (
                <div className="feature-card" key={i}>
                  <span className="feature-icon" style={{ color: f.color }}>{f.icon}</span>
                  <div>
                    <div className="feature-title">{f.title}</div>
                    <div className="feature-desc">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="login-right">
          <div className="glass-card">
            <div className="card-glow"></div>
            <div className="card-inner">
              <div className="card-header">
                <div className="welcome-badge">
                  <span className="dot"></span>
                  System Online
                </div>
                <h2>Welcome Back</h2>
                <p>Sign in to your MediOps dashboard</p>
              </div>

              <form onSubmit={handleSubmit} className="login-form">
                <div className="form-group">
                  <label>Email Address</label>
                  <div className="input-box">
                    <FaEnvelope className="input-icon" size={16} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@mediops.com"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <div className="input-box">
                    <FaLock className="input-icon" size={16} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      required
                    />
                    <button type="button" className="eye-btn" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="form-options">
                  <label className="remember">
                    <input type="checkbox" />
                    <span>Remember me</span>
                  </label>
                  <button type="button" onClick={handleForgotPassword} className="forgot-btn">Forgot password?</button>
                </div>

                <button type="submit" className={`submit-btn ${loading ? 'loading' : ''}`} disabled={loading}>
                  {loading ? (
                    <div className="btn-loader">
                      <div className="loader-ring"></div>
                      <span>Authenticating...</span>
                    </div>
                  ) : (
                    <div className="btn-content">
                      <span>Access MediOps</span>
                      <FaArrowRight size={14} />
                    </div>
                  )}
                </button>
              </form>

              <div className="role-hints">
                <p>Available roles</p>
                <div className="roles">
                  <span className="role-tag"><FaCrown size={10} /> Admin</span>
                  <span className="role-tag"><FaUserMd size={10} /> Doctor</span>
                  <span className="role-tag"><FaUserNurse size={10} /> Nurse</span>
                  <span className="role-tag"><FaPills size={10} /> Pharmacist</span>
                  <span className="role-tag"><FaFlask size={10} /> Lab</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
