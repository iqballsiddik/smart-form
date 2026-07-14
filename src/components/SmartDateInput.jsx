import React, { useState, useEffect } from "react";
import {
  Calendar,
  Sparkles,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  Keyboard,
} from "lucide-react";
import { useDateParser } from "../hooks/useDateParser";

/**
 * SmartDateInput Component
 *
 * Komponen input tanggal premium yang menerima input dalam bahasa alami manusia (NL)
 * dan mengonversinya secara otomatis ke objek waktu & ISO format yang valid.
 *
 * Fitur:
 * - Dual Mode: Natural Language (teks bebas) dan Standard Picker.
 * - Real-time NLP parsing preview dalam Bahasa Indonesia yang indah.
 * - AI helper indicators.
 * - Desain responsif, modern, dan sangat interaktif.
 */
export const SmartDateInput = ({
  value = "",
  onChange,
  error,
  label = "Tanggal & Waktu Acara",
  placeholder = "Contoh: 'Jumat depan jam 3 sore' atau 'besok pagi'",
  name = "date",
  className = "",
  ...props
}) => {
  const [isNLMode, setIsNLMode] = useState(true);
  const [textVal, setTextVal] = useState("");
  const [pickerVal, setPickerVal] = useState("");

  // Sinkronisasi value awal jika diberikan dari luar
  useEffect(() => {
    if (value) {
      if (isNLMode) {
        // Jika dalam mode NL dan value adalah ISO, set pickerVal. Kita biarkan textVal tetap jika sudah ada
        setPickerVal(value);
      } else {
        setPickerVal(value);
      }
    }
  }, [value, isNLMode]);

  const { parsedDate, isoString, parseError, isParsing, formattedPreview } =
    useDateParser(textVal);

  // Jika hasil parsing NL berubah, kabarkan ke form handler utama
  useEffect(() => {
    if (isNLMode && isoString) {
      if (onChange) {
        onChange({
          target: { name, value: isoString },
        });
      }
    }
  }, [isoString, isNLMode]);

  const handleTextChange = (e) => {
    setTextVal(e.target.value);
  };

  const handlePickerChange = (e) => {
    const val = e.target.value;
    setPickerVal(val);
    if (onChange) {
      onChange(e);
    }
  };

  const toggleMode = () => {
    setIsNLMode(!isNLMode);
    // Jika ganti ke picker, salin nilai ISO dari NL jika ada
    if (isNLMode && isoString) {
      setPickerVal(isoString);
    }
    // Jika ganti ke NL, kita biarkan teks masukan NL yang ada tetap
  };

  return (
    <div className={`smart-input-container ${className}`}>
      <div className="smart-label-row">
        <label htmlFor={name} className="smart-label">
          <Calendar size={16} className="label-icon" />
          <span>{label}</span>
          {isNLMode && isParsing && (
            <span className="ai-status-indicator pulse">
              Memahami tanggal...
            </span>
          )}
        </label>

        {/* Toggle Mode Button */}
        <button
          type="button"
          onClick={toggleMode}
          className="mode-toggle-btn"
          title={
            isNLMode
              ? "Ganti ke Input Kalender Tradisional"
              : "Ganti ke Input Bahasa Manusia (AI)"
          }
        >
          {isNLMode ? (
            <>
              <Keyboard size={14} />
              <span>Ganti ke Picker</span>
            </>
          ) : (
            <>
              <Sparkles size={14} className="sparkle-active" />
              <span>Ganti ke Tulis Bebas</span>
            </>
          )}
        </button>
      </div>

      <div className="input-wrapper">
        {isNLMode ? (
          <input
            id={name}
            type="text"
            value={textVal}
            onChange={handleTextChange}
            placeholder={placeholder}
            className={`smart-input ${error || parseError ? "input-error" : ""} input-nl`}
            {...props}
          />
        ) : (
          <input
            id={name}
            type="datetime-local"
            value={pickerVal}
            onChange={handlePickerChange}
            className={`smart-input ${error ? "input-error" : ""}`}
            {...props}
          />
        )}

        <div className="ai-badge-icon">
          <Sparkles
            size={16}
            className={`ai-sparkle-icon ${isNLMode ? "sparkle-active" : "sparkle-inactive"} ${isParsing ? "rotate" : ""}`}
          />
        </div>
      </div>

      {/* Real-time parsing output preview - Premium glass container */}
      {isNLMode && textVal && (
        <div
          className={`date-preview-container ${parseError ? "preview-error" : "preview-success"}`}
        >
          {parseError ? (
            <div className="preview-content error-content">
              <AlertCircle size={14} className="err-icon" />
              <span>
                Aduh,Saya tidak paham frasa ini. Silakan coba tulis dengan
                kalimat lain.
              </span>
            </div>
          ) : formattedPreview ? (
            <div className="preview-content success-content">
              <div className="success-header">
                <Sparkles size={12} className="ai-icon-small" />
                <span>Terjemahan AI:</span>
              </div>
              <strong className="parsed-date-text">{formattedPreview}</strong>
              <span className="parsed-iso-text">{isoString}</span>
            </div>
          ) : null}
        </div>
      )}

      {/* Empathetic Error message */}
      {error && <span className="smart-error-msg shake">{error}</span>}
    </div>
  );
};

export default SmartDateInput;
