import React, { useState, useEffect } from 'react';
import { ShieldAlert, ArrowRight, UserCheck, Sparkles, MapPin } from 'lucide-react';
import { Bus, Seat, SeatStatus } from '../types';

interface SeatSelectionProps {
  bus: Bus;
  journeyDate: string;
  onContinue: (selectedSeats: string[], totalFare: number, boardingPoint: string, droppingPoint: string) => void;
  isAdminMode?: boolean; // If admin is booking offline
}

export default function SeatSelection({ bus, journeyDate, onContinue, isAdminMode = false }: SeatSelectionProps) {
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [boardingPoint, setBoardingPoint] = useState(bus.boardingPoints[0] || '');
  const [droppingPoint, setDroppingPoint] = useState(bus.droppingPoints[0] || '');
  const [bookedSeats, setBookedSeats] = useState<string[]>([]);
  const [femaleReservedSeats, setFemaleReservedSeats] = useState<string[]>([]);
  const [activeDeck, setActiveDeck] = useState<'lower' | 'upper'>('lower');
  const [loading, setLoading] = useState(false);

  // Load booked/reserved seats from backend
  useEffect(() => {
    const fetchSeats = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/buses/${bus.id}/seats?date=${journeyDate}`);
        if (res.ok) {
          const data = await res.json();
          setBookedSeats(data.bookedSeats || []);
          setFemaleReservedSeats(data.femaleReservedSeats || []);
        }
      } catch (e) {
        console.error('Failed to load booked seats', e);
      } finally {
        setLoading(false);
      }
    };
    fetchSeats();
  }, [bus.id, journeyDate]);

  const isSleeper = bus.type.toLowerCase().includes('sleeper');

  // Generate Sleeper layout (Lower and Upper decks)
  const generateSleeperSeats = (deck: 'lower' | 'upper'): Seat[] => {
    const seats: Seat[] = [];
    // 6 rows of sleepers
    // Left: single sleeper (1)
    // Right: double sleepers (2, 3)
    const rows = 6;
    for (let r = 1; r <= rows; r++) {
      const rowNum = (r - 1) * 3 + 1;
      const isVIP = deck === 'lower' && r <= 2; // First 2 rows on lower deck are VIP
      
      const leftSeatId = `${deck === 'lower' ? 'L' : 'U'}-${rowNum}`;
      const right1SeatId = `${deck === 'lower' ? 'L' : 'U'}-${rowNum + 1}`;
      const right2SeatId = `${deck === 'lower' ? 'L' : 'U'}-${rowNum + 2}`;

      seats.push({
        id: leftSeatId,
        number: `${deck === 'lower' ? 'L' : 'U'}${rowNum}`,
        type: 'sleeper',
        deck,
        isVIP,
        status: getSeatStatus(leftSeatId)
      });

      seats.push({
        id: right1SeatId,
        number: `${deck === 'lower' ? 'L' : 'U'}${rowNum + 1}`,
        type: 'sleeper',
        deck,
        isVIP,
        status: getSeatStatus(right1SeatId)
      });

      seats.push({
        id: right2SeatId,
        number: `${deck === 'lower' ? 'L' : 'U'}${rowNum + 2}`,
        type: 'sleeper',
        deck,
        isVIP,
        status: getSeatStatus(right2SeatId)
      });
    }
    return seats;
  };

  // Generate Seater layout (standard 2+2)
  const generateSeaterSeats = (): Seat[] => {
    const seats: Seat[] = [];
    const rows = 10; // 10 rows of 2+2 seats
    for (let r = 1; r <= rows; r++) {
      const isVIP = r <= 2; // First 2 rows are VIP
      const cols = ['A', 'B', 'C', 'D'];
      cols.forEach((col) => {
        const seatId = `${r}${col}`;
        seats.push({
          id: seatId,
          number: seatId,
          type: 'seater',
          deck: 'lower',
          isVIP,
          status: getSeatStatus(seatId)
        });
      });
    }
    return seats;
  };

  const getSeatStatus = (seatId: string): SeatStatus => {
    if (selectedSeats.includes(seatId)) return 'selected';
    if (femaleReservedSeats.includes(seatId)) return 'female_reserved';
    if (bookedSeats.includes(seatId)) return 'booked';
    
    // Simulate a few blocked/unavailable seats for realistic design
    const blockList = ['L-10', 'U-9', '10D'];
    const unavailableList = ['L-18', 'U-18', '10A'];
    if (blockList.includes(seatId)) return 'blocked';
    if (unavailableList.includes(seatId)) return 'unavailable';

    return 'available';
  };

  const handleSeatClick = (seat: Seat) => {
    if (seat.status === 'booked' || seat.status === 'blocked' || seat.status === 'unavailable') {
      return;
    }

    if (selectedSeats.includes(seat.id)) {
      setSelectedSeats(selectedSeats.filter(id => id !== seat.id));
    } else {
      if (selectedSeats.length >= 6) {
        alert('You can select a maximum of 6 seats at once');
        return;
      }
      setSelectedSeats([...selectedSeats, seat.id]);
    }
  };

  // Calculate Fare based on seat tier (VIP vs Standard)
  const calculateTotalFare = () => {
    return selectedSeats.reduce((sum, seatId) => {
      // Find if this seat is VIP
      let isVIP = false;
      if (isSleeper) {
        const deck = seatId.startsWith('L') ? 'lower' : 'upper';
        const numPart = parseInt(seatId.split('-')[1]);
        isVIP = deck === 'lower' && numPart <= 6;
      } else {
        const rowPart = parseInt(seatId);
        isVIP = rowPart <= 2;
      }
      return sum + (isVIP ? bus.vipPrice : bus.price);
    }, 0);
  };

  const seatsToRender = isSleeper ? generateSleeperSeats(activeDeck) : generateSeaterSeats();

  const handleContinue = () => {
    if (selectedSeats.length === 0) {
      alert('Please select at least one seat to continue');
      return;
    }
    if (!boardingPoint || !droppingPoint) {
      alert('Please select boarding and dropping points');
      return;
    }
    onContinue(selectedSeats, calculateTotalFare(), boardingPoint, droppingPoint);
  };

  // Status Color classes helper
  const getSeatColorClasses = (status: SeatStatus, isVIP: boolean) => {
    let bgBorder = '';
    switch (status) {
      case 'available':
        bgBorder = 'bg-white/10 border border-white/20 text-white hover:bg-gold-400/20 hover:border-gold-400 hover:text-gold-400 cursor-pointer shadow-sm';
        break;
      case 'selected':
        bgBorder = 'bg-gold-400 border-gold-500 text-gray-950 font-black cursor-pointer shadow-md scale-105';
        break;
      case 'booked':
        bgBorder = 'bg-white/5 text-gray-600 border border-white/5 cursor-not-allowed opacity-40';
        break;
      case 'female_reserved':
        bgBorder = 'bg-pink-500/20 border border-pink-500/40 text-pink-300 cursor-not-allowed';
        break;
      case 'blocked':
        bgBorder = 'bg-white/5 text-gray-600 border border-white/5 cursor-not-allowed opacity-30';
        break;
      case 'unavailable':
        bgBorder = 'bg-white/5 text-gray-600 border border-white/5 cursor-not-allowed opacity-30';
        break;
    }
    
    const vipBorder = isVIP ? 'ring-2 ring-gold-400/70 shadow-[0_0_10px_rgba(212,175,55,0.3)]' : '';
    return `${bgBorder} ${vipBorder}`;
  };

  return (
    <div className="w-full backdrop-blur-md bg-white/5 rounded-3xl border border-white/10 p-6 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 text-white text-left">
      
      {/* SEAT GRID SECTION (9 cols on lg) */}
      <div className="lg:col-span-8 flex flex-col items-center">
        <div className="w-full flex justify-between items-center mb-6">
          <h3 className="font-display text-lg font-bold text-white flex items-center space-x-2">
            <Sparkles className="h-5 w-5 text-gold-400" />
            <span>Select Your Seats</span>
          </h3>
          
          {/* Deck Toggler for Sleeper */}
          {isSleeper && (
            <div className="flex bg-white/5 p-1 rounded-full border border-white/10">
              <button
                type="button"
                onClick={() => setActiveDeck('lower')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${activeDeck === 'lower' ? 'bg-white/10 text-gold-400 shadow-sm' : 'text-gray-400 hover:text-white'}`}
              >
                Lower Deck
              </button>
              <button
                type="button"
                onClick={() => setActiveDeck('upper')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${activeDeck === 'upper' ? 'bg-white/10 text-gold-400 shadow-sm' : 'text-gray-400 hover:text-white'}`}
              >
                Upper Deck
              </button>
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-8 w-full bg-white/5 p-4 rounded-2xl border border-white/10">
          <div className="flex items-center space-x-2">
            <div className="h-4 w-4 bg-white/10 border border-white/25 rounded"></div>
            <span className="text-[10px] font-bold text-gray-300 uppercase">Available</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-4 w-4 bg-gold-400 rounded"></div>
            <span className="text-[10px] font-bold text-gray-300 uppercase">Selected</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-4 w-4 bg-white/5 border border-white/10 rounded"></div>
            <span className="text-[10px] font-bold text-gray-400 uppercase">Booked</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-4 w-4 bg-pink-500/20 border border-pink-500/40 rounded"></div>
            <span className="text-[10px] font-bold text-pink-300 uppercase">Female</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-4 w-4 bg-white/5 opacity-30 rounded"></div>
            <span className="text-[10px] font-bold text-gray-500 uppercase">Blocked</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-4 w-4 ring-2 ring-gold-400 bg-white/10 rounded"></div>
            <span className="text-[10px] font-bold text-gold-400 uppercase">VIP Tier</span>
          </div>
        </div>

        {/* BUS BODY WRAPPER */}
        <div className="relative w-full max-w-[480px] bg-slate-950/40 border-[3px] border-white/10 rounded-[40px] px-6 py-10 shadow-2xl flex flex-col items-center">
          
          {/* Driver Cockpit Block */}
          <div className="w-full flex justify-between items-center border-b-2 border-dashed border-white/10 pb-6 mb-8 text-xs font-bold text-gray-400">
            <span className="flex items-center space-x-1.5 bg-white/5 px-3 py-1 rounded-full border border-white/10">
              <span>Driver Seat</span>
            </span>
            <div className="h-8 w-8 rounded-full border-2 border-white/10 flex items-center justify-center bg-white/5 shadow-inner">
              <span className="text-[10px]">◎</span>
            </div>
          </div>

          {loading ? (
            <div className="py-20 text-gray-400 font-semibold text-sm">Refreshing seat availability...</div>
          ) : isSleeper ? (
            /* SLEEPER DECK VIEW (1 Sleeper on left, 2 Sleepers on right) */
            <div className="grid grid-cols-1 gap-6 w-full max-w-[340px]">
              {Array.from({ length: 6 }).map((_, rIdx) => {
                const rowNum = rIdx * 3 + 1;
                const leftSeat = seatsToRender.find(s => s.number === `${activeDeck === 'lower' ? 'L' : 'U'}${rowNum}`);
                const right1Seat = seatsToRender.find(s => s.number === `${activeDeck === 'lower' ? 'L' : 'U'}${rowNum + 1}`);
                const right2Seat = seatsToRender.find(s => s.number === `${activeDeck === 'lower' ? 'L' : 'U'}${rowNum + 2}`);

                return (
                  <div key={rIdx} className="flex justify-between items-center">
                    
                    {/* Left Single Sleeper Berth */}
                    {leftSeat && (
                      <button
                        type="button"
                        onClick={() => handleSeatClick(leftSeat)}
                        className={`h-16 w-14 rounded-xl border-b-[3px] text-[10px] font-bold flex flex-col items-center justify-between p-1.5 transition-all ${getSeatColorClasses(leftSeat.status, leftSeat.isVIP)}`}
                        disabled={leftSeat.status === 'booked' || leftSeat.status === 'blocked' || leftSeat.status === 'unavailable'}
                      >
                        <span className="text-[8px] opacity-60 uppercase">{leftSeat.isVIP ? 'VIP' : 'Sleeper'}</span>
                        <span className="text-xs font-extrabold">{leftSeat.number}</span>
                        <span className="text-[8px] opacity-75">₹{leftSeat.isVIP ? bus.vipPrice : bus.price}</span>
                      </button>
                    )}

                    {/* Passage (Aisle) */}
                    <div className="w-8 flex items-center justify-center font-mono text-[9px] text-gray-500 font-bold uppercase tracking-widest rotate-90 shrink-0">
                      Aisle
                    </div>

                    {/* Right Double Sleeper Berths */}
                    <div className="flex space-x-2">
                      {right1Seat && (
                        <button
                          type="button"
                          onClick={() => handleSeatClick(right1Seat)}
                          className={`h-16 w-14 rounded-xl border-b-[3px] text-[10px] font-bold flex flex-col items-center justify-between p-1.5 transition-all ${getSeatColorClasses(right1Seat.status, right1Seat.isVIP)}`}
                          disabled={right1Seat.status === 'booked' || right1Seat.status === 'blocked' || right1Seat.status === 'unavailable'}
                        >
                          <span className="text-[8px] opacity-60 uppercase">{right1Seat.isVIP ? 'VIP' : 'Sleeper'}</span>
                          <span className="text-xs font-extrabold">{right1Seat.number}</span>
                          <span className="text-[8px] opacity-75">₹{right1Seat.isVIP ? bus.vipPrice : bus.price}</span>
                        </button>
                      )}

                      {right2Seat && (
                        <button
                          type="button"
                          onClick={() => handleSeatClick(right2Seat)}
                          className={`h-16 w-14 rounded-xl border-b-[3px] text-[10px] font-bold flex flex-col items-center justify-between p-1.5 transition-all ${getSeatColorClasses(right2Seat.status, right2Seat.isVIP)}`}
                          disabled={right2Seat.status === 'booked' || right2Seat.status === 'blocked' || right2Seat.status === 'unavailable'}
                        >
                          <span className="text-[8px] opacity-60 uppercase">{right2Seat.isVIP ? 'VIP' : 'Sleeper'}</span>
                          <span className="text-xs font-extrabold">{right2Seat.number}</span>
                          <span className="text-[8px] opacity-75">₹{right2Seat.isVIP ? bus.vipPrice : bus.price}</span>
                        </button>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          ) : (
            /* SEATER DECK VIEW (2+2 Seats Grid) */
            <div className="grid grid-cols-1 gap-4 w-full">
              {Array.from({ length: 10 }).map((_, rIdx) => {
                const rowNum = rIdx + 1;
                const seatA = seatsToRender.find(s => s.number === `${rowNum}A`);
                const seatB = seatsToRender.find(s => s.number === `${rowNum}B`);
                const seatC = seatsToRender.find(s => s.number === `${rowNum}C`);
                const seatD = seatsToRender.find(s => s.number === `${rowNum}D`);

                return (
                  <div key={rIdx} className="flex justify-between items-center">
                    
                    {/* Left Two Seats */}
                    <div className="flex space-x-2">
                      {[seatA, seatB].map((seat) => seat && (
                        <button
                          key={seat.id}
                          type="button"
                          onClick={() => handleSeatClick(seat)}
                          className={`h-10 w-10 rounded-lg border-b-2 text-[10px] font-bold flex flex-col items-center justify-center p-0.5 transition-all ${getSeatColorClasses(seat.status, seat.isVIP)}`}
                          disabled={seat.status === 'booked' || seat.status === 'blocked' || seat.status === 'unavailable'}
                        >
                          <span className="text-[8px] opacity-50 block">{seat.isVIP ? 'VIP' : ''}</span>
                          <span className="text-xs block font-extrabold">{seat.number}</span>
                        </button>
                      ))}
                    </div>

                    {/* Passage (Aisle) */}
                    <div className="w-6 text-[8px] text-gray-500 font-bold uppercase select-none">
                      Aisle
                    </div>

                    {/* Right Two Seats */}
                    <div className="flex space-x-2">
                      {[seatC, seatD].map((seat) => seat && (
                        <button
                          key={seat.id}
                          type="button"
                          onClick={() => handleSeatClick(seat)}
                          className={`h-10 w-10 rounded-lg border-b-2 text-[10px] font-bold flex flex-col items-center justify-center p-0.5 transition-all ${getSeatColorClasses(seat.status, seat.isVIP)}`}
                          disabled={seat.status === 'booked' || seat.status === 'blocked' || seat.status === 'unavailable'}
                        >
                          <span className="text-[8px] opacity-50 block">{seat.isVIP ? 'VIP' : ''}</span>
                          <span className="text-xs block font-extrabold">{seat.number}</span>
                        </button>
                      ))}
                    </div>

                  </div>
                );
              })}
            </div>
          )}

          {/* Rear Bus Safety Outlet Indicator */}
          <div className="mt-8 pt-4 w-full border-t border-white/10 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            Rear Exit
          </div>
        </div>
      </div>

      {/* SUMMARY & CHECKOUT PANEL (4 cols on lg) */}
      <div className="lg:col-span-4 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/10 pt-6 lg:pt-0 lg:pl-8">
        <div>
          <h4 className="font-display text-sm font-bold text-white uppercase tracking-wider mb-4 pb-2 border-b border-white/10">
            Booking Summary
          </h4>

          {/* Route Details */}
          <div className="mb-6 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-400 font-semibold uppercase">Bus</span>
              <span className="font-bold text-white text-right max-w-[200px] truncate">{bus.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 font-semibold uppercase">Route</span>
              <span className="font-bold text-white">{bus.from} ➔ {bus.to}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 font-semibold uppercase">Date</span>
              <span className="font-bold text-white">{journeyDate}</span>
            </div>
          </div>

          {/* Boarding Point */}
          <div className="mb-4">
            <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-1.5">
              Boarding Point
            </label>
            <select
              value={boardingPoint}
              onChange={(e) => setBoardingPoint(e.target.value)}
              className="w-full text-xs font-semibold text-white bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-gold-500 [&>option]:bg-slate-950 [&>option]:text-white"
            >
              {bus.boardingPoints.map((pt, idx) => (
                <option key={idx} value={pt}>{pt}</option>
              ))}
            </select>
          </div>

          {/* Dropping Point */}
          <div className="mb-6">
            <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-1.5">
              Dropping Point
            </label>
            <select
              value={droppingPoint}
              onChange={(e) => setDroppingPoint(e.target.value)}
              className="w-full text-xs font-semibold text-white bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-gold-500 [&>option]:bg-slate-950 [&>option]:text-white"
            >
              {bus.droppingPoints.map((pt, idx) => (
                <option key={idx} value={pt}>{pt}</option>
              ))}
            </select>
          </div>

          {/* Selected Seats Showcase */}
          <div className="mb-6">
            <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-2">
              Selected Seats ({selectedSeats.length})
            </label>
            {selectedSeats.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {selectedSeats.map((seatId) => (
                  <span
                    key={seatId}
                    className="bg-gold-400/15 text-gold-400 border border-gold-400/20 font-mono text-xs font-bold px-2.5 py-1 rounded-lg"
                  >
                    {seatId.includes('-') ? seatId.split('-')[1] : seatId}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400 italic">No seats selected yet</p>
            )}
          </div>
        </div>

        {/* Total Price & Submit Call to Action */}
        <div className="border-t border-white/10 pt-6 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider">Total Fare</span>
              <span className="font-display text-2xl font-black text-white">₹{calculateTotalFare()}</span>
            </div>
            <span className="text-[10px] font-bold text-gray-400 uppercase">Inc. all Taxes</span>
          </div>

          <button
            type="button"
            onClick={handleContinue}
            disabled={selectedSeats.length === 0}
            className={`w-full h-12 rounded-full font-sans text-xs font-bold tracking-wider uppercase transition flex items-center justify-center space-x-2 cursor-pointer shadow-md ${selectedSeats.length > 0 ? 'bg-gold-400 hover:bg-gold-500 text-gray-950 hover:shadow-lg active:scale-95' : 'bg-white/5 text-gray-500 border border-white/10 cursor-not-allowed'}`}
          >
            <span>{isAdminMode ? 'Book Offline' : 'Continue To Payment'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
