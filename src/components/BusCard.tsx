import React from 'react';
import { Bus as BusIcon, Clock, ArrowRight, Shield, MapPin, Sparkles } from 'lucide-react';
import { Bus } from '../types';

interface BusCardProps {
  key?: string;
  bus: Bus;
  onSelect: (bus: Bus) => void;
  availableSeatsCount: number;
}

export default function BusCard({ bus, onSelect, availableSeatsCount }: BusCardProps) {
  return (
    <div className="backdrop-blur-md bg-white/5 rounded-3xl border border-white/10 hover:border-gold-400 transition-all duration-300 shadow-xl hover:shadow-2xl overflow-hidden flex flex-col md:flex-row items-stretch text-white">
      
      {/* Bus Graphic Banner */}
      <div className="w-full md:w-64 shrink-0 relative bg-white/5 overflow-hidden min-h-[160px]">
        <img 
          src={bus.image} 
          alt={bus.name} 
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-sm text-gold-400 text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full flex items-center space-x-1">
          <Sparkles className="h-3 w-3 text-gold-400" />
          <span>{bus.type}</span>
        </div>
      </div>

      {/* Main Bus Details */}
      <div className="flex-1 p-6 flex flex-col justify-between">
        <div>
          {/* Header info */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-white tracking-tight">
                {bus.name}
              </h3>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">{bus.number}</p>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-bold px-2.5 py-1 rounded-full border border-emerald-500/20 flex items-center space-x-1">
                <Shield className="h-3 w-3" />
                <span>GPS Tracked</span>
              </span>
            </div>
          </div>

          {/* Time & Duration row */}
          <div className="grid grid-cols-3 gap-2 items-center bg-white/5 p-3 rounded-2xl border border-white/5 mb-4">
            <div className="text-left">
              <span className="block font-sans text-sm font-bold text-white">{bus.departureTime}</span>
              <span className="block text-[10px] text-gray-400 font-semibold tracking-wider uppercase">{bus.from}</span>
            </div>
            
            <div className="flex flex-col items-center justify-center relative">
              <span className="text-[10px] font-bold text-gray-400 flex items-center space-x-1">
                <Clock className="h-3 w-3" />
                <span>{bus.duration}</span>
              </span>
              <div className="w-full flex items-center justify-center my-1">
                <div className="h-[2px] bg-gold-400/50 w-full relative">
                  <div className="absolute h-1.5 w-1.5 rounded-full bg-gold-500 -top-[2px] left-0"></div>
                  <div className="absolute h-1.5 w-1.5 rounded-full bg-gold-500 -top-[2px] right-0"></div>
                </div>
              </div>
            </div>

            <div className="text-right">
              <span className="block font-sans text-sm font-bold text-white">{bus.arrivalTime}</span>
              <span className="block text-[10px] text-gray-400 font-semibold tracking-wider uppercase">{bus.to}</span>
            </div>
          </div>

          {/* Amenities badges */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {bus.amenities.slice(0, 5).map((amenity, idx) => (
              <span 
                key={idx} 
                className="bg-white/10 text-gray-200 text-[10px] font-medium px-2 py-0.5 rounded-md border border-white/5"
              >
                {amenity}
              </span>
            ))}
            {bus.amenities.length > 5 && (
              <span className="bg-white/10 text-gray-300 text-[10px] font-medium px-2 py-0.5 rounded-md border border-white/5">
                +{bus.amenities.length - 5} more
              </span>
            )}
          </div>
        </div>

        {/* Footer actions & pricing */}
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center border-t border-white/10 pt-4 gap-4">
          <div className="flex items-center space-x-4">
            <div>
              <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider">Fare Starts From</span>
              <span className="font-display text-lg sm:text-xl font-extrabold text-white">
                ₹{bus.price}
                <span className="text-xs font-semibold text-gray-400 ml-1">onwards</span>
              </span>
            </div>
            
            <div className="border-l border-white/10 h-8"></div>

            <div>
              <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider">Available Seats</span>
              <span className={`text-xs font-bold ${availableSeatsCount <= 5 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {availableSeatsCount} seats left
              </span>
            </div>
          </div>

          <div>
            <button
              onClick={() => onSelect(bus)}
              className="w-full sm:w-auto bg-gold-400 hover:bg-gold-500 text-gray-950 font-sans text-xs font-bold px-6 py-3 rounded-full transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-md hover:shadow-lg active:scale-95"
            >
              <span>Book Seats</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
