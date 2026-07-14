/**
 * AI Email Auto-Correction Engine (Client-Side)
 * 
 * Modul ini menganalisis domain email pengguna secara real-time dan memberikan saran
 * jika terdeteksi typo pada domain email populer.
 * 
 * Pendekatan:
 * 1. Logika Leksikal Cerdas: Menggunakan algoritma Levenshtein Distance untuk menghitung
 *    jarak edit terkecil. Ini sangat cepat, hemat daya, dan menjaga privasi pengguna (100% offline).
 * 2. Ekstensi Masa Depan: Dilengkapi dengan arsitektur & panduan integrasi ONNX Runtime Web
 *    untuk menggunakan model deep learning (misalnya Sequence-to-Sequence model) langsung di browser.
 */

// Daftar 50+ domain email populer secara global dan lokal (Indonesia)
const POPULAR_DOMAINS = [
  // Global
  'gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com',
  'aol.com', 'zoho.com', 'proton.me', 'protonmail.com', 'mail.com',
  'gmx.com', 'yandex.com', 'live.com', 'msn.com',
  // Regional / Indonesia
  'yahoo.co.id', 'gmail.co.id', 'outlook.co.id',
  // Edu & Organisasi Umum
  'ac.id', 'sch.id', 'go.id', 'co.id', 'or.id'
];

/**
 * Menghitung jarak Levenshtein antara dua string.
 * Jarak Levenshtein adalah jumlah operasi satu karakter (penyisipan, penghapusan, atau substitusi)
 * yang diperlukan untuk mengubah satu string menjadi string lainnya.
 * 
 * @param {string} a - String pertama
 * @param {string} b - String kedua
 * @returns {number} Jarak Levenshtein
 */
export function getLevenshteinDistance(a, b) {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix = [];

  // Inisialisasi baris pertama dan kolom pertama
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  // Isi matriks
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitusi
          Math.min(
            matrix[i][j - 1] + 1,   // penyisipan
            matrix[i - 1][j] + 1    // penghapusan
          )
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

/**
 * Menganalisis input email dan menghasilkan saran perbaikan jika ada typo pada domain.
 * 
 * @param {string} email - Email lengkap yang diinput pengguna (contoh: "budi@gmial.com")
 * @returns {string|null} Suggestion email penuh yang benar (contoh: "budi@gmail.com") atau null jika tidak ada typo
 */
export function suggestEmailCorrection(email) {
  if (!email || typeof email !== 'string') return null;

  const parts = email.split('@');
  if (parts.length !== 2) return null;

  const [username, domain] = parts;
  const cleanDomain = domain.toLowerCase().trim();
  const cleanUsername = username.trim();

  if (!cleanDomain || !cleanUsername) return null;

  // Jika domain sudah ada dalam daftar populer secara persis, tidak perlu dikoreksi
  if (POPULAR_DOMAINS.includes(cleanDomain)) return null;

  let bestMatch = null;
  let minDistance = Infinity;
  
  // Batas toleransi typo:
  // Jarak maksimum adalah 2 karakter typo untuk domain pendek, atau 3 untuk domain panjang
  const maxToleratedDistance = cleanDomain.length > 8 ? 3 : 2;

  for (const popularDomain of POPULAR_DOMAINS) {
    const distance = getLevenshteinDistance(cleanDomain, popularDomain);
    
    // Cari yang memiliki jarak terkecil dan masih dalam batas toleransi
    if (distance < minDistance && distance <= maxToleratedDistance) {
      minDistance = distance;
      bestMatch = popularDomain;
    }
  }

  // Jika kecocokan ditemukan dan cukup dekat, kembalikan email penuh yang disarankan
  if (bestMatch && bestMatch !== cleanDomain) {
    return `${cleanUsername}@${bestMatch}`;
  }

  return null;
}

/**
 * ============================================================================
 * PANDUAN KONFIGURASI MODEL AI LOKAL (ONNX RUNTIME WEB)
 * ============================================================================
 * Untuk meng-upgrade fitur ini menggunakan model AI berbasis neural network 
 * (seperti model Sequence-to-Sequence kecil untuk spell checking):
 * 
 * 1. Install ONNX Runtime Web:
 *    $ npm install onnxruntime-web
 * 
 * 2. Siapkan Model:
 *    Convert model koreksi teks (misal dari PyTorch/Hugging Face) ke format .onnx.
 *    Letakkan file model (contoh: `email_corrector.onnx`) di folder `/public/models/`.
 * 
 * 3. Contoh Implementasi Kode Inferensi:
 * 
 *    import * as ort from 'onnxruntime-web';
 * 
 *    let ortSession = null;
 * 
 *    // Load model sekali saja saat inisialisasi aplikasi
 *    export async function initEmailCorrectorModel() {
 *      if (ortSession) return;
 *      try {
 *        ortSession = await ort.InferenceSession.create('/models/email_corrector.onnx', {
 *          executionProviders: ['wasm'] // Menggunakan WebAssembly untuk CPU browser
 *        });
 *        console.log("Email corrector AI Model loaded successfully!");
 *      } catch (e) {
 *        console.error("Failed to load ONNX model, falling back to Levenshtein", e);
 *      }
 *    }
 * 
 *    // Fungsi inferensi model
 *    export async function predictEmailCorrectionAI(email) {
 *      if (!ortSession) {
 *        // Fallback jika model belum siap
 *        return suggestEmailCorrection(email);
 *      }
 *      
 *      // 1. Preprocessing (Tokenisasi input email/domain menjadi ID angka)
 *      const inputTensor = preprocessEmailToTensor(email);
 *      
 *      // 2. Run Inference
 *      const feeds = { input: inputTensor };
 *      const outputMap = await ortSession.run(feeds);
 *      const outputTensor = outputMap.output;
 *      
 *      // 3. Postprocessing (Konversi ID angka output kembali menjadi teks email yang benar)
 *      const correctedEmail = postprocessTensorToEmail(outputTensor);
 *      
 *      return correctedEmail;
 *    }
 */
