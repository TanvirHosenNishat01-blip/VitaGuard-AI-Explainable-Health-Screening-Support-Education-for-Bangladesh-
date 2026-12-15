import React, { useEffect, useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Camera, ChevronDown, FileCheck2, Upload, X } from 'lucide-react';
import API from '../services/api';
import HeartGraphic from '../components/HeartGraphic';
import GoogleAuthButton from '../components/GoogleAuthButton';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getPasswordChecks, getUsernameChecks, isPasswordReady, isUsernameReady } from '../utils/validationSchemas';
import { DOCTOR_SPECIALTIES } from '../constants/specialties';
import { AVATAR_ACCEPT, DOCUMENT_ACCEPT, uploadUserMedia, validateSelectedFile } from '../utils/mediaUpload';

function ageFromDob(value) {
  if (!value) return null;
  const dob = new Date(`${value}T00:00:00`);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const month = today.getMonth() - dob.getMonth();
  if (month < 0 || (month === 0 && today.getDate() < dob.getDate())) age -= 1;
  return age;
}

function Register() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [sex, setSex] = useState('');
  const [googleCredential, setGoogleCredential] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Role State: 'patient' | 'doctor'
  const [role, setRole] = useState('patient');
  const { lang, t } = useLanguage();
  const isBn = lang === 'bn';
  const [district, setDistrict] = useState('Dhaka');
  const [bloodGroup, setBloodGroup] = useState('');
  const [isDonor, setIsDonor] = useState(false);
  const [bmdcNumber, setBmdcNumber] = useState('');
  const [specialtyChoice, setSpecialtyChoice] = useState('');
  const [customSpecialty, setCustomSpecialty] = useState('');
  const [workplace, setWorkplace] = useState('');
  const [declaration, setDeclaration] = useState(false);

  // Uploaded files state
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [bmdcCertFile, setBmdcCertFile] = useState(null);
  const [nidCertFile, setNidCertFile] = useState(null);
  const [dobCertFile, setDobCertFile] = useState(null);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  useEffect(() => {
    const incoming = location.state?.googleCredential;
    if (!incoming) return;
    setRole('patient');
    setGoogleCredential(incoming);
    setEmail(location.state.email || '');
    setFullName(location.state.name || '');
  }, [location.state]);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  const effectiveSpecialty =
    specialtyChoice === '__OTHER__' ? customSpecialty.trim() : specialtyChoice.trim();

  const usernameChecks = getUsernameChecks(username);
  const passwordChecks = getPasswordChecks(password, username, email);
  const usernameReady = isUsernameReady(username);
  const passwordReady = isPasswordReady(password, username, email);
  const passwordsMatch = password && confirmPassword && password === confirmPassword;
  const emailReady = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const age = ageFromDob(dateOfBirth);
  const genderReady = sex === 'male' || sex === 'female' || sex === 'other';
  const patientProfileReady = genderReady && age !== null && age >= 13 && age <= 120;
  const today = new Date();
  const maxDob = new Date(today.getFullYear() - 13, today.getMonth(), today.getDate()).toISOString().slice(0, 10);
  const minDob = new Date(today.getFullYear() - 120, today.getMonth(), today.getDate()).toISOString().slice(0, 10);

  const handleSelectFile = (kind, file) => {
    if (!file) return;
    const validationErr = validateSelectedFile(file, kind, isBn);
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setError('');
    if (kind === 'profile_picture') {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    } else if (kind === 'bmdc_certificate') {
      setBmdcCertFile(file);
    } else if (kind === 'nid_certificate') {
      setNidCertFile(file);
    } else if (kind === 'dob_certificate') {
      setDobCertFile(file);
    }
  };

  const clearAvatar = () => {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(null);
    setAvatarPreview('');
  };

  const uploadAttachedFiles = async (authToken, activeRole) => {
    if (!authToken) return false;
    const uploads = [];
    if (avatarFile) uploads.push(['profile_picture', avatarFile]);
    if (activeRole === 'doctor' && bmdcCertFile) {
      uploads.push(['bmdc_certificate', bmdcCertFile]);
    }
    if (activeRole === 'patient') {
      if (nidCertFile) uploads.push(['nid_certificate', nidCertFile]);
      if (dobCertFile) uploads.push(['dob_certificate', dobCertFile]);
    }
    let uploadedAvatar = false;
    for (const [kind, file] of uploads) {
      try {
        await uploadUserMedia(kind, file, authToken);
        if (kind === 'profile_picture') uploadedAvatar = true;
      } catch {
        // Account is already created; user can retry upload from their dashboard.
      }
    }
    return uploadedAvatar;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!emailReady) {
      setError(isBn ? 'একটি সঠিক ইমেইল ঠিকানা লিখুন।' : 'Enter a valid email address.');
      return;
    }
    if (role === 'patient' && !patientProfileReady) {
      setError(
        isBn
          ? '১৩ থেকে ১২০ বছর বয়সের মধ্যে জন্মতারিখ ও লিঙ্গ নির্বাচন করুন।'
          : 'Add a date of birth that makes the age 13 to 120, and select female, male, or others.'
      );
      return;
    }
    if (googleCredential) {
      setLoading(true);
      try {
        const response = await API.post('/api/auth/google', {
          credential: googleCredential,
          full_name: fullName,
          date_of_birth: dateOfBirth,
          sex,
          district,
          blood_group: bloodGroup || undefined,
          declaration_accepted: declaration,
        });
        const { token, role: userRole, user, full_name, verification_status, id } = response.data;
        const uploadedAvatar = await uploadAttachedFiles(token, userRole || 'patient');
        login(user || email, token, userRole, full_name, verification_status, {
          id,
          has_avatar: uploadedAvatar,
        });
        navigate('/dashboard');
      } catch (err) {
        const detail = err.response?.data?.detail;
        setError(typeof detail === 'string' ? detail : 'Google sign-up was not completed.');
      } finally {
        setLoading(false);
      }
      return;
    }
    if (!usernameReady) {
      setError(isBn ? 'ইউজারনেমের সব শর্ত পূরণ করুন।' : 'Please meet all username requirements.');
      return;
    }
    if (!passwordReady) {
      setError(isBn ? 'পাসওয়ার্ডের সব শর্ত পূরণ করুন।' : 'Please meet all password requirements.');
      return;
    }
    if (!passwordsMatch) {
      setError(isBn ? 'পাসওয়ার্ড দুটি মেলেনি।' : 'Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await API.post('/api/auth/register', {
        email: email.trim(),
        username,
        password,
        full_name: fullName,
        role: role,
        date_of_birth: role === 'patient' ? dateOfBirth : undefined,
        sex: role === 'patient' ? sex : undefined,
        district,
        blood_group: role === 'patient' ? bloodGroup : undefined,
        is_donor: role === 'patient' ? isDonor : false,
        bmdc_number: role === 'doctor' ? bmdcNumber : undefined,
        specialty: role === 'doctor' ? effectiveSpecialty : undefined,
        workplace: role === 'doctor' ? workplace : undefined,
        declaration_accepted: declaration,
      });
      await uploadAttachedFiles(res.data?.token, role);
      navigate('/login', {
        state: {
          message:
            role === 'doctor'
              ? isBn
                ? 'ডাক্তার নিবন্ধন ও ডকুমেন্ট জমা হয়েছে। অ্যাডমিন যাচাইয়ের পর সাইন ইন করুন।'
                : 'Doctor registration submitted. Sign in to track admin verification.'
              : isBn
              ? 'অ্যাকাউন্ট তৈরি হয়েছে। এখন সাইন ইন করুন।'
              : 'Account created successfully. Please log in.',
        },
      });
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please choose another username.');
    } finally {
      setLoading(false);
    }
  };

  const startGoogle = async (credential) => {
    setError('');
    setLoading(true);
    try {
      const response = await API.post('/api/auth/google', { credential, declaration_accepted: false });
      const { token, role: userRole, user, full_name, verification_status, id, has_avatar } = response.data;
      login(user || email, token, userRole, full_name, verification_status, {
        id,
        has_avatar: Boolean(has_avatar),
      });
      navigate(userRole === 'doctor' ? '/doctor/dashboard' : '/dashboard');
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (detail && typeof detail === 'object' && detail.code === 'profile_required') {
        setGoogleCredential(credential);
        setEmail(detail.email || '');
        setFullName(detail.name || fullName);
        setRole('patient');
        setError('Google confirmed the email. Add date of birth and gender, accept the declaration, then finish sign-up.');
        return;
      }
      setError(typeof detail === 'string' ? detail : 'Google sign-up was not completed.');
    } finally {
      setLoading(false);
    }
  };

  const CheckItem = ({ isValid, text }) => (
    <div className={`flex items-center space-x-2 text-[10px] ${isValid ? 'text-blue-600 font-medium' : 'text-slate-400'}`}>
      <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${isValid ? 'border-blue-500 bg-blue-50' : 'border-slate-300'}`}>
        {isValid && <span className="text-blue-600 text-[8px] font-bold">✓</span>}
      </div>
      <span>{text}</span>
    </div>
  );

  const DocUploadRow = ({ id, label, hint, file, onSelect, onClear }) => (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <label htmlFor={id} className="block text-[11px] font-bold text-slate-800">
            {label}
          </label>
          <p className="text-[10px] text-slate-500">{hint}</p>
        </div>
        <label
          htmlFor={id}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-teal-600 text-slate-700 text-[11px] font-bold cursor-pointer shrink-0 transition"
        >
          <Upload className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
          <span>{file ? (isBn ? 'ফাইল পরিবর্তন' : 'Change file') : isBn ? 'ফাইল বেছে নিন' : 'Choose file'}</span>
        </label>
        <input
          id={id}
          type="file"
          accept={DOCUMENT_ACCEPT}
          onChange={(e) => {
            if (e.target.files?.[0]) onSelect(e.target.files[0]);
            e.target.value = '';
          }}
          className="sr-only"
        />
      </div>
      {file && (
        <div className="flex items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 text-[11px] text-emerald-800">
          <span className="inline-flex items-center gap-1.5 truncate font-semibold">
            <FileCheck2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{file.name}</span>
          </span>
          <button
            type="button"
            onClick={onClear}
            aria-label={isBn ? 'ফাইল সরান' : 'Remove file'}
            className="text-emerald-700 hover:text-rose-600 p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );

  const optionalAddedCount =
    (avatarFile ? 1 : 0) +
    (role === 'patient'
      ? (bloodGroup ? 1 : 0) + (nidCertFile ? 1 : 0) + (dobCertFile ? 1 : 0) + (isDonor ? 1 : 0)
      : 0);

  return (
    <div className="min-h-screen bg-[#F6FAF9] flex flex-col justify-between font-sans text-[#102A43]">
      <div className="flex-1 flex items-center justify-center p-3 sm:p-6 lg:p-8">
        <div className="bg-white rounded-3xl shadow-sm border border-[#D5E8E4] max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 overflow-hidden">

          {/* Left Side: Calm Graphic & Simple Info */}
          <div className="hidden lg:flex flex-col items-center justify-center p-10 border-r border-[#E2ECEA] relative bg-gradient-to-br from-[#F0FDFA] via-white to-[#EFF6FF]">
            <HeartGraphic className="w-full max-w-[260px] mb-6" />

            <div className="w-full max-w-xs space-y-3">
              <div className="bg-white p-3.5 rounded-2xl border border-[#D5E8E4] space-y-1">
                <p className="text-xs font-extrabold text-[#0F766E]">
                  {role === 'doctor'
                    ? isBn ? 'ডাক্তারদের জন্য সহজ নিবন্ধন' : 'Simple Doctor Registration'
                    : isBn ? '১ মিনিটেই অ্যাকাউন্ট তৈরি করুন' : 'Create Your Account in 1 Minute'}
                </p>
                <p className="text-xs text-[#486581] leading-relaxed">
                  {role === 'doctor'
                    ? isBn
                      ? 'বিএমডিসি নম্বর, বিশেষজ্ঞতা ও চেম্বারের নাম দিলেই হবে। অ্যাডমিন যাচাইয়ের পর রোগীরা আপনাকে খুঁজে পাবেন।'
                      : 'Enter your BMDC number, specialty, and workplace. After admin review, patients can find you by specialty.'
                    : isBn
                    ? 'শুধু আবশ্যিক (*) ঘরগুলো পূরণ করুন। ছবি, রক্তের গ্রুপ বা এনআইডি এখন না দিলেও চলবে—পরে ড্যাশবোর্ড থেকেও যোগ করা যাবে।'
                    : 'Fill only the required (*) fields. Photo, blood group, and NID/DOB files are optional and can be added later.'}
                </p>
              </div>
              <div className="bg-amber-50/80 p-3 rounded-2xl border border-amber-200 text-[11px] text-amber-950 leading-relaxed">
                {isBn
                  ? 'স্বাস্থ্য নৈতিকতা: এটি প্রাথমিক যাচাই সহায়ক—রোগ নির্ণয় বা প্রেসক্রিপশন নয়। আপনার ব্যক্তিগত ফাইল সুরক্ষিত থাকবে।'
                  : 'Health Ethics: Screening support only — never a diagnosis or prescription. Private documents stay strictly protected.'}
              </div>
            </div>
          </div>

          {/* Right Side: Clean Registration Form */}
          <div className="p-5 sm:p-8 lg:p-9 flex flex-col justify-center bg-white min-w-0">
            <div className="mb-4">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#102A43] tracking-tight">
                {role === 'doctor'
                  ? isBn ? 'নতুন চিকিৎসক অ্যাকাউন্ট' : 'Doctor Registration'
                  : isBn ? 'নতুন অ্যাকাউন্ট তৈরি করুন' : 'Create Patient Account'}
              </h1>
              <p className="text-xs text-[#486581] mt-1">
                {isBn
                  ? 'তারকা (*) চিহ্নিত ঘরগুলো আবশ্যিক; বাকি সব তথ্য ঐচ্ছিক—পরেও দেওয়া যাবে।'
                  : 'Fields marked with * are required. All other details are optional and can be added anytime.'}
              </p>
            </div>

            {/* Role Toggle Switcher */}
            <div className="flex bg-[#F0F7F6] p-1 rounded-xl mb-5 border border-[#D5E8E4]">
              <button
                type="button"
                onClick={() => { setRole('patient'); }}
                className={`flex-1 text-xs py-2.5 rounded-lg font-bold transition-all cursor-pointer ${
                  role === 'patient'
                    ? 'bg-white text-[#0F766E] shadow-2xs border border-[#B2E5DD]'
                    : 'text-[#486581] hover:text-[#102A43]'
                }`}
              >
                {isBn ? 'সাধারণ ব্যবহারকারী / রোগী' : 'Patient'}
              </button>
              <button
                type="button"
                onClick={() => { setRole('doctor'); setGoogleCredential(''); }}
                className={`flex-1 text-xs py-2.5 rounded-lg font-bold transition-all cursor-pointer ${
                  role === 'doctor'
                    ? 'bg-white text-[#0F766E] shadow-2xs border border-[#B2E5DD]'
                    : 'text-[#486581] hover:text-[#102A43]'
                }`}
              >
                {isBn ? 'চিকিৎসক (Doctor)' : 'Doctor'}
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-rose-50 border-l-4 border-rose-500 text-xs text-rose-800 rounded-lg">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* SECTION 1: MANDATORY FIELDS */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#E2ECEA]">
                  <span className="text-xs font-extrabold text-[#0F766E]">
                    {isBn ? '১. আবশ্যিক তথ্য (Required)' : '1. Required Information'}
                  </span>
                  <span className="text-[11px] font-semibold text-[#486581]">
                    {isBn ? '* চিহ্নিত ঘরগুলো পূরণ করুন' : 'Fill fields marked *'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="register-fullName" className="block text-xs font-bold text-[#102A43] mb-1">
                      {role === 'doctor' ? (isBn ? 'চিকিৎসকের পুরো নাম *' : 'Doctor full name *') : (isBn ? 'পুরো নাম *' : 'Full name *')}
                    </label>
                    <input
                      id="register-fullName"
                      autoComplete="name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={role === 'doctor' ? (isBn ? 'যেমন: ডা. ফারহান তানভীর' : 'e.g. Dr. Farhan Tanvir') : (isBn ? 'আপনার পুরো নাম লিখুন' : 'Enter your full name')}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488] text-sm text-[#102A43] placeholder:text-slate-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="register-email" className="block text-xs font-bold text-[#102A43] mb-1">
                      {isBn ? 'ইমেইল ঠিকানা *' : 'Email address *'}
                    </label>
                    <input
                      id="register-email"
                      autoComplete="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      readOnly={Boolean(googleCredential)}
                      placeholder="name@email.com"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488] text-sm text-[#102A43] placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {role === 'patient' ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="register-dob" className="block text-xs font-bold text-[#102A43] mb-1">
                          {isBn ? 'জন্মতারিখ *' : 'Date of birth *'}
                        </label>
                        <input
                          id="register-dob"
                          type="date"
                          required
                          value={dateOfBirth}
                          min={minDob}
                          max={maxDob}
                          onChange={(e) => setDateOfBirth(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-[#CBD5E1] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                        />
                      </div>
                      <div>
                        <label htmlFor="register-sex" className="block text-xs font-bold text-[#102A43] mb-1">
                          {t('gender')} *
                        </label>
                        <select
                          id="register-sex"
                          required
                          value={sex}
                          onChange={(e) => setSex(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-[#CBD5E1] rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                        >
                          <option value="">{t('genderSelect')}</option>
                          <option value="female">{t('genderFemale')}</option>
                          <option value="male">{t('genderMale')}</option>
                          <option value="other">{t('genderOthers')}</option>
                        </select>
                      </div>
                    </div>
                    <p className={`text-[11px] font-semibold ${patientProfileReady ? 'text-[#0F766E]' : 'text-[#486581]'}`}>
                      {age === null
                        ? isBn ? 'জন্মতারিখ থেকে বয়স হিসাব হবে (১৩–১২০ বছর)।' : 'Age is calculated automatically (13–120 years).'
                        : isBn ? `আপনার বয়স: ${age} বছর` : `Calculated age: ${age} years`}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="register-bmdc" className="block text-xs font-bold text-[#102A43] mb-1">
                          {isBn ? 'বিএমডিসি নম্বর *' : 'BMDC Number *'}
                        </label>
                        <input
                          id="register-bmdc"
                          required
                          value={bmdcNumber}
                          onChange={(e) => setBmdcNumber(e.target.value)}
                          placeholder={isBn ? 'যেমন: A-45210' : 'e.g. A-45210'}
                          className="w-full px-3.5 py-2.5 border border-[#CBD5E1] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                        />
                      </div>
                      <div>
                        <label htmlFor="register-specialty" className="block text-xs font-bold text-[#102A43] mb-1">
                          {isBn ? 'বিশেষজ্ঞতা (Specialty) *' : 'Medical Specialty *'}
                        </label>
                        <select
                          id="register-specialty"
                          required
                          value={specialtyChoice}
                          onChange={(e) => setSpecialtyChoice(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-[#CBD5E1] rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                        >
                          <option value="">
                            {isBn ? 'বিশেষজ্ঞতা বাছাই করুন' : 'Select specialty'}
                          </option>
                          {DOCTOR_SPECIALTIES.map((item) => (
                            <option key={item.value} value={item.value}>
                              {isBn ? item.bn : item.en}
                            </option>
                          ))}
                          <option value="__OTHER__">
                            {isBn ? 'অন্যান্য (নিজে লিখুন)' : 'Other (specify)'}
                          </option>
                        </select>
                      </div>
                    </div>
                    {specialtyChoice === '__OTHER__' && (
                      <input
                        type="text"
                        required
                        value={customSpecialty}
                        onChange={(e) => setCustomSpecialty(e.target.value)}
                        placeholder={isBn ? 'আপনার বিশেষজ্ঞতা লিখুন...' : 'Enter your specialty...'}
                        className="w-full px-3.5 py-2 border border-[#CBD5E1] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                      />
                    )}
                    <div>
                      <label htmlFor="register-workplace" className="block text-xs font-bold text-[#102A43] mb-1">
                        {isBn ? 'হাসপাতাল বা চেম্বার *' : 'Hospital or Chamber *'}
                      </label>
                      <input
                        id="register-workplace"
                        required
                        value={workplace}
                        onChange={(e) => setWorkplace(e.target.value)}
                        placeholder={isBn ? 'যেমন: ঢাকা মেডিকেল কলেজ হাসপাতাল' : 'e.g. Dhaka Medical College Hospital'}
                        className="w-full px-3.5 py-2.5 border border-[#CBD5E1] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                      />
                    </div>
                    <DocUploadRow
                      id="register-bmdc-cert"
                      label={isBn ? 'বিএমডিসি সার্টিফিকেট (ঐচ্ছিক — যাচাইয়ের জন্য প্রস্তাবিত)' : 'BMDC Certificate (Optional — recommended for review)'}
                      hint={isBn ? 'JPG, PNG, WebP বা PDF (সর্বোচ্চ ৫ MB) — পরেও ড্যাশবোর্ড থেকে দেওয়া যাবে' : 'JPG, PNG, WebP, or PDF (max 5 MB) — can also be uploaded later'}
                      file={bmdcCertFile}
                      onSelect={(f) => handleSelectFile('bmdc_certificate', f)}
                      onClear={() => setBmdcCertFile(null)}
                    />
                    <p className="text-[11px] text-[#0F766E] bg-[#F0FDFA] border border-[#B2E5DD] rounded-xl p-2.5">
                      {isBn
                        ? 'অ্যাডমিন যাচাই না হওয়া পর্যন্ত ডাক্তার অ্যাকাউন্ট অপেক্ষমাণ থাকবে। এটি প্ল্যাটফর্ম অ্যাডমিন রিভিউ, কোনো সরকারি সিল নয়।'
                        : 'Doctor accounts stay pending until admin review. This badge indicates platform admin review, not a government seal.'}
                    </p>
                  </div>
                )}

                {!googleCredential && (
                  <>
                    <div>
                      <label htmlFor="register-username" className="block text-xs font-bold text-[#102A43] mb-1">
                        {isBn ? 'ইউজারনেম *' : 'Username *'}
                      </label>
                      <input
                        id="register-username"
                        autoComplete="username"
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder={isBn ? 'যেমন: rahim2026 (ছোট অক্ষর + সংখ্যা)' : 'e.g. rahim2026'}
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488] text-sm text-[#102A43] placeholder:text-slate-400"
                      />
                      <div className="grid grid-cols-2 gap-1.5 mt-2 bg-[#F8FBFA] p-2.5 rounded-xl border border-[#E2ECEA]">
                        <CheckItem isValid={usernameChecks.length} text={isBn ? '৫–৩২ অক্ষর' : '5–32 characters'} />
                        <CheckItem isValid={usernameChecks.startsWithLetter} text={isBn ? 'অক্ষর দিয়ে শুরু' : 'Starts with letter'} />
                        <CheckItem isValid={usernameChecks.charset} text={isBn ? 'ছোট অক্ষর/সংখ্যা/_' : 'Lowercase, numbers, _'} />
                        <CheckItem isValid={usernameChecks.hasNumber} text={isBn ? 'অন্তত ১টি সংখ্যা' : 'At least 1 number'} />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="register-password" className="block text-xs font-bold text-[#102A43] mb-1">
                          {isBn ? 'পাসওয়ার্ড *' : 'Password *'}
                        </label>
                        <div className="relative">
                          <input
                            id="register-password"
                            autoComplete="new-password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={isBn ? 'অন্তত ১২ অক্ষরের শক্ত পাসওয়ার্ড' : 'At least 12 characters'}
                            className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488] text-sm text-[#102A43] placeholder:text-slate-400 pr-10"
                          />
                          <button
                            type="button"
                            aria-label={isBn ? 'পাসওয়ার্ড দেখান' : 'Show password'}
                            aria-pressed={showPassword}
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                          >
                            {showPassword ? '👁️‍🗨️' : '👁️'}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label htmlFor="register-confirmPassword" className="block text-xs font-bold text-[#102A43] mb-1">
                          {isBn ? 'পাসওয়ার্ড আবার লিখুন *' : 'Confirm password *'}
                        </label>
                        <div className="relative">
                          <input
                            id="register-confirmPassword"
                            autoComplete="new-password"
                            type={showConfirmPassword ? 'text' : 'password'}
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder={isBn ? 'আবার লিখুন' : 'Re-enter password'}
                            className={`w-full px-3.5 py-2.5 bg-white border rounded-xl focus:outline-none focus:ring-2 pr-10 text-sm text-[#102A43] placeholder:text-slate-400 ${
                              confirmPassword && !passwordsMatch
                                ? 'border-rose-400 focus:ring-rose-500'
                                : 'border-[#CBD5E1] focus:ring-[#0D9488]'
                            }`}
                          />
                          <button
                            type="button"
                            aria-label={isBn ? 'পাসওয়ার্ড দেখান' : 'Show password'}
                            aria-pressed={showConfirmPassword}
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                          >
                            {showConfirmPassword ? '👁️‍🗨️' : '👁️'}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 bg-[#F8FBFA] p-2.5 rounded-xl border border-[#E2ECEA]">
                      <CheckItem isValid={passwordChecks.length} text={isBn ? '১২+ অক্ষর' : '12+ characters'} />
                      <CheckItem isValid={passwordChecks.upper && passwordChecks.lower} text={isBn ? 'বড় ও ছোট অক্ষর' : 'Upper & lowercase'} />
                      <CheckItem isValid={passwordChecks.number && passwordChecks.special} text={isBn ? 'সংখ্যা ও চিহ্ন (!@#)' : 'Number & symbol'} />
                      <CheckItem isValid={Boolean(passwordsMatch) && passwordChecks.notUsername} text={isBn ? 'পাসওয়ার্ড মিলেছে ও নিরাপদ' : 'Matches & avoids username'} />
                    </div>
                  </>
                )}
              </div>

              {/* SECTION 2: OPTIONAL DETAILS (COLLAPSIBLE — NEVER BLOCKS OR ANNOYS USER) */}
              <details className="group rounded-2xl border border-[#D5E8E4] bg-[#F8FBFA]">
                <summary className="flex items-center justify-between gap-2 px-4 py-3 cursor-pointer select-none list-none">
                  <div className="min-w-0">
                    <span className="text-xs font-extrabold text-[#102A43]">
                      {isBn ? '২. ঐচ্ছিক তথ্য (এখন না দিলেও চলবে)' : '2. Optional Details (Add Now or Later)'}
                    </span>
                    <p className="text-[11px] text-[#486581]">
                      {role === 'patient'
                        ? isBn
                          ? 'প্রোফাইল ছবি, জেলা, রক্তের গ্রুপ, এনআইডি / জন্মসনদ'
                          : 'Profile photo, district, blood group, NID / DOB certificate'
                        : isBn
                        ? 'প্রোফাইল ছবি ও জেলা'
                        : 'Profile photo & district'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {optionalAddedCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-[#E6F6F4] text-[#0F766E] border border-[#B2E5DD] text-[10px] font-bold">
                        {isBn ? `${optionalAddedCount}টি যুক্ত` : `${optionalAddedCount} added`}
                      </span>
                    )}
                    <ChevronDown className="w-4 h-4 text-[#0F766E] transition-transform group-open:rotate-180" aria-hidden="true" />
                  </div>
                </summary>

                <div className="px-4 pb-4 pt-2 border-t border-[#E2ECEA] space-y-3">
                  {/* Profile Picture Picker */}
                  <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl border border-[#D5E8E4] bg-white">
                    {avatarPreview ? (
                      <img
                        src={avatarPreview}
                        alt={isBn ? 'প্রোফাইল ছবির প্রিভিউ' : 'Profile preview'}
                        className="w-12 h-12 rounded-full object-cover border-2 border-[#0D9488] shrink-0 bg-white"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-[#E6F6F4] text-[#0F766E] flex items-center justify-center shrink-0 border border-[#B2E5DD]">
                        <Camera className="w-5 h-5" aria-hidden="true" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#102A43]">
                        {isBn ? 'প্রোফাইল ছবি (ঐচ্ছিক)' : 'Profile Picture (Optional)'}
                      </p>
                      <p className="text-[11px] text-[#486581]">
                        {isBn ? 'JPG/PNG/WebP (সর্বোচ্চ ২ MB)' : 'JPG, PNG, or WebP (max 2 MB)'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <label
                        htmlFor="register-avatar"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-[11px] font-bold cursor-pointer transition"
                      >
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{avatarFile ? (isBn ? 'পরিবর্তন' : 'Change') : isBn ? 'ছবি দিন' : 'Upload'}</span>
                      </label>
                      <input
                        id="register-avatar"
                        type="file"
                        accept={AVATAR_ACCEPT}
                        onChange={(e) => {
                          if (e.target.files?.[0]) handleSelectFile('profile_picture', e.target.files[0]);
                          e.target.value = '';
                        }}
                        className="sr-only"
                      />
                      {avatarFile && (
                        <button
                          type="button"
                          onClick={clearAvatar}
                          aria-label={isBn ? 'ছবি মুছুন' : 'Remove photo'}
                          className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="register-district" className="block text-[11px] font-bold text-[#102A43] mb-1">
                        {isBn ? 'জেলা (ঐচ্ছিক)' : 'District (Optional)'}
                      </label>
                      <input
                        id="register-district"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-lg text-sm"
                      />
                    </div>
                    {role === 'patient' && (
                      <div>
                        <label htmlFor="register-blood" className="block text-[11px] font-bold text-[#102A43] mb-1">
                          {isBn ? 'রক্তের গ্রুপ (ঐচ্ছিক)' : 'Blood group (Optional)'}
                        </label>
                        <select
                          id="register-blood"
                          value={bloodGroup}
                          onChange={(e) => setBloodGroup(e.target.value)}
                          className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-sm bg-white"
                        >
                          <option value="">{isBn ? 'নির্বাচিত নয়' : 'Not set'}</option>
                          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => <option key={group}>{group}</option>)}
                        </select>
                      </div>
                    )}
                  </div>

                  {role === 'patient' && (
                    <>
                      <DocUploadRow
                        id="register-nid-cert"
                        label={isBn ? 'জাতীয় পরিচয়পত্র / এনআইডি (ঐচ্ছিক)' : 'NID Document (Optional)'}
                        hint={isBn ? 'JPG, PNG, WebP বা PDF (সর্বোচ্চ ৫ MB)' : 'JPG, PNG, WebP, or PDF (max 5 MB)'}
                        file={nidCertFile}
                        onSelect={(f) => handleSelectFile('nid_certificate', f)}
                        onClear={() => setNidCertFile(null)}
                      />
                      <DocUploadRow
                        id="register-dob-cert"
                        label={isBn ? 'জন্ম নিবন্ধন সনদ (ঐচ্ছিক)' : 'Birth / DOB Certificate (Optional)'}
                        hint={isBn ? 'JPG, PNG, WebP বা PDF (সর্বোচ্চ ৫ MB)' : 'JPG, PNG, WebP, or PDF (max 5 MB)'}
                        file={dobCertFile}
                        onSelect={(f) => handleSelectFile('dob_certificate', f)}
                        onClear={() => setDobCertFile(null)}
                      />
                      <p className="text-[11px] text-[#486581] bg-white border border-[#D5E8E4] rounded-lg p-2">
                        {isBn
                          ? 'গোপনীয়তা: আপনার এনআইডি ও জন্মসনদ কেবল আপনি ও অ্যাডমিন দেখতে পারবেন—কোনো ডাক্তার বা অন্য কেউ নয়।'
                          : 'Privacy: NID and DOB files stay strictly private to you and platform admins — never visible to doctors or public users.'}
                      </p>
                      <label className="flex items-start gap-2 text-xs text-[#334E68]">
                        <input type="checkbox" checked={isDonor} onChange={(e) => setIsDonor(e.target.checked)} className="mt-0.5" />
                        <span>{t('donorOptIn')}</span>
                      </label>
                    </>
                  )}
                </div>
              </details>

              {/* REQUIRED ETHICS DECLARATION */}
              <label className="flex items-start gap-2.5 text-xs text-[#334E68] bg-[#F8FBFA] border border-[#D5E8E4] rounded-xl p-3 cursor-pointer">
                <input type="checkbox" required checked={declaration} onChange={(e) => setDeclaration(e.target.checked)} className="mt-0.5 accent-[#0F766E]" />
                <span>{t('declaration')} *</span>
              </label>

              {!googleCredential && (
                <button
                  type="submit"
                  disabled={loading || !emailReady || !usernameReady || !passwordReady || !passwordsMatch || !declaration || (role === 'patient' && !patientProfileReady) || (role === 'doctor' && (!bmdcNumber.trim() || !effectiveSpecialty || !workplace.trim()))}
                  className="w-full py-3 bg-[#0F766E] hover:bg-[#115E59] text-white font-bold rounded-xl shadow-xs transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {loading
                    ? isBn ? 'তৈরি হচ্ছে...' : 'Creating account...'
                    : isBn ? 'অ্যাকাউন্ট তৈরি করুন →' : 'Create account →'}
                </button>
              )}
              {googleCredential && (
                <button
                  type="submit"
                  disabled={loading || !declaration || !patientProfileReady || !fullName.trim()}
                  className="w-full py-3 bg-[#0F766E] hover:bg-[#115E59] text-white font-bold rounded-xl text-sm disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (isBn ? 'প্রক্রিয়া চলছে...' : 'Processing...') : (isBn ? 'Google নিবন্ধন সম্পন্ন করুন →' : 'Finish Google sign-up →')}
                </button>
              )}
            </form>

            {role === 'patient' && !googleCredential && (
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                  <span className="flex-1 h-px bg-slate-200" />
                  or
                  <span className="flex-1 h-px bg-slate-200" />
                </div>
                <GoogleAuthButton
                  label="signup"
                  onCredential={startGoogle}
                  onUnavailable={() => setError(lang === 'bn'
                    ? 'এই কপিতে Google এখনো চালু নেই। ইমেইল দিয়ে অ্যাকাউন্ট তৈরি করুন।'
                    : 'Google sign-up is not turned on for this copy yet. Create the account with email.')}
                />
                <p className="text-[11px] text-slate-500">
                  {lang === 'bn'
                    ? 'যেকোনো ইমেইল দিয়ে অ্যাকাউন্ট তৈরি করা যায়। Google সাইন-আপ শুধু Google Cloud-এ যোগ করা অ্যাকাউন্টে কাজ করে, এবং সেটা শুধু পেশেন্ট অ্যাকাউন্ট তৈরি করে।'
                    : 'Anyone can create an account with an email. Google sign-up works only for the accounts added in Google Cloud, and it can only create a patient.'}
                </p>
              </div>
            )}

            <div className="flex flex-col items-center justify-center mt-6 space-y-3 text-xs font-semibold">
              <div className="text-slate-500">
                {isBn ? 'ইতিমধ্যে অ্যাকাউন্ট আছে?' : 'Already have an account?'}{' '}
                <Link to="/login" className="text-[#0D9488] hover:underline">
                  {isBn ? 'লগ ইন করুন' : 'Log in'}
                </Link>
              </div>
            </div>
          </div>

        </div>
      </div>

      <footer className="w-full bg-white border-t border-slate-200/80 py-4 text-center text-[11px] text-slate-400 font-medium">
        &copy; 2026 TriNexus · VitaGuard AI. A little awareness. A better tomorrow.
      </footer>
    </div>
  );
}

export default Register;
