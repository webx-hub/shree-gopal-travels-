import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, FileCheck, Keyboard, Bus, Navigation, Settings, LogOut, Sparkles, CheckCircle2, XCircle, 
  Eye, Plus, Trash2, Edit2, ShieldAlert, Check, Copy, UserCheck, MessageSquare, Phone, MapPin, KeyRound, EyeOff 
} from 'lucide-react';
import { WebsiteSettings, Booking, Bus as BusType, Route as RouteType, User } from '../types';
import SeatSelection from './SeatSelection';
import TicketPDF from './TicketPDF';

interface AdminPanelProps {
  settings: WebsiteSettings;
  onUpdateSettings: (newSettings: Partial<WebsiteSettings>) => void;
  token: string | null;
  onLogout: () => void;
}

type TabType = 'dashboard' | 'online_bookings' | 'offline_bookings' | 'buses' | 'routes' | 'settings';

export default function AdminPanel({ settings, onUpdateSettings, token, onLogout }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [stats, setStats] = useState({
    todayBookingsCount: 0,
    todayEarnings: 0,
    pendingPayments: 0,
    pendingApprovals: 0,
    totalBookedTodaySeats: 0
  });

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [buses, setBuses] = useState<BusType[]>([]);
  const [routes, setRoutes] = useState<RouteType[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Booking | null>(null);

  // CRUD Form States
  const [showBusForm, setShowBusForm] = useState(false);
  const [busEditingId, setBusEditingId] = useState<string | null>(null);
  const [busForm, setBusForm] = useState({
    name: '', number: '', type: 'AC Sleeper (2+1)', departureTime: '21:00', arrivalTime: '05:30', duration: '8h 30m',
    boardingPoints: 'Udaipur Reti Stand (21:00)', droppingPoints: 'Ahmedabad Kalupur (05:30)', price: 500, vipPrice: 850,
    amenities: 'Blanket, Water Bottle, USB Charger, Reading Light', image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=400',
    from: 'Udaipur', to: 'Ahmedabad'
  });

  const [showRouteForm, setShowRouteForm] = useState(false);
  const [routeEditingId, setRouteEditingId] = useState<string | null>(null);
  const [routeForm, setRouteForm] = useState({ from: '', to: '', distance: '' });

  // Website Settings Form States
  const [settingsForm, setSettingsForm] = useState({ ...settings });
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Offline Booking Wizard States
  const [offlineStep, setOfflineStep] = useState<1 | 2 | 3>(1);
  const [offlineSelectedBus, setOfflineSelectedBus] = useState<BusType | null>(null);
  const [offlineDate, setOfflineDate] = useState(new Date().toISOString().split('T')[0]);
  const [offlineSeats, setOfflineSeats] = useState<string[]>([]);
  const [offlineFare, setOfflineFare] = useState(0);
  const [offlinePassenger, setOfflinePassenger] = useState({ name: '', age: '', gender: 'Male' as const, mobile: '' });
  const [offlinePayType, setOfflinePayType] = useState<'Cash' | 'UPI' | 'Pending'>('Cash');

  // Load Admin Data
  const loadData = async () => {
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      
      // Fetch stats
      const statsRes = await fetch('/api/admin/stats', { headers });
      if (statsRes.ok) setStats(await statsRes.json());

      // Fetch bookings
      const bookingsRes = await fetch('/api/bookings', { headers });
      if (bookingsRes.ok) setBookings(await bookingsRes.json());

      // Fetch buses
      const busesRes = await fetch('/api/buses');
      if (busesRes.ok) setBuses(await busesRes.json());

      // Fetch routes
      const routesRes = await fetch('/api/routes');
      if (routesRes.ok) setRoutes(await routesRes.json());

    } catch (e) {
      console.error('Failed to load admin data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadData();
    }
  }, [token, activeTab]);

  // Online booking action handlers
  const handleApproveBooking = async (id: string) => {
    try {
      const res = await fetch(`/api/bookings/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ paymentStatus: 'Approved' })
      });
      if (res.ok) {
        alert('Booking Approved Successfully!');
        loadData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRejectBooking = async (id: string) => {
    if (!window.confirm('Are you sure you want to REJECT this booking and RELEASE the seats?')) return;
    try {
      const res = await fetch(`/api/bookings/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ paymentStatus: 'Rejected' })
      });
      if (res.ok) {
        alert('Booking Rejected & Seats Released!');
        loadData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Bus Management Action Handlers
  const handleSaveBus = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...busForm,
      price: Number(busForm.price),
      vipPrice: Number(busForm.vipPrice),
      boardingPoints: busForm.boardingPoints.split(',').map(s => s.trim()),
      droppingPoints: busForm.droppingPoints.split(',').map(s => s.trim()),
      amenities: busForm.amenities.split(',').map(s => s.trim()),
      totalSeats: busForm.type.toLowerCase().includes('sleeper') ? 36 : 40
    };

    try {
      const method = busEditingId ? 'PUT' : 'POST';
      const url = busEditingId ? `/api/buses/${busEditingId}` : '/api/buses';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        alert(busEditingId ? 'Bus updated successfully!' : 'Bus created successfully!');
        setShowBusForm(false);
        setBusEditingId(null);
        loadData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteBus = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this bus schedule?')) return;
    try {
      const res = await fetch(`/api/buses/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        loadData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Route Management Action Handlers
  const handleSaveRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = routeEditingId ? 'PUT' : 'POST';
      const url = routeEditingId ? `/api/routes/${routeEditingId}` : '/api/routes';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(routeForm)
      });
      if (res.ok) {
        setShowRouteForm(false);
        setRouteEditingId(null);
        setRouteForm({ from: '', to: '', distance: '' });
        loadData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteRoute = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this route?')) return;
    try {
      const res = await fetch(`/api/routes/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        loadData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Save Settings Handlers
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(settingsForm)
      });
      if (res.ok) {
        onUpdateSettings(settingsForm);
        alert('Website Settings Updated Successfully!');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleChangeAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPassword || adminPassword.trim().length < 4) {
      alert('Password must be at least 4 characters long');
      return;
    }
    try {
      const res = await fetch('/api/admin/credentials', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ password: adminPassword })
      });
      if (res.ok) {
        alert('Admin Password Changed Successfully!');
        setAdminPassword('');
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to update credentials');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Offline Booking Submit
  const handleOfflineBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offlinePassenger.name || !offlinePassenger.age || !offlinePassenger.mobile) {
      alert('Passenger details are required');
      return;
    }

    const payload = {
      passenger: {
        name: offlinePassenger.name,
        age: Number(offlinePassenger.age),
        gender: offlinePassenger.gender,
        mobile: offlinePassenger.mobile
      },
      busId: offlineSelectedBus?.id,
      journeyDate: offlineDate,
      boardingPoint: offlineSelectedBus?.boardingPoints[0] || 'Office',
      droppingPoint: offlineSelectedBus?.droppingPoints[0] || 'Destination Terminal',
      seats: offlineSeats,
      totalFare: offlineFare,
      paymentMethod: offlinePayType === 'Cash' ? 'Cash' : 'UPI',
      paymentStatus: offlinePayType === 'Pending' ? 'Pending' : 'Approved',
      bookingType: 'offline'
    };

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        alert('Offline Ticket Confirmed Successfully!');
        // Reset wizard
        setOfflineStep(1);
        setOfflineSeats([]);
        setOfflineSelectedBus(null);
        setOfflinePassenger({ name: '', age: '', gender: 'Male', mobile: '' });
        loadData();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to complete booking');
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (selectedTicket) {
    return (
      <div className="py-12 bg-gray-50/50 min-h-screen px-4">
        <TicketPDF 
          booking={selectedTicket} 
          settings={settings} 
          onClose={() => setSelectedTicket(null)} 
        />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0A0C10] overflow-hidden text-white">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-white/5 backdrop-blur-md text-slate-300 flex flex-col justify-between border-r border-white/10 shrink-0">
        <div>
          {/* Logo / Header */}
          <div className="p-6 border-b border-white/5 flex items-center space-x-3 bg-white/5">
            <img 
              src={settings.logo} 
              alt={settings.name} 
              className="h-10 w-10 rounded-full object-cover shadow-sm ring-2 ring-gold-500"
              referrerPolicy="no-referrer"
            />
            <div>
              <span className="font-display font-black text-sm tracking-tight text-white block truncate">{settings.name}</span>
              <span className="text-[9px] font-bold tracking-widest text-gold-400 uppercase">Management Portal</span>
            </div>
          </div>

          {/* Navigation Options */}
          <nav className="p-4 space-y-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition ${activeTab === 'dashboard' ? 'bg-gold-500 text-gray-900 shadow-lg shadow-gold-500/10' : 'hover:bg-white/10 text-slate-400 hover:text-white'}`}
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Dashboard</span>
            </button>
            <button
              onClick={() => setActiveTab('online_bookings')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition ${activeTab === 'online_bookings' ? 'bg-gold-500 text-gray-900 shadow-lg shadow-gold-500/10' : 'hover:bg-white/10 text-slate-400 hover:text-white'}`}
            >
              <FileCheck className="h-4 w-4" />
              <span>Online Bookings</span>
            </button>
            <button
              onClick={() => setActiveTab('offline_bookings')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition ${activeTab === 'offline_bookings' ? 'bg-gold-500 text-gray-900 shadow-lg shadow-gold-500/10' : 'hover:bg-white/10 text-slate-400 hover:text-white'}`}
            >
              <Keyboard className="h-4 w-4" />
              <span>Offline Booking</span>
            </button>
            <button
              onClick={() => setActiveTab('buses')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition ${activeTab === 'buses' ? 'bg-gold-500 text-gray-900 shadow-lg shadow-gold-500/10' : 'hover:bg-white/10 text-slate-400 hover:text-white'}`}
            >
              <Bus className="h-4 w-4" />
              <span>Bus Management</span>
            </button>
            <button
              onClick={() => setActiveTab('routes')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition ${activeTab === 'routes' ? 'bg-gold-500 text-gray-900 shadow-lg shadow-gold-500/10' : 'hover:bg-white/10 text-slate-400 hover:text-white'}`}
            >
              <Navigation className="h-4 w-4" />
              <span>Route Management</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition ${activeTab === 'settings' ? 'bg-gold-500 text-gray-900 shadow-lg shadow-gold-500/10' : 'hover:bg-white/10 text-slate-400 hover:text-white'}`}
            >
              <Settings className="h-4 w-4" />
              <span>Website Settings</span>
            </button>
          </nav>
        </div>

        {/* Logout Bottom Footer */}
        <div className="p-4 border-t border-white/5">
          <button
            onClick={onLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-red-950/20 hover:text-red-400 transition cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Logout Portal</span>
          </button>
        </div>
      </aside>

      {/* WORKSPACE AREA */}
      <main className="flex-1 flex flex-col overflow-hidden">
        
        {/* TOP STATUS BAR */}
        <header className="h-16 bg-white/5 backdrop-blur-md border-b border-white/10 px-8 flex items-center justify-between shrink-0">
          <h1 className="font-display text-base font-bold text-white uppercase tracking-widest flex items-center space-x-2">
            <ShieldAlert className="h-5 w-5 text-gold-500" />
            <span>{activeTab.replace('_', ' ')} Control Deck</span>
          </h1>
          <div className="flex items-center space-x-3">
            <span className="text-[10px] bg-white/10 text-gold-400 font-extrabold px-3 py-1 rounded-full border border-white/10 uppercase tracking-widest">Logged: Admin</span>
          </div>
        </header>

        {/* WORKSPACE CONTAINER */}
        <div className="flex-1 overflow-y-auto p-8">
          
          {/* VIEW: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 text-left">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-white/10 p-6 shadow-xl">
                  <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Today's Total Bookings</span>
                  <span className="block font-display text-2xl font-black text-white">{stats.todayBookingsCount}</span>
                </div>
                <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-white/10 p-6 shadow-xl">
                  <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Today's Total Earnings</span>
                  <span className="block font-display text-2xl font-black text-white">₹{stats.todayEarnings}</span>
                </div>
                <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-white/10 p-6 shadow-xl">
                  <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Pending Payment Requests</span>
                  <span className="block font-display text-2xl font-black text-amber-400">{stats.pendingPayments}</span>
                </div>
                <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-white/10 p-6 shadow-xl">
                  <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Pending Booking Approvals</span>
                  <span className="block font-display text-2xl font-black text-blue-400">{stats.pendingApprovals}</span>
                </div>
              </div>

              {/* Recent Bookings List */}
              <div className="backdrop-blur-md bg-white/5 rounded-3xl border border-white/10 p-6 shadow-xl space-y-4 text-white">
                <h3 className="font-display text-sm font-black text-white uppercase tracking-wider border-b border-white/5 pb-2">Recent Booking Logs</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-gray-400 font-bold uppercase tracking-widest text-[9px]">
                        <th className="py-3 px-4">Passenger / Mobile</th>
                        <th className="py-3 px-4">Journey Info</th>
                        <th className="py-3 px-4">Bus Details</th>
                        <th className="py-3 px-4">Seats</th>
                        <th className="py-3 px-4">Fare</th>
                        <th className="py-3 px-4">Payment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-medium text-gray-300">
                      {bookings.slice(0, 5).map((booking) => (
                        <tr key={booking.id} className="hover:bg-white/5">
                          <td className="py-3 px-4">
                            <span className="block font-bold text-white">{booking.passenger.name}</span>
                            <span className="block text-[10px] font-mono text-gray-400">{booking.passenger.mobile}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="block font-bold text-gray-200">{booking.from} ➔ {booking.to}</span>
                            <span className="block text-[10px] text-gray-400">{booking.journeyDate} ({booking.departureTime})</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="block font-bold text-gray-200">{booking.busName}</span>
                            <span className="block text-[10px] text-gray-400">{booking.busNumber}</span>
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-gold-400">
                            {booking.seats.map(s => s.includes('-') ? s.split('-')[1] : s).join(', ')}
                          </td>
                          <td className="py-3 px-4 font-bold text-white">₹{booking.totalFare}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full ${booking.paymentStatus === 'Approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                              {booking.paymentStatus.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: ONLINE BOOKINGS */}
          {activeTab === 'online_bookings' && (
            <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm space-y-6 text-left">
              <div className="flex justify-between items-center border-b border-gray-50 pb-4">
                <h3 className="font-display text-sm font-black text-slate-900 uppercase tracking-wider">Online Booking Registry</h3>
                <span className="text-xs text-gray-400 font-semibold">{bookings.filter(b => b.bookingType === 'online').length} tickets registered</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-widest text-[9px]">
                      <th className="py-3 px-4">Passenger & Mobile</th>
                      <th className="py-3 px-4">Date / Route</th>
                      <th className="py-3 px-4">Bus / Schedule</th>
                      <th className="py-3 px-4">Seats</th>
                      <th className="py-3 px-4">Fare</th>
                      <th className="py-3 px-4">UTR / Screenshot</th>
                      <th className="py-3 px-4">Payment Status</th>
                      <th className="py-3 px-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 font-medium text-gray-700">
                    {bookings.filter(b => b.bookingType === 'online').map((booking) => (
                      <tr key={booking.id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4">
                          <span className="block font-bold text-gray-900">{booking.passenger.name}</span>
                          <span className="block text-[10px] font-mono text-gray-400">{booking.passenger.mobile}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="block font-bold text-gray-800">{booking.from} ➔ {booking.to}</span>
                          <span className="block text-[10px] text-gray-400">{booking.journeyDate}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="block font-bold text-gray-800">{booking.busName}</span>
                          <span className="block text-[10px] text-gray-400">{booking.departureTime}</span>
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-indigo-600">
                          {booking.seats.map(s => s.includes('-') ? s.split('-')[1] : s).join(', ')}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">₹{booking.totalFare}</td>
                        <td className="py-3 px-4">
                          <span className="block font-mono text-[10px] font-semibold text-slate-500">{booking.utr || 'N/A'}</span>
                          {booking.screenshot && (
                            <button
                              onClick={() => {
                                const win = window.open();
                                win?.document.write(`<img src="${booking.screenshot}" style="max-width:100%"/>`);
                              }}
                              className="text-[10px] text-gold-600 hover:underline mt-0.5 block"
                            >
                              View Attachment
                            </button>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full ${booking.paymentStatus === 'Approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                            {booking.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center space-x-2">
                            {booking.paymentStatus !== 'Approved' && (
                              <button
                                onClick={() => handleApproveBooking(booking.id)}
                                className="p-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-600 transition"
                                title="Approve Payment"
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </button>
                            )}
                            {booking.paymentStatus !== 'Rejected' && (
                              <button
                                onClick={() => handleRejectBooking(booking.id)}
                                className="p-1 rounded bg-red-50 hover:bg-red-100 text-red-600 transition"
                                title="Reject Booking"
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            )}
                            <button
                              onClick={() => setSelectedTicket(booking)}
                              className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                              title="Print / View Ticket"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: OFFLINE BOOKING WIZARD */}
          {activeTab === 'offline_bookings' && (
            <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6 text-left">
              <h3 className="font-display text-sm font-black text-slate-900 uppercase tracking-wider border-b border-gray-50 pb-3">
                Offline Over-The-Counter Ticketing Wizard
              </h3>

              {/* Wizard Steps indicator */}
              <div className="flex space-x-4 border-b border-gray-100 pb-4">
                <span className={`text-xs font-bold ${offlineStep === 1 ? 'text-gold-600 border-b-2 border-gold-500' : 'text-gray-400'}`}>1. Route & Schedule</span>
                <span className={`text-xs font-bold ${offlineStep === 2 ? 'text-gold-600 border-b-2 border-gold-500' : 'text-gray-400'}`}>2. Seating Grid</span>
                <span className={`text-xs font-bold ${offlineStep === 3 ? 'text-gold-600 border-b-2 border-gold-500' : 'text-gray-400'}`}>3. Traveler Details</span>
              </div>

              {/* STEP 1: SELECT DATE AND BUS */}
              {offlineStep === 1 && (
                <div className="space-y-6 max-w-xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Journey Date</label>
                      <input 
                        type="date"
                        value={offlineDate}
                        onChange={(e) => setOfflineDate(e.target.value)}
                        className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-gold-400"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Select Available Bus Schedule</label>
                    <div className="space-y-3 max-h-[240px] overflow-y-auto pr-2">
                      {buses.map((bus) => (
                        <div 
                          key={bus.id}
                          onClick={() => setOfflineSelectedBus(bus)}
                          className={`p-4 rounded-2xl border transition cursor-pointer flex justify-between items-center ${offlineSelectedBus?.id === bus.id ? 'border-gold-500 bg-gold-50/20' : 'border-gray-100 hover:border-gray-300 bg-white'}`}
                        >
                          <div>
                            <span className="block text-xs font-extrabold text-gray-900">{bus.name}</span>
                            <span className="block text-[10px] font-mono text-gray-400">{bus.number} | {bus.from} ➔ {bus.to} | Departure {bus.departureTime}</span>
                          </div>
                          <span className="font-display text-sm font-black text-slate-800">₹{bus.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!offlineSelectedBus) {
                        alert('Please select a bus schedule first');
                        return;
                      }
                      setOfflineStep(2);
                    }}
                    className="bg-slate-950 hover:bg-slate-900 text-white font-sans text-xs font-bold px-6 py-3 rounded-full transition cursor-pointer shadow-md"
                  >
                    Load Seating Grid ➔
                  </button>
                </div>
              )}

              {/* STEP 2: RENDER LIVE SEAT SELECTION */}
              {offlineStep === 2 && offlineSelectedBus && (
                <div className="space-y-4">
                  <button 
                    onClick={() => setOfflineStep(1)}
                    className="text-xs font-bold text-gray-400 hover:text-gray-600 transition"
                  >
                    ← Back to schedule
                  </button>
                  <SeatSelection
                    bus={offlineSelectedBus}
                    journeyDate={offlineDate}
                    isAdminMode={true}
                    onContinue={(seats, fare) => {
                      setOfflineSeats(seats);
                      setOfflineFare(fare);
                      setOfflineStep(3);
                    }}
                  />
                </div>
              )}

              {/* STEP 3: TRAVELER REGISTRATION */}
              {offlineStep === 3 && offlineSelectedBus && (
                <form onSubmit={handleOfflineBookingSubmit} className="space-y-6 max-w-xl">
                  <button 
                    type="button"
                    onClick={() => setOfflineStep(2)}
                    className="text-xs font-bold text-gray-400 hover:text-gray-600 transition"
                  >
                    ← Back to seating
                  </button>

                  <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="block text-gray-400 font-semibold uppercase">Bus</span>
                      <span className="font-bold text-gray-800">{offlineSelectedBus.name}</span>
                    </div>
                    <div>
                      <span className="block text-gray-400 font-semibold uppercase">Date</span>
                      <span className="font-bold text-gray-800">{offlineDate}</span>
                    </div>
                    <div>
                      <span className="block text-gray-400 font-semibold uppercase">Seats Selected</span>
                      <span className="font-mono font-bold text-indigo-600">{offlineSeats.map(s => s.includes('-') ? s.split('-')[1] : s).join(', ')}</span>
                    </div>
                    <div>
                      <span className="block text-gray-400 font-semibold uppercase">Total Fare Due</span>
                      <span className="font-bold text-slate-900">₹{offlineFare}</span>
                    </div>
                  </div>

                  {/* Passenger Fields */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Passenger Name</label>
                      <input 
                        type="text" 
                        required
                        value={offlinePassenger.name}
                        onChange={(e) => setOfflinePassenger({ ...offlinePassenger, name: e.target.value })}
                        placeholder="Full Name"
                        className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-gold-400 focus:bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Age</label>
                        <input 
                          type="number" 
                          required
                          value={offlinePassenger.age}
                          onChange={(e) => setOfflinePassenger({ ...offlinePassenger, age: e.target.value })}
                          placeholder="Years"
                          className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-gold-400 focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Gender</label>
                        <select
                          value={offlinePassenger.gender}
                          onChange={(e) => setOfflinePassenger({ ...offlinePassenger, gender: e.target.value as any })}
                          className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-gold-400"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Mobile Number</label>
                      <input 
                        type="tel" 
                        required
                        maxLength={10}
                        value={offlinePassenger.mobile}
                        onChange={(e) => setOfflinePassenger({ ...offlinePassenger, mobile: e.target.value.replace(/\D/g, '') })}
                        placeholder="10-digit number"
                        className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-gold-400 focus:bg-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Payment Type Option</label>
                      <div className="grid grid-cols-3 gap-3 bg-gray-50 p-1 rounded-xl border border-gray-100">
                        {(['Cash', 'UPI', 'Pending'] as const).map((pay) => (
                          <button
                            key={pay}
                            type="button"
                            onClick={() => setOfflinePayType(pay)}
                            className={`py-2 text-xs font-bold rounded-lg transition ${offlinePayType === pay ? 'bg-white text-gold-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                          >
                            {pay}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-sans text-xs font-bold rounded-full transition shadow-md"
                  >
                    Confirm Offline Ticket Order
                  </button>
                </form>
              )}

            </div>
          )}

          {/* VIEW: BUS MANAGEMENT CRUD */}
          {activeTab === 'buses' && (
            <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm space-y-6 text-left">
              <div className="flex justify-between items-center border-b border-gray-50 pb-4">
                <h3 className="font-display text-sm font-black text-slate-900 uppercase tracking-wider">Bus Schedules Registry</h3>
                <button
                  onClick={() => {
                    setBusForm({
                      name: '', number: '', type: 'AC Sleeper (2+1)', departureTime: '21:00', arrivalTime: '05:30', duration: '8h 30m',
                      boardingPoints: 'Udaipur Reti Stand (21:00)', droppingPoints: 'Ahmedabad Kalupur (05:30)', price: 500, vipPrice: 850,
                      amenities: 'Blanket, Water Bottle, USB Charger, Reading Light', image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=400',
                      from: 'Udaipur', to: 'Ahmedabad'
                    });
                    setBusEditingId(null);
                    setShowBusForm(true);
                  }}
                  className="bg-slate-950 hover:bg-slate-900 text-white font-sans text-xs font-bold px-4 py-2 rounded-full transition flex items-center space-x-1.5 cursor-pointer shadow"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Bus Schedule</span>
                </button>
              </div>

              {showBusForm && (
                <form onSubmit={handleSaveBus} className="bg-gray-50 p-6 rounded-2xl border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
                  <div className="md:col-span-2 flex justify-between items-center mb-2 border-b border-gray-200 pb-2">
                    <h4 className="font-display text-xs font-bold text-gray-700 uppercase">{busEditingId ? 'Edit Bus Schedule' : 'Create New Bus Schedule'}</h4>
                    <button type="button" onClick={() => { setShowBusForm(false); setBusEditingId(null); }} className="text-xs text-gray-400 hover:text-gray-600">Cancel</button>
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Bus Name / Description</label>
                    <input type="text" required value={busForm.name} onChange={e => setBusForm({ ...busForm, name: e.target.value })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white" placeholder="Volvo Premium Sleeper" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Bus Number (Plate)</label>
                    <input type="text" required value={busForm.number} onChange={e => setBusForm({ ...busForm, number: e.target.value })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white" placeholder="RJ-27-PB-5001" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Bus Configuration</label>
                    <select value={busForm.type} onChange={e => setBusForm({ ...busForm, type: e.target.value })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white">
                      <option value="AC Sleeper (2+1)">AC Sleeper (2+1)</option>
                      <option value="AC Seater (2+2)">AC Seater (2+2)</option>
                      <option value="Non-AC Sleeper (2+1)">Non-AC Sleeper (2+1)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Origin City</label>
                    <input type="text" required value={busForm.from} onChange={e => setBusForm({ ...busForm, from: e.target.value })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white" placeholder="Udaipur" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Destination City</label>
                    <input type="text" required value={busForm.to} onChange={e => setBusForm({ ...busForm, to: e.target.value })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white" placeholder="Ahmedabad" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Departure Time</label>
                    <input type="text" required value={busForm.departureTime} onChange={e => setBusForm({ ...busForm, departureTime: e.target.value })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white" placeholder="21:00" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Arrival Time</label>
                    <input type="text" required value={busForm.arrivalTime} onChange={e => setBusForm({ ...busForm, arrivalTime: e.target.value })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white" placeholder="05:30" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Duration</label>
                    <input type="text" required value={busForm.duration} onChange={e => setBusForm({ ...busForm, duration: e.target.value })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white" placeholder="8h 30m" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Price (Standard)</label>
                    <input type="number" required value={busForm.price} onChange={e => setBusForm({ ...busForm, price: Number(e.target.value) })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Price (VIP Tier)</label>
                    <input type="number" required value={busForm.vipPrice} onChange={e => setBusForm({ ...busForm, vipPrice: Number(e.target.value) })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Boarding Points (Comma Separated)</label>
                    <input type="text" required value={busForm.boardingPoints} onChange={e => setBusForm({ ...busForm, boardingPoints: e.target.value })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white" placeholder="Paras Circle (20:45), Reti Stand (21:00)" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Dropping Points (Comma Separated)</label>
                    <input type="text" required value={busForm.droppingPoints} onChange={e => setBusForm({ ...busForm, droppingPoints: e.target.value })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white" placeholder="Ring Road (05:00), Kalupur (05:30)" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Amenities List (Comma Separated)</label>
                    <input type="text" required value={busForm.amenities} onChange={e => setBusForm({ ...busForm, amenities: e.target.value })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white" placeholder="Blanket, Water Bottle, USB Charger" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Bus Stock Image URL</label>
                    <input type="text" required value={busForm.image} onChange={e => setBusForm({ ...busForm, image: e.target.value })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white" />
                  </div>
                  <div className="md:col-span-2 pt-2">
                    <button type="submit" className="bg-gold-500 hover:bg-gold-600 text-gray-900 text-xs font-bold px-6 py-2.5 rounded-lg transition cursor-pointer shadow-md">
                      Save Bus Schedule
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-widest text-[9px]">
                      <th className="py-3 px-4">Bus Details</th>
                      <th className="py-3 px-4">Plate Number</th>
                      <th className="py-3 px-4">Route Info</th>
                      <th className="py-3 px-4">Schedule</th>
                      <th className="py-3 px-4">Fare (Std/VIP)</th>
                      <th className="py-3 px-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 font-medium text-gray-700">
                    {buses.map((bus) => (
                      <tr key={bus.id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4">
                          <span className="block font-bold text-gray-900">{bus.name}</span>
                          <span className="block text-[10px] text-gold-600 font-bold uppercase tracking-wider">{bus.type}</span>
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold">{bus.number}</td>
                        <td className="py-3 px-4 font-bold text-gray-800">{bus.from} ➔ {bus.to}</td>
                        <td className="py-3 px-4">
                          <span className="block font-bold text-slate-800">{bus.departureTime} ➔ {bus.arrivalTime}</span>
                          <span className="block text-[10px] text-gray-400">Duration: {bus.duration}</span>
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">₹{bus.price} / ₹{bus.vipPrice}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center space-x-2">
                            <button
                              onClick={() => {
                                setBusEditingId(bus.id);
                                setBusForm({
                                  name: bus.name, number: bus.number, type: bus.type, departureTime: bus.departureTime,
                                  arrivalTime: bus.arrivalTime, duration: bus.duration, boardingPoints: bus.boardingPoints.join(', '),
                                  droppingPoints: bus.droppingPoints.join(', '), price: bus.price, vipPrice: bus.vipPrice,
                                  amenities: bus.amenities.join(', '), image: bus.image, from: bus.from, to: bus.to
                                });
                                setShowBusForm(true);
                              }}
                              className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                              title="Edit Bus"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteBus(bus.id)}
                              className="p-1 rounded bg-red-50 hover:bg-red-100 text-red-600 transition"
                              title="Delete Bus"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: ROUTE MANAGEMENT CRUD */}
          {activeTab === 'routes' && (
            <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm space-y-6 text-left">
              <div className="flex justify-between items-center border-b border-gray-50 pb-4">
                <h3 className="font-display text-sm font-black text-slate-900 uppercase tracking-wider">Intercity Routes Directory</h3>
                <button
                  onClick={() => {
                    setRouteForm({ from: '', to: '', distance: '' });
                    setRouteEditingId(null);
                    setShowRouteForm(true);
                  }}
                  className="bg-slate-950 hover:bg-slate-900 text-white font-sans text-xs font-bold px-4 py-2 rounded-full transition flex items-center space-x-1.5 cursor-pointer shadow"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Intercity Route</span>
                </button>
              </div>

              {showRouteForm && (
                <form onSubmit={handleSaveRoute} className="bg-gray-50 p-6 rounded-2xl border border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
                  <div className="sm:col-span-3 flex justify-between items-center mb-2 border-b border-gray-200 pb-2">
                    <h4 className="font-display text-xs font-bold text-gray-700 uppercase">{routeEditingId ? 'Edit Route' : 'Create New Route'}</h4>
                    <button type="button" onClick={() => { setShowRouteForm(false); setRouteEditingId(null); }} className="text-xs text-gray-400 hover:text-gray-600">Cancel</button>
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">From City</label>
                    <input type="text" required value={routeForm.from} onChange={e => setRouteForm({ ...routeForm, from: e.target.value })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white" placeholder="Udaipur" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">To City</label>
                    <input type="text" required value={routeForm.to} onChange={e => setRouteForm({ ...routeForm, to: e.target.value })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white" placeholder="Ahmedabad" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Distance / Spec</label>
                    <input type="text" required value={routeForm.distance} onChange={e => setRouteForm({ ...routeForm, distance: e.target.value })} className="w-full text-xs font-semibold p-2.5 rounded-lg border border-gray-200 bg-white" placeholder="260 km" />
                  </div>
                  <div className="sm:col-span-3 pt-2">
                    <button type="submit" className="bg-gold-500 hover:bg-gold-600 text-gray-900 text-xs font-bold px-6 py-2.5 rounded-lg transition cursor-pointer shadow-md">
                      Save Intercity Route
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-widest text-[9px]">
                      <th className="py-3 px-4">Origin City</th>
                      <th className="py-3 px-4">Destination City</th>
                      <th className="py-3 px-4">Distance (km)</th>
                      <th className="py-3 px-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 font-medium text-gray-700">
                    {routes.map((route) => (
                      <tr key={route.id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4 font-bold text-gray-900">{route.from}</td>
                        <td className="py-3 px-4 font-bold text-gray-900">{route.to}</td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-500">{route.distance}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center space-x-2">
                            <button
                              onClick={() => {
                                setRouteEditingId(route.id);
                                setRouteForm({ from: route.from, to: route.to, distance: route.distance });
                                setShowRouteForm(true);
                              }}
                              className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                              title="Edit Route"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteRoute(route.id)}
                              className="p-1 rounded bg-red-50 hover:bg-red-100 text-red-600 transition"
                              title="Delete Route"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: WEBSITE SETTINGS & ADMIN PASSWORD */}
          {activeTab === 'settings' && (
            <div className="space-y-8 text-left">
              {/* Brand & Website settings */}
              <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm">
                <h3 className="font-display text-sm font-black text-slate-900 uppercase tracking-wider border-b border-gray-50 pb-3 mb-6">
                  Branding & Contact Configuration
                </h3>

                <form onSubmit={handleSaveSettings} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-2">Company / Bus Operator Name</label>
                    <input type="text" required value={settingsForm.name} onChange={e => setSettingsForm({ ...settingsForm, name: e.target.value })} className="w-full text-xs font-semibold p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-2">Company Logo (Image URL)</label>
                    <input type="text" required value={settingsForm.logo} onChange={e => setSettingsForm({ ...settingsForm, logo: e.target.value })} className="w-full text-xs font-semibold p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-2">Primary Contact Hotline</label>
                    <input type="text" required value={settingsForm.phone} onChange={e => setSettingsForm({ ...settingsForm, phone: e.target.value })} className="w-full text-xs font-semibold p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-2">WhatsApp Helpdesk Contact</label>
                    <input type="text" required value={settingsForm.whatsapp} onChange={e => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })} className="w-full text-xs font-semibold p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-2">Headquarters Office Address</label>
                    <textarea rows={2} required value={settingsForm.address} onChange={e => setSettingsForm({ ...settingsForm, address: e.target.value })} className="w-full text-xs font-semibold p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-2">Payment UPI ID receiver</label>
                    <input type="text" required value={settingsForm.upiId} onChange={e => setSettingsForm({ ...settingsForm, upiId: e.target.value })} className="w-full text-xs font-mono font-semibold p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-2">Payment UPI Receiver Name (Pay To)</label>
                    <input type="text" required value={settingsForm.upiName} onChange={e => setSettingsForm({ ...settingsForm, upiName: e.target.value })} className="w-full text-xs font-semibold p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-2">Payment QR Code (Image URL)</label>
                    <input type="text" required value={settingsForm.upiQrCode} onChange={e => setSettingsForm({ ...settingsForm, upiQrCode: e.target.value })} className="w-full text-xs font-semibold p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white" />
                  </div>
                  <div className="md:col-span-2 pt-2 border-t border-gray-100">
                    <button type="submit" className="bg-gold-500 hover:bg-gold-600 text-gray-900 text-xs font-bold px-6 py-3 rounded-full transition shadow-md">
                      Update Website Settings
                    </button>
                  </div>
                </form>
              </div>

              {/* Security Credentials Modification */}
              <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm">
                <h3 className="font-display text-sm font-black text-slate-900 uppercase tracking-wider border-b border-gray-50 pb-3 mb-6">
                  Administrator Portal Credentials
                </h3>

                <form onSubmit={handleChangeAdminPassword} className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase mb-2">Change Admin Password</label>
                    <div className="relative">
                      <input 
                        type={showPassword ? 'text' : 'password'}
                        value={adminPassword}
                        onChange={e => setAdminPassword(e.target.value)}
                        placeholder="Enter brand new admin password"
                        className="w-full text-xs font-semibold p-3 pr-10 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <button type="submit" className="bg-slate-950 hover:bg-slate-900 text-white text-xs font-bold px-5 py-2.5 rounded-full transition shadow-md cursor-pointer">
                    Change Security Password
                  </button>
                </form>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
