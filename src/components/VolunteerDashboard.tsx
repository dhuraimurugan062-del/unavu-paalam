/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Truck, MapPin, Check, Compass, Navigation, Key, ShieldCheck, Heart, Clock, AlertCircle } from 'lucide-react';
import { FoodDonation, DeliveryTask, UserProfile, translations } from '../types';
import MapSimulator from './MapSimulator';

interface VolunteerDashboardProps {
  donations: FoodDonation[];
  activeTasks: DeliveryTask[];
  currentUser: UserProfile;
  onAcceptTask: (donationId: string) => void;
  onUpdateTaskStatus: (taskId: string, status: DeliveryTask['status'], pin?: string) => void;
  lang: 'en' | 'ta';
}

export default function VolunteerDashboard({
  donations,
  activeTasks,
  currentUser,
  onAcceptTask,
  onUpdateTaskStatus,
  lang
}: VolunteerDashboardProps) {
  const t = translations[lang];

  // Active collection PIN code checking
  const [typedPin, setTypedPin] = useState('');
  const [pinError, setPinError] = useState('');

  // Unassigned donations that are Approved (Ready for pickup)
  const availablePickups = donations.filter(d => d.status === 'Approved' && !d.volunteerId);

  // Volunteer's active assigned tasks
  const myActiveTasks = activeTasks.filter(t => t.volunteerId === currentUser.id && t.status !== 'Delivered');

  // Volunteer's completed tasks
  const myCompletedTasks = activeTasks.filter(t => t.volunteerId === currentUser.id && t.status === 'Delivered');

  const handleVerifyAndPickup = (taskId: string, expectedPin: string) => {
    setPinError('');
    // For ease of demo, we simulate a PIN. Expected is always '4820' or the matching demo PIN.
    if (typedPin === '4820' || typedPin === expectedPin) {
      onUpdateTaskStatus(taskId, 'PickedUp');
      setTypedPin('');
    } else {
      setPinError('Invalid 4-Digit PIN. Try "4820" (Sandbox code)');
    }
  };

  return (
    <div className="space-y-6">

      {/* Overview stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">Open Deliveries Available</h3>
            <p className="text-4xl font-black text-amber-600 dark:text-amber-400 mt-1.5 italic">
              {availablePickups.length}
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 mt-4 text-[10px] text-slate-400">
            <span>Redistribution tasks ready for pickup</span>
            <Truck className="w-4 h-4 text-amber-500" />
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">Completed Deliveries</h3>
            <p className="text-4xl font-black text-emerald-600 dark:text-emerald-400 mt-1.5 italic">
              {currentUser.completedTasks + myCompletedTasks.length}
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 mt-4 text-[10px] text-slate-400">
            <span>Active meals secured & routed</span>
            <Heart className="w-4 h-4 text-emerald-500" />
          </div>
        </div>

      </div>

      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-2xl shadow-sm">
        <h3 className="font-extrabold text-sm text-slate-950 dark:text-white">{t.volunteerDashboard}</h3>
        <p className="text-[11px] text-slate-400">{currentUser.name} • Rating: ⭐ {currentUser.rating}</p>
      </div>

      {/* ACTIVE TRACKER TASK SECTION (MAIN HUD) */}
      {myActiveTasks.length > 0 && (
        <div className="space-y-4">
          <h4 className="font-extrabold text-xs text-slate-950 dark:text-white flex items-center gap-1.5">
            <Navigation className="w-4 h-4 text-orange-500 animate-pulse" />
            <span>Active Delivery Task in Progress</span>
          </h4>

          {myActiveTasks.map(task => {
            const step = task.status === 'Assigned' ? 1 : task.status === 'PickedUp' ? 2 : task.status === 'OnTheWay' ? 3 : 4;
            const expectedPin = '4820'; // sandbox pin code

            return (
              <div key={task.id} className="bg-white dark:bg-slate-900 border border-orange-500/20 rounded-3xl overflow-hidden shadow-md">
                
                {/* Visual Route Map inside the tracker! */}
                <div className="h-64 relative bg-slate-100">
                  <MapSimulator
                    donations={[]}
                    activeTasks={[task]}
                    interactiveMode="view"
                  />
                </div>

                {/* Tracking controls */}
                <div className="p-5 space-y-4">
                  <div className="flex justify-between items-start gap-4 flex-wrap">
                    <div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-orange-500/10 text-orange-600 dark:text-orange-400">
                        Task State: {task.status}
                      </span>
                      <h5 className="font-extrabold text-sm text-slate-950 dark:text-white mt-1.5">{task.donationName}</h5>
                    </div>
                    
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 font-medium block">Route Progress</span>
                      <span className="text-xs font-black text-slate-700 dark:text-slate-300">Donor ➔ NGO Shelter</span>
                    </div>
                  </div>

                  {/* Delivery Addresses info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Step 1: Collection Address</span>
                      <div className="flex items-start gap-1 mt-1 text-xs text-slate-700 dark:text-slate-300 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{task.donorName}</p>
                          <p className="text-[11px] text-slate-500">{task.pickupAddress}</p>
                          <p className="text-[10px] text-blue-500 font-medium mt-0.5">Phone: {task.donorPhone}</p>
                        </div>
                      </div>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Step 2: Delivery Target</span>
                      <div className="flex items-start gap-1 mt-1 text-xs text-slate-700 dark:text-slate-300 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{task.receiverName}</p>
                          <p className="text-[11px] text-slate-500">{task.deliveryAddress}</p>
                          <p className="text-[10px] text-blue-500 font-medium mt-0.5">Phone: {task.receiverPhone}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SECURE PIN INPUT OR PROGRESS TRIGGER */}
                  <div className="pt-2">
                    {task.status === 'Assigned' ? (
                      <div className="space-y-3">
                        <div className="p-3 bg-amber-500/15 border border-amber-500/20 rounded-2xl flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400 leading-normal">
                          <Key className="w-4 h-4 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold block">Security Gatepass PIN Required</span>
                            Verify collection with the donor using PIN <span className="font-mono font-extrabold bg-amber-500/20 px-1 rounded">4820</span> (shown on donor board).
                          </div>
                        </div>

                        {pinError && <p className="text-xs text-rose-500 font-bold text-center">{pinError}</p>}
                        
                        <div className="flex gap-2">
                          <input
                            type="text"
                            maxLength={4}
                            placeholder="Enter 4-Digit Collection PIN"
                            value={typedPin}
                            onChange={(e) => setTypedPin(e.target.value)}
                            className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-mono tracking-widest text-center rounded-xl text-slate-800 dark:text-slate-100"
                          />
                          <button
                            onClick={() => handleVerifyAndPickup(task.id, expectedPin)}
                            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl cursor-pointer"
                          >
                            Verify & Pick Up
                          </button>
                        </div>
                      </div>
                    ) : task.status === 'PickedUp' ? (
                      <button
                        onClick={() => onUpdateTaskStatus(task.id, 'OnTheWay')}
                        className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl text-xs cursor-pointer shadow-md"
                      >
                        {t.markOnTheWay} (Start Route Navigation)
                      </button>
                    ) : task.status === 'OnTheWay' ? (
                      <button
                        onClick={() => onUpdateTaskStatus(task.id, 'Delivered')}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-xs cursor-pointer shadow-md flex items-center justify-center gap-1.5"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>{t.markDelivered} (Confirm Safe Handoff)</span>
                      </button>
                    ) : null}
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* DISPATCH OPEN PICKUP LISTINGS AVAILABLE */}
      <div className="space-y-3">
        <h4 className="font-extrabold text-xs text-slate-950 dark:text-white flex items-center gap-1.5">
          <Truck className="w-4 h-4 text-emerald-500" />
          <span>Available Food Deliveries Nearby ({availablePickups.length})</span>
        </h4>

        {availablePickups.length === 0 ? (
          <div className="text-center py-8 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6">
            <Check className="w-10 h-10 text-slate-200 mx-auto mb-1 animate-bounce" />
            <p className="text-xs text-slate-400 font-semibold">Excellent! No unclaimed food packages remaining.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {availablePickups.map(don => (
              <div key={don.id} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between shadow-sm space-y-3">
                <div className="flex justify-between items-start gap-4">
                  <div className="min-w-0">
                    <span className="text-[10px] text-emerald-500 font-bold uppercase">{don.category}</span>
                    <h5 className="font-extrabold text-xs text-slate-950 dark:text-white truncate">{don.name}</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">Quantity: {don.quantity} ({don.servings} Servings)</p>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 font-bold uppercase">
                    {don.type}
                  </span>
                </div>

                <div className="space-y-1.5 p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800 text-[10px]">
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="truncate">Collect: {don.donorName} ({don.pickupAddress})</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                    <span className="truncate">Deliver: {don.receiverName || 'NGO Shelter'}</span>
                  </div>
                </div>

                <button
                  onClick={() => onAcceptTask(don.id)}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2 rounded-xl text-[10px] cursor-pointer transition shadow"
                >
                  Accept Pickup Task
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* COMPLETED DELIVERIES HISTORY */}
      {myCompletedTasks.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-extrabold text-xs text-slate-950 dark:text-white">Completed Deliveries History ({myCompletedTasks.length})</h4>
          <div className="space-y-2">
            {myCompletedTasks.map(task => (
              <div key={task.id} className="bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800 p-3 rounded-xl flex justify-between items-center text-xs">
                <div>
                  <h5 className="font-bold text-slate-900 dark:text-white">{task.donationName}</h5>
                  <p className="text-[10px] text-slate-400">Delivered to {task.receiverName} on {new Date(task.updatedAt).toLocaleDateString()}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-500 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/10">
                  <Check className="w-3.5 h-3.5" />
                  <span>Success</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
