import React from 'react';
import { AlertCircle } from 'lucide-react';

/**
 * SmartFormField Component
 * 
 * Generic wrapper untuk element form standar untuk memastikan visual dan struktur
 * pesan kesalahan empatik seragam.
 * 
 * Fitur:
 * - Shake animation on error.
 * - Icon indicators.
 * - Clean structure.
 */
export const SmartFormField = ({
  label,
  error,
  icon: Icon,
  children,
  className = '',
  name
}) => {
  return (
    <div className={`smart-input-container ${className}`}>
      {label && (
        <label htmlFor={name} className="smart-label">
          {Icon && <Icon size={16} className="label-icon" />}
          <span>{label}</span>
        </label>
      )}
      
      <div className="input-wrapper">
        {children}
      </div>

      {error && (
        <div className="smart-error-msg shake">
          <AlertCircle size={14} className="err-icon" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default SmartFormField;
