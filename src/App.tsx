/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  User,
  LogOut,
  Bell,
  MessageSquare,
  Compass,
  Sparkles,
  Award,
  Globe,
  Sun,
  Moon,
  ChevronDown,
  Building,
  Landmark,
  Bike,
  ShieldCheck,
  Heart,
  Leaf
} from 'lucide-react';

import {
  UserProfile,
  FoodDonation,
  FoodRequest,
  DeliveryTask,
  ChatMessage,
  NotificationItem,
  AnalyticsSummary,
  translations,
  mockProfiles,
  initialDonations,
  initialRequests,
  initialDeliveries,
  initialMessages,
  initialNotifications,
  initialAnalytics
} from './types';

import SplashOnboarding from './components/SplashOnboarding';
import Auth from './components/Auth';
import DonorDashboard from './components/DonorDashboard';
import ReceiverDashboard from './components/ReceiverDashboard';
import VolunteerDashboard from './components/VolunteerDashboard';
import AdminDashboard from './components/AdminDashboard';
import ChatComponent from './components/ChatComponent';
import NotificationCenter, { playNotificationSound } from './components/NotificationCenter';

// Static asset path from logo generator
const LOGO_ASSET_URL = "/src/assets/images/unavu_paalam_logo_1784006869170.jpg";

export default function App() {
  // Lang & Theme state
  const [lang, setLang] = useState<'en' | 'ta'>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Auth state
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('unavu_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    return !localStorage.getItem('unavu_onboarding_done');
  });

  // DB Collections State
  const [profiles, setProfiles] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem('unavu_profiles');
    return saved ? JSON.parse(saved) : mockProfiles;
  });
  const [donations, setDonations] = useState<FoodDonation[]>(() => {
    const saved = localStorage.getItem('unavu_donations');
    return saved ? JSON.parse(saved) : initialDonations;
  });
  const [requests, setRequests] = useState<FoodRequest[]>(() => {
    const saved = localStorage.getItem('unavu_requests');
    return saved ? JSON.parse(saved) : initialRequests;
  });
  const [deliveries, setDeliveries] = useState<DeliveryTask[]>(() => {
    const saved = localStorage.getItem('unavu_deliveries');
    return saved ? JSON.parse(saved) : initialDeliveries;
  });
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('unavu_messages');
    return saved ? JSON.parse(saved) : initialMessages;
  });
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('unavu_notifications');
    return saved ? JSON.parse(saved) : initialNotifications;
  });
  const [analytics, setAnalytics] = useState<AnalyticsSummary>(() => {
    const saved = localStorage.getItem('unavu_analytics');
    return saved ? JSON.parse(saved) : initialAnalytics;
  });

  // UI view state
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat' | 'notifications' | 'profile'>('dashboard');
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  // Synchronize collections to LocalStorage
  useEffect(() => {
    localStorage.setItem('unavu_profiles', JSON.stringify(profiles));
  }, [profiles]);

  useEffect(() => {
    localStorage.setItem('unavu_donations', JSON.stringify(donations));
  }, [donations]);

  useEffect(() => {
    localStorage.setItem('unavu_requests', JSON.stringify(requests));
  }, [requests]);

  useEffect(() => {
    localStorage.setItem('unavu_deliveries', JSON.stringify(deliveries));
  }, [deliveries]);

  useEffect(() => {
    localStorage.setItem('unavu_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('unavu_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('unavu_analytics', JSON.stringify(analytics));
  }, [analytics]);

  // Synchronize dark/light theme classes on DOM
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem('unavu_user', JSON.stringify(user));
    // Also save user to profiles list if new
    if (!profiles.some(p => p.id === user.id)) {
      setProfiles(prev => [...prev, user]);
    }
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('unavu_user');
  };

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    localStorage.setItem('unavu_onboarding_done', 'true');
  };

  // DONOR ACTIONS
  const handleAddDonation = (newDon: Omit<FoodDonation, 'id' | 'donorId' | 'donorName' | 'status'>) => {
    if (!currentUser) return;
    const donation: FoodDonation = {
      ...newDon,
      id: `don-${Date.now()}`,
      donorId: currentUser.id,
      donorName: currentUser.name,
      donorBusiness: currentUser.businessType,
      status: 'Available'
    };

    setDonations(prev => [donation, ...prev]);

    // Dispatch system notification
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'New Donation Posted',
      titleTa: 'புதிய உணவு பகிர்வு',
      body: `${currentUser.name} listed ${donation.name} (${donation.quantity}). Ready for NGO request.`,
      bodyTa: `${currentUser.name} - ${donation.name}ஐ பகிர்ந்துள்ளார். கோரத் தயாராக உள்ளது.`,
      type: 'donation',
      timestamp: new Date().toISOString(),
      read: false,
      actionId: donation.id
    };
    setNotifications(prev => [notif, ...prev]);
    playNotificationSound();

    // Increment admin analytics totals
    setAnalytics(prev => ({
      ...prev,
      totalDonations: prev.totalDonations + 1
    }));
  };

  const handleDeleteDonation = (id: string) => {
    setDonations(prev => prev.filter(d => d.id !== id));
  };

  const handleUpdateRequestStatus = (requestId: string, status: 'Approved' | 'Rejected') => {
    setRequests(prev => prev.map(req => {
      if (req.id === requestId) {
        // Update request
        const updated = { ...req, status };

        // If approved, update donation state as well
        if (status === 'Approved') {
          setDonations(donList => donList.map(don => {
            if (don.id === req.donationId) {
              // Create Delivery Task automatically for volunteers
              const task: DeliveryTask = {
                id: `task-${Date.now()}`,
                donationId: don.id,
                donationName: don.name,
                pickupAddress: don.pickupAddress,
                deliveryAddress: `${req.receiverName} Home, Chennai`,
                donorId: don.donorId,
                donorName: don.donorName,
                donorPhone: currentUser?.phone || '9876543210',
                receiverId: req.receiverId,
                receiverName: req.receiverName,
                receiverPhone: req.receiverPhone,
                volunteerId: '',
                volunteerName: '',
                status: 'Assigned',
                lat: don.lat,
                lng: don.lng,
                pickupLat: don.lat,
                pickupLng: don.lng,
                deliveryLat: 13.0063 + (Math.random() - 0.5) * 0.05, // random near offset
                deliveryLng: 80.2574 + (Math.random() - 0.5) * 0.05,
                updatedAt: new Date().toISOString()
              };
              setDeliveries(prevDel => [task, ...prevDel]);

              // Update donation to approved
              return {
                ...don,
                status: 'Approved',
                receiverId: req.receiverId,
                receiverName: req.receiverName
              };
            }
            return don;
          }));

          // Notify NGO Receiver
          const notif: NotificationItem = {
            id: `notif-${Date.now()}`,
            title: 'Request Approved!',
            titleTa: 'கோரிக்கை ஏற்கப்பட்டது!',
            body: `Your request for ${req.donationName} has been approved. Volunteer assignment dispatched.`,
            bodyTa: `${req.donationName} உணவுக்கான உங்களின் கோரிக்கை ஏற்கப்பட்டது. தன்னார்வலர் நியமிக்கப்படுகிறார்.`,
            type: 'request',
            timestamp: new Date().toISOString(),
            read: false,
            actionId: req.donationId
          };
          setNotifications(prevNot => [notif, ...prevNot]);
          playNotificationSound();
        }
        return updated;
      }
      return req;
    }));
  };

  // RECEIVER ACTIONS
  const handleRequestFood = (donationId: string, message: string) => {
    if (!currentUser) return;
    const targetDonation = donations.find(d => d.id === donationId);
    if (!targetDonation) return;

    const req: FoodRequest = {
      id: `req-${Date.now()}`,
      donationId,
      donationName: targetDonation.name,
      donorId: targetDonation.donorId,
      donorName: targetDonation.donorName,
      receiverId: currentUser.id,
      receiverName: currentUser.organizationName || currentUser.name,
      receiverPhone: currentUser.phone,
      status: 'Pending',
      message,
      createdAt: new Date().toISOString()
    };

    setRequests(prev => [req, ...prev]);

    // Update donation status to Requested
    setDonations(prev => prev.map(d => {
      if (d.id === donationId) {
        return {
          ...d,
          status: 'Requested',
          receiverId: currentUser.id,
          receiverName: currentUser.organizationName || currentUser.name
        };
      }
      return d;
    }));

    // Notify Donor
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'New Request Received',
      titleTa: 'புதிய கோரிக்கை பெறப்பட்டது',
      body: `${currentUser.organizationName || currentUser.name} requested your food: ${targetDonation.name}.`,
      bodyTa: `${currentUser.organizationName || currentUser.name} உங்கள் ${targetDonation.name} உணவை கோரியுள்ளார்.`,
      type: 'request',
      timestamp: new Date().toISOString(),
      read: false,
      actionId: donationId
    };
    setNotifications(prev => [notif, ...prev]);
    playNotificationSound();
  };

  // VOLUNTEER ACTIONS
  const handleAcceptTask = (donationId: string) => {
    if (!currentUser) return;
    
    setDeliveries(prev => prev.map(task => {
      if (task.donationId === donationId) {
        const updated = {
          ...task,
          volunteerId: currentUser.id,
          volunteerName: currentUser.name,
          updatedAt: new Date().toISOString()
        };

        // Update donation volunteer reference
        setDonations(prevDon => prevDon.map(d => {
          if (d.id === donationId) {
            return {
              ...d,
              volunteerId: currentUser.id,
              volunteerName: currentUser.name
            };
          }
          return d;
        }));

        // Dispatch volunteer accepted notification
        const notif: NotificationItem = {
          id: `notif-${Date.now()}`,
          title: 'Volunteer Dispatched',
          titleTa: 'தன்னார்வலர் புறப்பட்டார்',
          body: `${currentUser.name} accepted delivery task for ${task.donationName}.`,
          bodyTa: `${currentUser.name} - ${task.donationName} உணவுக்கான விநியோகத்தை ஏற்றுள்ளார்.`,
          type: 'delivery',
          timestamp: new Date().toISOString(),
          read: false,
          actionId: donationId
        };
        setNotifications(prevNot => [notif, ...prevNot]);
        playNotificationSound();

        return updated;
      }
      return task;
    }));
  };

  const handleUpdateTaskStatus = (taskId: string, status: DeliveryTask['status']) => {
    setDeliveries(prev => prev.map(task => {
      if (task.id === taskId) {
        const updated = {
          ...task,
          status,
          updatedAt: new Date().toISOString()
        };

        // Update corresponding donation state matching delivery
        setDonations(prevDon => prevDon.map(d => {
          if (d.id === task.donationId) {
            let donStatus: FoodDonation['status'] = 'Approved';
            if (status === 'PickedUp') donStatus = 'PickedUp';
            else if (status === 'Delivered') donStatus = 'Delivered';
            return { ...d, status: donStatus };
          }
          return d;
        }));

        // Notify other roles
        const actionText = status === 'PickedUp' ? 'collected food from donor' : status === 'OnTheWay' ? 'is in transit' : 'delivered food safely to receiver';
        const actionTextTa = status === 'PickedUp' ? 'வழங்குபவரிடம் உணவை சேகரித்தார்' : status === 'OnTheWay' ? 'வழியில் உள்ளார்' : 'உணவை NGOவிடம் ஒப்படைத்தார்';
        
        const notif: NotificationItem = {
          id: `notif-${Date.now()}`,
          title: `Delivery ${status}!`,
          titleTa: `விநியோகம்: ${status === 'PickedUp' ? 'சேகரிக்கப்பட்டது' : status === 'OnTheWay' ? 'வழியில் உள்ளது' : 'ஒப்படைக்கப்பட்டது'}`,
          body: `Volunteer ${task.volunteerName} ${actionText} for ${task.donationName}.`,
          bodyTa: `தன்னார்வலர் ${task.volunteerName} - ${task.donationName}க்கு ${actionTextTa}.`,
          type: 'delivery',
          timestamp: new Date().toISOString(),
          read: false,
          actionId: task.donationId
        };
        setNotifications(prevNot => [notif, ...prevNot]);
        playNotificationSound();

        // Increment impact scores on delivered
        if (status === 'Delivered') {
          // Increment volunteers profile stats
          setProfiles(prevProfiles => prevProfiles.map(p => {
            if (p.id === task.volunteerId) {
              return { ...p, completedTasks: p.completedTasks + 1 };
            }
            return p;
          }));

          setAnalytics(prev => ({
            ...prev,
            mealsSaved: prev.mealsSaved + 35,
            foodWasteReducedKg: prev.foodWasteReducedKg + 10,
            co2PreventedKg: prev.co2PreventedKg + 25
          }));
        }

        return updated;
      }
      return task;
    }));
  };

  // CHAT ACTIONS
  const handleSendMessage = (donationId: string, text: string) => {
    if (!currentUser) return;
    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      donationId,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      text,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, msg]);
  };

  // ADMIN ACTIONS
  const handleVerifyNgo = (id: string) => {
    setProfiles(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, verified: true };
      }
      return p;
    }));
  };

  const handleModerateDonation = (id: string) => {
    setDonations(prev => prev.filter(d => d.id !== id));
  };

  const handleBlockUser = (id: string) => {
    setProfiles(prev => prev.filter(p => p.id !== id));
  };

  // NOTIFICATION CLEANING
  const handleMarkRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleClearNotifications = () => {
    setNotifications([]);
  };

  const t = translations[lang];

  // If Onboarding Splash is required
  if (showOnboarding) {
    return <SplashOnboarding onComplete={handleOnboardingComplete} lang={lang} logoUrl={LOGO_ASSET_URL} />;
  }

  // If Not Authenticated yet
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-10 transition-colors duration-300">
        
        {/* Absolute header translation / theme toggles */}
        <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
          {/* Language Selector */}
          <button
            onClick={() => setLang(prev => prev === 'en' ? 'ta' : 'en')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300 shadow-sm cursor-pointer hover:bg-slate-100 font-bold"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-500 animate-spin-slow" />
            <span>{lang === 'en' ? 'தமிழ்' : 'English'}</span>
          </button>
          
          {/* Theme Selector */}
          <button
            onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
            className="p-2 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 shadow-sm cursor-pointer hover:bg-slate-100"
          >
            {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
          </button>
        </div>

        <Auth onLoginSuccess={handleLoginSuccess} lang={lang} logoUrl={LOGO_ASSET_URL} />
      </div>
    );
  }

  // Gather conversations count
  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  // Render proper role dashboard
  const renderDashboard = () => {
    switch (currentUser.role) {
      case 'DONOR':
        return (
          <DonorDashboard
            donations={donations}
            requests={requests}
            currentUser={currentUser}
            onAddDonation={handleAddDonation}
            onDeleteDonation={handleDeleteDonation}
            onUpdateRequestStatus={handleUpdateRequestStatus}
            lang={lang}
          />
        );
      case 'RECEIVER':
        return (
          <ReceiverDashboard
            donations={donations}
            requests={requests}
            currentUser={currentUser}
            onRequestFood={handleRequestFood}
            lang={lang}
            onNavigateToChat={() => setActiveTab('chat')}
          />
        );
      case 'VOLUNTEER':
        return (
          <VolunteerDashboard
            donations={donations}
            activeTasks={deliveries}
            currentUser={currentUser}
            onAcceptTask={handleAcceptTask}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            lang={lang}
          />
        );
      case 'ADMIN':
        return (
          <AdminDashboard
            donations={donations}
            profiles={profiles}
            analytics={analytics}
            onVerifyNgo={handleVerifyNgo}
            onModerateDonation={handleModerateDonation}
            onBlockUser={handleBlockUser}
            lang={lang}
          />
        );
      default:
        return null;
    }
  };

  const getRoleIcon = (role: UserProfile['role']) => {
    switch (role) {
      case 'DONOR': return <Building className="w-3.5 h-3.5" />;
      case 'RECEIVER': return <Landmark className="w-3.5 h-3.5" />;
      case 'VOLUNTEER': return <Bike className="w-3.5 h-3.5" />;
      default: return <ShieldCheck className="w-3.5 h-3.5" />;
    }
  };

  // Get active chat donations (donations that are approved/claimed or requested in order to support chat)
  const myChatDonations = donations.filter(d => {
    if (currentUser.role === 'DONOR') return d.donorId === currentUser.id && d.status !== 'Available';
    if (currentUser.role === 'RECEIVER') return d.receiverId === currentUser.id && d.status !== 'Available';
    if (currentUser.role === 'VOLUNTEER') return d.volunteerId === currentUser.id;
    return true; // Admin sees all
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col justify-between transition-colors duration-300">
      
      {/* HEADER HUD */}
      <header className="sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800/80 z-40 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          
          {/* Logo Name */}
          <div className="flex items-center gap-2.5">
            <img
              src={LOGO_ASSET_URL}
              alt="Unavu Paalam"
              className="w-10 h-10 rounded-xl object-cover shadow-sm border border-slate-100"
              referrerPolicy="no-referrer"
            />
            <div className="flex flex-col">
              <h1 className="text-sm font-extrabold bg-gradient-to-r from-emerald-600 to-emerald-500 bg-clip-text text-transparent leading-none">
                {t.appName}
              </h1>
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">{t.tagline}</span>
            </div>
          </div>

          {/* Quick HUD Switches & Options */}
          <div className="flex items-center gap-3">
            
            {/* Quick Sandbox Role Switcher */}
            <div className="relative group">
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-[10px] font-bold text-slate-700 dark:text-slate-300 shadow-sm cursor-pointer hover:bg-slate-100">
                {getRoleIcon(currentUser.role)}
                <span className="truncate max-w-[100px]">{currentUser.name}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
              {/* Quick bypass dropdown */}
              <div className="absolute right-0 top-full mt-1.5 w-48 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-1.5 shadow-2xl hidden group-hover:block z-50">
                <span className="block text-[9px] text-slate-400 font-bold uppercase px-2 py-1">Sandbox Role Swap</span>
                {mockProfiles.map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setCurrentUser(p);
                      localStorage.setItem('unavu_user', JSON.stringify(p));
                      setActiveTab('dashboard');
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer block ${
                      currentUser.id === p.id 
                        ? 'bg-emerald-500/10 text-emerald-500' 
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-950'
                    }`}
                  >
                    {p.avatar} {p.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Language Selector */}
            <button
              onClick={() => setLang(prev => prev === 'en' ? 'ta' : 'en')}
              className="flex items-center gap-1 px-2 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 text-[10px] text-slate-700 dark:text-slate-300 shadow-sm cursor-pointer hover:bg-slate-100 font-extrabold bg-white dark:bg-slate-900"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-500" />
              <span>{lang === 'en' ? 'தமிழ்' : 'EN'}</span>
            </button>

            {/* Theme Selector */}
            <button
              onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
              className="p-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 shadow-sm cursor-pointer hover:bg-slate-100"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
            </button>

            {/* Notification Bell toggle */}
            <button
              onClick={() => setShowNotifMenu(!showNotifMenu)}
              className="p-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 shadow-sm cursor-pointer hover:bg-slate-100 relative"
            >
              <Bell className="w-3.5 h-3.5" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[8px] font-black flex items-center justify-center animate-bounce">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

          </div>

        </div>
      </header>

      {/* FLOATING SYSTEM NOTIFICATION DRAWER POPUP */}
      {showNotifMenu && (
        <div className="absolute top-16 right-4 w-80 md:w-96 z-50 animate-fade-in shadow-2xl">
          <NotificationCenter
            notifications={notifications}
            lang={lang}
            onMarkRead={handleMarkRead}
            onClearAll={handleClearNotifications}
            onClose={() => setShowNotifMenu(false)}
          />
        </div>
      )}

      {/* MAIN LAYOUT WRAPPER */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 space-y-6">

        {/* Dynamic Navigation HUD Tab Buttons */}
        <nav className="flex gap-1 border-b border-slate-200 dark:border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 text-xs font-bold transition relative cursor-pointer ${
              activeTab === 'dashboard' 
                ? 'text-emerald-500 border-b-2 border-emerald-500' 
                : 'text-slate-400 hover:text-slate-500'
            }`}
          >
            Oversight Dashboard
          </button>
          
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 text-xs font-bold transition relative cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'chat' 
                ? 'text-emerald-500 border-b-2 border-emerald-500' 
                : 'text-slate-400 hover:text-slate-500'
            }`}
          >
            <span>Real-time Chat Dialogue</span>
            {myChatDonations.length > 0 && (
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 text-xs font-bold transition relative cursor-pointer ${
              activeTab === 'profile' 
                ? 'text-emerald-500 border-b-2 border-emerald-500' 
                : 'text-slate-400 hover:text-slate-500'
            }`}
          >
            User Profile
          </button>
        </nav>

        {/* Tab content renderer */}
        {activeTab === 'dashboard' ? (
          renderDashboard()
        ) : activeTab === 'chat' ? (
          <ChatComponent
            messages={messages}
            currentUser={currentUser}
            activeDonations={myChatDonations}
            onSendMessage={handleSendMessage}
            lang={lang}
          />
        ) : (
          /* PROFILE DETAILS SCREEN */
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 md:p-8 max-w-xl mx-auto shadow-sm space-y-6">
            <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
              <span className="text-4xl p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800">{currentUser.avatar}</span>
              <div>
                <span className="text-[10px] font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  {currentUser.role}
                </span>
                <h3 className="text-base font-black text-slate-950 dark:text-white mt-1">{currentUser.name}</h3>
                <p className="text-xs text-slate-400">{currentUser.email}</p>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-400">Profile Parameters</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Mobile Contact</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{currentUser.phone}</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">App Rating Score</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">⭐ {currentUser.rating}</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Verification State</span>
                  <span className="text-xs font-bold text-emerald-500 flex items-center gap-1 mt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Verified Citizen</span>
                  </span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Completed Tasks</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{currentUser.completedTasks} deliveries</span>
                </div>
              </div>

              {currentUser.organizationName && (
                <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Charity/Shelter Trust organization</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{currentUser.organizationName}</span>
                </div>
              )}

              {currentUser.businessType && (
                <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Donor Business Categorization</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{currentUser.businessType}</span>
                </div>
              )}
            </div>

            <button
              onClick={handleLogout}
              className="w-full bg-rose-500 hover:bg-rose-600 transition text-white py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-rose-500/10"
            >
              <LogOut className="w-4 h-4" />
              <span>{t.logout}</span>
            </button>
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="py-6 border-t border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-slate-950/60 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-center">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-bold">© 2026 Unavu Paalam Trust. Chennai Food Bridge.</span>
          </div>
          <div className="flex gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            <span className="text-emerald-500 flex items-center gap-1">
              <Leaf className="w-3 h-3" />
              <span>Zero-Waste Chennai</span>
            </span>
            <span>Privacy Standards</span>
            <span>Logistics Rules</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
