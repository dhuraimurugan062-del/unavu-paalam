/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Lock, Phone, User, Users, Compass, Key, Sparkles, Building, Landmark, Bike, ShieldCheck } from 'lucide-react';
import { UserRole, UserProfile, mockProfiles, translations } from '../types';

interface AuthProps {
  onLoginSuccess: (user: UserProfile) => void;
  lang: 'en' | 'ta';
  logoUrl?: string;
}

export default function Auth({ onLoginSuccess, lang, logoUrl }: AuthProps) {
  const t = translations[lang];
  const [isRegister, setIsRegister] = useState(false);
  const [forgotPassword, setForgotPassword] = useState(false);
  
  // Login Form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Registration Form
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('DONOR');
  const [regOrgName, setRegOrgName] = useState('');
  const [regPassword, setRegPassword] = useState('');
  
  // Phone OTP Flow
  const [phoneMode, setPhoneMode] = useState(false);
  const [phoneNum, setPhoneNum] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [simulatedOtp, setSimulatedOtp] = useState('');
  
  // Errors and messages
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleNormalLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!email || !password) {
      setErrorMsg(lang === 'en' ? 'Please fill in all fields' : 'அனைத்து விவரங்களையும் நிரப்பவும்');
      return;
    }

    // Check mock accounts
    const found = mockProfiles.find(p => p.email.toLowerCase() === email.toLowerCase());
    if (found) {
      onLoginSuccess(found);
    } else {
      setErrorMsg(lang === 'en' ? 'Account not found. Use a quick test profile below!' : 'கணக்கு இல்லை. கீழே உள்ள சுயவிவரங்களைப் பயன்படுத்தவும்!');
    }
  };

  const handleRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!regName || !regEmail || !regPhone || !regPassword) {
      setErrorMsg(lang === 'en' ? 'Please complete all fields' : 'அனைத்து விவரங்களையும் நிரப்பவும்');
      return;
    }

    // Create a custom profile
    const newProfile: UserProfile = {
      id: `user-${Date.now()}`,
      name: regName,
      email: regEmail,
      phone: regPhone,
      role: regRole,
      avatar: regRole === 'DONOR' ? '🏢' : regRole === 'RECEIVER' ? '🏡' : regRole === 'VOLUNTEER' ? '🚴' : '🛡️',
      verified: regRole !== 'RECEIVER', // NGOs require verification
      rating: 4.5,
      completedTasks: 0,
      organizationName: regRole === 'RECEIVER' ? (regOrgName || `${regName} Trust`) : undefined,
      businessType: regRole === 'DONOR' ? 'Restaurant' : undefined
    };

    onLoginSuccess(newProfile);
  };

  const handlePhoneOtpRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!phoneNum || phoneNum.length < 10) {
      setErrorMsg(lang === 'en' ? 'Enter a valid 10-digit mobile number' : 'சரியான தொலைபேசி எண்ணை உள்ளிடவும்');
      return;
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setSimulatedOtp(code);
    setOtpSent(true);
  };

  const handlePhoneOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (otpCode === simulatedOtp) {
      // Login as a simulated user
      const defaultVolunteer = mockProfiles.find(p => p.role === 'VOLUNTEER') || mockProfiles[2];
      onLoginSuccess(defaultVolunteer);
    } else {
      setErrorMsg(lang === 'en' ? 'Invalid OTP code. Please try again.' : 'தவறான OTP குறியீடு.');
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    if (!email) {
      setErrorMsg(lang === 'en' ? 'Please enter your email first' : 'மின்னஞ்சலை உள்ளிடவும்');
      return;
    }
    setInfoMsg(`${t.otpSimulated} ${Math.floor(100000 + Math.random() * 900000)}`);
  };

  const handleQuickLogin = (profile: UserProfile) => {
    onLoginSuccess(profile);
  };

  return (
    <div className="flex flex-col items-center justify-center py-6 px-4 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl relative">
        
        {/* Brand App Header */}
        <div className="flex flex-col items-center text-center mb-6">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt="Unavu Paalam"
              className="w-14 h-14 rounded-2xl object-cover mb-3 border border-slate-100 shadow-sm"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-amber-500 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg mb-3">
              UP
            </div>
          )}
          <h2 className="text-xl font-extrabold text-slate-950 dark:text-white flex items-center gap-1.5 leading-none">
            {t.appName}
          </h2>
          <p className="text-xs text-slate-400 mt-1">{t.tagline}</p>
        </div>

        {/* Info/Error Banner */}
        {errorMsg && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 text-xs font-semibold text-center">
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs font-bold text-center">
            {infoMsg}
          </div>
        )}

        {/* FORGOT PASSWORD MODAL */}
        {forgotPassword ? (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">{t.forgotPassword}</h3>
            <p className="text-[11px] text-slate-500 leading-normal">{t.enterEmailReset}</p>
            
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.email}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setForgotPassword(false)}
                className="flex-1 py-3 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 rounded-xl font-medium cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                className="flex-1 py-3 bg-emerald-500 text-white text-xs font-bold rounded-xl cursor-pointer hover:bg-emerald-600 transition"
              >
                Reset Password
              </button>
            </div>
          </form>
        ) : phoneMode ? (
          /* SMS PHONE NUMBER OTP LOGIN */
          <div className="space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-emerald-500" />
              <span>OTP Phone Sign In</span>
            </h3>

            {!otpSent ? (
              <form onSubmit={handlePhoneOtpRequest} className="space-y-3">
                <div className="relative">
                  <Phone className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="tel"
                    value={phoneNum}
                    onChange={(e) => setPhoneNum(e.target.value)}
                    placeholder="Enter 10-Digit Mobile Number"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-emerald-500 text-white py-3 rounded-xl text-xs font-bold hover:bg-emerald-600 cursor-pointer shadow"
                >
                  Request SMS OTP
                </button>
              </form>
            ) : (
              <form onSubmit={handlePhoneOtpVerify} className="space-y-3">
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-600 dark:text-amber-400 text-xs font-medium">
                  {t.otpSimulated} <span className="font-mono font-black tracking-widest">{simulatedOtp}</span>
                </div>
                <div className="relative">
                  <Key className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="Enter 6-Digit OTP"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 pl-10 pr-4 text-xs font-mono tracking-widest text-center focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-emerald-600 text-white py-3 rounded-xl text-xs font-bold hover:bg-emerald-700 cursor-pointer shadow"
                >
                  {t.verifyOtp}
                </button>
              </form>
            )}

            <button
              onClick={() => {
                setPhoneMode(false);
                setOtpSent(false);
              }}
              className="w-full text-center text-xs text-slate-400 hover:text-slate-500 font-medium cursor-pointer py-1"
            >
              Back to Email Login
            </button>
          </div>
        ) : isRegister ? (
          /* REGISTRATION FORM */
          <form onSubmit={handleRegistration} className="space-y-3.5">
            <h3 className="font-bold text-slate-900 dark:text-white text-xs">{t.register}</h3>
            
            <div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder={t.fullName}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none"
              />
            </div>

            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder={t.email}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none"
              />
            </div>

            <div className="relative">
              <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="tel"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder={t.phone}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none"
              />
            </div>

            {/* Role Selection Tabs */}
            <div className="space-y-1.5">
              <label className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">{t.roleSelection}</label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['DONOR', 'RECEIVER', 'VOLUNTEER', 'ADMIN'] as UserRole[]).map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRegRole(r)}
                    className={`py-2 px-1 rounded-xl text-[10px] font-bold border transition text-center cursor-pointer ${
                      regRole === r
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* If NGO (Receiver) chosen, show organization input */}
            {regRole === 'RECEIVER' && (
              <div className="relative animate-fade-in">
                <Building className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={regOrgName}
                  onChange={(e) => setRegOrgName(e.target.value)}
                  placeholder="Organization/Trust Registered Name"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-amber-500/20 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>
            )}

            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder={t.password}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-500 text-white py-3 rounded-xl text-xs font-bold hover:bg-emerald-600 cursor-pointer shadow-lg shadow-emerald-500/15"
            >
              Complete registration
            </button>

            <button
              type="button"
              onClick={() => setIsRegister(false)}
              className="w-full text-center text-xs text-slate-400 hover:text-slate-500 font-medium cursor-pointer"
            >
              Already have an account? Log In
            </button>
          </form>
        ) : (
          /* NORMAL EMAIL/PASSWORD LOGIN FORM */
          <form onSubmit={handleNormalLogin} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.email}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.password}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="flex justify-between items-center text-[11px] font-medium">
              <button
                type="button"
                onClick={() => setPhoneMode(true)}
                className="text-emerald-500 hover:underline cursor-pointer"
              >
                Sign In with OTP
              </button>
              <button
                type="button"
                onClick={() => setForgotPassword(true)}
                className="text-slate-400 hover:text-slate-500 cursor-pointer"
              >
                {t.forgotPassword}
              </button>
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-500 text-white py-3 rounded-xl text-xs font-bold hover:bg-emerald-600 cursor-pointer transition shadow"
            >
              {t.login}
            </button>

            {/* Mock social logins */}
            <div className="flex items-center my-4">
              <hr className="flex-1 border-slate-200 dark:border-slate-800" />
              <span className="text-[10px] text-slate-400 px-3 uppercase tracking-wider font-bold">Or</span>
              <hr className="flex-1 border-slate-200 dark:border-slate-800" />
            </div>

            <button
              type="button"
              onClick={() => {
                // Simulate Google Sign-In with standard volunteer user
                setInfoMsg(lang === 'en' ? 'Authenticating with Google Account...' : 'கூகுள் கணக்கு மூலம் அங்கீகரிக்கப்படுகிறது...');
                setTimeout(() => {
                  handleQuickLogin(mockProfiles[0]); // Log in as Heritage Hotel
                }, 1000);
              }}
              className="w-full border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-950 transition"
            >
              <span className="text-rose-500 font-bold">G</span>
              <span>Google Sign-In</span>
            </button>

            <button
              type="button"
              onClick={() => setIsRegister(true)}
              className="w-full text-center text-xs text-slate-400 hover:text-slate-500 font-medium cursor-pointer"
            >
              Don't have an account? Register Now
            </button>
          </form>
        )}

        {/* QUICK SANDBOX ACCESS - IMPORTANT DEMO BAR */}
        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2.5 text-center flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            <span>Sandbox Quick Role Selector</span>
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleQuickLogin(mockProfiles[0])}
              className="p-2.5 rounded-2xl bg-emerald-500/5 hover:bg-emerald-500/10 border border-emerald-500/10 hover:border-emerald-500/30 text-left transition cursor-pointer"
            >
              <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block">🏢 Hotel Donor</span>
              <span className="text-[9px] text-slate-400 block truncate">Annam Heritage</span>
            </button>
            <button
              onClick={() => handleQuickLogin(mockProfiles[1])}
              className="p-2.5 rounded-2xl bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/10 hover:border-amber-500/30 text-left transition cursor-pointer"
            >
              <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block">🏡 NGO Receiver</span>
              <span className="text-[9px] text-slate-400 block truncate">Anbu Orphanage</span>
            </button>
            <button
              onClick={() => handleQuickLogin(mockProfiles[2])}
              className="p-2.5 rounded-2xl bg-orange-500/5 hover:bg-orange-500/10 border border-orange-500/10 hover:border-orange-500/30 text-left transition cursor-pointer"
            >
              <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block">🚴 Delivery Volunteer</span>
              <span className="text-[9px] text-slate-400 block truncate">Karthik Kumar</span>
            </button>
            <button
              onClick={() => handleQuickLogin(mockProfiles[3])}
              className="p-2.5 rounded-2xl bg-purple-500/5 hover:bg-purple-500/10 border border-purple-500/10 hover:border-purple-500/30 text-left transition cursor-pointer"
            >
              <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block">🛡️ Admin Dashboard</span>
              <span className="text-[9px] text-slate-400 block truncate">System Oversight</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
