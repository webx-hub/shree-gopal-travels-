import React, { useState, useEffect } from 'react';
import { Booking, WebsiteSettings } from '../types';
import { Calendar, Clock, MapPin, Sparkles, Download, CheckCircle, HelpCircle, PhoneCall, AlertCircle } from 'lucide-react';
import TicketPDF from './TicketPDF';

interface CustomerDashboardProps {
  settings: WebsiteSettings;
  token: string | null;
  onNavigate: (view: string) => void;
}

export default function CustomerDashboard({ settings, token, onNavigate }: CustomerDashboardProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history' | 'cancelled'>('upcoming');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);

  // Load Bookings for this customer
  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/bookings', {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        if (res.ok) {
          const data = await res.json();
          // Sort by creation or date
          setBookings(data || []);
        }
      } catch (e) {
        console.error('Failed to fetch user bookings', e);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [token]);

  const todayStr = new Date().toISOString().split('T')[0];

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'Pending':
      case 'Under Verification':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse';
      case 'Rejected':
      case 'Failed':
        return 'bg-red-500/10 text-red-400 border border-red-500/20';
      default:
        return 'bg-white/5 text-white border border-white/10';
    }
  };

  // Filter Bookings
  const upcomingBookings = bookings.filter(b => b.journeyDate >= todayStr && b.paymentStatus !== 'Rejected');
  const pastBookings = bookings.filter(b => b.journeyDate < todayStr && b.paymentStatus !== 'Rejected');
  const cancelledBookings = bookings.filter(b => b.paymentStatus === 'Rejected' || b.paymentStatus === 'Failed');

  const filteredBookings = 
    activeTab === 'upcoming' ? upcomingBookings : 
    activeTab === 'history' ? pastBookings : 
    cancelledBookings;

  if (selectedBooking) {
    return (
      <div className="py-12 bg-transparent min-h-screen px-4 text-left">
        <TicketPDF 
          booking={selectedBooking} 
          settings={settings} 
          onClose={() => setSelectedBooking(null)} 
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8 text-left">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-display text-2xl font-black text-white tracking-tight">Passenger Dashboard</h2>
          <p className="text-xs text-gray-400">View journey history, check PNR status, and print tickets</p>
        </div>

        <button
          onClick={() => onNavigate('home')}
          className="bg-gold-400 hover:bg-gold-500 text-gray-950 font-sans text-xs font-bold px-6 py-2.5 rounded-full transition shadow-md hover:shadow-lg flex items-center space-x-1 cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          <span>Book New Journey</span>
        </button>
      </div>

      {/* TABS SELECTOR */}
      <div className="flex border-b border-white/10 pb-px">
        {(['upcoming', 'history', 'cancelled'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`font-sans text-xs font-extrabold uppercase tracking-widest px-4 py-3.5 border-b-2 transition -mb-px shrink-0 cursor-pointer ${activeTab === tab ? 'border-gold-400 text-gold-400' : 'border-transparent text-gray-400 hover:text-white'}`}
          >
            {tab === 'upcoming' && `Upcoming (${upcomingBookings.length})`}
            {tab === 'history' && `Past History (${pastBookings.length})`}
            {tab === 'cancelled' && `Cancelled (${cancelledBookings.length})`}
          </button>
        ))}
      </div>

      {/* BOOKINGS LIST */}
      {loading ? (
        <div className="py-20 text-center text-sm font-semibold text-gray-400">Fetching booking history...</div>
      ) : filteredBookings.length === 0 ? (
        <div className="text-center py-24 backdrop-blur-md bg-white/5 rounded-3xl border border-white/10 p-8 shadow-2xl text-white">
          <AlertCircle className="h-10 w-10 text-gray-400 mx-auto mb-4" />
          <h3 className="font-display text-base font-bold text-white">No journeys found</h3>
          <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">You do not have any trips listed under this section. Look up by search or check other tabs.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBookings.map((booking) => (
            <div 
              key={booking.id}
              className="backdrop-blur-md bg-white/5 rounded-3xl border border-white/10 hover:border-gold-400 transition shadow-xl hover:shadow-2xl overflow-hidden flex flex-col justify-between text-white text-left"
            >
              <div className="p-5 space-y-4">
                {/* Header card info */}
                <div className="flex justify-between items-center pb-3 border-b border-white/5">
                  <span className="font-mono text-xs font-bold text-gray-400 uppercase tracking-wider">PNR: {booking.pnr}</span>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${getStatusBadgeClass(booking.paymentStatus)}`}>
                    {booking.paymentStatus === 'Approved' ? 'CONFIRMED' : booking.paymentStatus.toUpperCase()}
                  </span>
                </div>

                {/* Route specifics */}
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-display text-sm font-extrabold text-white">{booking.from}</h4>
                    <span className="text-[10px] text-gray-400 block font-semibold">{booking.boardingPoint.split(' ')[0]}</span>
                  </div>
                  <div className="text-gray-400">➔</div>
                  <div className="text-right">
                    <h4 className="font-display text-sm font-extrabold text-white">{booking.to}</h4>
                    <span className="text-[10px] text-gray-400 block font-semibold">{booking.droppingPoint.split(' ')[0]}</span>
                  </div>
                </div>

                {/* Date / Time */}
                <div className="grid grid-cols-2 gap-2 bg-white/5 p-3 rounded-2xl border border-white/5 text-xs">
                  <div>
                    <span className="block text-[9px] text-gray-400 font-bold uppercase tracking-wider">Date</span>
                    <span className="font-bold text-gray-200">{booking.journeyDate}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-gray-400 font-bold uppercase tracking-wider">Departure</span>
                    <span className="font-bold text-gray-200">{booking.departureTime}</span>
                  </div>
                </div>

                {/* Passengers count / Seats */}
                <div className="flex justify-between items-center text-xs">
                  <div>
                    <span className="block text-[9px] text-gray-400 font-bold uppercase font-sans">Passenger</span>
                    <span className="font-bold text-white">{booking.passenger.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[9px] text-gray-400 font-bold uppercase font-sans">Seats</span>
                    <div className="flex gap-1 justify-end mt-1">
                      {booking.seats.map((s) => (
                        <span key={s} className="bg-white/10 text-white border border-white/5 font-mono text-[9px] font-extrabold px-1.5 py-0.5 rounded">
                          {s.includes('-') ? s.split('-')[1] : s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="bg-white/5 px-5 py-3.5 border-t border-white/5 flex justify-between items-center">
                <span className="font-display text-xs font-black text-white">₹{booking.totalFare}</span>
                <button
                  onClick={() => setSelectedBooking(booking)}
                  className="bg-white/10 hover:bg-white/20 border border-white/10 text-white text-[11px] font-bold px-4 py-1.5 rounded-full transition shadow-sm flex items-center space-x-1.5 cursor-pointer"
                >
                  <Download className="h-3 w-3 text-gold-400" />
                  <span>Get Ticket</span>
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* SUPPORT WIDGET */}
      <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 text-white grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8 space-y-2">
          <h3 className="font-display text-lg sm:text-xl font-bold text-white flex items-center space-x-2">
            <HelpCircle className="h-5 w-5 text-gold-400" />
            <span>Need Assistance with your Journey?</span>
          </h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Our 24/7 dedicated travel counselors are ready to help with schedules, route extensions, PNR verifications, or ticket cancellations. Contact our Udaipur headquarters directly.
          </p>
        </div>

        <div className="md:col-span-4 flex flex-col sm:flex-row gap-3 md:justify-end">
          <a
            href={`tel:${settings.phone}`}
            className="bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-bold px-5 py-3 rounded-full text-center transition flex items-center justify-center space-x-1.5"
          >
            <PhoneCall className="h-3.5 w-3.5 text-gold-400" />
            <span>Call Helpdesk</span>
          </a>
        </div>
      </div>

    </div>
  );
}
