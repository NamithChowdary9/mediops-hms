import React, { useState, useRef, useEffect } from 'react';
import API from '../services/api';
import './AIAssistant.css';

const AIAssistant = () => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `👋 Hello! I'm **MediOps AI Assistant**.\n\nI can help you with:\n\n• 💊 Stock & Inventory — low stock, expired medicines\n• 👥 Patients — admission status, emergency cases\n• 👨‍⚕️ Staff — roles, availability\n• 💰 Billing — revenue, pending payments\n• 🧪 Lab — test status, urgent cases\n• 🛏️ Beds — availability, occupancy\n• 🔁 Stock Returns — pending approvals\n\nJust ask me anything about your hospital!`,
      time: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const quickQuestions = [
    'Show expired medicines',
    'What is the stock status?',
    'Patient summary',
    'Billing report',
    'Bed availability',
    'Pending stock returns',
    'Lab test status',
    'Give me a full summary'
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const userMsg = text || input.trim();
    if (!userMsg) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg, time: new Date() }]);
    setLoading(true);
    try {
      const { data } = await API.post('/ai/chat', { message: userMsg });
      setMessages(prev => [...prev, { role: 'assistant', text: data.response, time: new Date() }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: '❌ Sorry, I could not process your request. Please try again.',
        time: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatMessage = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div className="ai-page">
      <div className="ai-container">
        <div className="ai-sidebar">
          <div className="ai-sidebar-header">
            <div className="ai-logo">
              <div className="ai-logo-icon">🤖</div>
              <div>
                <div className="ai-logo-title">MediOps AI</div>
                <div className="ai-logo-sub">Hospital Assistant</div>
              </div>
            </div>
            <div className="ai-status">
              <span className="ai-status-dot"></span>
              Online
            </div>
          </div>

          <div className="ai-quick-section">
            <div className="ai-quick-title">Quick Questions</div>
            {quickQuestions.map((q, i) => (
              <button
                key={i}
                className="ai-quick-btn"
                onClick={() => sendMessage(q)}
                disabled={loading}
              >
                {q}
              </button>
            ))}
          </div>

          <div className="ai-tips">
            <div className="ai-tips-title">Tips</div>
            <p>Ask in plain English about any hospital data. I have access to all your real-time data.</p>
          </div>
        </div>

        <div className="ai-chat">
          <div className="ai-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`ai-message ${msg.role}`}>
                {msg.role === 'assistant' && (
                  <div className="ai-avatar">🤖</div>
                )}
                <div className="ai-bubble">
                  <div
                    className="ai-text"
                    dangerouslySetInnerHTML={{ __html: formatMessage(msg.text) }}
                  />
                  <div className="ai-time">
                    {msg.time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                {msg.role === 'user' && (
                  <div className="ai-user-avatar">👤</div>
                )}
              </div>
            ))}
            {loading && (
              <div className="ai-message assistant">
                <div className="ai-avatar">🤖</div>
                <div className="ai-bubble">
                  <div className="ai-typing">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="ai-input-area">
            <div className="ai-input-box">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything about your hospital... (Press Enter to send)"
                rows={1}
                disabled={loading}
              />
              <button
                className={`ai-send-btn ${loading ? 'loading' : ''}`}
                onClick={() => sendMessage()}
                disabled={loading || !input.trim()}
              >
                {loading ? (
                  <div className="send-spinner"></div>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                    <line x1="22" y1="2" x2="11" y2="13"/>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                )}
              </button>
            </div>
            <div className="ai-input-hint">Press Enter to send • Shift+Enter for new line</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;