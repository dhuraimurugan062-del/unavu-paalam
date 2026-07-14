/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Bell, Check, Trash2, ShieldAlert, Sparkles, MessageSquare, Truck, Heart } from 'lucide-react';
import { NotificationItem, translations } from '../types';

interface NotificationCenterProps {
  notifications: NotificationItem[];
  lang: 'en' | 'ta';
  onMarkRead: (id: string) => void;
  onClearAll: () => void;
  onClose?: () => void;
}

// Utility to play synthetic pleasant audio chime on new notification
export const playNotificationSound = () => {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    // Sweet musical chime chords: C5 (523.25Hz) and E5 (659.25Hz)
    osc1.frequency.setValueAtTime(523.25, audioCtx.currentTime);
    osc1.type = 'sine';
    osc2.frequency.setValueAtTime(659.25, audioCtx.currentTime);
    osc2.type = 'sine';

    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
    // Exponential decay
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);

    osc1.start(audioCtx.currentTime);
    osc2.start(audioCtx.currentTime);
    osc1.stop(audioCtx.currentTime + 0.5);
    osc2.stop(audioCtx.currentTime + 0.5);
  } catch (e) {
    // Audio Context might be blocked before user interaction, which is fine
  }
};

export default function NotificationCenter({
  notifications,
  lang,
  onMarkRead,
  onClearAll,
  onClose
}: NotificationCenterProps) {
  const t = translations[lang];

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'donation':
        return <Heart className="w-5 h-5 text-emerald-500" />;
      case 'request':
        return <Sparkles className="w-5 h-5 text-amber-500" />;
      case 'delivery':
        return <Truck className="w-5 h-5 text-orange-500" />;
      case 'chat':
        return <MessageSquare className="w-5 h-5 text-blue-500" />;
      default:
        return <Bell className="w-5 h-5 text-slate-500" />;
    }
  };

  const getRelativeTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const diffMs = Date.now() - date.getTime();
      const diffMin = Math.floor(diffMs / 60000);
      
      if (diffMin < 1) return lang === 'en' ? 'Just now' : 'இப்போதே';
      if (diffMin < 60) return lang === 'en' ? `${diffMin}m ago` : `${diffMin} நிமிடங்களுக்கு முன்`;
      
      const diffHrs = Math.floor(diffMin / 60);
      if (diffHrs < 24) return lang === 'en' ? `${diffHrs}h ago` : `${diffHrs} மணிநேரத்திற்கு முன்`;
      
      return date.toLocaleDateString(lang === 'en' ? 'en-US' : 'ta-IN', { month: 'short', day: 'numeric' });
    } catch (e) {
      return '';
    }
  };

  return (
    <div className="flex flex-col h-full max-h-[550px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="flex justify-between items-center px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Bell className="w-4 h-4 text-slate-700 dark:text-slate-300" />
            {notifications.some(n => !n.read) && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full"></span>
            )}
          </div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">
            {t.notifications}
          </h3>
        </div>
        <div className="flex items-center gap-3">
          {notifications.length > 0 && (
            <button
              onClick={onClearAll}
              className="text-xs text-rose-500 hover:text-rose-600 transition flex items-center gap-1 font-medium cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="text-xs text-slate-400 hover:text-slate-500 transition cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Body List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 p-2 space-y-1">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800/60 flex items-center justify-center mb-2">
              <Bell className="w-5 h-5 text-slate-400" />
            </div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.emptyNotifications}
            </p>
          </div>
        ) : (
          notifications.map(notif => (
            <div
              key={notif.id}
              className={`flex items-start gap-3 p-3 rounded-xl transition ${
                notif.read
                  ? 'bg-transparent hover:bg-slate-50/50 dark:hover:bg-slate-800/20'
                  : 'bg-emerald-500/5 hover:bg-emerald-500/10 dark:bg-emerald-400/5 dark:hover:bg-emerald-400/10'
              }`}
            >
              {/* Left icon wrapper */}
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950 shrink-0 border border-slate-100 dark:border-slate-800">
                {getIcon(notif.type)}
              </div>

              {/* Main Text Content */}
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2 mb-1">
                  <h4 className={`text-xs font-bold leading-tight truncate ${
                    notif.read ? 'text-slate-800 dark:text-slate-200' : 'text-slate-900 dark:text-white'
                  }`}>
                    {lang === 'en' ? notif.title : notif.titleTa}
                  </h4>
                  <span className="text-[10px] text-slate-400 font-medium shrink-0">
                    {getRelativeTime(notif.timestamp)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-normal">
                  {lang === 'en' ? notif.body : notif.bodyTa}
                </p>
              </div>

              {/* Action Circle */}
              {!notif.read && (
                <button
                  onClick={() => onMarkRead(notif.id)}
                  title="Mark read"
                  className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center hover:bg-emerald-200 dark:hover:bg-emerald-900/60 transition cursor-pointer self-center shrink-0"
                >
                  <Check className="w-3 h-3" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
