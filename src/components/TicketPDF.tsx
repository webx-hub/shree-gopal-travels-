import React from 'react';
import { Download, Printer, ShieldCheck, Calendar, Clock, MapPin, CheckCircle, Sparkles } from 'lucide-react';
import { Booking, WebsiteSettings } from '../types';

interface TicketPDFProps {
  booking: Booking;
  settings: WebsiteSettings;
  onClose?: () => void;
}

export default function TicketPDF({ booking, settings, onClose }: TicketPDFProps) {
  const handlePrint = () => {
    window.print();
  };

  const formattedDate = new Date(booking.journeyDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 text-left">
      
      {/* TICKET CONTAINER */}
      <div id="print-ticket" className="backdrop-blur-md bg-white/5 rounded-3xl border border-white/10 shadow-2xl overflow-hidden print:border-0 print:shadow-none print:bg-white print:text-black">
        
        {/* TOP BRAND DECORATION BAR */}
        <div className="h-3 bg-gradient-to-r from-amber-400 via-gold-500 to-amber-600"></div>

        {/* HEADER BRANDING */}
        <div className="p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 print:border-b-gray-200">
          <div className="flex items-center space-x-3">
            <img 
              src={settings.logo} 
              alt={settings.name} 
              className="h-14 w-14 rounded-full object-cover border-2 border-gold-500 ring-2 ring-gold-400 shadow-md"
              referrerPolicy="no-referrer"
            />
            <div>
              <h2 className="font-display text-xl font-black text-white print:text-black tracking-tight sm:text-2xl">{settings.name}</h2>
              <p className="text-[10px] font-bold tracking-widest text-gold-400 print:text-gold-600 uppercase">Luxurious Coach Boarding Pass</p>
            </div>
          </div>

          <div className="bg-white/10 border border-white/10 text-white rounded-2xl px-5 py-3 text-right shrink-0 print:bg-black print:text-white print:border-0">
            <span className="block text-[9px] font-bold text-gold-400 uppercase tracking-widest">Ticket PNR</span>
            <span className="font-mono text-lg font-black tracking-wider text-white">{booking.pnr}</span>
          </div>
        </div>

        {/* TRIP OVERVIEW */}
        <div className="bg-white/5 px-6 py-4 sm:px-8 border-b border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 print:bg-gray-50 print:border-b-gray-200">
          <div>
            <span className="block text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Journey Date</span>
            <span className="text-xs font-bold text-gray-200 print:text-black flex items-center space-x-1">
              <Calendar className="h-3.5 w-3.5 text-gray-400 shrink-0" />
              <span>{formattedDate}</span>
            </span>
          </div>

          <div>
            <span className="block text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Departure Time</span>
            <span className="text-xs font-bold text-gray-200 print:text-black flex items-center space-x-1">
              <Clock className="h-3.5 w-3.5 text-gray-400 shrink-0" />
              <span>{booking.departureTime}</span>
            </span>
          </div>

          <div>
            <span className="block text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Booking Status</span>
            <span className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${booking.paymentStatus === 'Approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 print:bg-emerald-50 print:text-emerald-700 print:border-emerald-100' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20 print:bg-amber-50 print:text-amber-700 print:border-amber-100'}`}>
              {booking.paymentStatus === 'Approved' ? 'CONFIRMED' : booking.paymentStatus.toUpperCase()}
            </span>
          </div>

          <div className="text-right sm:text-left">
            <span className="block text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Booking ID</span>
            <span className="font-mono text-xs font-bold text-gray-300 print:text-gray-800">{booking.id}</span>
          </div>
        </div>

        {/* TRIP ROUTE & BOARDING POINTS */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative">
            
            {/* Boarding Info */}
            <div className="space-y-2 border-l-2 border-gold-400 pl-4 text-left">
              <span className="block text-[9px] text-gray-400 font-bold uppercase tracking-widest">Boarding Details</span>
              <h4 className="font-display text-base font-bold text-white print:text-black">{booking.from}</h4>
              <p className="text-xs text-gray-300 print:text-gray-600 leading-relaxed flex items-start space-x-1">
                <MapPin className="h-3.5 w-3.5 text-gold-400 shrink-0 mt-0.5" />
                <span>{booking.boardingPoint}</span>
              </p>
            </div>

            {/* Dropping Info */}
            <div className="space-y-2 border-l-2 border-white/30 print:border-slate-950 pl-4 text-left">
              <span className="block text-[9px] text-gray-400 font-bold uppercase tracking-widest">Dropping Details</span>
              <h4 className="font-display text-base font-bold text-white print:text-black">{booking.to}</h4>
              <p className="text-xs text-gray-300 print:text-gray-600 leading-relaxed flex items-start space-x-1">
                <MapPin className="h-3.5 w-3.5 text-gray-400 print:text-slate-500 shrink-0 mt-0.5" />
                <span>{booking.droppingPoint}</span>
              </p>
            </div>
          </div>

          {/* PASSENGER & BUS SPECIFICS */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 pt-6 border-t border-white/10 print:border-t-gray-200">
            {/* Details (8 cols) */}
            <div className="sm:col-span-8 grid grid-cols-2 gap-y-4 text-left">
              <div>
                <span className="block text-[9px] text-gray-400 font-bold uppercase tracking-wider">Passenger Name</span>
                <span className="text-xs font-bold text-gray-200 print:text-black">{booking.passenger.name}</span>
              </div>

              <div>
                <span className="block text-[9px] text-gray-400 font-bold uppercase tracking-wider">Age / Gender</span>
                <span className="text-xs font-bold text-gray-200 print:text-black">{booking.passenger.age} Yrs / {booking.passenger.gender}</span>
              </div>

              <div>
                <span className="block text-[9px] text-gray-400 font-bold uppercase tracking-wider">Bus Name & Type</span>
                <span className="text-xs font-bold text-gray-200 print:text-black">{booking.busName}</span>
              </div>

              <div>
                <span className="block text-[9px] text-gray-400 font-bold uppercase tracking-wider">Bus Number</span>
                <span className="text-xs font-bold text-gray-200 print:text-black">{booking.busNumber}</span>
              </div>

              <div>
                <span className="block text-[9px] text-gray-400 font-bold uppercase tracking-wider">Contact Number</span>
                <span className="text-xs font-mono font-bold text-gray-200 print:text-black">{booking.passenger.mobile}</span>
              </div>

              <div>
                <span className="block text-[9px] text-gray-400 font-bold uppercase tracking-wider">Booked Seats</span>
                <div className="flex flex-wrap gap-1 mt-0.5">
                  {booking.seats.map((seat) => (
                    <span key={seat} className="bg-white/10 text-white border border-white/10 print:bg-gray-100 print:text-black print:border-gray-200 font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                      {seat.includes('-') ? seat.split('-')[1] : seat}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* SECURE QR CODE DISPATCH (4 cols) */}
            <div className="sm:col-span-4 flex flex-col items-center justify-center bg-white/5 p-4 rounded-2xl border border-white/10 text-center print:bg-gray-50 print:border-gray-200">
              <div className="bg-white p-2 rounded-xl border border-gray-200 shadow-sm print:shadow-none">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=PNR:${booking.pnr}|ID:${booking.id}|Seats:${booking.seats.join(',')}|Status:${booking.paymentStatus}`}
                  alt="Ticket Secure QR Checkpoint"
                  className="h-28 w-28 object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-1.5 flex items-center space-x-1 justify-center">
                <ShieldCheck className="h-3 w-3 text-emerald-500" />
                <span>Verify at Boarding</span>
              </span>
            </div>
          </div>
        </div>

        {/* TICKET FOOTER INSTRUCTIONS */}
        <div className="bg-white/5 border-t border-white/10 text-gray-400 px-6 py-4 sm:px-8 text-[10px] flex flex-col sm:flex-row justify-between items-center gap-2 print:bg-slate-900 print:text-gray-400">
          <span className="flex items-center space-x-1.5 font-semibold text-gold-400 uppercase">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>Thank you for choosing Shree Gopal Travels</span>
          </span>
          <span>Contact Office for modifications: {settings.phone}</span>
        </div>

      </div>

      {/* ACTIONS BUTTON BAR */}
      <div className="flex justify-between items-center print:hidden">
        {onClose && (
          <button
            onClick={onClose}
            className="text-xs font-bold text-gray-400 hover:text-white transition cursor-pointer"
          >
            ← Back to Board
          </button>
        )}

        <div className="flex space-x-3">
          <button
            onClick={handlePrint}
            className="flex items-center space-x-2 bg-gold-400 hover:bg-gold-500 text-gray-950 text-xs font-bold px-5 py-2.5 rounded-full transition shadow-md hover:shadow-lg cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Print Ticket</span>
          </button>
        </div>
      </div>

    </div>
  );
}
