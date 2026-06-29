import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import BusSearchRow from './components/BusSearchRow';
import BusCard from './components/BusCard';
import SeatSelection from './components/SeatSelection';
import PassengerForm from './components/PassengerForm';
import PaymentView from './components/PaymentView';
import TicketPDF from './components/TicketPDF';
import CustomerDashboard from './components/CustomerDashboard';
import AdminPanel from './components/AdminPanel';
import { WebsiteSettings, User, Bus, Booking } from './types';
import { 
  Sparkles, ShieldCheck, Armchair, Coffee, Tv, Wifi, Compass, HelpCircle, 
  MapPin, Phone, MessageSquare, KeyRound, Eye, EyeOff, UserCheck, ChevronDown 
} from 'lucide-react';

export default function App() {
  // Navigation View Router
  const [view, setView] = useState<string>('home');
  
  // App-wide data states
  const [settings, setSettings] = useState<WebsiteSettings>({
    name: "Shree Gopal Travels",
    logo: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&q=80&w=200",
    favicon: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&q=80&w=32",
    phone: "+91 94141 56111",
    whatsapp: "+91 94141 56111",
    address: "Shree Gopal Travels, Near Bus Stand, Udaipur, Rajasthan",
    bannerUrl: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=1200",
    gallery: [],
    popularRoutes: [],
    socialLinks: { facebook: '', instagram: '', twitter: '' },
    upiId: "kaushalteli56-1@okicici",
    upiName: "Kaushal Teli",
    upiQrCode: ""
  });

  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  
  // Search state
  const [buses, setBuses] = useState<Bus[]>([]);
  const [searchParams, setSearchParams] = useState({
    from: '', to: '', date: new Date().toISOString().split('T')[0], passengers: 1
  });

  // Active Booking funnel states
  const [selectedBus, setSelectedBus] = useState<Bus | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [totalFare, setTotalFare] = useState(0);
  const [boardingPoint, setBoardingPoint] = useState('');
  const [droppingPoint, setDroppingPoint] = useState('');
  const [passengerDetails, setPassengerDetails] = useState<{ name: string; age: number; gender: 'Male' | 'Female' | 'Other'; mobile: string } | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  // Filters State for search
  const [filterAc, setFilterAc] = useState<boolean | null>(null); // null means any
  const [filterSleeper, setFilterSleeper] = useState<boolean | null>(null); // null means any
  const [filterTime, setFilterTime] = useState<'morning' | 'afternoon' | 'evening' | 'night' | null>(null);
  const [sortByPrice, setSortByPrice] = useState<boolean>(false);

  // Auth inputs
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authMobile, setAuthMobile] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // FAQ open toggler state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // Load website settings and active session on mount
  useEffect(() => {
    const initApp = async () => {
      try {
        // Load settings
        const settingsRes = await fetch('/api/settings');
        if (settingsRes.ok) {
          const s = await settingsRes.json();
          setSettings(s);
        }

        // Restore token & session
        const storedToken = localStorage.getItem('sg_token');
        if (storedToken) {
          setToken(storedToken);
          const meRes = await fetch('/api/auth/me', {
            headers: { 'Authorization': `Bearer ${storedToken}` }
          });
          if (meRes.ok) {
            const data = await meRes.json();
            setUser(data.user);
          } else {
            // Token expired
            localStorage.removeItem('sg_token');
          }
        }
      } catch (e) {
        console.error('Failed to initialize platform', e);
      }
    };
    initApp();
  }, []);

  // Fetch buses for search page
  const fetchBuses = async () => {
    try {
      const res = await fetch('/api/buses');
      if (res.ok) {
        const data = await res.json();
        setBuses(data);
      }
    } catch (e) {
      console.error('Failed to load buses', e);
    }
  };

  useEffect(() => {
    fetchBuses();
  }, [view]);

  // Handle Search submit
  const handleSearch = (from: string, to: string, date: string, passengers: number) => {
    setSearchParams({ from, to, date, passengers });
    setView('search-results');
  };

  // Filter & Sort Buses
  const getFilteredBuses = () => {
    let list = buses.filter(b => 
      b.from.toLowerCase() === searchParams.from.toLowerCase() && 
      b.to.toLowerCase() === searchParams.to.toLowerCase()
    );

    if (filterAc !== null) {
      list = list.filter(b => b.type.toLowerCase().includes('ac') === filterAc);
    }

    if (filterSleeper !== null) {
      list = list.filter(b => b.type.toLowerCase().includes('sleeper') === filterSleeper);
    }

    if (filterTime) {
      list = list.filter(b => {
        const hour = parseInt(b.departureTime.split(':')[0]);
        if (filterTime === 'morning') return hour >= 5 && hour < 12;
        if (filterTime === 'afternoon') return hour >= 12 && hour < 17;
        if (filterTime === 'evening') return hour >= 17 && hour < 21;
        return hour >= 21 || hour < 5; // Night
      });
    }

    if (sortByPrice) {
      list.sort((a, b) => a.price - b.price);
    }

    return list;
  };

  // Submit secure customer booking details after payment
  const handlePaymentSubmit = async (utr: string, screenshot?: string) => {
    if (!selectedBus || !passengerDetails) return;

    const bookingPayload = {
      passenger: passengerDetails,
      busId: selectedBus.id,
      journeyDate: searchParams.date,
      boardingPoint,
      droppingPoint,
      seats: selectedSeats,
      totalFare,
      paymentMethod: 'UPI',
      utr,
      screenshot,
      bookingType: 'online'
    };

    try {
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers,
        body: JSON.stringify(bookingPayload)
      });

      if (res.ok) {
        const data = await res.json();
        setConfirmedBooking(data.booking);
        setView('ticket');
      } else {
        const errorData = await res.json();
        alert(errorData.error || 'Failed to file booking. Try again.');
      }
    } catch (e) {
      console.error(e);
      alert('Network error during checkout');
    }
  };

  // Customer Login/Register
  const handleAuth = async (isRegister: boolean) => {
    const endpoint = isRegister ? 'register' : 'login';
    const payload = isRegister 
      ? { username: authUsername, password: authPassword, name: authName, mobile: authMobile }
      : { username: authUsername, password: authPassword };

    try {
      const res = await fetch(`/api/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setToken(data.token);
        if (rememberMe) {
          localStorage.setItem('sg_token', data.token);
        }
        
        // Redirect to dashboard or home depending on role
        if (data.user.role === 'admin') {
          setView('admin');
        } else {
          setView('dashboard');
        }

        // Clean fields
        setAuthUsername('');
        setAuthPassword('');
        setAuthName('');
        setAuthMobile('');
      } else {
        const err = await res.json();
        alert(err.error || 'Authentication Failed');
      }
    } catch (e) {
      console.error(e);
      alert('Failed to contact login server');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('sg_token');
    setView('home');
  };

  // FAQs Array data
  const FAQS_DATA = [
    { q: "How can I check my booking and PNR status?", a: "Enter your 10-digit mobile number on our login page or passenger dashboard to view real-time confirmation status of all tickets associated with your phone." },
    { q: "Is female seating prioritized or reserved?", a: "Yes. Shree Gopal Travels reserves pink-colored seats exclusively for female travelers to ensure a safe, dignified, and comfortable journey." },
    { q: "How long does payment validation take?", a: "UPI submissions containing correct UTR references are vetted and approved by our headquarters within 10 to 15 minutes, after which your confirmed boarding pass is dispatched." },
    { q: "Can I modify or cancel my boarding points?", a: "Yes. For schedule corrections or route extensions, please call our 24/7 Udaipur ticketing desk at +91 94141 56111." }
  ];

  const handleNavigate = (destination: string) => {
    setView(destination);
    // Scroll back to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0A0C10] text-white flex flex-col font-sans relative overflow-x-hidden">
      {/* Background Mesh Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#D4AF37]/10 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#1E3A8A]/15 rounded-full blur-[120px] pointer-events-none z-0"></div>
      
      {/* HEADER NAVIGATION */}
      {view !== 'admin' && (
        <Header 
          settings={settings} 
          user={user} 
          onNavigate={handleNavigate} 
          currentView={view} 
          onLogout={handleLogout}
        />
      )}

      {/* BODY CONTENT ROUTER */}
      <main className="flex-1 relative z-10">
        
        {/* VIEW: HOME LANDING PAGE */}
        {view === 'home' && (
          <div className="space-y-16 pb-20">
            {/* HERO HERO CONTAINER */}
            <div 
              className="relative min-h-[520px] bg-cover bg-center flex flex-col justify-center items-center px-4 sm:px-6 text-center"
              style={{ backgroundImage: `linear-gradient(rgba(10, 12, 16, 0.7), rgba(10, 12, 16, 0.9)), url(${settings.bannerUrl})` }}
            >
              <div className="max-w-4xl space-y-6">
                <span className="inline-block text-[10px] bg-gold-400 text-gray-900 font-extrabold px-3 py-1 rounded-full uppercase tracking-widest">
                  ★ Udaipur’s Most Trusted Travel Partner ★
                </span>
                <h1 className="font-display text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                  Premium Luxury Travel on Roadways
                </h1>
                <p className="text-xs sm:text-sm text-gray-300 max-w-xl mx-auto font-medium">
                  Book premium Volvo and Scania sleeper coaches across popular interstate routes in less than 2 minutes. Transparent fares, safe journeys.
                </p>

                {/* HORIZONTAL DESKTOP SEARCH BAR */}
                <div className="pt-6 max-w-5xl mx-auto w-full">
                  <BusSearchRow onSearch={handleSearch} />
                </div>
              </div>
            </div>

            {/* POPULAR ROUTES (BENTO GRID) */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
              <div className="text-center space-y-1">
                <h2 className="font-display text-xl sm:text-2xl font-light text-white uppercase tracking-wider">Popular Interstate <span className="text-gold-400 font-bold">Routes</span></h2>
                <p className="text-xs text-gray-400">Regular daily luxury coaches connecting major transit hubs</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {settings.popularRoutes.slice(0, 4).map((route, idx) => (
                  <div 
                    key={idx}
                    onClick={() => handleSearch(route.from, route.to, searchParams.date, 1)}
                    className="group relative h-64 rounded-3xl overflow-hidden cursor-pointer shadow-lg hover:shadow-xl transition-all duration-300 border border-white/10 hover:border-gold-500/50 bg-white/5 backdrop-blur-md"
                  >
                    <img 
                      src={route.image} 
                      alt={`${route.from} to ${route.to}`} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent flex flex-col justify-end p-5 text-left">
                      <span className="text-[10px] text-gold-400 font-bold uppercase tracking-wider">Daily Coach</span>
                      <h3 className="font-display text-base font-extrabold text-white">{route.from} ➔ {route.to}</h3>
                      <div className="flex justify-between items-center mt-1 border-t border-white/10 pt-2 text-xs">
                        <span className="text-gray-300 font-medium">From ₹{route.price}</span>
                        <span className="text-gold-400 font-bold group-hover:underline">Book Now ➔</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* WHY CHOOSE US (AMENITIES CARD) */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 bg-white/5 backdrop-blur-md border border-white/10 py-16 text-white text-left rounded-3xl shadow-2xl relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center px-6">
                
                <div className="lg:col-span-5 space-y-5">
                  <span className="text-[10px] bg-gold-400 text-gray-900 font-extrabold px-3 py-1 rounded-full uppercase tracking-widest">Premium Amenities</span>
                  <h2 className="font-display text-2xl sm:text-3xl font-black text-white uppercase tracking-wider leading-tight">
                    Travel with Dignity, Style & Ultimate Comfort
                  </h2>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Our luxury fleets are customized with modern visual grids, reading bays, charging slots, climate control, and air suspensions to deliver a seamless business-class roadway experience.
                  </p>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl space-y-2">
                    <Wifi className="h-6 w-6 text-gold-400" />
                    <h3 className="text-sm font-bold text-white">High-Speed WiFi</h3>
                    <p className="text-xs text-gray-400">Stay connected and stream seamless media throughout your commute.</p>
                  </div>
                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl space-y-2">
                    <Coffee className="h-6 w-6 text-gold-400" />
                    <h3 className="text-sm font-bold text-white">Personal Refreshments</h3>
                    <p className="text-xs text-gray-400">Complimentary water bottles and high-quality sanitized blankets.</p>
                  </div>
                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl space-y-2">
                    <Tv className="h-6 w-6 text-gold-400" />
                    <h3 className="text-sm font-bold text-white">LCD Entertainment Screens</h3>
                    <p className="text-xs text-gray-400">Individual luxury entertainment displays inside VIP sleeper cabins.</p>
                  </div>
                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl space-y-2">
                    <Armchair className="h-6 w-6 text-gold-400" />
                    <h3 className="text-sm font-bold text-white">VIP Ergonomic Berths</h3>
                    <p className="text-xs text-gray-400">Premium leatherette seats with individual reading pods and USB portals.</p>
                  </div>
                </div>

              </div>
            </section>

            {/* GALLERIES SECTION */}
            {settings.gallery && settings.gallery.length > 0 && (
              <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
                <div className="text-center space-y-1">
                  <h2 className="font-display text-xl sm:text-2xl font-light text-white uppercase tracking-wider">Our Luxury <span className="text-gold-400 font-bold">Fleet</span></h2>
                  <p className="text-xs text-gray-400">Take a virtual tour of our premium Volvo Multi-Axle sleeper coaches</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {settings.gallery.slice(0, 4).map((imgUrl, idx) => (
                    <div key={idx} className="h-48 sm:h-56 rounded-2xl overflow-hidden border border-white/10 shadow-lg hover:shadow-xl transition">
                      <img src={imgUrl} alt="Luxury Bus fleet" className="h-full w-full object-cover hover:scale-105 transition duration-500" referrerPolicy="no-referrer" />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* FAQ ACCORDION SECTION */}
            <section className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6">
              <div className="text-center space-y-1">
                <h2 className="font-display text-xl sm:text-2xl font-light text-white uppercase tracking-wider">Frequently Answered <span className="text-gold-400 font-bold">Questions</span></h2>
                <p className="text-xs text-gray-400">Clear, direct support answers for smooth interstate travels</p>
              </div>

              <div className="space-y-3">
                {FAQS_DATA.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={idx} className="backdrop-blur-md bg-white/5 rounded-2xl border border-white/10 overflow-hidden text-left shadow-lg">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full px-5 py-4 flex justify-between items-center font-display text-xs sm:text-sm font-bold text-white transition hover:bg-white/10 cursor-pointer"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180 text-gold-500' : ''}`} />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-xs text-gray-300 leading-relaxed bg-white/5 border-t border-white/5">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* VIEW: BUS SEARCH RESULTS */}
        {view === 'search-results' && (
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
            {/* Filters Sidebar (3 cols) */}
            <aside className="lg:col-span-3 space-y-6">
              <div className="backdrop-blur-md bg-white/5 rounded-3xl border border-white/10 p-5 shadow-2xl space-y-6 text-white">
                <div>
                  <h3 className="font-display text-xs font-black text-white uppercase tracking-wider mb-3">Refine Search</h3>
                  <div className="h-px bg-white/10 w-full"></div>
                </div>

                {/* Configuration Toggles */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-2">Coach Air-Con</label>
                    <div className="grid grid-cols-3 gap-1.5 bg-white/5 p-1 rounded-xl border border-white/10">
                      <button onClick={() => setFilterAc(null)} className={`py-1.5 text-[10px] font-bold rounded-lg transition ${filterAc === null ? 'bg-white/10 text-gold-400 shadow-sm' : 'text-gray-400 hover:text-white'}`}>Any</button>
                      <button onClick={() => setFilterAc(true)} className={`py-1.5 text-[10px] font-bold rounded-lg transition ${filterAc === true ? 'bg-white/10 text-gold-400 shadow-sm' : 'text-gray-400 hover:text-white'}`}>AC</button>
                      <button onClick={() => setFilterAc(false)} className={`py-1.5 text-[10px] font-bold rounded-lg transition ${filterAc === false ? 'bg-white/10 text-gold-400 shadow-sm' : 'text-gray-400 hover:text-white'}`}>Non-AC</button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-2">Coach Berth Type</label>
                    <div className="grid grid-cols-3 gap-1.5 bg-white/5 p-1 rounded-xl border border-white/10">
                      <button onClick={() => setFilterSleeper(null)} className={`py-1.5 text-[10px] font-bold rounded-lg transition ${filterSleeper === null ? 'bg-white/10 text-gold-400 shadow-sm' : 'text-gray-400 hover:text-white'}`}>Any</button>
                      <button onClick={() => setFilterSleeper(true)} className={`py-1.5 text-[10px] font-bold rounded-lg transition ${filterSleeper === true ? 'bg-white/10 text-gold-400 shadow-sm' : 'text-gray-400 hover:text-white'}`}>Sleeper</button>
                      <button onClick={() => setFilterSleeper(false)} className={`py-1.5 text-[10px] font-bold rounded-lg transition ${filterSleeper === false ? 'bg-white/10 text-gold-400 shadow-sm' : 'text-gray-400 hover:text-white'}`}>Seater</button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-2">Departure Hour</label>
                    <select
                      value={filterTime || ''}
                      onChange={(e) => setFilterTime(e.target.value as any || null)}
                      className="w-full text-xs font-semibold text-white bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2.5 focus:outline-none [&>option]:bg-slate-950 [&>option]:text-white"
                    >
                      <option value="">Any Departure Hour</option>
                      <option value="morning">Morning (5:00 AM - 12:00 PM)</option>
                      <option value="afternoon">Afternoon (12:00 PM - 5:00 PM)</option>
                      <option value="evening">Evening (5:00 PM - 9:00 PM)</option>
                      <option value="night">Night (9:00 PM - 5:00 AM)</option>
                    </select>
                  </div>

                  {/* Price Sorting */}
                  <div className="pt-2">
                    <button
                      onClick={() => setSortByPrice(!sortByPrice)}
                      className={`w-full text-xs font-bold py-2.5 rounded-xl border transition cursor-pointer ${sortByPrice ? 'border-gold-500 bg-white/15 text-gold-400 shadow-md' : 'border-white/10 bg-white/5 hover:border-white/30 text-gray-300 hover:text-white'}`}
                    >
                      {sortByPrice ? 'Sorted: Lowest Price First' : 'Sort: Lowest Price First'}
                    </button>
                  </div>
                </div>
              </div>
            </aside>

            {/* Bus Cards List (9 cols) */}
            <div className="lg:col-span-9 space-y-6">
              {/* Header result info */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white/5 backdrop-blur-md px-6 py-4 rounded-3xl border border-white/10 shadow-xl">
                <div>
                  <h2 className="font-display text-base font-bold text-white tracking-tight uppercase">
                    Available Buses from {searchParams.from} to {searchParams.to}
                  </h2>
                  <p className="text-[10px] text-gold-400 font-bold uppercase tracking-wider">Date: {searchParams.date} | Passengers: {searchParams.passengers}</p>
                </div>
                
                <button 
                  onClick={() => setView('home')} 
                  className="text-xs font-bold text-gold-400 hover:text-gold-300 transition cursor-pointer"
                >
                  Change Route ➔
                </button>
              </div>

              {/* RENDER DYNAMIC BUS CARDS */}
              {getFilteredBuses().length === 0 ? (
                <div className="text-center py-20 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 shadow-xl">
                  <h3 className="font-display text-base font-bold text-white">No coaches listed</h3>
                  <p className="text-xs text-gray-300 mt-1">Try modifying your filters, date, or contact office at {settings.phone}.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {getFilteredBuses().map((bus) => (
                    <BusCard
                      key={bus.id}
                      bus={bus}
                      availableSeatsCount={24} // simulated
                      onSelect={(b) => {
                        setSelectedBus(b);
                        setView('seat-selection');
                        window.scrollTo(0, 0);
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW: SEAT SELECTION STEP */}
        {view === 'seat-selection' && selectedBus && (
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-6 text-left">
            <button 
              onClick={() => setView('search-results')}
              className="text-xs font-bold text-gray-400 hover:text-gray-600 transition"
            >
              ← Back to results
            </button>
            <SeatSelection
              bus={selectedBus}
              journeyDate={searchParams.date}
              onContinue={(seats, fare, boarding, dropping) => {
                setSelectedSeats(seats);
                setTotalFare(fare);
                setBoardingPoint(boarding);
                setDroppingPoint(dropping);
                setView('passenger-details');
                window.scrollTo(0, 0);
              }}
            />
          </div>
        )}

        {/* VIEW: PASSENGER DETAILS FORM */}
        {view === 'passenger-details' && selectedBus && (
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-6 text-left">
            <button 
              onClick={() => setView('seat-selection')}
              className="text-xs font-bold text-gray-400 hover:text-gray-600 transition"
            >
              ← Back to seating
            </button>
            <PassengerForm
              seatsCount={selectedSeats.length}
              onNext={(pDetails) => {
                setPassengerDetails(pDetails);
                setView('payment');
                window.scrollTo(0, 0);
              }}
            />
          </div>
        )}

        {/* VIEW: PREMIUM UPI PAYMENT VIEW */}
        {view === 'payment' && selectedBus && passengerDetails && (
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-6 text-left">
            <PaymentView
              settings={settings}
              totalFare={totalFare}
              onPaymentSubmit={handlePaymentSubmit}
              onCancel={() => setView('seat-selection')}
            />
          </div>
        )}

        {/* VIEW: PDF PASS TICKETING OVERVIEW */}
        {view === 'ticket' && confirmedBooking && (
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 text-left">
            <TicketPDF
              booking={confirmedBooking}
              settings={settings}
              onClose={() => {
                setConfirmedBooking(null);
                setView('home');
              }}
            />
          </div>
        )}

        {/* VIEW: CUSTOMER DASHBOARD TRIP LOGS */}
        {view === 'dashboard' && (
          <CustomerDashboard
            settings={settings}
            token={token}
            onNavigate={handleNavigate}
          />
        )}

        {/* VIEW: CUSTOMER LOGIN & REGISTER PANEL */}
        {(view === 'login' || view === 'register') && (
          <div className="mx-auto max-w-md px-4 py-16 text-left">
            <div className="backdrop-blur-md bg-white/5 rounded-3xl border border-white/10 p-6 sm:p-8 shadow-2xl space-y-6 text-white">
              
              {/* Header info */}
              <div className="text-center space-y-2">
                <img src={settings.logo} alt={settings.name} className="h-14 w-14 rounded-full mx-auto object-cover border-2 border-gold-500 shadow-md" />
                <h2 className="font-display text-lg font-extrabold text-white tracking-tight">
                  {view === 'login' ? 'Sign In to Your Dashboard' : 'Register Customer Account'}
                </h2>
                <p className="text-xs text-gray-400">Manage trips, look up PNR schedules, and fetch tickets</p>
              </div>

              {/* Form inputs */}
              <div className="space-y-4">
                {view === 'register' && (
                  <>
                    <div>
                      <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-1.5">Full Name</label>
                      <input type="text" required value={authName} onChange={e => setAuthName(e.target.value)} placeholder="Full Name" className="w-full text-xs font-semibold p-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-gray-500 focus:bg-white/10 focus:outline-none focus:ring-1 focus:ring-gold-500" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-1.5">Mobile Number</label>
                      <input type="tel" required maxLength={10} value={authMobile} onChange={e => setAuthMobile(e.target.value.replace(/\D/g, ''))} placeholder="10-digit mobile" className="w-full text-xs font-semibold p-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-gray-500 focus:bg-white/10 focus:outline-none focus:ring-1 focus:ring-gold-500" />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-1.5">Username</label>
                  <input type="text" required value={authUsername} onChange={e => setAuthUsername(e.target.value)} placeholder="Username" className="w-full text-xs font-semibold p-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-gray-500 focus:bg-white/10 focus:outline-none focus:ring-1 focus:ring-gold-500" />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-1.5">Password</label>
                  <div className="relative">
                    <input 
                      type={showAuthPassword ? 'text' : 'password'}
                      required 
                      value={authPassword} 
                      onChange={e => setAuthPassword(e.target.value)} 
                      placeholder="Password" 
                      className="w-full text-xs font-semibold p-3 pr-10 rounded-xl border border-white/10 bg-white/5 text-white placeholder-gray-500 focus:bg-white/10 focus:outline-none focus:ring-1 focus:ring-gold-500" 
                    />
                    <button
                      type="button"
                      onClick={() => setShowAuthPassword(!showAuthPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white"
                    >
                      {showAuthPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {view === 'login' && (
                  <div className="flex justify-between items-center text-xs">
                    <label className="flex items-center space-x-1.5 text-gray-400 font-semibold cursor-pointer select-none">
                      <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} className="rounded border-white/10 text-gold-500 focus:ring-gold-500" />
                      <span>Remember Me</span>
                    </label>
                    <button type="button" onClick={() => alert('Please contact Shree Gopal support at ' + settings.phone + ' to reset credentials.')} className="text-gold-400 font-bold hover:underline">Forgot Password?</button>
                  </div>
                )}
              </div>

              {/* Submit triggers */}
              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleAuth(view === 'register')}
                  className="w-full h-12 rounded-full bg-gold-500 hover:bg-gold-600 text-gray-900 font-sans text-xs font-bold tracking-wider uppercase transition shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
                >
                  <span>{view === 'login' ? 'Sign In Now' : 'Register Now'}</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => setView(view === 'login' ? 'register' : 'login')}
                  className="w-full text-xs font-bold text-gray-400 hover:text-white text-center py-1 transition cursor-pointer"
                >
                  {view === 'login' ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
                </button>
              </div>

            </div>
          </div>
        )}

        {/* VIEW: ADMIN LOGIN (SEPARATE SECURE PAGE) */}
        {view === 'admin-login' && (
          <div className="mx-auto max-w-md px-4 py-20 text-left">
            <div className="backdrop-blur-md bg-white/5 rounded-3xl border border-white/10 p-6 sm:p-8 shadow-2xl space-y-6 text-white">
              
              {/* Header Branding (Empty fields, no hardcode hints, password hidden) */}
              <div className="text-center space-y-2">
                <img src={settings.logo} alt={settings.name} className="h-14 w-14 rounded-full mx-auto object-cover border-2 border-gold-500 shadow-md" />
                <h2 className="font-display text-lg font-black text-white uppercase tracking-wider">Management Portal</h2>
                <p className="text-xs text-gray-400">Provide official operator credentials to manage routes, buses, and fares</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-1.5">Admin Username</label>
                  <input 
                    type="text" 
                    value={authUsername}
                    onChange={e => setAuthUsername(e.target.value)}
                    placeholder="Operator Username" 
                    className="w-full text-xs font-semibold p-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-gray-500 focus:bg-white/10 focus:outline-none focus:ring-1 focus:ring-gold-500" 
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-1.5">Security Password</label>
                  <div className="relative">
                    <input 
                      type={showAuthPassword ? 'text' : 'password'}
                      value={authPassword}
                      onChange={e => setAuthPassword(e.target.value)}
                      placeholder="Operator Password" 
                      className="w-full text-xs font-semibold p-3 pr-10 rounded-xl border border-white/10 bg-white/5 text-white placeholder-gray-500 focus:bg-white/10 focus:outline-none focus:ring-1 focus:ring-gold-500" 
                    />
                    <button
                      type="button"
                      onClick={() => setShowAuthPassword(!showAuthPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-white"
                    >
                      {showAuthPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleAuth(false)}
                className="w-full h-12 rounded-full bg-gold-500 hover:bg-gold-600 text-gray-900 font-sans text-xs font-bold tracking-wider uppercase transition flex items-center justify-center space-x-2 cursor-pointer shadow-md"
              >
                <KeyRound className="h-4 w-4 text-gray-900" />
                <span>Enter Admin Console</span>
              </button>

            </div>
          </div>
        )}

        {/* VIEW: ADMIN PANEL CONTROL DECK */}
        {view === 'admin' && (
          <AdminPanel
            settings={settings}
            onUpdateSettings={setSettings}
            token={token}
            onLogout={handleLogout}
          />
        )}

      </main>

      {/* FOOTER */}
      {view !== 'admin' && (
        <Footer settings={settings} onNavigate={handleNavigate} />
      )}

    </div>
  );
}
