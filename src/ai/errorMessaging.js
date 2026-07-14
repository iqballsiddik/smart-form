/**
 * Empathetic AI-Generated Error Messaging Engine (Client-Side)
 * 
 * Modul ini menghasilkan pesan kesalahan validasi yang ramah, hangat,
 * kontekstual, dan memberikan solusi yang jelas.
 * 
 * Pendekatan:
 * 1. AI Generatif (Gemini API): Jika API Key ditemukan di .env, sistem memanggil Gemini
 *    secara asinkron untuk merumuskan respon ramah yang 100% dinamis sesuai konteks error.
 * 2. Leksikal Varian (Fallback): Jika offline/tanpa API Key, sistem merotasi template pesan
 *    statis ramah yang sudah disiapkan di database lokal.
 */

// Kumpulan pesan error empatik berdasarkan tipe field dan jenis validasi
const EMPATHETIC_MESSAGES_BANK = {
  name: {
    required: [
      "Halo! Kami ingin menyapamu dengan benar. Tolong masukkan namamu, ya? 😊",
      "Nama adalah langkah awal perkenalan kita. Jangan lupa untuk mengisinya, ya!",
      "Namamu sangat penting untuk personalisasi akunmu. Boleh minta tolong diisi?"
    ],
    minLength: [
      "Namamu terlihat sangat singkat. Boleh tolong lengkapi menjadi minimal {ruleValue} karakter? Kami ingin mengenal namamu seutuhnya.",
      "Ketikkan nama lengkapmu (minimal {ruleValue} huruf), ya. Ini membantu kami memanggilmu dengan benar."
    ],
    pattern: [
      "Sepertinya ada karakter unik di namamu. Demi kemudahan sistem, bolehkah kamu menggunakan huruf abjad saja? ✨"
    ]
  },
  email: {
    required: [
      "Kami memerlukan email aktifmu untuk mengirimkan informasi penting. Tolong diisi dulu, ya. 📧",
      "Emailmu kosong nih. Boleh tolong diisi agar kita tetap terhubung?",
      "Alamat email sangat penting untuk keamanan akunmu. Tolong masukkan emailmu."
    ],
    pattern: [
      "Ups, format email `{value}` kurang pas. Pastikan ada tanda '@' dan domain yang valid (contoh: nama@email.com), ya. Mari coba diperbaiki. 🛠️",
      "Format email yang kamu masukkan sepertinya kurang lengkap. Boleh tolong periksa kembali penulisan alamat emailmu?"
    ],
    suggestion: [
      "Hei, apakah maksudmu `{suggestion}`? Ketuk saran di bawah jika benar untuk memperbaikinya dengan cepat! 💡"
    ]
  },
  birthDate: {
    required: [
      "Kapan hari spesialmu? Tolong masukkan tanggal lahirmu (bisa pakai bahasa santai seperti '20 tahun lalu' atau 'besok pagi'). 🎂",
      "Kami membutuhkan tanggal lahirmu untuk memastikan kamu memenuhi syarat umur. Tolong diisi dulu, ya!"
    ],
    invalidDate: [
      "Aduh, kami kesulitan memahami tanggal `{value}`. Coba ketik sesuatu yang lebih jelas, seperti '12 Januari 2000' atau '25 years ago'. 🔍",
      "Format tanggal tidak terbaca. Kamu bisa ketik dalam bahasa manusia sehari-hari, lho. Contoh: 'besok pagi' atau 'kemarin lusa'."
    ],
    tooYoung: [
      "Wah, sepertinya kamu masih terlalu muda untuk mendaftar. Sistem memerlukan usia minimal {ruleValue} tahun. Tetap semangat, ya! 🌟",
      "Akses dibatasi untuk pengguna berusia {ruleValue} tahun ke atas. Terima kasih atas pengertiannya."
    ],
    tooOld: [
      "Apakah tanggal lahirmu sudah benar? Usia yang dimasukkan terdeteksi lebih dari {ruleValue} tahun. Silakan periksa kembali angka tahunnya. 👴🏻"
    ]
  },
  phone: {
    required: [
      "Nomor telepon sangat berguna jika kamu butuh pemulihan akun cepat. Boleh tolong diisi? 📱",
      "Jangan biarkan nomor telepon kosong. Kami ingin memastikan akunmu tetap aman."
    ],
    pattern: [
      "Nomor telepon `{value}` sepertinya memiliki format yang kurang tepat. Gunakan angka saja dengan panjang antara 9-13 digit (contoh: 08123456789), ya.",
      "Hm, digit nomor teleponmu terasa kurang atau berlebih. Boleh dipastikan kembali nomornya aktif dan ditulis dengan benar?"
    ]
  },
  password: {
    required: [
      "Keamananmu adalah prioritas kami! Yuk buat password yang kuat untuk menjaga akunmu. 🔐",
      "Password wajib diisi untuk mengunci pintu akunmu. Tolong diisi, ya."
    ],
    minLength: [
      "Wah, password-mu masih terlalu pendek (baru {valueLength} karakter). Demi keamanan optimal, buat minimal {ruleValue} karakter, ya. 🛡️",
      "Biar aman dari hacker, tolong perpanjang password-mu menjadi minimal {ruleValue} karakter."
    ],
    needsNumbers: [
      "Agar password lebih tangguh, coba tambahkan minimal satu angka (0-9) di dalamnya. Mari kita perkuat kuncinya! 💪"
    ],
    needsSpecialChar: [
      "Sedikit sentuhan karakter khusus (seperti !, @, #, $, atau &) akan membuat password-mu jauh lebih aman dan sulit ditebak. Coba deh! 🚀"
    ]
  },
  default: {
    required: [
      "Kolom ini sangat penting dan tidak boleh dilewati. Mohon diisi terlebih dahulu, ya. 😊",
      "Ups, sepertinya ada yang terlewat. Tolong isi kolom ini."
    ],
    invalid: [
      "Ada kesalahan pada nilai yang dimasukkan. Mari diperiksa kembali penulisan datanya agar sesuai.",
      "Input kurang valid. Silakan sesuaikan kembali format pengisiannya."
    ]
  }
};

function getRandomMessage(messages) {
  const index = Math.floor(Math.random() * messages.length);
  return messages[index];
}

/**
 * Menghasilkan pesan error empatik sinkron (Fallback leksikal)
 */
export function generateEmpatheticError({ fieldName, errorType, value, ruleValue, customContext }) {
  const fieldMessages = EMPATHETIC_MESSAGES_BANK[fieldName] || EMPATHETIC_MESSAGES_BANK.default;
  let messageTemplates = fieldMessages[errorType] || EMPATHETIC_MESSAGES_BANK.default[errorType] || EMPATHETIC_MESSAGES_BANK.default.invalid;
  
  let message = getRandomMessage(messageTemplates);

  const stringValue = value !== undefined && value !== null ? String(value) : '';
  
  message = message.replace(/{value}/g, stringValue);
  message = message.replace(/{ruleValue}/g, String(ruleValue || ''));
  message = message.replace(/{valueLength}/g, String(stringValue.length));
  
  if (customContext) {
    message = message.replace(/{customContext}/g, customContext);
  }

  return message;
}

/**
 * GENERATOR PESAN ERROR EMPATIK DENGAN GEMINI AI (ASINKRON)
 * 
 * Meminta Gemini untuk menulis pesan kesalahan yang super ramah, tidak menyalahkan user,
 * dan membimbing mereka dengan emoji yang tepat secara real-time.
 */
export async function generateEmpatheticErrorAsync({ fieldName, errorType, value, ruleValue }) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  // Fallback langsung jika API key kosong
  if (!apiKey || apiKey.trim() === '') {
    return generateEmpatheticError({ fieldName, errorType, value, ruleValue });
  }

  const prompt = `
    Tugas: Buat pesan error validasi input form yang sangat empati, ramah, dan mendidik dalam 1 kalimat singkat (Bahasa Indonesia).
    
    Konteks Input:
    - Nama Kolom: "${fieldName}"
    - Jenis Kesalahan: "${errorType}" (misalnya: 'required' berarti kosong, 'minLength' berarti kurang panjang)
    - Nilai yang Diketik User: "${value || '(kosong)'}"
    - Batasan Aturan: "${ruleValue || ''}"
    
    Pedoman Penulisan:
    1. Gunakan gaya bahasa asisten AI yang hangat, sopan, dan bersahabat.
    2. JANGAN menyalahkan user (hindari kata kaku seperti "Input salah", "Harus diisi", atau "Dilarang").
    3. Berikan petunjuk perbaikan yang jelas dengan menyisipkan 1 emoji ramah di akhir kalimat.
    4. Tulis langsung respon berupa pesan error tersebut tanpa kalimat pengantar apa pun.
  `;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API HTTP error: ${response.status}`);
    }

    const data = await response.json();
    const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (aiText) {
      console.log(`[AI Cerdas (Gemini Error Msg)] Berhasil membuat pesan empatik untuk "${fieldName}": ${aiText.trim()}`);
      return aiText.trim();
    }

    throw new Error("Respon kosong");
  } catch (error) {
    console.warn("[AI Cerdas (Gemini Error Msg) Gagal/Offline] Menggunakan fallback template:", error.message);
    return generateEmpatheticError({ fieldName, errorType, value, ruleValue });
  }
}
