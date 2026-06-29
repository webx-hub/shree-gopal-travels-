import React from 'react';
import { Mail, Phone, MapPin, MessageSquare, ShieldCheck } from 'lucide-react';
import { WebsiteSettings } from '../types';

interface FooterProps {
  settings: WebsiteSettings;
  onNavigate: (view: string) => void;
}

export default function Footer({ settings, onNavigate }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-slate-900 text-gray-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          
          {/* Logo & Slogan */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center space-x-3">
              <img 
                src={settings.logo} 
                alt={settings.name} 
                className="h-10 w-10 rounded-full object-cover shadow-sm ring-2 ring-gold-500"
                referrerPolicy="no-referrer"
              />
              <span className="font-display text-lg font-bold tracking-tight text-white">
                {settings.name}
              </span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Experience the pinnacle of luxury, safety, and comfort on roads. Book premium Volvo and Scania sleeper coaches across popular interstate routes in seconds.
            </p>
            <div className="flex space-x-4 pt-1">
              {settings.socialLinks.facebook && (
                <a href={settings.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-gold-400 transition">
                  Facebook
                </a>
              )}
              {settings.socialLinks.instagram && (
                <a href={settings.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-gold-400 transition">
                  Instagram
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white tracking-wider uppercase mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onNavigate('home')} className="hover:text-gold-400 transition text-left">
                  Book a Bus
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('gallery')} className="hover:text-gold-400 transition text-left">
                  Travel Gallery
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-gold-400 transition text-left">
                  My Bookings
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin-login')} className="hover:text-gold-400 transition text-left flex items-center space-x-1">
                  <ShieldCheck className="h-3 w-3 text-gold-400" />
                  <span>Admin Portal</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Popular Routes */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white tracking-wider uppercase mb-4">
              Popular Routes
            </h3>
            <ul className="space-y-2 text-xs">
              {settings.popularRoutes.slice(0, 4).map((route, idx) => (
                <li key={idx} className="hover:text-gold-400 transition">
                  {route.from} to {route.to}
                </li>
              ))}
            </ul>
          </div>

          {/* Office Address & Support */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white tracking-wider uppercase mb-4">
              Contact & Office
            </h3>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start space-x-2">
                <MapPin className="h-4 w-4 text-gold-400 shrink-0 mt-0.5" />
                <span className="leading-normal">{settings.address}</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-gold-400" />
                <span>Call Us: {settings.phone}</span>
              </li>
              <li className="flex items-center space-x-2">
                <MessageSquare className="h-4 w-4 text-emerald-400" />
                <a 
                  href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="hover:text-gold-400 transition"
                >
                  WhatsApp: {settings.whatsapp}
                </a>
              </li>
            </ul>
          </div>

        </div>

        <div className="border-t border-slate-800 mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-500">
          <p>© {currentYear} {settings.name}. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 sm:mt-0">
            <span>Security: SSL Encrypted</span>
            <span>Payments: 100% Secure UPI</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
