/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArrowRight, Leaf, Shield, Globe, Award, Sparkles, Heart } from 'lucide-react';
import { translations } from '../types';

interface SplashOnboardingProps {
  onComplete: () => void;
  lang: 'en' | 'ta';
  logoUrl?: string;
}

export default function SplashOnboarding({ onComplete, lang, logoUrl }: SplashOnboardingProps) {
  const t = translations[lang];
  const [slideIndex, setSlideIndex] = useState(0);

  const slides = [
    {
      icon: <Leaf className="w-12 h-12 text-emerald-500 animate-pulse" />,
      title: lang === 'en' ? 'Stop Food Waste' : 'உணவு விரயத்தைத் தடுப்போம்',
      description: lang === 'en'
        ? 'Bakeries, hotels, event organizers and households can donate surplus cooked meals and packaged groceries before they are wasted.'
        : 'ஹோட்டல்கள், திருமணங்கள் மற்றும் வீடுகளில் இருந்து வீணாகும் உணவை எங்களின் தளம் மூலம் எளிய முறையில் பகிர்ந்து உதவலாம்.',
      stat: lang === 'en' ? '9,620 kg Food waste reduced locally' : '9,620 கிலோ உணவு விரயம் குறைக்கப்பட்டுள்ளது'
    },
    {
      icon: <Heart className="w-12 h-12 text-rose-500 animate-bounce" />,
      title: lang === 'en' ? 'Feed Local Shelters' : 'ஆதரவற்றோர் இல்லங்களுக்கு உணவு',
      description: lang === 'en'
        ? 'Verified NGOs, community kitchens, shelters, and orphanages can instantly browse available food nearby and request them.'
        : 'சரிபார்க்கப்பட்ட தொண்டு நிறுவனங்கள் மற்றும் ஆதரவற்றோர் இல்லங்கள் தங்களுக்குத் தேவையான உணவை வரைபடத்தில் தேடிக் கோரலாம்.',
      stat: lang === 'en' ? '38,450 Meals saved and shared' : '38,450 க்கும் மேற்பட்ட உணவுகள் வழங்கப்பட்டுள்ளன'
    },
    {
      icon: <Shield className="w-12 h-12 text-orange-500" />,
      title: lang === 'en' ? 'Secure Delivery Logistics' : 'பாதுகாப்பான விநியோகம்',
      description: lang === 'en'
        ? 'Dedicated volunteers accept delivery tasks, trace routing using Google Maps, and complete safe transfers with secure PIN/QR checks.'
        : 'தன்னார்வலர்கள் விநியோகங்களை ஏற்று, வரைபட வழிகாட்டுதலுடன் PIN/QR குறியீடுகள் மூலம் பாதுகாப்பாக உணவை ஒப்படைப்பர்.',
      stat: lang === 'en' ? '85+ Active registered volunteers' : '85+ க்கும் மேற்பட்ட செயலில் உள்ள தன்னார்வலர்கள்'
    }
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] bg-slate-50 dark:bg-slate-950 p-6 md:p-12 text-slate-800 dark:text-slate-100 transition-colors duration-300">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-8 shadow-2xl relative overflow-hidden flex flex-col items-center">
        {/* Subtle decorative circles */}
        <div className="absolute -top-12 -right-12 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl"></div>
        <div className="absolute -bottom-12 -left-12 w-24 h-24 bg-amber-500/10 rounded-full blur-xl"></div>

        {/* Brand App Logo & Name */}
        <div className="flex items-center gap-2.5 mb-6">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt="Unavu Paalam Logo"
              className="w-10 h-10 rounded-2xl object-cover shadow-md border border-slate-100"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-amber-500 flex items-center justify-center text-white font-bold text-lg shadow-md">
              UP
            </div>
          )}
          <div className="flex flex-col">
            <h1 className="text-lg font-black tracking-tight bg-gradient-to-r from-emerald-600 to-emerald-500 bg-clip-text text-transparent">
              {t.appName}
            </h1>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t.tagline}</span>
          </div>
        </div>

        {/* Slide Content Card */}
        <div className="flex-1 flex flex-col items-center text-center py-6 min-h-[240px]">
          <div className="p-4 rounded-3xl bg-slate-50 dark:bg-slate-950/80 mb-6 border border-slate-100 dark:border-slate-800/50">
            {slides[slideIndex].icon}
          </div>
          
          <h2 className="text-lg font-bold text-slate-950 dark:text-white mb-2 leading-snug">
            {slides[slideIndex].title}
          </h2>
          
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mb-6 leading-relaxed">
            {slides[slideIndex].description}
          </p>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 dark:bg-emerald-400/5 rounded-full border border-emerald-500/20 text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
            <Sparkles className="w-3 h-3" />
            <span>{slides[slideIndex].stat}</span>
          </div>
        </div>

        {/* Step Indicators */}
        <div className="flex gap-1.5 my-6">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlideIndex(i)}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                i === slideIndex ? 'w-6 bg-emerald-500' : 'w-1.5 bg-slate-200 dark:bg-slate-800'
              }`}
            />
          ))}
        </div>

        {/* Buttons */}
        <div className="w-full flex flex-col gap-3">
          {slideIndex < slides.length - 1 ? (
            <button
              onClick={() => setSlideIndex(prev => prev + 1)}
              className="w-full bg-emerald-500 text-white hover:bg-emerald-600 transition font-semibold text-xs py-3 rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
            >
              <span>Next</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={onComplete}
              className="w-full bg-emerald-600 text-white hover:bg-emerald-700 transition font-black text-xs py-3 rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20 tracking-wide uppercase"
            >
              <span>{t.getStarted}</span>
              <Award className="w-3.5 h-3.5" />
            </button>
          )}

          {slideIndex < slides.length - 1 && (
            <button
              onClick={onComplete}
              className="text-xs text-slate-400 hover:text-slate-500 transition font-medium cursor-pointer"
            >
              Skip Onboarding
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
