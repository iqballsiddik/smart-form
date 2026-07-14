import { useState, useCallback } from 'react';
import { generateEmpatheticError, generateEmpatheticErrorAsync } from '../ai/errorMessaging';

/**
 * Custom Hook untuk Empathetic AI-Generated Validation Messages
 * 
 * Mengelola validasi field secara dinamis. Untuk performa optimal:
 * 1. Menampilkan pesan error leksikal lokal secara instan (agar UI responsif).
 * 2. Secara paralel dan asinkron, meminta Gemini API untuk memoles pesan error tersebut
 *    menjadi 100% cerdas dan dinamis, lalu memperbaruinya secara halus (Progressive Enhancement).
 * 
 * @returns {object} { errors, validateField, getEmpatheticError, setError, clearErrors }
 */
export function useEmpathyValidator() {
  const [errors, setErrors] = useState({});

  /**
   * Mengambil pesan error empatik sinkron secara langsung (Fallback)
   */
  const getEmpatheticError = useCallback((fieldName, errorType, value, ruleValue, customContext) => {
    return generateEmpatheticError({
      fieldName,
      errorType,
      value,
      ruleValue,
      customContext
    });
  }, []);

  /**
   * Memvalidasi field secara manual menggunakan aturan kustom
   * 
   * @param {string} fieldName - Nama kolom input
   * @param {any} value - Nilai masukan kolom saat ini
   * @param {object} rules - Daftar aturan validasi (misal: { required: true, minLength: 5 })
   * @returns {string|null} Pesan error sinkron instan, lalu memicu update AI di latar belakang
   */
  const validateField = useCallback((fieldName, value, rules = {}) => {
    let errorMsg = null;
    let failedRule = null;
    let failedRuleValue = null;
    const stringVal = value !== undefined && value !== null ? String(value).trim() : '';

    // Lakukan evaluasi aturan secara sinkron
    for (const [rule, ruleValue] of Object.entries(rules)) {
      if (rule === 'required' && ruleValue && !stringValue) {
        failedRule = 'required';
        failedRuleValue = ruleValue;
        errorMsg = getEmpatheticError(fieldName, 'required', value, ruleValue);
        break;
      }
      
      if (rule === 'minLength' && stringVal && stringVal.length < ruleValue) {
        failedRule = 'minLength';
        failedRuleValue = ruleValue;
        errorMsg = getEmpatheticError(fieldName, 'minLength', value, ruleValue);
        break;
      }

      if (rule === 'pattern' && stringVal && ruleValue instanceof RegExp && !ruleValue.test(stringVal)) {
        failedRule = 'pattern';
        failedRuleValue = ruleValue;
        errorMsg = getEmpatheticError(fieldName, 'pattern', value, ruleValue);
        break;
      }
      
      if (rule === 'validate' && typeof ruleValue === 'function') {
        const validationResult = ruleValue(value);
        if (validationResult !== true) {
          failedRule = typeof validationResult === 'string' ? validationResult : 'invalid';
          errorMsg = getEmpatheticError(fieldName, failedRule, value);
          break;
        }
      }
    }

    // 1. Tampilkan respon leksikal lokal secara instan
    setErrors(prev => ({
      ...prev,
      [fieldName]: errorMsg
    }));

    // 2. Jika terdeteksi error dan kunci API Gemini tersedia, picu optimasi AI asinkron
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (errorMsg && apiKey && apiKey.trim() !== '') {
      // Jalankan proses pemanggilan LLM di latar belakang
      generateEmpatheticErrorAsync({
        fieldName,
        errorType: failedRule,
        value,
        ruleValue: failedRuleValue
      }).then(aiMsg => {
        if (aiMsg) {
          setErrors(prev => {
            // Pastikan error untuk field ini masih ada sebelum menimpanya
            // (menghindari balapan jika user sudah memperbaiki inputnya)
            if (prev[fieldName]) {
              return {
                ...prev,
                [fieldName]: aiMsg
              };
            }
            return prev;
          });
        }
      }).catch(err => {
        console.warn("Gagal memperbarui pesan error via Gemini API:", err);
      });
    }

    return errorMsg;
  }, [getEmpatheticError]);

  const setError = useCallback((fieldName, errorMsg) => {
    setErrors(prev => ({
      ...prev,
      [fieldName]: errorMsg
    }));
  }, []);

  const clearErrors = useCallback((fieldName) => {
    if (fieldName) {
      setErrors(prev => {
        const updated = { ...prev };
        delete updated[fieldName];
        return updated;
      });
    } else {
      setErrors({});
    }
  }, []);

  return {
    errors,
    validateField,
    getEmpatheticError,
    setError,
    clearErrors
  };
}

export default useEmpathyValidator;
