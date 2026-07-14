import React, { useEffect, useState } from 'react';
import { Mail, Sparkles, Check } from 'lucide-react';
import { useEmailCorrector } from '../hooks/useEmailCorrector';

/**
 * SmartEmailInput Component
 * 
 * Komponen input email premium yang menganalisis input secara real-time
 * dan menampilkan saran koreksi typo domain yang estetik.
 * 
 * Fitur:
 * - Real-time Levenshtein-based typo checking.
 * - Floating interactive glassmorphic suggestion chip.
 * - Keyboard accessibility (Space/Enter/Click to apply correction).
 * - Desain premium dengan micro-animations.
 */
export const SmartEmailInput = ({
  value = '',
  onChange,
  error,
  label = 'Alamat Email',
  placeholder = 'nama@email.com',
  name = 'email',
  register = {}, // Untuk integrasi react-hook-form
  className = '',
  ...props
}) => {
  const [inputValue, setInputValue] = useState(value);

  // Sync internal state dengan properti luar jika ada perubahan
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    if (onChange) onChange(e);
    if (register.onChange) register.onChange(e);
  };

  const handleApplySuggestion = (suggestedValue) => {
    setInputValue(suggestedValue);
    
    // Buat event buatan agar kompatibel dengan standard input handler dan react-hook-form
    const event = {
      target: {
        name,
        value: suggestedValue
      }
    };
    
    if (onChange) onChange(event);
    if (register.onChange) register.onChange(event);
  };

  const { suggestion, applySuggestion, isAnalyzing } = useEmailCorrector(
    inputValue,
    handleApplySuggestion
  );

  return (
    <div className={`smart-input-container ${className}`}>
      <label htmlFor={name} className="smart-label">
        <Mail size={16} className="label-icon" />
        <span>{label}</span>
        {isAnalyzing && <span className="ai-status-indicator pulse">Menganalisis...</span>}
      </label>
      
      <div className="input-wrapper">
        <input
          id={name}
          type="email"
          name={name}
          value={inputValue}
          onChange={handleInputChange}
          placeholder={placeholder}
          className={`smart-input ${error ? 'input-error' : ''} ${suggestion ? 'input-has-suggestion' : ''}`}
          {...register}
          {...props}
        />
        
        {/* Sparkles Icon to indicate AI features are active */}
        <div className="ai-badge-icon">
          <Sparkles size={16} className={`ai-sparkle-icon ${isAnalyzing ? 'rotate' : ''}`} />
        </div>
      </div>

      {/* Suggestion Notification Box - Premium Glassmorphism */}
      {suggestion && (
        <div className="email-suggestion-chip slide-in">
          <div className="suggestion-text">
            <span>Apakah maksud Anda: </span>
            <strong className="suggested-email" onClick={() => handleApplySuggestion(suggestion)}>
              {suggestion}
            </strong>
          </div>
          <button
            type="button"
            className="apply-suggestion-btn"
            onClick={() => handleApplySuggestion(suggestion)}
            title="Terapkan saran koreksi"
          >
            <Check size={14} />
            <span>Koreksi</span>
          </button>
        </div>
      )}

      {/* Empathetic Error message container */}
      {error && <span className="smart-error-msg shake">{error}</span>}
    </div>
  );
};

export default SmartEmailInput;
