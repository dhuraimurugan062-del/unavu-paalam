/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck, Users, Ban, FileText, CheckCircle2, TrendingUp, AlertTriangle, Sparkles, Building, Landmark, Trash2, Globe } from 'lucide-react';
import { FoodDonation, UserProfile, AnalyticsSummary, translations } from '../types';

interface AdminDashboardProps {
  donations: FoodDonation[];
  profiles: UserProfile[];
  analytics: AnalyticsSummary;
  onVerifyNgo: (id: string) => void;
  onModerateDonation: (id: string) => void;
  onBlockUser: (id: string) => void;
  lang: 'en' | 'ta';
}

export default function AdminDashboard({
  donations,
  profiles,
  analytics,
  onVerifyNgo,
  onModerateDonation,
  onBlockUser,
  lang
}: AdminDashboardProps) {
  const t = translations[lang];

  // Active sub-tab state for Admin Panel
  const [adminTab, setAdminTab] = useState<'analytics' | 'ngos' | 'moderation'>('analytics');
  
  // Simulated blocked profiles state (local to admin dashboard view)
  const [blockedUserIds, setBlockedUserIds] = useState<string[]>([]);

  const handleBlockAction = (id: string) => {
    setBlockedUserIds(prev => [...prev, id]);
    onBlockUser(id);
  };

  const getCO2EquivalentForest = (co2Kg: number) => {
    // 1 tree absorbs roughly 22kg CO2 per year.
    return Math.round(co2Kg / 22);
  };

  return (
    <div className="space-y-6">

      {/* Admin sub-menu tabs */}
      <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setAdminTab('analytics')}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
            adminTab === 'analytics'
              ? 'bg-white dark:bg-slate-900 text-emerald-500 shadow-sm'
              : 'text-slate-500 hover:text-slate-600'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>System Analytics</span>
        </button>
        <button
          onClick={() => setAdminTab('ngos')}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
            adminTab === 'ngos'
              ? 'bg-white dark:bg-slate-900 text-emerald-500 shadow-sm'
              : 'text-slate-500 hover:text-slate-600'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>NGO Verifications</span>
        </button>
        <button
          onClick={() => setAdminTab('moderation')}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
            adminTab === 'moderation'
              ? 'bg-white dark:bg-slate-900 text-emerald-500 shadow-sm'
              : 'text-slate-500 hover:text-slate-600'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Post Moderation</span>
        </button>
      </div>

      {/* SUBTAB 1: SYSTEM ANALYTICS & REPORTS */}
      {adminTab === 'analytics' && (
        <div className="space-y-6">
          {/* Bento-grid Analytics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">Total Meals Saved</h3>
                <p className="text-4xl font-black text-emerald-600 dark:text-emerald-400 mt-1.5 italic">
                  {analytics.mealsSaved.toLocaleString()}
                </p>
              </div>
              <div className="space-y-3 mt-4">
                <div className="flex justify-between items-end border-t border-slate-100 dark:border-slate-800 pt-3">
                  <span className="text-[10px] text-slate-500">Redistributed Community Food</span>
                  <span className="text-xs font-bold text-emerald-500">+18%</span>
                </div>
                <div className="h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-[72%]"></div>
                </div>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">Food Saved (kg)</h3>
                <p className="text-4xl font-black text-amber-600 dark:text-amber-400 mt-1.5 italic">
                  {(analytics.foodWasteReducedKg + (donations.filter(d=>d.status==='Delivered').length * 10)).toLocaleString()}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded-xl border border-slate-100 dark:border-slate-800/80 text-center">
                  <p className="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-bold">Landfill saved</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200 text-xs">100%</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded-xl border border-slate-100 dark:border-slate-800/80 text-center">
                  <p className="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-bold">Waste diverted</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200 text-xs">Direct</p>
                </div>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">CO₂ Prevented</h3>
                <p className="text-4xl font-black text-teal-600 dark:text-teal-400 mt-1.5 italic">
                  {(analytics.co2PreventedKg + (donations.filter(d=>d.status==='Delivered').length * 25)).toLocaleString()} <span className="text-xs font-black">kg</span>
                </p>
              </div>
              <div className="space-y-1 mt-4">
                <div className="flex justify-between items-center text-[10px] text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <span>Carbon Mitigation</span>
                  <span className="text-emerald-500 font-bold">Green Impact</span>
                </div>
                <p className="text-[10px] text-slate-400">Equal to planting <span className="font-bold text-teal-500">{getCO2EquivalentForest(analytics.co2PreventedKg)}</span> trees!</p>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">Logistics Partners</h3>
                <p className="text-4xl font-black text-rose-600 dark:text-rose-400 mt-1.5 italic">
                  {profiles.length + 80}
                </p>
              </div>
              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 justify-between">
                <span>Riders, Hotels & NGOs</span>
                <span className="px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-600 dark:text-orange-400 font-bold">Active HUD</span>
              </div>
            </div>

          </div>

          {/* Graphical Month distribution rate - SVG Custom Chart */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
            <h4 className="font-extrabold text-xs text-slate-950 dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-500 animate-spin-slow" />
              <span>Redistribution Delivery Chart (Monthly Trend)</span>
            </h4>
            
            <div className="h-48 w-full flex items-end justify-between pt-4 border-b border-slate-100 dark:border-slate-800/80 relative">
              {/* Simulated Chart Bars */}
              {[
                { m: 'Jan', val: 32 },
                { m: 'Feb', val: 45 },
                { m: 'Mar', val: 58 },
                { m: 'Apr', val: 51 },
                { m: 'May', val: 72 },
                { m: 'Jun', val: 89 },
                { m: 'Jul', val: 96 }
              ].map((item, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div className="text-[10px] text-emerald-500 font-bold">{item.val * 10} meals</div>
                  <div
                    style={{ height: `${item.val}%` }}
                    className="w-8 sm:w-12 bg-gradient-to-t from-emerald-600 to-emerald-400 hover:to-emerald-300 transition duration-300 rounded-t-lg shadow-inner flex items-center justify-center text-[10px] text-white font-extrabold"
                  >
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold mt-1">{item.m}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: NGO TRUST REGISTRATION & AUDITING */}
      {adminTab === 'ngos' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-50 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20">
            <h4 className="font-extrabold text-xs text-slate-950 dark:text-white">Active NGO & Charity Verifications Registry</h4>
            <p className="text-[10px] text-slate-400 mt-0.5">Certifying charitable entities for food redistribution safety.</p>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {profiles.filter(p => p.role === 'RECEIVER').map(ngo => (
              <div key={ngo.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl p-2 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800">{ngo.avatar}</span>
                  <div>
                    <h5 className="font-extrabold text-xs text-slate-950 dark:text-white flex items-center gap-1.5">
                      <span>{ngo.name}</span>
                      {ngo.verified ? (
                        <span className="text-[9px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                          {t.verifiedNgo}
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full animate-pulse">
                          {t.unverifiedNgo}
                        </span>
                      )}
                    </h5>
                    <p className="text-[10px] text-slate-400">Trust: {ngo.organizationName || 'Registered Charity'}</p>
                    <p className="text-[10px] text-slate-500">Contact: {ngo.email} • Phone: {ngo.phone}</p>
                  </div>
                </div>

                <div className="flex gap-2 self-end sm:self-center">
                  {blockedUserIds.includes(ngo.id) ? (
                    <span className="text-[10px] text-rose-500 font-extrabold bg-rose-500/10 px-3 py-1 rounded-xl">Blocked</span>
                  ) : (
                    <>
                      <button
                        onClick={() => handleBlockAction(ngo.id)}
                        className="px-3 py-1.5 border border-rose-200 hover:border-rose-300 text-rose-500 text-[10px] font-bold rounded-xl flex items-center gap-1 cursor-pointer transition"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>Block</span>
                      </button>
                      {!ngo.verified && (
                        <button
                          onClick={() => onVerifyNgo(ngo.id)}
                          className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-extrabold rounded-xl flex items-center gap-1 cursor-pointer transition shadow"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{t.verifyAction}</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 3: POST MODERATION & SAFETY INSPECTION */}
      {adminTab === 'moderation' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-50 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20">
            <h4 className="font-extrabold text-xs text-slate-950 dark:text-white">Listing Safety Moderation Queue</h4>
            <p className="text-[10px] text-slate-400 mt-0.5">Moderate active food shares to maintain health standards.</p>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {donations.map(don => (
              <div key={don.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <img src={don.image} alt={don.name} className="w-16 h-16 rounded-xl object-cover shrink-0" referrerPolicy="no-referrer" />
                  <div className="min-w-0">
                    <h5 className="font-extrabold text-xs text-slate-950 dark:text-white truncate">{don.name}</h5>
                    <p className="text-[10px] text-slate-400">Donor: {don.donorName} • Servings: {don.servings} ({don.type})</p>
                    <p className="text-[10px] text-slate-500">Address: {don.pickupAddress}</p>
                  </div>
                </div>

                <div className="flex gap-2 self-end sm:self-center">
                  <button
                    onClick={() => onModerateDonation(don.id)}
                    className="px-3 py-1.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition shadow"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Flag / Remove</span>
                  </button>
                  <span className="px-3 py-1.5 bg-emerald-500/10 text-emerald-600 text-[10px] font-extrabold rounded-xl border border-emerald-500/20 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Healthy / Safe</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
