# ✈️ GoTrip — Full Stack Travel Booking System

A production-level travel booking web application built with **React + Node.js + MongoDB (Atlas/local)**.

> **Security note:** Never commit real secrets (MongoDB URI, JWT secret, Razorpay keys). Use `backend/.env.example` as the template and keep your real `backend/.env` local.

---

## 🗂️ Project Structure

```
gotrip/
├── backend/                    # Node.js + Express API
│   ├── config/
│   │   ├── database.js         # MongoDB connection
│   │   └── schema.sql          # Database schema + sample data
│   ├── controllers/
│   │   ├── authController.js   # Register, login, profile
│   │   ├── travelController.js # Search, CRUD listings
│   │   ├── bookingController.js# Full booking CRUD
│   │   ├── paymentController.js# Payment flow (mock + Razorpay/Stripe stubs)
│   │   └── adminController.js  # Admin dashboard
│   ├── middleware/
│   │   ├── auth.js             # JWT auth + admin guard
│   │   └── errorHandler.js     # Global error handling
│   ├── routes/
│   │   ├── auth.js
│   │   ├── travel.js
│   │   ├── bookings.js
│   │   ├── payments.js
│   │   └── admin.js
│   ├── server.js               # App entry point
│   └── .env.example            # Environment variables template
│
└── frontend/                   # React + Vite
    └── src/
        ├── context/
        │   └── AuthContext.jsx  # Global auth state
        ├── services/
        │   └── api.js           # All API calls (axios)
        ├── components/
        │   ├── Navbar.jsx / .css
        │   ├── Footer.jsx / .css
        │   └── TravelCard.jsx / .css
        ├── pages/
        │   ├── HomePage          # Hero search + featured listings
        │   ├── LoginPage         # JWT login
        │   ├── RegisterPage      # Account creation
        │   ├── SearchPage        # Search with filters + sort
        │   ├── ListingDetail     # Full listing + booking sidebar
        │   ├── BookingPage       # Passenger form
        │   ├── PaymentPage       # Card/UPI/NetBanking/Wallet UI
        │   ├── PaymentSuccess    # Animated confirmation ticket
        │   ├── MyBookings        # Booking history with cancel
        │   ├── BookingDetail     # Single booking details
        │   ├── Dashboard         # User stats + quick actions
        │   ├── ProfilePage       # Edit profile + password
        │   ├── AdminPage         # Admin overview, users, bookings
        │   └── NotFound          # 404 page
        ├── styles/
        │   └── globals.css       # Design system + CSS variables
        └── utils/
            └── helpers.js        # Shared utility functions
```

---

## 🚀 Quick Start

### 1. Clone & Setup

```bash
git clone <your-repo-url>
cd gotrip
```

### 2. Database Setup (MongoDB)

#### Option A — MongoDB Atlas (recommended)
1. Create a cluster in Atlas
2. **Database Access** → create a DB user
3. **Network Access** → allow your IP (or `0.0.0.0/0` only for testing)
4. Copy the **SRV** connection string and set it in `backend/.env`:

```env
MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>/<db>?retryWrites=true&w=majority"
```

> Tip: keep the URI wrapped in quotes to avoid parsing issues.

#### Option B — Local MongoDB
Install MongoDB locally and use:

```env
MONGODB_URI="mongodb://127.0.0.1:27017/gotrip_db"
```

### 3. Backend Setup

```bash
cd backend
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit backend/.env with your MongoDB URI + JWT secret + optional Razorpay keys

npm run dev
```

Backend runs on `http://localhost:5001` if you set `PORT=5001` in `backend/.env`.

### 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

---

## 🔑 Environment Variables (backend/.env)

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 5000) |
| `MONGODB_URI` | MongoDB connection string (Atlas or local) |
| `JWT_SECRET` | Secret key for JWT tokens (**do not commit**) |
| `JWT_EXPIRES_IN` | Token expiry (default: 7d) |
| `RAZORPAY_KEY_ID` | Razorpay key (optional) |
| `RAZORPAY_KEY_SECRET` | Razorpay secret (optional) |
| `FRONTEND_URL` | Frontend URL for CORS (e.g. `http://localhost:5173`) |

> If you change the frontend port, update `FRONTEND_URL` accordingly.

---

## 💳 Payment Integration

### Mock Mode
Select **Test Mode (Mock)** in the UI to simulate payments (no real money).

### Razorpay (Real Integration)
1. Create Razorpay test keys
2. Add to `backend/.env`:
   ```
   RAZORPAY_KEY_ID=rzp_test_xxxx
   RAZORPAY_KEY_SECRET=xxxx
   ```
3. Payment flow:
   - Frontend: `frontend/src/pages/PaymentPage.jsx`
   - Backend: `POST /api/payments/initiate` and `POST /api/payments/verify`

---

## 🌐 API Reference

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login + get JWT |
| GET | `/api/auth/me` | Private | Get current user |
| PUT | `/api/auth/profile` | Private | Update profile |
| PUT | `/api/auth/change-password` | Private | Change password |

### Travel
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/travel` | Public | Search listings (with filters) |
| GET | `/api/travel/featured` | Public | Get featured by type |
| GET | `/api/travel/destinations` | Public | Popular destinations |
| GET | `/api/travel/:id` | Public | Single listing |
| POST | `/api/travel` | Admin | Create listing |
| PUT | `/api/travel/:id` | Admin | Update listing |

### Bookings
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/bookings` | Private | Create booking |
| GET | `/api/bookings` | Private | Get user's bookings |
| GET | `/api/bookings/:id` | Private | Single booking |
| PUT | `/api/bookings/:id` | Private | Update notes |
| DELETE | `/api/bookings/:id` | Private | Cancel booking |
| GET | `/api/bookings/admin/all` | Admin | All bookings |

### Payments
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/payments/initiate` | Private | Start payment |
| POST | `/api/payments/verify` | Private | Confirm payment |
| GET | `/api/payments/:booking_id` | Private | Payment status |
| GET | `/api/payments/admin/all` | Admin | All payments |

### Admin
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/admin/dashboard` | Admin | Stats + recent activity |
| GET | `/api/admin/users` | Admin | All users |
| PUT | `/api/admin/users/:id` | Admin | Activate/deactivate user |

---

## 🗄️ Database Schema

### users
`id, name, email, password (bcrypt), phone, role (user/admin), is_active, created_at`

### travel_listings
`id, type (flight/bus/package), title, source, destination, departure_time, arrival_time, price, available_seats, total_seats, airline_bus, flight_bus_number, class_type, amenities (JSON), image_url, rating, is_active`

### bookings
`id, booking_ref, user_id → users, listing_id → travel_listings, travel_type, passenger_count, passengers (JSON), total_amount, status (pending/confirmed/cancelled/completed), travel_date, notes`

### payments
`id, booking_id → bookings, payment_id, order_id, amount, currency, method, status (pending/success/failed/refunded), gateway (razorpay/stripe/mock), gateway_response (JSON), paid_at`

---

## ✨ Features Checklist

- [x] User registration & login with JWT
- [x] Password hashing with bcrypt
- [x] Protected routes (frontend + backend)
- [x] Search flights, buses, packages with filters
- [x] Booking creation with passenger details
- [x] Multi-passenger bookings
- [x] Payment flow (mock + Razorpay/Stripe stubs)
- [x] Booking confirmation with reference number
- [x] Cancel booking + seat restoration
- [x] My Bookings with status filters
- [x] User dashboard with stats
- [x] Profile & password management
- [x] Admin panel: stats, users, bookings
- [x] Toast notifications
- [x] Loading spinners
- [x] Responsive mobile design
- [x] Database transactions for data integrity
- [x] Input validation (frontend + backend)
- [x] Global error handling
- [x] 404 page

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Routing | React Router v6 |
| HTTP Client | Axios |
| Notifications | react-hot-toast |
| Backend | Node.js + Express.js |
| Database | MongoDB (Atlas/local) |
| Auth | JWT + bcryptjs |
| Validation | express-validator |
| Dev Server | nodemon |

---

## 📦 Production Deployment

```bash
# Build frontend
cd frontend && npm run build

# Serve static files from Express (add to server.js):
# app.use(express.static(path.join(__dirname, '../frontend/dist')))

# Set NODE_ENV=production in .env
# Use PM2 for process management:
npm install -g pm2
pm2 start backend/server.js --name gotrip-api
```

---

## 🛡️ GitHub / Security Checklist

Before pushing to GitHub:
- Ensure `backend/.env` is **NOT** committed
- Use `backend/.env.example` to document required variables
- Rotate keys if you ever accidentally committed them

---

*Built with ❤️ — GoTrip Travel Booking System*
