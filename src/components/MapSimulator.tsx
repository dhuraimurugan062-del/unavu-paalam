/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Compass, Plus, Sparkles, Building, Home, CheckCircle2 } from 'lucide-react';
import { FoodDonation, DeliveryTask } from '../types';

interface MapSimulatorProps {
  donations: FoodDonation[];
  activeTasks: DeliveryTask[];
  onSelectLocation?: (lat: number, lng: number, address: string) => void;
  interactiveMode?: 'view' | 'select';
  selectedLat?: number;
  selectedLng?: number;
  onDonationClick?: (donation: FoodDonation) => void;
}

// Bounding box for Chennai central areas
const CHENNAI_BOUNDS = {
  minLat: 12.98,
  maxLat: 13.08,
  minLng: 80.20,
  maxLng: 80.29
};

// Map streets and landmarks for Chennai simulator
const LANDMARKS = [
  { name: 'Marina Beach Coastline', type: 'coast', path: 'M 88,0 L 90,40 L 89,70 L 92,100' },
  { name: 'Adyar River', type: 'river', path: 'M 0,78 Q 30,82 50,75 T 90,65' },
  { name: 'Anna Salai (Mount Road)', type: 'road', path: 'M 10,10 L 40,50 L 70,85' },
  { name: 'Nungambakkam High Rd', type: 'road', path: 'M 10,35 L 85,35' },
  { name: 'Sardar Patel Road', type: 'road', path: 'M 20,80 L 85,80' },
  { name: 'Guindy National Park', type: 'park', x: 30, y: 88, w: 20, h: 10 },
  { name: 'Semmozhi Poonga', type: 'park', x: 45, y: 40, w: 10, h: 8 },
];

export default function MapSimulator({
  donations,
  activeTasks,
  onSelectLocation,
  interactiveMode = 'view',
  selectedLat,
  selectedLng,
  onDonationClick
}: MapSimulatorProps) {
  const [hoveredItem, setHoveredItem] = useState<{ name: string; info: string; x: number; y: number } | null>(null);

  // Helper to translate Lat/Lng to percentages (0-100)
  const getCoords = (lat: number, lng: number) => {
    const latDiff = CHENNAI_BOUNDS.maxLat - CHENNAI_BOUNDS.minLat;
    const lngDiff = CHENNAI_BOUNDS.maxLng - CHENNAI_BOUNDS.minLng;
    
    // Clamp to bounds
    const clampedLat = Math.max(CHENNAI_BOUNDS.minLat, Math.min(CHENNAI_BOUNDS.maxLat, lat));
    const clampedLng = Math.max(CHENNAI_BOUNDS.minLng, Math.min(CHENNAI_BOUNDS.maxLng, lng));

    const x = ((clampedLng - CHENNAI_BOUNDS.minLng) / lngDiff) * 100;
    // Y screen goes down, Lat goes up
    const y = 100 - ((clampedLat - CHENNAI_BOUNDS.minLat) / latDiff) * 100;
    
    return { x, y };
  };

  // Translate click on map back to lat/lng
  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (interactiveMode !== 'select' || !onSelectLocation) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    const pctX = (clickX / rect.width) * 100;
    const pctY = (clickY / rect.height) * 100;
    
    const latDiff = CHENNAI_BOUNDS.maxLat - CHENNAI_BOUNDS.minLat;
    const lngDiff = CHENNAI_BOUNDS.maxLng - CHENNAI_BOUNDS.minLng;
    
    const lng = CHENNAI_BOUNDS.minLng + (pctX / 100) * lngDiff;
    const lat = CHENNAI_BOUNDS.minLat + ((100 - pctY) / 100) * latDiff;
    
    // Reverse geocode simple simulation
    let area = "Chennai Central Zone";
    if (lat > 13.05) area = "Nungambakkam Area";
    else if (lat < 13.01 && lng > 80.24) area = "Adyar Sector 3";
    else if (lat < 13.01 && lng <= 80.24) area = "Guindy/Sardar Patel Rd";
    else if (lng > 80.25) area = "Mylapore Heritage Ring";
    else area = "T-Nagar Commercial Hub";

    onSelectLocation(
      parseFloat(lat.toFixed(4)),
      parseFloat(lng.toFixed(4)),
      `G-Block, ${area}, Chennai`
    );
  };

  // Volunteer animated coordinates
  const [volCoords, setVolCoords] = useState<{ [taskId: string]: { x: number; y: number } }>({});

  useEffect(() => {
    const interval = setInterval(() => {
      setVolCoords(prev => {
        const next: { [taskId: string]: { x: number; y: number } } = {};
        
        activeTasks.forEach(task => {
          const donorPos = getCoords(task.pickupLat, task.pickupLng);
          const receiverPos = getCoords(task.deliveryLat, task.deliveryLng);
          
          if (task.status === 'PickedUp') {
            // Animating towards donor
            next[task.id] = donorPos;
          } else if (task.status === 'OnTheWay') {
            // Simulating movement along path (oscillator)
            const time = (Date.now() / 4000) % 1;
            next[task.id] = {
              x: donorPos.x + (receiverPos.x - donorPos.x) * time,
              y: donorPos.y + (receiverPos.y - donorPos.y) * time
            };
          } else if (task.status === 'Delivered') {
            next[task.id] = receiverPos;
          } else {
            next[task.id] = donorPos;
          }
        });
        
        return next;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [activeTasks]);

  const selectedPoint = selectedLat && selectedLng ? getCoords(selectedLat, selectedLng) : null;

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 aspect-video shadow-inner">
      {/* HUD Header */}
      <div className="absolute top-3 left-3 right-3 flex justify-between items-center z-10 pointer-events-none">
        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-200/50 dark:border-slate-800/50 text-xs font-semibold flex items-center gap-1.5 shadow-md pointer-events-auto text-slate-800 dark:text-slate-100">
          <Compass className="w-3.5 h-3.5 text-emerald-500 animate-spin-slow" />
          <span>Unavu Map Engine v2.1</span>
        </div>
        {interactiveMode === 'select' && (
          <div className="bg-amber-500 text-white px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 shadow-md animate-pulse">
            <Plus className="w-3.5 h-3.5" />
            <span>Click map to place GPS Marker</span>
          </div>
        )}
      </div>

      {/* SVG Map Canvas */}
      <svg
        className="w-full h-full cursor-crosshair select-none"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        onClick={handleMapClick}
      >
        {/* Oceans/Coast Water */}
        <rect x="0" y="0" width="100" height="100" className="fill-emerald-50/10 dark:fill-emerald-950/5" />
        <path d="M 88,0 L 90,40 L 89,70 L 92,100 L 100,100 L 100,0 Z" className="fill-blue-100/40 dark:fill-blue-950/20" />
        
        {/* River */}
        <path
          d="M -5,78 Q 30,82 50,75 T 92,65"
          fill="none"
          strokeWidth="3"
          className="stroke-blue-200/50 dark:stroke-blue-900/30"
        />

        {/* Parks */}
        {LANDMARKS.filter(l => l.type === 'park').map((park, i) => (
          <rect
            key={i}
            x={park.x}
            y={park.y}
            width={park.w}
            height={park.h}
            rx="2"
            className="fill-emerald-100/40 dark:fill-emerald-900/10 stroke-emerald-200/30 dark:stroke-emerald-800/10"
            strokeWidth="0.5"
          />
        ))}

        {/* Roads Grid */}
        {LANDMARKS.filter(l => l.type === 'road').map((road, i) => (
          <path
            key={i}
            d={road.path}
            fill="none"
            strokeWidth="1.5"
            className="stroke-white/80 dark:stroke-slate-800/50"
          />
        ))}

        {/* Chennai Metro grid lines mock */}
        <line x1="15" y1="0" x2="15" y2="100" strokeWidth="0.1" className="stroke-slate-300/30 dark:stroke-slate-800/30" strokeDasharray="2,2" />
        <line x1="35" y1="0" x2="35" y2="100" strokeWidth="0.1" className="stroke-slate-300/30 dark:stroke-slate-800/30" strokeDasharray="2,2" />
        <line x1="55" y1="0" x2="55" y2="100" strokeWidth="0.1" className="stroke-slate-300/30 dark:stroke-slate-800/30" strokeDasharray="2,2" />
        <line x1="75" y1="0" x2="75" y2="100" strokeWidth="0.1" className="stroke-slate-300/30 dark:stroke-slate-800/30" strokeDasharray="2,2" />
        <line x1="0" y1="25" x2="100" y2="25" strokeWidth="0.1" className="stroke-slate-300/30 dark:stroke-slate-800/30" strokeDasharray="2,2" />
        <line x1="0" y1="50" x2="100" y2="50" strokeWidth="0.1" className="stroke-slate-300/30 dark:stroke-slate-800/30" strokeDasharray="2,2" />
        <line x1="0" y1="75" x2="100" y2="75" strokeWidth="0.1" className="stroke-slate-300/30 dark:stroke-slate-800/30" strokeDasharray="2,2" />

        {/* Landmark Text labels */}
        <text x="91" y="20" fontSize="2" className="fill-blue-500/60 dark:fill-blue-400/30 font-semibold" transform="rotate(90,91,20)">Bay of Bengal</text>
        <text x="35" y="93" fontSize="1.8" className="fill-emerald-600/50 dark:fill-emerald-400/20 font-medium">Guindy Park</text>
        <text x="3" y="32" fontSize="1.8" className="fill-slate-400/60 dark:fill-slate-500/30" transform="rotate(-5, 10, 32)">Nungambakkam Rd</text>
        <text x="32" y="22" fontSize="2.2" className="fill-slate-400/70 dark:fill-slate-500/30 font-bold">T-NAGAR</text>
        <text x="65" y="55" fontSize="2.2" className="fill-slate-400/70 dark:fill-slate-500/30 font-bold">MYLAPORE</text>
        <text x="60" y="85" fontSize="2.2" className="fill-slate-400/70 dark:fill-slate-500/30 font-bold">ADYAR</text>

        {/* Selected custom listing GPS coordinate point */}
        {selectedPoint && (
          <g>
            <circle cx={selectedPoint.x} cy={selectedPoint.y} r="3" className="fill-amber-500/30 animate-ping" />
            <circle cx={selectedPoint.x} cy={selectedPoint.y} r="1.5" className="fill-amber-500 stroke-white" strokeWidth="0.5" />
          </g>
        )}

        {/* ACTIVE TASK ROUTES: Draws animated dash lines from Donor -> Volunteer -> Receiver */}
        {activeTasks.map(task => {
          const donorPos = getCoords(task.pickupLat, task.pickupLng);
          const receiverPos = getCoords(task.deliveryLat, task.deliveryLng);
          const currentVolPos = volCoords[task.id] || donorPos;

          return (
            <g key={`route-${task.id}`}>
              {/* Main routing link */}
              <line
                x1={donorPos.x}
                y1={donorPos.y}
                x2={receiverPos.x}
                y2={receiverPos.y}
                className="stroke-emerald-500/40 dark:stroke-emerald-400/20"
                strokeWidth="0.8"
                strokeDasharray="1.5,1.5"
              />
              {/* Highlight active segment to volunteer */}
              {task.status === 'OnTheWay' && (
                <line
                  x1={donorPos.x}
                  y1={donorPos.y}
                  x2={currentVolPos.x}
                  y2={currentVolPos.y}
                  className="stroke-orange-500/70 dark:stroke-orange-400/40"
                  strokeWidth="1"
                  strokeDasharray="1,1"
                />
              )}
            </g>
          );
        })}

        {/* DONATION PINS */}
        {donations.map(don => {
          if (don.status === 'Delivered' || don.status === 'Cancelled') return null;
          
          const pos = getCoords(don.lat, don.lng);
          const isRequested = don.status === 'Requested' || don.status === 'Approved';
          
          return (
            <g
              key={don.id}
              className="cursor-pointer group"
              onClick={(e) => {
                e.stopPropagation();
                if (onDonationClick) onDonationClick(don);
              }}
              onMouseEnter={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setHoveredItem({
                  name: don.name,
                  info: `${don.quantity} (${don.servings} Servings) - ${don.donorName}`,
                  x: pos.x,
                  y: pos.y
                });
              }}
              onMouseLeave={() => setHoveredItem(null)}
            >
              <circle
                cx={pos.x}
                cy={pos.y}
                r={isRequested ? "2.5" : "3"}
                className={`${
                  isRequested 
                    ? 'fill-orange-500/30' 
                    : 'fill-emerald-500/30 animate-pulse'
                }`}
              />
              <circle
                cx={pos.x}
                cy={pos.y}
                r="1"
                className={`${isRequested ? 'fill-orange-500' : 'fill-emerald-500'} stroke-white`}
                strokeWidth="0.3"
              />
              {/* Mini pin representation */}
              <path
                d={`M ${pos.x},${pos.y} L ${pos.x},${pos.y - 1.5}`}
                className={`${isRequested ? 'stroke-orange-500' : 'stroke-emerald-500'}`}
                strokeWidth="0.4"
              />
            </g>
          );
        })}

        {/* ACTIVE VOLUNTEERS MOTORBIKES */}
        {activeTasks.map(task => {
          const currentPos = volCoords[task.id];
          if (!currentPos || task.status === 'Delivered') return null;

          return (
            <g
              key={`vol-pin-${task.id}`}
              className="cursor-pointer"
              onMouseEnter={() => {
                setHoveredItem({
                  name: `${task.volunteerName} (${task.status})`,
                  info: `Delivering: ${task.donationName} to ${task.receiverName}`,
                  x: currentPos.x,
                  y: currentPos.y
                });
              }}
              onMouseLeave={() => setHoveredItem(null)}
            >
              {/* Radar ring */}
              <circle cx={currentPos.x} cy={currentPos.y} r="2.5" className="fill-orange-400/20 animate-ping" />
              {/* Bike locator pin */}
              <circle cx={currentPos.x} cy={currentPos.y} r="1" className="fill-orange-600 stroke-white" strokeWidth="0.3" />
            </g>
          );
        })}
      </svg>

      {/* Hover Info HUD Popup */}
      {hoveredItem && (
        <div
          style={{
            left: `${Math.min(80, Math.max(5, hoveredItem.x))}%`,
            top: `${Math.min(85, Math.max(10, hoveredItem.y - 15))}%`
          }}
          className="absolute bg-slate-900/95 text-white backdrop-blur px-3 py-2 rounded-xl text-xs border border-slate-700/50 shadow-xl pointer-events-none flex flex-col gap-0.5 max-w-[220px]"
        >
          <span className="font-bold text-emerald-400 truncate">{hoveredItem.name}</span>
          <span className="text-slate-300 text-[10px] leading-tight">{hoveredItem.info}</span>
        </div>
      )}

      {/* Map Legend */}
      <div className="absolute bottom-3 left-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-200/50 dark:border-slate-800/50 text-[10px] text-slate-700 dark:text-slate-300 shadow-md flex gap-4">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white inline-block"></span>
          <span className="font-medium">Surplus Food Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-500 border border-white inline-block"></span>
          <span className="font-medium">Requested/Approved</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-600 border border-white inline-block animate-pulse"></span>
          <span className="font-medium">Volunteer Live Tracker</span>
        </div>
      </div>
    </div>
  );
}
