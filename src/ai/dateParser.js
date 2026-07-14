/**
 * AI-Inspired Natural Language Date Parser
 * 
 * Modul ini menerima input tanggal dan waktu dalam bahasa manusia (Inggris & Indonesia)
 * dan mengonversinya secara real-time menjadi format ISO Date yang valid.
 * 
 * Pendekatan:
 * 1. AI Real (Gemini API): Jika kunci API ditemukan di .env (VITE_GEMINI_API_KEY),
 *    sistem menggunakan model Gemini untuk memahami teks apa pun secara cerdas,
 *    melakukan reasoning tanggal relatif, dan menghasilkan objek waktu yang tepat.
 * 2. Hybrid Lexical (Fallback): Jika tidak online atau API key tidak diset, sistem otomatis
 *    menggunakan parser chrono-node dan peta aturan bahasa Indonesia untuk pencarian pola cepat.
 */

import * as chrono from "chrono-node";

// Peta penerjemahan kata kunci tanggal Bahasa Indonesia ke Bahasa Inggris untuk chrono-node fallback
// PENTING: Urutan pencocokan sangat berpengaruh! Frasa yang lebih panjang harus dicocokkan terlebih dahulu.
const INDONESIAN_TRANSLATION_MAP = [
  // Frasa Hari Spesifik / Relatif Panjang
  { regex: /\bminggu depan\b/gi, replacement: "next week" },
  { regex: /\bbulan depan\b/gi, replacement: "next month" },
  { regex: /\btahun depan\b/gi, replacement: "next year" },
  { regex: /\bdari sekarang\b/gi, replacement: "from now" },
  
  // Penanganan "yang lalu" sebelum "lalu" agar tidak terpotong
  { regex: /\byang lalu\b/gi, replacement: "ago" },
  { regex: /\blalu\b/gi, replacement: "ago" },
  { regex: /\bkemarin lusa\b/gi, replacement: "2 days ago" },
  
  // Waktu & Hari Dasar
  { regex: /\bhari ini\b/gi, replacement: "today" },
  { regex: /\bbesok\b/gi, replacement: "tomorrow" },
  { regex: /\bkemarin\b/gi, replacement: "yesterday" },
  { regex: /\blusa\b/gi, replacement: "in 2 days" },
  { regex: /\bdepan\b/gi, replacement: "next" },
  
  // Waktu
  { regex: /\bjam\b/gi, replacement: "at" },
  { regex: /\bpukul\b/gi, replacement: "at" },
  { regex: /\bsore\b/gi, replacement: "pm" },
  { regex: /\bmalam\b/gi, replacement: "pm" },
  { regex: /\bsiang\b/gi, replacement: "pm" },
  { regex: /\bpagi\b/gi, replacement: "am" },

  // Satuan waktu
  { regex: /\btahun\b/gi, replacement: "years" },
  { regex: /\bbulan\b/gi, replacement: "months" },
  { regex: /\bminggu\b/gi, replacement: "weeks" },
  { regex: /\bhari\b/gi, replacement: "days" },
  
  // Hari
  { regex: /\bsenin\b/gi, replacement: "monday" },
  { regex: /\bselasa\b/gi, replacement: "tuesday" },
  { regex: /\brabu\b/gi, replacement: "wednesday" },
  { regex: /\bkamis\b/gi, replacement: "thursday" },
  { regex: /\bjumat\b/gi, replacement: "friday" },
  { regex: /\bsabtu\b/gi, replacement: "saturday" },
  { regex: /\bminggu\b/gi, replacement: "sunday" },

  // Bulan
  { regex: /\bjanuari\b/gi, replacement: "january" },
  { regex: /\bfebruari\b/gi, replacement: "february" },
  { regex: /\bmaret\b/gi, replacement: "march" },
  { regex: /\bapril\b/gi, replacement: "april" },
  { regex: /\bmei\b/gi, replacement: "may" },
  { regex: /\bjuni\b/gi, replacement: "june" },
  { regex: /\bjuli\b/gi, replacement: "july" },
  { regex: /\bagustus\b/gi, replacement: "august" },
  { regex: /\bseptember\b/gi, replacement: "september" },
  { regex: /\boktober\b/gi, replacement: "october" },
  { regex: /\bnovember\b/gi, replacement: "november" },
  { regex: /\bdesember\b/gi, replacement: "december" },

  // Pembersihan kata hubung Indonesia yang merusak struktur parser chrono-node
  { regex: /\byang\b/gi, replacement: "" },
  { regex: /\bdi\b/gi, replacement: "" },
  { regex: /\bpada\b/gi, replacement: "" }
];

/**
 * Menerjemahkan frasa Bahasa Indonesia ke Bahasa Inggris untuk diproses oleh chrono-node.
 */
function preprocessIndonesianText(text) {
  let processedText = text.toLowerCase().trim();

  for (const item of INDONESIAN_TRANSLATION_MAP) {
    processedText = processedText.replace(item.regex, item.replacement);
  }

  const verbalNumbers = {
    satu: "1",
    dua: "2",
    tiga: "3",
    empat: "4",
    lima: "5",
    enam: "6",
    tujuh: "7",
    delapan: "8",
    sembilan: "9",
    sepuluh: "10",
  };

  for (const [word, num] of Object.entries(verbalNumbers)) {
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    processedText = processedText.replace(regex, num);
  }

  // Bersihkan spasi ganda hasil penghapusan kata hubung
  return processedText.replace(/\s+/g, " ").trim();
}

/**
 * Melakukan parsing teks bahasa alami secara lokal (fallback rule-based).
 */
export function parseNaturalLanguageDate(text) {
  if (!text || typeof text !== "string") return null;

  const englishEquivalent = preprocessIndonesianText(text);
  console.log(`[AI Fallback Translation] "${text}" -> "${englishEquivalent}"`);

  // Gunakan waktu sekarang (current time) sebagai referensi waktu relatif
  const parsedDate = chrono.parseDate(englishEquivalent, new Date(), {
    forwardDate: false // Jangan paksa maju jika ambigu agar kata relatif lampau bekerja lebih baik
  });

  return parsedDate;
}

/**
 * PANGGILAN AI ASINKRON KE GEMINI
 * 
 * Menggunakan model Gemini 2.5 Flash / 3.5 Flash untuk memparsing teks bahasa alami menjadi format ISO secara dinamis
 * berdasarkan referensi waktu sekarang.
 */
export async function parseNaturalLanguageDateAsync(text) {
  if (!text || typeof text !== "string") return null;

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  // JIKA TIDAK ADA API KEY, LANGSUNG FALLBACK KE LOCAL PARSER (GRATIS & OFFLINE)
  if (!apiKey || apiKey.trim() === "") {
    console.log(
      "[AI Fallback] Kunci VITE_GEMINI_API_KEY tidak diset di .env. Menggunakan parser leksikal lokal.",
    );
    return parseNaturalLanguageDate(text);
  }

  const now = new Date();
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  };
  const currentFormatted = now.toLocaleDateString("id-ID", options);

  // Buat instruksi prompt spesifik agar LLM mengembalikan JSON terstruktur
  const prompt = `
    Tugas: Ubah teks penanda waktu bahasa alami dari user menjadi format tanggal ISO 8601 terstandar.
    
    Waktu Referensi Sekarang: ${now.toISOString()} (${currentFormatted})
    Input User: "${text}"
    
    Instruksi Penting:
    1. Lakukan kalkulasi tanggal secara akurat berdasarkan Waktu Referensi Sekarang.
    2. Kembalikan hasilnya dalam bentuk JSON murni dengan format seperti ini: {"date": "YYYY-MM-DDTHH:mm:ss"}.
    3. Jika input menunjukkan masa lalu (seperti "2 tahun lalu"), kurangi tahun referensi sekarang secara tepat (hasil harus tahun 2024).
    4. Jangan memberikan penjelasan, teks markdown, atau kode pembungkus selain objek JSON tersebut.
  `;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API HTTP error: ${response.status}`);
    }

    const data = await response.json();
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!responseText) {
      throw new Error("Respon kosong dari Gemini");
    }

    // Parse objek JSON dari hasil LLM
    const parsedJson = JSON.parse(responseText.trim());

    if (parsedJson && parsedJson.date) {
      const parsedDate = new Date(parsedJson.date);
      if (!isNaN(parsedDate.getTime())) {
        console.log(
          `[AI Cerdas (Gemini)] Berhasil mem-parse "${text}" menjadi ${parsedJson.date}`,
        );
        return parsedDate;
      }
    }

    throw new Error("Gagal mengurai tanggal valid dari respon JSON Gemini");
  } catch (error) {
    console.warn(
      "[AI Cerdas (Gemini) Gagal/Offline] Menggunakan fallback leksikal lokal. Error:",
      error.message
    );
    return parseNaturalLanguageDate(text);
  }
}
