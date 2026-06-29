import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const SECRET = 'shree-gopal-travels-secret-key-9876543210';
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Ensure data directory and database file exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to hash password
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// JWT-like custom signed token helpers
function generateToken(payload: any): string {
  const data = Buffer.from(JSON.stringify({ ...payload, expiry: Date.now() + 24 * 60 * 60 * 1000 })).toString('base64');
  const signature = crypto.createHmac('sha256', SECRET).update(data).digest('hex');
  return `${data}.${signature}`;
}

function verifyToken(token: string): any {
  try {
    const [data, signature] = token.split('.');
    const expectedSignature = crypto.createHmac('sha256', SECRET).update(data).digest('hex');
    if (signature !== expectedSignature) return null;
    const payload = JSON.parse(Buffer.from(data, 'base64').toString('utf8'));
    if (payload.expiry < Date.now()) return null;
    return payload;
  } catch (e) {
    return null;
  }
}

// Initial/default Database Structure
const defaultDb = {
  settings: {
    name: "Shree Gopal Travels",
    logo: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&q=80&w=200",
    favicon: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&q=80&w=32",
    phone: "+91 94141 56111",
    whatsapp: "+91 94141 56111",
    address: "Shree Gopal Travels, Near Bus Stand, opposite Town Hall, Udaipur, Rajasthan 313001",
    bannerUrl: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=1200",
    gallery: [
      "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=400",
      "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&q=80&w=400",
      "https://images.unsplash.com/photo-1562620619-8bde3d5ef4e0?auto=format&fit=crop&q=80&w=400",
      "https://images.unsplash.com/photo-1557223562-6c77ef16210f?auto=format&fit=crop&q=80&w=400"
    ],
    popularRoutes: [
      { from: "Udaipur", to: "Ahmedabad", image: "https://images.unsplash.com/photo-1599827552599-eadbf5e4bf32?auto=format&fit=crop&q=80&w=400", price: 500 },
      { from: "Ahmedabad", to: "Mumbai", image: "https://images.unsplash.com/photo-1566552881560-0be862a7c445?auto=format&fit=crop&q=80&w=400", price: 1400 },
      { from: "Jaipur", to: "Delhi", image: "https://images.unsplash.com/photo-1585464231875-d9ef1f5ad396?auto=format&fit=crop&q=80&w=400", price: 600 },
      { from: "Udaipur", to: "Jaipur", image: "https://images.unsplash.com/photo-1477584322904-48790ee53aa6?auto=format&fit=crop&q=80&w=400", price: 600 }
    ],
    socialLinks: {
      facebook: "https://facebook.com/shreegopaltravels",
      instagram: "https://instagram.com/shreegopaltravels",
      twitter: "https://twitter.com/shreegopaltravels"
    },
    upiId: "kaushalteli56-1@okicici",
    upiName: "Kaushal Teli",
    upiQrCode: "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=kaushalteli56-1@okicici&pn=Kaushal%20Teli&am=1.00&cu=INR"
  },
  users: [
    {
      id: "admin-1",
      username: "admin",
      passwordHash: hashPassword("Shree Gopal"),
      role: "admin",
      name: "Administrator"
    },
    {
      id: "demo-user-1",
      username: "demo",
      passwordHash: hashPassword("demo123"),
      role: "customer",
      name: "Abhay Singh Rathod",
      mobile: "9876543210"
    }
  ],
  buses: [
    {
      id: "bus-1",
      name: "Shree Gopal Royal Volvo AC Sleeper (2+1)",
      number: "RJ-27-PB-5001",
      type: "AC Sleeper (2+1)",
      departureTime: "21:00",
      arrivalTime: "05:30",
      duration: "8h 30m",
      boardingPoints: ["Udaipur Paras Circle (20:45)", "Udaipur Reti Stand (21:00)"],
      droppingPoints: ["Ahmedabad Ring Road (05:00)", "Ahmedabad Kalupur (05:30)"],
      price: 500,
      vipPrice: 850,
      amenities: ["Blanket", "Water Bottle", "USB Charger", "Reading Light", "CCTV", "GPS", "WiFi"],
      image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=400",
      totalSeats: 36,
      from: "Udaipur",
      to: "Ahmedabad"
    },
    {
      id: "bus-2",
      name: "Shree Gopal Grand Scania Premium AC Sleeper (2+1)",
      number: "RJ-27-PB-5002",
      type: "AC Sleeper (2+1)",
      departureTime: "22:15",
      arrivalTime: "06:45",
      duration: "8h 30m",
      boardingPoints: ["Udaipur Reti Stand (22:00)", "Udaipur Sector 11 (22:15)"],
      droppingPoints: ["Ahmedabad Paldi (06:15)", "Ahmedabad Kalupur (06:45)"],
      price: 600,
      vipPrice: 950,
      amenities: ["Blanket", "Water Bottle", "USB Charger", "Individual Screen", "Reading Light", "CCTV", "GPS"],
      image: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&q=80&w=400",
      totalSeats: 36,
      from: "Udaipur",
      to: "Ahmedabad"
    },
    {
      id: "bus-3",
      name: "Shree Gopal Executive BharatBenz Seater (2+2)",
      number: "RJ-27-PB-5003",
      type: "AC Seater (2+2)",
      departureTime: "08:30",
      arrivalTime: "16:00",
      duration: "7h 30m",
      boardingPoints: ["Udaipur Paras Circle (08:15)"],
      droppingPoints: ["Ahmedabad Ring Road (15:30)", "Ahmedabad Paldi (16:00)"],
      price: 400,
      vipPrice: 650,
      amenities: ["Water Bottle", "USB Charger", "Reading Light", "Pushback Seats"],
      image: "https://images.unsplash.com/photo-1562620619-8bde3d5ef4e0?auto=format&fit=crop&q=80&w=400",
      totalSeats: 40,
      from: "Udaipur",
      to: "Ahmedabad"
    },
    {
      id: "bus-4",
      name: "Shree Gopal Superfast Sleeper (2+1)",
      number: "RJ-27-PB-6010",
      type: "AC Sleeper (2+1)",
      departureTime: "18:00",
      arrivalTime: "08:00",
      duration: "14h 00m",
      boardingPoints: ["Ahmedabad Paldi (17:45)", "Ahmedabad Ring Road (18:00)"],
      droppingPoints: ["Mumbai Borivali (07:00)", "Mumbai Sion (08:00)"],
      price: 1400,
      vipPrice: 1900,
      amenities: ["Blanket", "Water Bottle", "USB Charger", "Reading Light", "CCTV"],
      image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=400",
      totalSeats: 36,
      from: "Ahmedabad",
      to: "Mumbai"
    },
    {
      id: "bus-5",
      name: "Shree Gopal Luxury Express Sleeper",
      number: "RJ-14-PB-9022",
      type: "AC Sleeper (2+1)",
      departureTime: "23:00",
      arrivalTime: "05:00",
      duration: "6h 00m",
      boardingPoints: ["Jaipur Sindhi Camp (22:45)"],
      droppingPoints: ["Delhi IGI Airport (04:30)", "Delhi Kashmiri Gate (05:00)"],
      price: 600,
      vipPrice: 900,
      amenities: ["Blanket", "Water Bottle", "USB Charger", "Reading Light", "GPS"],
      image: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&q=80&w=400",
      totalSeats: 36,
      from: "Jaipur",
      to: "Delhi"
    }
  ],
  routes: [
    { id: "route-1", from: "Udaipur", to: "Ahmedabad", distance: "260 km" },
    { id: "route-2", from: "Ahmedabad", to: "Mumbai", distance: "530 km" },
    { id: "route-3", from: "Jaipur", to: "Delhi", distance: "270 km" },
    { id: "route-4", from: "Udaipur", to: "Jaipur", distance: "390 km" },
    { id: "route-5", from: "Indore", to: "Ahmedabad", distance: "400 km" }
  ],
  bookings: [] as any[]
};

// Database state in memory
let dbState = { ...defaultDb };

// Load DB from file
function loadDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const fileData = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(fileData);
      dbState = { ...defaultDb, ...parsed };
    } else {
      saveDb();
    }
  } catch (e) {
    console.error('Failed to load database. Using defaults.', e);
  }
}

// Save DB to file
function saveDb() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbState, null, 2), 'utf8');
  } catch (e) {
    console.error('Failed to save database.', e);
  }
}

// Initial load
loadDb();

async function startServer() {
  const app = express();

  // Middleware
  app.use(express.json({ limit: '10mb' }));

  // CORS and Session Token Injector Middleware
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    next();
  });

  // Authentication Middleware
  const authRequired = (role?: 'admin' | 'customer') => {
    return (req: any, res: any, next: any) => {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authorization required' });
      }
      const token = authHeader.split(' ')[1];
      const decoded = verifyToken(token);
      if (!decoded) {
        return res.status(401).json({ error: 'Invalid or expired token' });
      }
      req.user = decoded;
      if (role && req.user.role !== role) {
        return res.status(403).json({ error: 'Access forbidden: Insufficient role' });
      }
      next();
    };
  };

  // --- API ROUTES ---

  // Auth Endpoints
  app.post('/api/auth/register', (req, res) => {
    const { username, password, name, mobile } = req.body;
    if (!username || !password || !name) {
      return res.status(400).json({ error: 'Username, password, and name are required' });
    }
    const normalizedUsername = username.toLowerCase().trim();
    const exists = dbState.users.some(u => u.username === normalizedUsername);
    if (exists) {
      return res.status(400).json({ error: 'Username already exists' });
    }
    const newUser = {
      id: 'user-' + crypto.randomBytes(4).toString('hex'),
      username: normalizedUsername,
      passwordHash: hashPassword(password),
      role: 'customer' as const,
      name,
      mobile: mobile || ''
    };
    dbState.users.push(newUser);
    saveDb();

    const token = generateToken({ id: newUser.id, username: newUser.username, role: newUser.role });
    res.json({ token, user: { id: newUser.id, username: newUser.username, role: newUser.role, name: newUser.name, mobile: newUser.mobile } });
  });

  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    const normalizedUsername = username.toLowerCase().trim();
    // Find user
    const user = dbState.users.find(u => u.username === normalizedUsername);
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    // Check hash
    const incomingHash = hashPassword(password);
    if (user.passwordHash !== incomingHash) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const token = generateToken({ id: user.id, username: user.username, role: user.role });
    res.json({ token, user: { id: user.id, username: user.username, role: user.role, name: user.name, mobile: user.mobile } });
  });

  app.get('/api/auth/me', authRequired(), (req: any, res) => {
    const user = dbState.users.find(u => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user: { id: user.id, username: user.username, role: user.role, name: user.name, mobile: user.mobile } });
  });

  // Website Settings Endpoints
  app.get('/api/settings', (req, res) => {
    res.json(dbState.settings);
  });

  app.put('/api/settings', authRequired('admin'), (req, res) => {
    dbState.settings = { ...dbState.settings, ...req.body };
    saveDb();
    res.json({ message: 'Settings updated successfully', settings: dbState.settings });
  });

  // Change Admin Credentials endpoint (separate security mechanism)
  app.put('/api/admin/credentials', authRequired('admin'), (req, res) => {
    const { password } = req.body;
    if (!password || password.trim().length < 4) {
      return res.status(400).json({ error: 'Password must be at least 4 characters long' });
    }
    const adminIndex = dbState.users.findIndex(u => u.role === 'admin');
    if (adminIndex !== -1) {
      dbState.users[adminIndex].passwordHash = hashPassword(password);
      saveDb();
      return res.json({ message: 'Admin credentials updated successfully' });
    }
    res.status(500).json({ error: 'Admin account not found in database' });
  });

  // Buses Endpoints
  app.get('/api/buses', (req, res) => {
    res.json(dbState.buses);
  });

  app.post('/api/buses', authRequired('admin'), (req, res) => {
    const bus = { ...req.body, id: 'bus-' + crypto.randomBytes(4).toString('hex') };
    dbState.buses.push(bus);
    saveDb();
    res.status(201).json({ message: 'Bus created successfully', bus });
  });

  app.put('/api/buses/:id', authRequired('admin'), (req, res) => {
    const index = dbState.buses.findIndex(b => b.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Bus not found' });
    dbState.buses[index] = { ...dbState.buses[index], ...req.body };
    saveDb();
    res.json({ message: 'Bus updated successfully', bus: dbState.buses[index] });
  });

  app.delete('/api/buses/:id', authRequired('admin'), (req, res) => {
    const index = dbState.buses.findIndex(b => b.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Bus not found' });
    // Release seats of any pending/active bookings for this bus first, or simply remove
    dbState.buses.splice(index, 1);
    saveDb();
    res.json({ message: 'Bus deleted successfully' });
  });

  // Routes Endpoints
  app.get('/api/routes', (req, res) => {
    res.json(dbState.routes);
  });

  app.post('/api/routes', authRequired('admin'), (req, res) => {
    const route = { ...req.body, id: 'route-' + crypto.randomBytes(4).toString('hex') };
    dbState.routes.push(route);
    saveDb();
    res.status(201).json({ message: 'Route created successfully', route });
  });

  app.put('/api/routes/:id', authRequired('admin'), (req, res) => {
    const index = dbState.routes.findIndex(r => r.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Route not found' });
    dbState.routes[index] = { ...dbState.routes[index], ...req.body };
    saveDb();
    res.json({ message: 'Route updated successfully', route: dbState.routes[index] });
  });

  app.delete('/api/routes/:id', authRequired('admin'), (req, res) => {
    const index = dbState.routes.findIndex(r => r.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Route not found' });
    dbState.routes.splice(index, 1);
    saveDb();
    res.json({ message: 'Route deleted successfully' });
  });

  // Bookings Endpoints
  app.get('/api/bookings', (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = verifyToken(token);
      if (decoded) {
        if (decoded.role === 'admin') {
          // Admin gets everything
          return res.json(dbState.bookings);
        } else {
          // Customer gets their own
          const customerBookings = dbState.bookings.filter(b => b.userId === decoded.id || b.passenger.mobile === decoded.mobile);
          return res.json(customerBookings);
        }
      }
    }
    // Anonymous user can query by mobile number to download tickets
    const { mobile } = req.query;
    if (mobile) {
      const publicBookings = dbState.bookings.filter(b => b.passenger.mobile === mobile);
      return res.json(publicBookings);
    }
    res.json([]);
  });

  // Create Booking
  app.post('/api/bookings', (req, res) => {
    const { passenger, busId, journeyDate, boardingPoint, droppingPoint, seats, totalFare, paymentMethod, utr, screenshot } = req.body;
    
    if (!passenger || !busId || !journeyDate || !boardingPoint || !droppingPoint || !seats || !seats.length || !totalFare || !paymentMethod) {
      return res.status(400).json({ error: 'Incomplete booking details provided' });
    }

    const bus = dbState.buses.find(b => b.id === busId);
    if (!bus) {
      return res.status(404).json({ error: 'Selected bus not found' });
    }

    // Check if any seat is already booked/reserved for this bus and journey date
    const conflictingBooking = dbState.bookings.some(b => 
      b.busId === busId && 
      b.journeyDate === journeyDate && 
      b.paymentStatus !== 'Rejected' &&
      b.paymentStatus !== 'Failed' &&
      b.seats.some((s: string) => seats.includes(s))
    );

    if (conflictingBooking) {
      return res.status(400).json({ error: 'One or more selected seats are already booked. Please choose other seats.' });
    }

    // Try decoding token to associate with user
    let userId = undefined;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = verifyToken(token);
      if (decoded) userId = decoded.id;
    }

    const bookingId = 'BK-' + crypto.randomBytes(4).toString('hex').toUpperCase();
    const pnr = 'SG' + Math.floor(100000 + Math.random() * 900000);

    const isOffline = req.body.bookingType === 'offline';
    // Offline bookings are auto-approved if cash, otherwise status depends on pay type
    let paymentStatus: any = 'Pending';
    if (isOffline) {
      paymentStatus = req.body.paymentStatus || 'Approved';
    }

    const newBooking = {
      id: bookingId,
      pnr,
      passenger,
      busId,
      busName: bus.name,
      busNumber: bus.number,
      from: bus.from,
      to: bus.to,
      journeyDate,
      departureTime: bus.departureTime,
      arrivalTime: bus.arrivalTime,
      boardingPoint,
      droppingPoint,
      seats,
      totalFare,
      paymentMethod,
      paymentStatus,
      utr: utr || '',
      screenshot: screenshot || '',
      bookingType: isOffline ? 'offline' : 'online',
      userId,
      createdAt: new Date().toISOString()
    };

    dbState.bookings.push(newBooking);
    saveDb();
    res.status(201).json({ message: 'Booking created successfully', booking: newBooking });
  });

  // Admin Endpoints for Bookings Management
  app.put('/api/bookings/:id/status', authRequired('admin'), (req, res) => {
    const { paymentStatus } = req.body;
    if (!paymentStatus) {
      return res.status(400).json({ error: 'paymentStatus is required' });
    }
    const index = dbState.bookings.findIndex(b => b.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    dbState.bookings[index].paymentStatus = paymentStatus;
    saveDb();
    res.json({ message: 'Booking payment status updated', booking: dbState.bookings[index] });
  });

  app.delete('/api/bookings/:id', authRequired('admin'), (req, res) => {
    const index = dbState.bookings.findIndex(b => b.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    dbState.bookings.splice(index, 1);
    saveDb();
    res.json({ message: 'Booking deleted successfully' });
  });

  // Seat Availability check endpoint for specific bus and date
  app.get('/api/buses/:id/seats', (req, res) => {
    const { date } = req.query;
    if (!date) return res.status(400).json({ error: 'Date parameter is required' });

    const busId = req.params.id;
    // Get all approved, under-verification or pending bookings for this bus on this date
    const activeBookings = dbState.bookings.filter(b => 
      b.busId === busId && 
      b.journeyDate === date && 
      b.paymentStatus !== 'Rejected' && 
      b.paymentStatus !== 'Failed' &&
      b.paymentStatus !== 'Expired'
    );

    // Collect all booked seats
    const bookedSeats: string[] = [];
    const femaleReservedSeats: string[] = [];

    activeBookings.forEach(b => {
      b.seats.forEach((seat: string) => {
        bookedSeats.push(seat);
        if (b.passenger.gender === 'Female') {
          femaleReservedSeats.push(seat);
        }
      });
    });

    res.json({
      bookedSeats,
      femaleReservedSeats
    });
  });

  // --- STATS ENDPOINT FOR ADMIN ---
  app.get('/api/admin/stats', authRequired('admin'), (req, res) => {
    const today = new Date().toISOString().split('T')[0];
    const todayBookings = dbState.bookings.filter(b => b.createdAt.startsWith(today));
    
    const todayEarnings = dbState.bookings
      .filter(b => b.createdAt.startsWith(today) && b.paymentStatus === 'Approved')
      .reduce((sum, b) => sum + b.totalFare, 0);

    const pendingPayments = dbState.bookings.filter(b => b.paymentStatus === 'Under Verification' || b.paymentStatus === 'Pending').length;
    const pendingApprovals = dbState.bookings.filter(b => b.paymentStatus === 'Under Verification').length;

    // Estimate seat loads for today
    const totalBookedTodaySeats = dbState.bookings
      .filter(b => b.journeyDate === today && b.paymentStatus === 'Approved')
      .reduce((sum, b) => sum + b.seats.length, 0);

    res.json({
      todayBookingsCount: todayBookings.length,
      todayEarnings,
      pendingPayments,
      pendingApprovals,
      totalBookedTodaySeats
    });
  });

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shree Gopal Travels Premium Bus Platform running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
});
