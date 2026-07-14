/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Filter, Map, Grid, Check, Sparkles, MapPin, Clock, Heart, MessageSquare, AlertCircle } from 'lucide-react';
import { FoodDonation, FoodRequest, FoodCategory, FoodType, UserProfile, translations } from '../types';
import MapSimulator from './MapSimulator';

interface ReceiverDashboardProps {
  donations: FoodDonation[];
  requests: FoodRequest[];
  currentUser: UserProfile;
  onRequestFood: (donationId: string, message: string) => void;
  lang: 'en' | 'ta';
  onNavigateToChat: () => void;
}

export default function ReceiverDashboard({
  donations,
  requests,
  currentUser,
  onRequestFood,
  lang,
  onNavigateToChat
}: ReceiverDashboardProps) {
  const t = translations[lang];

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  // Active Selected Pin Details (under map view)
  const [selectedDonation, setSelectedDonation] = useState<FoodDonation | null>(null);

  // Request Drawer/Modal State
  const [requestingDonation, setRequestingDonation] = useState<FoodDonation | null>(null);
  const [requestMessage, setRequestMessage] = useState('');
  const [requestError, setRequestError] = useState('');

  const myRequests = requests.filter(r => r.receiverId === currentUser.id);

  // Filter available donations
  const availableDonations = donations.filter(don => {
    // Only show available, or requested by me specifically (for tracking)
    const matchesStatus = don.status === 'Available' || don.receiverId === currentUser.id;
    const matchesSearch = don.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          don.donorName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || don.category === selectedCategory;
    const matchesType = selectedType === 'All' || don.type === selectedType;

    return matchesStatus && matchesSearch && matchesCategory && matchesType;
  });

  const handleOpenRequest = (don: FoodDonation) => {
    setRequestingDonation(don);
    // Prefill helper messages
    setRequestMessage(`Hello, we at ${currentUser.organizationName || currentUser.name} would be extremely grateful to receive this ${don.name}. We have people ready and can arrange safe distribution immediately.`);
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRequestError('');
    if (!requestMessage.trim()) {
      setRequestError('Please write a short request note.');
      return;
    }
    if (requestingDonation) {
      onRequestFood(requestingDonation.id, requestMessage);
      setRequestingDonation(null);
      setRequestMessage('');
      setSelectedDonation(null);
    }
  };

  const getRequestStep = (status: string) => {
    switch (status) {
      case 'Requested': return 1;
      case 'Approved': return 2;
      case 'PickedUp': return 3;
      case 'Delivered': return 4;
      default: return 0;
    }
  };

  return (
    <div className="space-y-6">

      {/* SEARCH AND FILTERS GRID */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Search Input */}
        <div className="relative w-full md:w-1/3">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search food or donor hotel..."
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap gap-2 items-center w-full md:w-auto">
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="All">All Categories</option>
            <option value="Cooked Food">Cooked Food</option>
            <option value="Bakery & Sweets">Bakery & Sweets</option>
            <option value="Groceries">Groceries</option>
            <option value="Fresh Produce">Fresh Produce</option>
          </select>

          {/* Food Type Veg/Non Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="All">All Food Types</option>
            <option value="Veg">{t.veg}</option>
            <option value="Non-Veg">{t.nonVeg}</option>
            <option value="Vegan">{t.vegan}</option>
          </select>

          {/* Toggle View Mode Button */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800 ml-auto md:ml-0">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-900 text-emerald-500 shadow-sm'
                  : 'text-slate-400 hover:text-slate-500'
              }`}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-white dark:bg-slate-900 text-emerald-500 shadow-sm'
                  : 'text-slate-400 hover:text-slate-500'
              }`}
              title="Map View"
            >
              <Map className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* MAIN SCREEN DISPATCHER */}
      {viewMode === 'map' ? (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-2xl shadow-sm">
            <h3 className="font-extrabold text-xs text-slate-950 dark:text-white mb-2 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-500" />
              <span>{t.nearbyDonations}</span>
            </h3>
            {/* Real coordinates mapped to customized board */}
            <MapSimulator
              donations={availableDonations}
              activeTasks={[]}
              onDonationClick={(don) => setSelectedDonation(don)}
              interactiveMode="view"
            />
          </div>

          {/* Selection drawer under map */}
          {selectedDonation && (
            <div className="bg-white dark:bg-slate-900 border border-emerald-500/20 rounded-2xl p-4 shadow-lg flex flex-col md:flex-row justify-between items-center gap-4 animate-fade-in">
              <div className="flex items-center gap-3.5">
                <img
                  src={selectedDonation.image}
                  alt={selectedDonation.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-100"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h4 className="font-bold text-sm text-slate-950 dark:text-white">{selectedDonation.name}</h4>
                  <p className="text-[11px] text-slate-400">Donor: {selectedDonation.donorName} • {selectedDonation.quantity}</p>
                  <p className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                    <span>{selectedDonation.pickupAddress}</span>
                  </p>
                </div>
              </div>
              <div className="flex gap-3 w-full md:w-auto">
                <button
                  onClick={() => setSelectedDonation(null)}
                  className="px-3 py-2 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 rounded-xl font-medium cursor-pointer"
                >
                  Close
                </button>
                {selectedDonation.status === 'Available' ? (
                  <button
                    onClick={() => handleOpenRequest(selectedDonation)}
                    className="px-5 py-2 bg-emerald-500 text-white rounded-xl text-xs font-bold cursor-pointer hover:bg-emerald-600 transition"
                  >
                    {t.requestFood}
                  </button>
                ) : (
                  <span className="text-xs text-slate-400 font-bold self-center">Requested already</span>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* GRID VIEW OF DONATIONS */
        <div className="space-y-4">
          <h3 className="font-extrabold text-xs text-slate-950 dark:text-white flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-500" />
            <span>Available Surpluses ({availableDonations.filter(d => d.status === 'Available').length})</span>
          </h3>

          {availableDonations.filter(d => d.status === 'Available').length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6">
              <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-400 font-semibold">{t.emptyDonations}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableDonations.filter(d => d.status === 'Available').map(don => (
                <div key={don.id} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between group">
                  <div className="relative h-32 overflow-hidden bg-slate-100">
                    <img src={don.image} alt={don.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" referrerPolicy="no-referrer" />
                    <span className="absolute top-2 right-2 text-[9px] font-bold bg-slate-950/80 text-white px-2 py-0.5 rounded-full backdrop-blur-sm">
                      {don.type}
                    </span>
                    <span className="absolute bottom-2 left-2 text-[9px] font-extrabold bg-emerald-500 text-white px-2 py-0.5 rounded-md">
                      {don.category}
                    </span>
                  </div>

                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <h4 className="font-extrabold text-xs text-slate-950 dark:text-white truncate max-w-[150px]">{don.name}</h4>
                        <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">{don.servings} Servings</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-bold">Qty: {don.quantity} • Donor: {don.donorName}</p>
                      {don.specialInstructions && (
                        <p className="text-[10px] text-slate-500 italic mt-1.5 leading-normal truncate">
                          "{don.specialInstructions}"
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-slate-50 dark:border-slate-800/80">
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-600 dark:text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>Expires: {new Date(don.expiryTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-600 dark:text-slate-400">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span className="truncate">{don.pickupAddress}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleOpenRequest(don)}
                      className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2 rounded-xl text-[10px] uppercase cursor-pointer transition shadow"
                    >
                      {t.requestFood}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* REQUEST SUBMIT DRAWER MODAL */}
      {requestingDonation && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800/80">
              <h4 className="font-extrabold text-xs text-slate-950 dark:text-white">Submit Food Request</h4>
              <button
                onClick={() => setRequestingDonation(null)}
                className="text-slate-400 hover:text-slate-500 font-bold"
              >
                ✕
              </button>
            </div>

            {requestError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-semibold rounded-xl text-center">
                {requestError}
              </div>
            )}

            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl flex gap-3 border border-slate-100 dark:border-slate-800">
              <img
                src={requestingDonation.image}
                alt="Request"
                className="w-14 h-14 rounded-xl object-cover shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0">
                <span className="text-[10px] text-emerald-500 font-extrabold uppercase block">{requestingDonation.category}</span>
                <span className="font-bold text-xs text-slate-950 dark:text-white block truncate">{requestingDonation.name}</span>
                <span className="text-[10px] text-slate-400 font-medium">Quantity: {requestingDonation.quantity} ({requestingDonation.servings} Servings)</span>
              </div>
            </div>

            <form onSubmit={handleRequestSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Message to donor *</label>
                <textarea
                  required
                  rows={4}
                  value={requestMessage}
                  onChange={(e) => setRequestMessage(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setRequestingDonation(null)}
                  className="flex-1 py-2.5 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 rounded-xl font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl cursor-pointer transition shadow"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MY ACTIVE REQUESTS TRACKER LIST */}
      <div className="space-y-3">
        <h4 className="font-extrabold text-xs text-slate-950 dark:text-white flex items-center gap-1.5">
          <Heart className="w-4 h-4 text-emerald-500" />
          <span>{t.myRequests} ({myRequests.length})</span>
        </h4>

        {myRequests.length === 0 ? (
          <div className="text-center py-8 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6">
            <Heart className="w-10 h-10 text-slate-200 mx-auto mb-1" />
            <p className="text-xs text-slate-400 font-medium">{t.emptyRequests}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {myRequests.map(req => {
              const linkedDonation = donations.find(d => d.id === req.donationId);
              const status = linkedDonation?.status || req.status;
              const step = getRequestStep(status);

              return (
                <div key={req.id} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-2xl shadow-sm space-y-4">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold">Request ID: #{req.id.slice(-6)}</span>
                      <h4 className="font-extrabold text-xs text-slate-950 dark:text-white mt-0.5">{req.donationName}</h4>
                    </div>

                    <div className="flex gap-2">
                      {status === 'Approved' || status === 'PickedUp' || status === 'OnTheWay' ? (
                        <button
                          onClick={onNavigateToChat}
                          className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer transition"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Chat with Donor</span>
                        </button>
                      ) : null}

                      <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                        status === 'Approved' ? 'bg-blue-500/15 text-blue-600' :
                        status === 'Delivered' ? 'bg-slate-100 text-slate-500' :
                        status === 'Rejected' ? 'bg-rose-500/15 text-rose-600' :
                        'bg-amber-500/15 text-amber-600'
                      }`}>
                        {status}
                      </span>
                    </div>
                  </div>

                  {/* Progressive Tracking Timeline Bar */}
                  {status !== 'Rejected' && (
                    <div className="space-y-2 pt-1">
                      <div className="relative h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${(step / 4) * 100}%` }}
                          className="absolute h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-700"
                        />
                      </div>
                      <div className="grid grid-cols-4 text-center text-[9px] font-bold text-slate-400">
                        <span className={step >= 1 ? "text-emerald-500" : ""}>Requested</span>
                        <span className={step >= 2 ? "text-emerald-500" : ""}>Approved</span>
                        <span className={step >= 3 ? "text-emerald-500" : ""}>In Transit</span>
                        <span className={step >= 4 ? "text-emerald-500" : ""}>Delivered</span>
                      </div>
                    </div>
                  )}

                  <p className="text-[11px] text-slate-500 italic">
                    My message: "{req.message}"
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
