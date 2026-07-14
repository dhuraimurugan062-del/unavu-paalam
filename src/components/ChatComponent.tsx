/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Send, MessageSquare, ShieldAlert, Check, CheckCheck, Smile } from 'lucide-react';
import { ChatMessage, FoodDonation, UserProfile, translations } from '../types';
import { playNotificationSound } from './NotificationCenter';

interface ChatComponentProps {
  messages: ChatMessage[];
  currentUser: UserProfile;
  activeDonations: FoodDonation[];
  onSendMessage: (donationId: string, text: string) => void;
  lang: 'en' | 'ta';
}

const CHAT_AUTO_REPLIES: {
  [role: string]: {
    en: string[];
    ta: string[];
  };
} = {
  DONOR: {
    en: [
      "The food is freshly prepared and hot! We have packed them in clean steel thermoboxes.",
      "The pickup address is correct. You can park in our main porch. The security guard knows about the donation.",
      "Sure, please verify using the collection PIN or QR code when you arrive.",
      "Thank you for helping us redistribute this food and prevent waste!"
    ],
    ta: [
      "உணவு புதியதாகவும் சூடாகவும் உள்ளது! நாங்கள் தூய்மையான பாத்திரங்களில் பேக் செய்துள்ளோம்.",
      "எடுக்கும் முகவரி சரியானது. நீங்கள் எங்களின் முக்கிய வாசலில் வாகனத்தை நிறுத்தலாம்.",
      "நிச்சயமாக, நீங்கள் வந்தவுடன் சேகரிப்பு PIN அல்லது QR குறியீட்டைப் பயன்படுத்தி சரிபார்க்கவும்.",
      "இந்த உணவை மறுவிநியோகம் செய்து உணவு வீணாவதைத் தடுக்க உதவியதற்கு நன்றி!"
    ]
  },
  RECEIVER: {
    en: [
      "We are extremely grateful for this donation! The children are very excited.",
      "Is the delivery volunteer on the way? We have our community kitchen helpers ready to receive.",
      "We have verified the delivery. Thank you so much for your generosity!",
      "The food looks absolutely delicious. May God bless you!"
    ],
    ta: [
      "இந்த உதவிக்கு நாங்கள் மிகவும் நன்றியுள்ளவர்களாக இருக்கிறோம்! குழந்தைகள் மிகவும் ஆவலுடன் காத்திருக்கிறார்கள்.",
      "விநியோக தன்னார்வலர் வருகிறாரா? உணவை வாங்க எங்களின் சமையலறை உதவியாளர்கள் தயாராக உள்ளனர்.",
      "நாங்கள் விநியோகத்தை சரிபார்த்துள்ளோம். உங்கள் பெருந்தன்மைக்கு மிக்க நன்றி!",
      "உணவு மிகவும் சுவையாக இருக்கிறது. கடவுள் உங்களை ஆசீர்வதிப்பாராக!"
    ]
  },
  VOLUNTEER: {
    en: [
      "I am on my way to the pickup location now. Should be there in 10 minutes.",
      "I have collected the food safely. It is warm and well-sealed. Heading to the NGO/shelter now.",
      "I have arrived at the delivery location. Delivering the containers to the supervisor.",
      "Glad to be a part of Unavu Paalam. Safe delivery completed!"
    ],
    ta: [
      "நான் இப்போது எடுக்கும் இடத்திற்குச் சென்று கொண்டிருக்கிறேன். 10 நிமிடங்களில் அங்கு இருப்பேன்.",
      "நான் உணவை பத்திரமாக சேகரித்துவிட்டேன். அது சூடாகவும் நன்றாக மூடப்பட்டும் உள்ளது. இப்போது தொண்டு நிறுவனத்திற்குச் செல்கிறேன்.",
      "நான் விநியோக இடத்திற்கு வந்துவிட்டேன். பாத்திரங்களை மேற்பார்வையாளரிடம் ஒப்படைக்கிறேன்.",
      "உணவு பாலத்தின் ஒரு பகுதியாக இருப்பதில் மகிழ்ச்சி. பாதுகாப்பான விநியோகம் முடிந்தது!"
    ]
  }
};

export default function ChatComponent({
  messages,
  currentUser,
  activeDonations,
  onSendMessage,
  lang
}: ChatComponentProps) {
  const t = translations[lang];
  const [selectedDonationId, setSelectedDonationId] = useState<string>('');
  const [textInput, setTextInput] = useState('');
  const [isTypingSim, setIsTypingSim] = useState(false);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  // Initialize selected chat with the first donation containing any message
  useEffect(() => {
    if (activeDonations.length > 0 && !selectedDonationId) {
      // Find donation with existing messages, or default to first active
      const withMsgs = activeDonations.find(d => messages.some(m => m.donationId === d.id));
      setSelectedDonationId(withMsgs ? withMsgs.id : activeDonations[0].id);
    }
  }, [activeDonations, messages, selectedDonationId]);

  // Scroll to bottom when messages or selected chat changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedDonationId, isTypingSim]);

  const activeChatDonation = activeDonations.find(d => d.id === selectedDonationId);
  const filteredMessages = messages.filter(m => m.donationId === selectedDonationId);

  const handleSend = () => {
    if (!textInput.trim() || !selectedDonationId) return;
    
    const text = textInput.trim();
    onSendMessage(selectedDonationId, text);
    setTextInput('');

    // Play instant low click sound
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.frequency.setValueAtTime(400, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.02, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.1);
    } catch (_) {}

    // Simulated auto-responder based on active chat partners
    setIsTypingSim(true);
    setTimeout(() => {
      setIsTypingSim(false);
      
      // Determine responder details
      let responderRole = 'DONOR';
      let responderName = activeChatDonation?.donorName || 'System Partner';
      
      if (currentUser.role === 'DONOR') {
        responderRole = activeChatDonation?.receiverId ? 'RECEIVER' : 'VOLUNTEER';
        responderName = activeChatDonation?.receiverName || activeChatDonation?.volunteerName || 'Unavu Partner';
      } else if (currentUser.role === 'RECEIVER') {
        responderRole = 'DONOR';
        responderName = activeChatDonation?.donorName || 'Donor Partner';
      } else if (currentUser.role === 'VOLUNTEER') {
        responderRole = Math.random() > 0.5 ? 'DONOR' : 'RECEIVER';
        responderName = responderRole === 'DONOR' ? (activeChatDonation?.donorName || 'Donor') : (activeChatDonation?.receiverName || 'NGO Shelter');
      }

      const replies = CHAT_AUTO_REPLIES[responderRole]?.[lang] || CHAT_AUTO_REPLIES.DONOR[lang];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];

      // Append reply
      onSendMessage(selectedDonationId, `[Auto] ${randomReply}`);
      
      // Play received message sound
      playNotificationSound();
    }, 2000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden min-h-[480px] shadow-sm">
      {/* Sidebar - Chats List */}
      <div className="md:col-span-1 border-r border-slate-100 dark:border-slate-800 flex flex-col bg-slate-50/50 dark:bg-slate-950/30">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800/80">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-500" />
            <span>Active Conversations</span>
          </h3>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {activeDonations.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">{t.emptyDonations}</p>
          ) : (
            activeDonations.map(don => {
              const lastMsg = messages.filter(m => m.donationId === don.id).slice(-1)[0];
              const isSelected = don.id === selectedDonationId;
              
              return (
                <button
                  key={don.id}
                  onClick={() => setSelectedDonationId(don.id)}
                  className={`w-full text-left p-3 rounded-xl transition flex flex-col gap-1 cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-500/10 border border-emerald-500/20 text-slate-900 dark:text-white'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="font-bold text-xs truncate max-w-[120px]">{don.name}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-slate-200/50 dark:bg-slate-800 font-medium">
                      {don.category}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium leading-none">
                    With: {currentUser.role === 'DONOR' ? (don.receiverName || 'NGO Partner') : don.donorName}
                  </span>
                  {lastMsg && (
                    <p className="text-[11px] text-slate-500 truncate mt-1 italic">
                      {lastMsg.text.replace('[Auto] ', '')}
                    </p>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="md:col-span-2 flex flex-col bg-white dark:bg-slate-900 h-[500px]">
        {activeChatDonation ? (
          <>
            {/* Active Header */}
            <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800/80 flex justify-between items-center">
              <div>
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100">
                  {activeChatDonation.name}
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Donor: {activeChatDonation.donorName} • Category: {activeChatDonation.category}
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-500/10">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                <span>Active Chat Connected</span>
              </div>
            </div>

            {/* Message Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/20 dark:bg-slate-950/10">
              {filteredMessages.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-xs text-slate-400">Send a message to start the secure redistribution dialogue.</p>
                </div>
              )}
              {filteredMessages.map(msg => {
                const isMine = msg.senderId === currentUser.id || (msg.senderRole === currentUser.role && !msg.text.startsWith('[Auto]'));
                const cleanText = msg.text.replace('[Auto] ', '');

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[75%] ${
                      isMine ? 'ml-auto items-end' : 'mr-auto items-start'
                    }`}
                  >
                    {/* Header line for sender */}
                    <span className="text-[9px] text-slate-400 font-medium mb-1 px-1">
                      {isMine ? 'You' : msg.senderName}
                    </span>
                    {/* Bubble */}
                    <div
                      className={`px-3 py-2.5 rounded-2xl text-xs leading-relaxed ${
                        isMine
                          ? 'bg-emerald-500 text-white rounded-tr-none shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none border border-slate-200/20'
                      }`}
                    >
                      {cleanText}
                    </div>
                    {/* Footer line */}
                    <div className="flex items-center gap-1 mt-1 px-1">
                      <span className="text-[9px] text-slate-400">
                        {new Date(msg.timestamp).toLocaleTimeString(lang === 'en' ? 'en-US' : 'ta-IN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {isMine && <CheckCheck className="w-3 h-3 text-emerald-500 shrink-0" />}
                    </div>
                  </div>
                );
              })}
              {isTypingSim && (
                <div className="flex items-center gap-1 px-2 text-slate-400 italic text-[11px] animate-pulse">
                  <span>Typing automated response...</span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input Bar */}
            <div className="p-3 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800/80 flex gap-2 items-center">
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={t.placeholderTypeMsg}
                className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-slate-100"
              />
              <button
                onClick={handleSend}
                disabled={!textInput.trim()}
                className="p-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition disabled:opacity-50 cursor-pointer shadow-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50/25 dark:bg-slate-950/5">
            <MessageSquare className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-2 animate-bounce" />
            <h4 className="font-bold text-slate-700 dark:text-slate-300 text-sm">Select a Conversation</h4>
            <p className="text-xs text-slate-400 max-w-[280px] mt-1">
              Select one of the ongoing food requests in your dashboard sidebar to coordinate collection and deliveries in real-time.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
