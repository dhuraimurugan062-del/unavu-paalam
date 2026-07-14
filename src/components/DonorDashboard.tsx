/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Check, X, ShieldAlert, Clock, Utensils, MapPin, Sparkles, HeartHandshake, Eye } from 'lucide-react';
import { FoodDonation, FoodRequest, FoodCategory, FoodType, UserProfile, translations } from '../types';
import MapSimulator from './MapSimulator';

interface DonorDashboardProps {
  donations: FoodDonation[];
  requests: FoodRequest[];
  currentUser: UserProfile;
  onAddDonation: (don: Omit<FoodDonation, 'id' | 'donorId' | 'donorName' | 'status'>) => void;
  onDeleteDonation: (id: string) => void;
  onUpdateRequestStatus: (requestId: string, status: 'Approved' | 'Rejected') => void;
  lang: 'en' | 'ta';
}

const DEFAULT_FOOD_IMAGES = [
  'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80', // Biryani
  'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80', // Bread/Bakery
  'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80', // Roti Curry
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80', // Salad
  'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80'  // Sweets
];

export default function DonorDashboard({
  donations,
  requests,
  currentUser,
  onAddDonation,
  onDeleteDonation,
  onUpdateRequestStatus,
  lang
}: DonorDashboardProps) {
  const t = translations[lang];
  const [showAddForm, setShowAddForm] = useState(false);

  // Form State
  const [foodName, setFoodName] = useState('');
  const [category, setCategory] = useState<FoodCategory>('Cooked Food');
  const [quantity, setQuantity] = useState('');
  const [servings, setServings] = useState<number>(10);
  const [foodType, setFoodType] = useState<FoodType>('Veg');
  const [cookedDate, setCookedDate] = useState(() => {
    const d = new Date();
    return d.toISOString().slice(0, 16);
  });
  const [expiryDate, setExpiryDate] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 6); // default 6 hours shelf life
    return d.toISOString().slice(0, 16);
  });
  const [pickupAddress, setPickupAddress] = useState(currentUser.businessType === 'Restaurant' ? '42 T-Nagar, Chennai' : 'Sree Krishna Sweets, Adyar, Chennai');
  const [lat, setLat] = useState(13.0418);
  const [lng, setLng] = useState(80.2337);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [selectedImage, setSelectedImage] = useState(DEFAULT_FOOD_IMAGES[0]);
  const [formError, setFormError] = useState('');

  const myDonations = donations.filter(d => d.donorId === currentUser.id);
  const myRequests = requests.filter(r => r.donorId === currentUser.id && r.status === 'Pending');

  const handleLocationSelect = (selectedLat: number, selectedLng: number, address: string) => {
    setLat(selectedLat);
    setLng(selectedLng);
    setPickupAddress(address);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!foodName || !quantity || servings <= 0 || !pickupAddress) {
      setFormError(lang === 'en' ? 'Please fill in all required fields.' : 'தேவையான அனைத்து விவரங்களையும் நிரப்பவும்.');
      return;
    }

    onAddDonation({
      name: foodName,
      category,
      quantity,
      servings,
      type: foodType,
      cookedTime: cookedDate,
      expiryTime: expiryDate,
      pickupAddress,
      lat,
      lng,
      image: selectedImage,
      specialInstructions
    });

    // Reset Form
    setFoodName('');
    setQuantity('');
    setServings(10);
    setSpecialInstructions('');
    setShowAddForm(false);
  };

  const getStatusColor = (status: FoodDonation['status']) => {
    switch (status) {
      case 'Available':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20';
      case 'Requested':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20';
      case 'Approved':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20';
      case 'PickedUp':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20';
      case 'Delivered':
        return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border border-slate-500/20';
      default:
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Overview stats bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">Total Active Listings</h3>
            <p className="text-4xl font-black text-emerald-600 dark:text-emerald-400 mt-1.5 italic">
              {myDonations.filter(d => d.status !== 'Delivered' && d.status !== 'Cancelled').length}
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 mt-4 text-[10px] text-slate-400">
            <span>Food available for claim</span>
            <Utensils className="w-4 h-4 text-emerald-500" />
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">Pending NGO Requests</h3>
            <p className="text-4xl font-black text-amber-600 dark:text-amber-400 mt-1.5 italic">
              {myRequests.length}
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 mt-4 text-[10px] text-slate-400">
            <span>Awaiting dispatch response</span>
            <HeartHandshake className="w-4 h-4 text-amber-500" />
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">Completed Donations</h3>
            <p className="text-4xl font-black text-purple-600 dark:text-purple-400 mt-1.5 italic">
              {myDonations.filter(d => d.status === 'Delivered').length}
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 mt-4 text-[10px] text-slate-400">
            <span>Safely delivered to shelters</span>
            <Check className="w-4 h-4 text-purple-500" />
          </div>
        </div>

      </div>

      {/* Form Trigger Header */}
      <div className="flex justify-between items-center bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-2xl shadow-sm">
        <div>
          <h3 className="font-extrabold text-sm text-slate-950 dark:text-white">{t.donorDashboard}</h3>
          <p className="text-[11px] text-slate-400">{currentUser.name} • {currentUser.businessType}</p>
        </div>
        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 transition text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-500/10 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addDonation}</span>
          </button>
        )}
      </div>

      {/* ADD DONATION MULTI-PANEL FORM WITH GPS MAP INTERACTION */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-5 animate-fade-in">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800/80">
            <h4 className="font-extrabold text-xs text-slate-950 dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{t.addDonation}</span>
            </h4>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-slate-400 hover:text-slate-500 font-medium cursor-pointer"
            >
              Cancel
            </button>
          </div>

          {formError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-bold rounded-xl text-center">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Left Inputs */}
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t.foodName} *</label>
                <input
                  type="text"
                  required
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  placeholder="e.g. Chicken Biryani / Fresh Bread Rolls"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t.category}</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as FoodCategory)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100"
                  >
                    <option value="Cooked Food">Cooked Food</option>
                    <option value="Bakery & Sweets">Bakery & Sweets</option>
                    <option value="Groceries">Groceries</option>
                    <option value="Fresh Produce">Fresh Produce</option>
                    <option value="Canned & Packaged">Canned & Packaged</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t.foodType}</label>
                  <select
                    value={foodType}
                    onChange={(e) => setFoodType(e.target.value as FoodType)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100"
                  >
                    <option value="Veg">{t.veg}</option>
                    <option value="Non-Veg">{t.nonVeg}</option>
                    <option value="Vegan">{t.vegan}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t.quantity} *</label>
                  <input
                    type="text"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="e.g. 15 kg or 40 Packets"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t.servings} *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={servings}
                    onChange={(e) => setServings(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t.cookedDate}</label>
                  <input
                    type="datetime-local"
                    value={cookedDate}
                    onChange={(e) => setCookedDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2 py-2 text-xs text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t.expiryDate}</label>
                  <input
                    type="datetime-local"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2 py-2 text-xs text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t.specialInstructions}</label>
                <textarea
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="Packaging details, allergies warning, gate code, etc."
                  rows={2}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100"
                />
              </div>

              {/* Food Image Selector Card */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Select Food Image</label>
                <div className="flex gap-2 overflow-x-auto py-1">
                  {DEFAULT_FOOD_IMAGES.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelectedImage(img)}
                      className={`relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border-2 cursor-pointer ${
                        selectedImage === img ? 'border-emerald-500' : 'border-transparent'
                      }`}
                    >
                      <img src={img} alt="Thumb" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right GPS / Address map selector */}
            <div className="space-y-3 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t.gpsLocation} (Interactive)</label>
                  <span className="text-[9px] text-amber-500 font-bold">Tap Chennai Map to drop GPS Pin</span>
                </div>
                {/* Map Simulator embedded directly in selection mode */}
                <MapSimulator
                  donations={[]}
                  activeTasks={[]}
                  interactiveMode="select"
                  selectedLat={lat}
                  selectedLng={lng}
                  onSelectLocation={handleLocationSelect}
                />
              </div>

              <div className="space-y-1 bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">{t.pickupAddress}</label>
                <div className="flex items-center gap-1.5 text-xs text-slate-800 dark:text-slate-200">
                  <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                  <span className="font-medium truncate">{pickupAddress}</span>
                </div>
                <div className="text-[9px] text-slate-400 mt-1 font-mono">
                  Coordinates: Lat {lat.toFixed(4)} / Lng {lng.toFixed(4)}
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-2xl cursor-pointer transition shadow-lg shadow-emerald-500/10"
              >
                {t.submitDonation}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* REQUESTS COORDINATION BLOCK */}
      {myRequests.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-extrabold text-xs text-slate-950 dark:text-white flex items-center gap-1.5">
            <HeartHandshake className="w-4 h-4 text-amber-500" />
            <span>Active Requests from verified NGOs ({myRequests.length})</span>
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myRequests.map(req => (
              <div key={req.id} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 to-amber-400"></div>
                <div className="flex justify-between items-start pt-1.5">
                  <div>
                    <h5 className="font-bold text-xs text-slate-950 dark:text-white">{req.receiverName}</h5>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold mt-1 inline-block">
                      NGO Requesting: {req.donationName}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {new Date(req.createdAt).toLocaleDateString(lang === 'en' ? 'en-US' : 'ta-IN')}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 italic leading-relaxed bg-slate-50/50 dark:bg-slate-950/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                  "{req.message}"
                </p>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => onUpdateRequestStatus(req.id, 'Rejected')}
                    className="px-3 py-1.5 border border-rose-200 hover:border-rose-300 text-rose-500 rounded-xl text-[10px] font-bold flex items-center gap-1 cursor-pointer transition"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                  <button
                    onClick={() => onUpdateRequestStatus(req.id, 'Approved')}
                    className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-black flex items-center gap-1 cursor-pointer transition shadow"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve Request</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MY ACTIVE DONATIONS LIST */}
      <div className="space-y-3">
        <h4 className="font-extrabold text-xs text-slate-950 dark:text-white flex items-center gap-1.5">
          <Utensils className="w-4 h-4 text-emerald-500" />
          <span>{t.activeDonations} ({myDonations.length})</span>
        </h4>

        {myDonations.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6">
            <Utensils className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-2 animate-bounce" />
            <p className="text-xs text-slate-400 font-semibold">{t.emptyDonations}</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="mt-3 px-4 py-2 bg-emerald-500 text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Post Donation Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {myDonations.map(don => (
              <div key={don.id} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between group">
                <div className="relative h-32 overflow-hidden bg-slate-100">
                  <img src={don.image} alt={don.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" referrerPolicy="no-referrer" />
                  <span className={`absolute top-2 right-2 text-[9px] font-extrabold px-2 py-0.5 rounded-full ${getStatusColor(don.status)}`}>
                    {don.status}
                  </span>
                  <span className="absolute bottom-2 left-2 text-[9px] font-bold bg-slate-950/80 text-white px-2 py-0.5 rounded-md backdrop-blur-sm">
                    {don.type}
                  </span>
                </div>
                
                <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <h5 className="font-extrabold text-xs text-slate-950 dark:text-white truncate max-w-[150px]">{don.name}</h5>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">{don.servings} Servings</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium">Qty: {don.quantity} • {don.category}</p>
                  </div>

                  <div className="space-y-1 pt-1.5 border-t border-slate-50 dark:border-slate-800/80">
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-600 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">Expires: {new Date(don.expiryTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-600 dark:text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span className="truncate">{don.pickupAddress}</span>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    {don.status === 'Available' && (
                      <button
                        onClick={() => onDeleteDonation(don.id)}
                        className="p-1.5 text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition cursor-pointer"
                        title="Delete Donation"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
