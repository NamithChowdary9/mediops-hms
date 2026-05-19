import React from 'react';
import './GlassIcon.css';

const GlassIcon = ({ icon: Icon, size = 20, color = '#4f8ef7', gradient = true, className = '' }) => {
  if (!Icon) return null;
  return (
    <div className={`glass-icon ${gradient ? 'glass-icon-gradient' : ''} ${className}`}>
      <Icon size={size} color={color} />
    </div>
  );
};

export default GlassIcon;
