import React from 'react';
import { Phone, MessageSquare, LogIn, User, ShieldAlert, Bus, LogOut } from 'lucide-react';
import { WebsiteSettings, User as UserType } from '../types';
import { motion } from 'motion/react';

interface HeaderProps {
  settings: WebsiteSettings;
  user: UserType | null;
  onNavigate: (view: string) => void;
  currentView: string;
  onLogout: () => void;
}

export default function Header({ settings, user, onNavigate, currentView, onLogout }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo & Name */}
        <div 
          onClick={() => onNavigate('home')} 
          className="flex cursor-pointer items-center space-x-3 transition hover:opacity-90"
        >
          <img 
            src={settings.logo} 
            alt={settings.name} 
            className="h-10 w-10 rounded-full object-cover shadow-sm ring-2 ring-gold-500"
            referrerPolicy="no-referrer"
          />
          <div className="flex flex-col">
            <span className="font-display text-lg font-bold tracking-tight text-gray-900 sm:text-xl">
              {settings.name}
            </span>
            <span className="text-[10px] font-medium tracking-widest text-gold-600 uppercase">
              Premium Luxury Travel
            </span>
          </div>
        </div>

        {/* Dynamic Navigation Items */}
        <nav className="hidden md:flex items-center space-x-8">
          <button 
            onClick={() => onNavigate('home')} 
            className={`font-sans text-sm font-medium transition-colors ${currentView === 'home' || currentView === 'search-results' ? 'text-gold-600' : 'text-gray-600 hover:text-gray-900'}`}
          >
            Book Ticket
          </button>
          <button 
            onClick={() => onNavigate('gallery')} 
            className={`font-sans text-sm font-medium transition-colors ${currentView === 'gallery' ? 'text-gold-600' : 'text-gray-600 hover:text-gray-900'}`}
          >
            Gallery
          </button>
          <a 
            href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="flex items-center space-x-1.5 font-sans text-sm font-medium text-emerald-600 hover:text-emerald-700 transition"
          >
            <MessageSquare className="h-4 w-4" />
            <span>WhatsApp Support</span>
          </a>
        </nav>

        {/* Auth / Action Button Actions */}
        <div className="flex items-center space-x-3">
          {/* Quick Contact Info */}
          <a 
            href={`tel:${settings.phone}`} 
            className="hidden lg:flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition mr-2 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100"
          >
            <Phone className="h-4 w-4 text-gold-500 animate-pulse" />
            <span className="text-xs font-semibold">{settings.phone}</span>
          </a>

          {user ? (
            <div className="flex items-center space-x-2">
              {user.role === 'admin' ? (
                <button
                  onClick={() => onNavigate('admin')}
                  className="flex items-center space-x-1 px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition shadow-sm cursor-pointer"
                >
                  <ShieldAlert className="h-3.5 w-3.5 text-gold-400" />
                  <span>Admin Panel</span>
                </button>
              ) : (
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="flex items-center space-x-1 px-4 py-2 rounded-full bg-gold-500 hover:bg-gold-600 text-gray-900 text-xs font-semibold transition shadow-sm cursor-pointer"
                >
                  <User className="h-3.5 w-3.5" />
                  <span>My Dashboard</span>
                </button>
              )}
              <button
                onClick={onLogout}
                className="p-2 rounded-full border border-gray-200 hover:bg-red-50 text-gray-500 hover:text-red-600 transition"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onNavigate('login')}
                className="flex items-center space-x-1.5 px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-full text-xs font-semibold transition"
              >
                <LogIn className="h-3.5 w-3.5 text-gray-500" />
                <span>Sign In</span>
              </button>
              <button
                onClick={() => onNavigate('admin-login')}
                className="hidden sm:flex items-center space-x-1 px-3 py-2 border border-dashed border-gray-300 text-gray-500 hover:text-slate-950 hover:border-slate-950 rounded-full text-xs font-medium transition"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>Admin Login</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
