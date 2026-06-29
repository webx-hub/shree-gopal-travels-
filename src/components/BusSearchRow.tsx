import React, { useState } from 'react';
import { MapPin, Calendar, Users, Search, ArrowRightLeft } from 'lucide-react';

interface BusSearchRowProps {
  onSearch: (from: string, to: string, date: string, passengers: number) => void;
  initialFrom?: string;
  initialTo?: string;
  initialDate?: string;
  initialPassengers?: number;
}

const POPULAR_CITIES = ['Udaipur', 'Ahmedabad', 'Mumbai', 'Jaipur', 'Delhi', 'Indore', 'Pune'];

export default function BusSearchRow({
  onSearch,
  initialFrom = '',
  initialTo = '',
  initialDate = '',
  initialPassengers = 1,
}: BusSearchRowProps) {
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  
  // Set default date to today if none provided
  const todayStr = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(initialDate || todayStr);
  const [passengers, setPassengers] = useState(initialPassengers);

  // States for search suggestions
  const [showFromDropdown, setShowFromDropdown] = useState(false);
  const [showToDropdown, setShowToDropdown] = useState(false);

  const handleSwap = () => {
    const temp = from;
    setFrom(to);
    setTo(temp);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!from || !to) {
      alert('Please select both Origin and Destination');
      return;
    }
    if (from.toLowerCase() === to.toLowerCase()) {
      alert('Origin and Destination cannot be the same');
      return;
    }
    onSearch(from, to, date, passengers);
  };

  return (
    <form 
      onSubmit={handleSubmit} 
      className="w-full backdrop-blur-md bg-white/5 rounded-2xl md:rounded-full p-4 md:p-2 shadow-2xl border border-white/10 flex flex-col md:flex-row items-stretch md:items-center justify-between space-y-3 md:space-y-0 relative text-white"
    >
      {/* FROM SELECTION */}
      <div className="flex-1 min-w-[160px] relative">
        <div className="flex items-center space-x-3 px-3 py-2 md:py-1">
          <MapPin className="h-5 w-5 text-gold-400 shrink-0" />
          <div className="flex flex-col text-left w-full">
            <label className="text-[10px] font-bold text-gold-400 tracking-wider uppercase">From</label>
            <input
              type="text"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setShowFromDropdown(true);
              }}
              onFocus={() => setShowFromDropdown(true)}
              onBlur={() => setTimeout(() => setShowFromDropdown(false), 200)}
              placeholder="Origin City"
              className="font-sans text-sm font-semibold text-white bg-transparent placeholder-gray-400 focus:outline-none w-full"
            />
          </div>
        </div>
        
        {showFromDropdown && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-slate-950/95 backdrop-blur-md rounded-xl shadow-2xl border border-white/10 z-50 overflow-hidden py-1 text-white">
            <div className="px-3 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-white/5">Popular Cities</div>
            {POPULAR_CITIES.filter(city => city.toLowerCase().includes(from.toLowerCase())).map((city) => (
              <button
                key={city}
                type="button"
                onMouseDown={() => setFrom(city)}
                className="w-full text-left px-4 py-2 text-xs font-semibold text-gray-200 hover:bg-white/10 hover:text-gold-400 transition cursor-pointer"
              >
                {city}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* SWAP BUTTON */}
      <div className="flex items-center justify-center py-1 md:py-0">
        <button
          type="button"
          onClick={handleSwap}
          className="h-9 w-9 rounded-full bg-white/5 border border-white/10 hover:bg-white/15 hover:scale-105 text-gold-400 transition flex items-center justify-center cursor-pointer shadow-sm shrink-0"
          title="Swap cities"
        >
          <ArrowRightLeft className="h-4 w-4" />
        </button>
      </div>

      {/* TO SELECTION */}
      <div className="flex-1 min-w-[160px] relative">
        <div className="flex items-center space-x-3 px-3 py-2 md:py-1">
          <MapPin className="h-5 w-5 text-gold-400 shrink-0" />
          <div className="flex flex-col text-left w-full">
            <label className="text-[10px] font-bold text-gold-400 tracking-wider uppercase">To</label>
            <input
              type="text"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setShowToDropdown(true);
              }}
              onFocus={() => setShowToDropdown(true)}
              onBlur={() => setTimeout(() => setShowToDropdown(false), 200)}
              placeholder="Destination City"
              className="font-sans text-sm font-semibold text-white bg-transparent placeholder-gray-400 focus:outline-none w-full"
            />
          </div>
        </div>

        {showToDropdown && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-slate-950/95 backdrop-blur-md rounded-xl shadow-2xl border border-white/10 z-50 overflow-hidden py-1 text-white">
            <div className="px-3 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-white/5">Popular Cities</div>
            {POPULAR_CITIES.filter(city => city.toLowerCase().includes(to.toLowerCase())).map((city) => (
              <button
                key={city}
                type="button"
                onMouseDown={() => setTo(city)}
                className="w-full text-left px-4 py-2 text-xs font-semibold text-gray-200 hover:bg-white/10 hover:text-gold-400 transition cursor-pointer"
              >
                {city}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* DATE */}
      <div className="flex-1 min-w-[140px] border-t md:border-t-0 md:border-l border-white/10">
        <div className="flex items-center space-x-3 px-3 py-2 md:py-1">
          <Calendar className="h-5 w-5 text-gold-400 shrink-0" />
          <div className="flex flex-col text-left w-full">
            <label className="text-[10px] font-bold text-gold-400 tracking-wider uppercase">Journey Date</label>
            <input
              type="date"
              value={date}
              min={todayStr}
              onChange={(e) => setDate(e.target.value)}
              className="font-sans text-sm font-semibold text-white bg-transparent focus:outline-none w-full cursor-pointer [color-scheme:dark]"
            />
          </div>
        </div>
      </div>

      {/* PASSENGERS */}
      <div className="flex-1 min-w-[120px] border-t md:border-t-0 md:border-l border-white/10">
        <div className="flex items-center space-x-3 px-3 py-2 md:py-1">
          <Users className="h-5 w-5 text-gold-400 shrink-0" />
          <div className="flex flex-col text-left w-full">
            <label className="text-[10px] font-bold text-gold-400 tracking-wider uppercase">Passengers</label>
            <select
              value={passengers}
              onChange={(e) => setPassengers(Number(e.target.value))}
              className="font-sans text-sm font-semibold text-white bg-transparent focus:outline-none w-full cursor-pointer [&>option]:bg-slate-950 [&>option]:text-white"
            >
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <option key={num} value={num}>
                  {num} {num === 1 ? 'Passenger' : 'Passengers'}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* SUBMIT BUTTON */}
      <div className="md:pl-2 shrink-0">
        <button
          type="submit"
          className="w-full md:w-auto h-12 md:h-12 px-6 rounded-xl md:rounded-full bg-gold-400 hover:bg-gold-500 text-gray-950 font-sans text-sm font-bold tracking-wide transition flex items-center justify-center space-x-2 cursor-pointer shadow-md hover:shadow-lg active:scale-95"
        >
          <Search className="h-4 w-4" />
          <span>Search Bus</span>
        </button>
      </div>
    </form>
  );
}
