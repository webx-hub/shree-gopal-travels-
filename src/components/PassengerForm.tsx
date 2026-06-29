import React, { useState } from 'react';
import { User, Calendar, Phone, ArrowRight, UserCheck } from 'lucide-react';

interface PassengerFormProps {
  onNext: (passenger: { name: string; age: number; gender: 'Male' | 'Female' | 'Other'; mobile: string }) => void;
  seatsCount: number;
}

export default function PassengerForm({ onNext, seatsCount }: PassengerFormProps) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [mobile, setMobile] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Please enter passenger name');
      return;
    }
    if (!age || Number(age) <= 0 || Number(age) > 120) {
      alert('Please enter a valid age');
      return;
    }
    if (!mobile || mobile.replace(/\s+/g, '').length < 10) {
      alert('Please enter a valid 10-digit mobile number');
      return;
    }
    onNext({
      name: name.trim(),
      age: Number(age),
      gender,
      mobile: mobile.replace(/\s+/g, '')
    });
  };

  return (
    <div className="w-full max-w-xl mx-auto backdrop-blur-md bg-white/5 rounded-3xl border border-white/10 p-6 sm:p-8 shadow-2xl text-white">
      <div className="flex items-center space-x-3 mb-6 text-left">
        <div className="h-10 w-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
          <UserCheck className="h-5 w-5 text-gold-400" />
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-white">Passenger Information</h3>
          <p className="text-xs text-gray-400">Fill details for the primary passenger ({seatsCount} seats selected)</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* PASSENGER NAME */}
        <div>
          <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-2 text-left">
            Passenger Name
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
              <User className="h-4 w-4" />
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name (As on ID proof)"
              className="w-full text-xs font-semibold text-white bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-1 focus:ring-gold-500 focus:bg-white/10 placeholder-gray-500"
            />
          </div>
        </div>

        {/* AGE & GENDER IN GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
          <div>
            <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-2">
              Age
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                <Calendar className="h-4 w-4" />
              </span>
              <input
                type="number"
                required
                min="1"
                max="120"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="Age in Years"
                className="w-full text-xs font-semibold text-white bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-1 focus:ring-gold-500 focus:bg-white/10 placeholder-gray-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-2">
              Gender
            </label>
            <div className="grid grid-cols-3 gap-2 bg-white/5 p-1 rounded-xl border border-white/10">
              {(['Male', 'Female', 'Other'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`py-2 text-[11px] font-bold rounded-lg transition cursor-pointer ${gender === g ? 'bg-white/10 text-gold-400 shadow-sm' : 'text-gray-400 hover:text-white'}`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* MOBILE NUMBER */}
        <div>
          <label className="block text-[10px] font-bold text-gold-400 uppercase tracking-wider mb-2 text-left">
            Mobile Number
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
              <Phone className="h-4 w-4" />
            </span>
            <input
              type="tel"
              required
              pattern="[0-9]{10}"
              maxLength={10}
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
              placeholder="10-digit Mobile Number"
              className="w-full text-xs font-semibold text-white bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-1 focus:ring-gold-500 focus:bg-white/10 placeholder-gray-500"
            />
          </div>
        </div>

        {/* PROCEED ACTION */}
        <div className="pt-4 border-t border-white/10">
          <button
            type="submit"
            className="w-full h-12 rounded-full bg-gold-400 hover:bg-gold-500 text-gray-950 font-sans text-xs font-bold tracking-wider uppercase transition flex items-center justify-center space-x-2 cursor-pointer shadow-md hover:shadow-lg active:scale-95"
          >
            <span>Proceed To Payment</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
