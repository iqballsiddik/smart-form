import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  User,
  Phone,
  Lock,
  Sparkles,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { SmartEmailInput } from "./SmartEmailInput";
import { SmartDateInput } from "./SmartDateInput";
import { SmartFormField } from "./SmartFormField";
import { useEmpathyValidator } from "../hooks/useEmpathyValidator";

/**
 * RegistrationForm Component
 *
 * Halaman pendaftaran interaktif yang mendemonstrasikan fitur AI cerdas:
 * 1. Contextual Email Auto-Correction (Levenshtein suggestion)
 * 2. Natural Language Date Input (Gemini AI + Fallback Chrono-node)
 * 3. Empathetic Error Messaging (Gemini AI + Fallback Varian Template)
 */
export const RegistrationForm = () => {
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  // Ambil hook validator empatik cerdas kita
  const { 
    errors: empathyErrors, 
    validateField, 
    clearErrors: clearEmpathyErrors 
  } = useEmpathyValidator();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm({
    mode: "onTouched",
  });

  const watchAll = watch();

  // Sinkronisasi errors dari react-hook-form ke validator empati (Gemini AI / Leksikal)
  useEffect(() => {
    const fields = ["name", "email", "birthDate", "phone", "password"];
    
    fields.forEach((field) => {
      const errorObj = errors[field];
      const value = watchAll[field];
      
      if (errorObj) {
        // Konfigurasi aturan pembantu agar validator empati mengetahui aturan batasnya
        const rules = {};
        if (errorObj.type === "required") rules.required = true;
        
        if (errorObj.type === "minLength") {
          rules.minLength = field === "password" ? 8 : 3;
        }
        
        if (errorObj.type === "pattern") {
          if (field === "name") rules.pattern = /^[a-zA-Z\s]*$/;
          if (field === "email") rules.pattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
          if (field === "phone") rules.pattern = /^[0-9]{9,13}$/;
        }
        
        // Custom validator mapping
        if (errorObj.type === "tooYoung" || errorObj.type === "tooOld" || errorObj.type === "needsNumbers" || errorObj.type === "needsSpecialChar") {
          rules.validate = () => errorObj.type;
        }

        // Jalankan validasi asinkron (Leksikal instan + polesan Gemini API di background)
        validateField(field, value, rules);
      } else {
        clearEmpathyErrors(field);
      }
    });
  }, [errors, watchAll, validateField, clearEmpathyErrors]);

  const onSubmit = (data) => {
    console.log("Form Submitted Successfully:", data);
    setSubmittedData(data);
    setIsSuccess(true);
  };

  const handleReset = () => {
    reset();
    setIsSuccess(false);
    setSubmittedData(null);
    clearEmpathyErrors();
  };

  // Custom validator untuk umur (minimal 18 tahun)
  const validateAge = (dateString) => {
    if (!dateString) return true;
    const birthDate = new Date(dateString);
    if (isNaN(birthDate.getTime())) return "invalidDate";

    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    if (age < 18) return "tooYoung";
    if (age > 100) return "tooOld";

    return true;
  };

  return (
    <div className="registration-container">
      {/* Background ambient glowing shapes */}
      <div className="ambient-glow glow-1"></div>
      <div className="ambient-glow glow-2"></div>

      <div className="form-card-wrapper">
        <div className="card-header">
          <div className="ai-icon-badge animate-pulse">
            <Sparkles size={24} className="sparkle-gold" />
          </div>
          <h1 className="card-title font-outfit">Smart Form & AI Validation</h1>
          <p className="card-subtitle">
            Prototipe UI Form Masa Depan (Engineering 2026) dengan Pemrosesan AI
            On-Device & Gemini Cloud API.
          </p>
        </div>

        {!isSuccess ? (
          <form onSubmit={handleSubmit(onSubmit)} className="interactive-form">
            {/* 1. Nama Lengkap */}
            <SmartFormField
              label="Nama Lengkap"
              error={empathyErrors.name}
              icon={User}
              name="name"
            >
              <input
                id="name"
                type="text"
                placeholder="Masukkan nama lengkap Anda..."
                className={`smart-input ${errors.name ? "input-error" : ""}`}
                {...register("name", {
                  required: true,
                  minLength: 3,
                  pattern: /^[a-zA-Z\s]*$/,
                })}
              />
            </SmartFormField>

            {/* 2. Email (Smart Email Input dengan AI correction) */}
            <SmartEmailInput
              label="Alamat Email"
              error={empathyErrors.email}
              placeholder="Masukkan email Anda (coba ketik: test@gmial.com)..."
              name="email"
              value={watchAll.email || ""}
              onChange={(e) =>
                setValue("email", e.target.value, { shouldValidate: true })
              }
              register={register("email", {
                required: true,
                pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
              })}
            />

            {/* 3. Tanggal Lahir (Smart Date Input dengan NL parsing + Gemini) */}
            <SmartDateInput
              label="Tanggal Lahir / Waktu Terkait"
              error={empathyErrors.birthDate}
              placeholder="Tulis bebas (contoh: '20 years ago', 'kemarin lusa', '25 Juni 2000')"
              name="birthDate"
              value={watchAll.birthDate || ""}
              onChange={(e) =>
                setValue("birthDate", e.target.value, { shouldValidate: true })
              }
              {...register("birthDate", {
                required: true,
                validate: validateAge,
              })}
            />

            {/* 4. Nomor Telepon */}
            <SmartFormField
              label="Nomor Telepon"
              error={empathyErrors.phone}
              icon={Phone}
              name="phone"
            >
              <input
                id="phone"
                type="tel"
                placeholder="Contoh: 08123456789 (9-13 digit)..."
                className={`smart-input ${errors.phone ? "input-error" : ""}`}
                {...register("phone", {
                  required: true,
                  pattern: /^[0-9]{9,13}$/,
                })}
              />
            </SmartFormField>

            {/* 5. Password */}
            <SmartFormField
              label="Password Akun"
              error={empathyErrors.password}
              icon={Lock}
              name="password"
            >
              <input
                id="password"
                type="password"
                placeholder="Buat password yang kuat..."
                className={`smart-input ${errors.password ? "input-error" : ""}`}
                {...register("password", {
                  required: true,
                  minLength: 8,
                  validate: {
                    needsNumbers: (v) => /\d/.test(v) || "needsNumbers",
                    needsSpecialChar: (v) =>
                      /[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/.test(v) ||
                      "needsSpecialChar",
                  },
                })}
              />
            </SmartFormField>

            <button type="submit" className="submit-btn font-outfit">
              <span>Daftar Sekarang</span>
              <Sparkles size={16} />
            </button>
          </form>
        ) : (
          <div className="success-state-container slide-in">
            <div className="success-icon-wrapper">
              <CheckCircle2 size={56} className="success-icon" />
            </div>
            <h2 className="success-title font-outfit">Pendaftaran Berhasil!</h2>
            <p className="success-desc">
              Data Anda berhasil divalidasi dan dianalisis menggunakan mesin AI
              sisi klien & Gemini API.
            </p>

            <div className="data-preview-box">
              <h3>Ringkasan Data Terdaftar:</h3>
              <ul className="data-list">
                <li>
                  <strong>Nama:</strong> {submittedData.name}
                </li>
                <li>
                  <strong>Email:</strong> {submittedData.email}
                </li>
                <li>
                  <strong>Tanggal Lahir (ISO):</strong>{" "}
                  {submittedData.birthDate}
                </li>
                <li>
                  <strong>Telepon:</strong> {submittedData.phone}
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="reset-btn font-outfit"
            >
              <RefreshCw size={16} />
              <span>Coba Form Lagi</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegistrationForm;
