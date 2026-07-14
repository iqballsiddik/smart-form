import { useState, useEffect, useRef } from 'react';
import { parseNaturalLanguageDateAsync } from '../ai/dateParser';

/**
 * Custom Hook untuk Natural Language Date Input (AI-Powered)
 * 
 * Menerima input teks bahasa alami, memprosesnya secara didebounce, 
 * menghasilkan nilai ISO string, objek Date yang ter-parse, dan error status jika gagal.
 * Menggunakan Gemini API (jika API key diset) dengan fallback leksikal lokal.
 * 
 * @param {string} textInput - Input teks bahasa alami (contoh: "besok sore jam 5")
 * @param {number} [delay=500] - Waktu kecepatan debouncing
 * @returns {object} { parsedDate, isoString, parseError, isParsing, formattedPreview }
 */
export function useDateParser(textInput, delay = 500) {
  const [parsedDate, setParsedDate] = useState(null);
  const [isoString, setIsoString] = useState('');
  const [parseError, setParseError] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [formattedPreview, setFormattedPreview] = useState('');
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (!textInput || textInput.trim().length < 2) {
      setParsedDate(null);
      setIsoString('');
      setParseError(false);
      setIsParsing(false);
      setFormattedPreview('');
      return;
    }

    setIsParsing(true);
    setParseError(false);

    timeoutRef.current = setTimeout(async () => {
      try {
        // MEMANGGIL FUNGSI ASINKRON YANG MENERAPKAN GEMINI API & FALLBACK LOKAL
        const date = await parseNaturalLanguageDateAsync(textInput);
        
        if (date && !isNaN(date.getTime())) {
          setParsedDate(date);
          
          // Generate local ISO String untuk input datetime-local
          const tzOffset = date.getTimezoneOffset() * 60000;
          const localISO = new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
          setIsoString(localISO);
          
          // Buat string format preview lokal (Bahasa Indonesia)
          const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          };
          setFormattedPreview(date.toLocaleDateString('id-ID', options));
          setParseError(false);
        } else {
          setParsedDate(null);
          setIsoString('');
          setFormattedPreview('');
          if (textInput.trim().length > 3) {
            setParseError(true);
          }
        }
      } catch (err) {
        console.error("Error parsing date in hook:", err);
        setParsedDate(null);
        setIsoString('');
        setFormattedPreview('');
        setParseError(true);
      } finally {
        setIsParsing(false);
      }
    }, delay);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [textInput, delay]);

  return {
    parsedDate,
    isoString,
    parseError,
    isParsing,
    formattedPreview
  };
}

export default useDateParser;
