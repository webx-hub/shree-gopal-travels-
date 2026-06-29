export interface Passenger {
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  mobile: string;
}

export interface Bus {
  id: string;
  name: string;
  number: string;
  type: string; // e.g., 'AC Sleeper 2+1', 'AC Seater 2+2', 'Non-AC Sleeper'
  departureTime: string;
  arrivalTime: string;
  duration: string;
  boardingPoints: string[];
  droppingPoints: string[];
  price: number;
  vipPrice: number;
  amenities: string[];
  image: string;
  totalSeats: number;
  from: string;
  to: string;
}

export type SeatStatus = 'available' | 'selected' | 'booked' | 'female_reserved' | 'blocked' | 'unavailable';

export interface Seat {
  id: string; // e.g., "L-VIP-1", "U-S-5"
  number: string; // e.g., "L1", "U5"
  type: 'sleeper' | 'seater';
  deck: 'lower' | 'upper';
  isVIP: boolean;
  status: SeatStatus;
  gender?: 'Male' | 'Female' | null;
}

export interface Booking {
  id: string;
  pnr: string;
  passenger: Passenger;
  busId: string;
  busName: string;
  busNumber: string;
  from: string;
  to: string;
  journeyDate: string;
  departureTime: string;
  arrivalTime: string;
  boardingPoint: string;
  droppingPoint: string;
  seats: string[];
  totalFare: number;
  paymentMethod: 'Google Pay' | 'PhonePe' | 'Paytm' | 'Cash' | 'UPI';
  paymentStatus: 'Pending' | 'Under Verification' | 'Approved' | 'Rejected' | 'Failed' | 'Expired';
  utr?: string;
  screenshot?: string;
  bookingType: 'online' | 'offline';
  userId?: string; // empty for offline or anonymous online bookings
  createdAt: string;
}

export interface WebsiteSettings {
  name: string;
  logo: string;
  favicon: string;
  phone: string;
  whatsapp: string;
  address: string;
  bannerUrl: string;
  gallery: string[];
  popularRoutes: { from: string; to: string; image: string; price: number }[];
  socialLinks: {
    facebook: string;
    instagram: string;
    twitter: string;
  };
  upiId: string;
  upiName: string;
  upiQrCode: string;
}

export interface User {
  id: string;
  username: string;
  role: 'customer' | 'admin';
  name?: string;
  mobile?: string;
}

export interface Route {
  id: string;
  from: string;
  to: string;
  distance: string;
}
