import { useState, useEffect, useRef } from 'react';
import { suggestEmailCorrection } from '../ai/emailCorrector';

/**
 * Custom Hook untuk Contextual Email Auto-Correction
 * 
 * Melakukan pemrosesan input email secara didebounce untuk menghindari kalkulasi 
 * yang terlalu sering di setiap keystroke. Menghasilkan saran (suggestion) jika domain email terindikasi typo.
 * 
 * @param {string} emailValue - Nilai email input saat ini
 * @param {function} onChangeCallback - Callback untuk memperbarui state nilai email di component
 * @param {number} [delay=400] - Waktu debounce dalam milidetik
 * @returns {object} { suggestion, applySuggestion, isAnalyzing }
 */
export function useEmailCorrector(emailValue, onChangeCallback, delay = 400) {
  const [suggestion, setSuggestion] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    // Bersihkan timeout sebelumnya jika ada perubahan input
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (!emailValue || !emailValue.includes('@')) {
      setSuggestion(null);
      setIsAnalyzing(false);
      return;
    }

    setIsAnalyzing(true);

    // Lakukan debounce perhitungan Levenshtein Distance
    timeoutRef.current = setTimeout(() => {
      try {
        const result = suggestEmailCorrection(emailValue);
        setSuggestion(result);
      } catch (error) {
        console.error("Error in email correction calculation:", error);
        setSuggestion(null);
      } finally {
        setIsAnalyzing(false);
      }
    }, delay);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [emailValue, delay]);

  /**
   * Mengaplikasikan saran koreksi email yang ditawarkan
   */
  const applySuggestion = () => {
    if (suggestion && onChangeCallback) {
      onChangeCallback(suggestion);
      setSuggestion(null);
    }
  };

  return {
    suggestion,
    applySuggestion,
    isAnalyzing
  };
}
export default useEmailCorrector;
