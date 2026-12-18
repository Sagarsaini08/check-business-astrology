# Celestia — AI-Powered Astrology & Business Prediction Platform

Celestia is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) application that acts as a personal AI astrology and business consultation atelier. It combines:

- **Vedic Planetary Calculations** via [Free Astrology API](https://freeastrologyapi.com/)
- **Transparent Chaldean Numerology** computed deterministically for the owner's name, product name, brand name, and birth date
- **Written AI Consultation Reports** generated via [Google Gemini API](https://ai.google.dev/gemini-api/docs)

---

## Project Structure

```text
celestia/
├── package.json
├── README.md
├── server/
│   ├── config/          # Environment and MongoDB configuration
│   ├── controllers/     # Auth and Consultation Report controllers
│   ├── middleware/      # JWT cookie auth guard & error handling
│   ├── models/          # Mongoose User and Report schemas
│   ├── routes/          # Express route definitions
│   ├── services/        # Free Astrology API & Google Gemini AI services
│   ├── tests/           # Node test suite
│   ├── utils/           # Chaldean numerology, JWT cookies, validators
│   ├── app.js
│   ├── server.js
│   └── .env.example
└── client/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── components/  # CelestialBackground, CelestiaLogo, Navbar, Footer, ProtectedRoute
        ├── context/     # AuthContext
        ├── pages/       # LandingPage, LoginPage, RegisterPage, DashboardPage, ConsultationPage, ReportPage
        ├── services/    # Axios API client
        └── styles/      # Luxury cosmic CSS tokens & global styles (no Tailwind)
```

---

## Prerequisites

- **Node.js** v18+ (tested on v22)
- **MongoDB** (local `mongod` instance or a MongoDB Atlas connection string)
- **Free Astrology API Key** from https://freeastrologyapi.com/
- **Google Gemini API Key** from https://aistudio.google.com/

---

## Setup Instructions

### 1. Install Dependencies

From the `celestia` directory:

```bash
npm run install:all
```

Or install separately:

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure Environment Variables

Create `server/.env` from `server/.env.example`:

```bash
cp server/.env.example server/.env
```

Edit `server/.env` and provide your keys:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/celestia
JWT_SECRET=your_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
FREE_ASTROLOGY_API_KEY=your_free_astrology_api_key
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

*(Optional)* Create `client/.env` from `client/.env.example` if your backend runs on a different URL than Vite's `/api` proxy.

### 3. Run the Application (Development)

Start the backend server in one terminal:

```bash
cd server
npm run dev
```

Start the React frontend in a second terminal:

```bash
cd client
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Verification & Build

Run backend unit & API tests:

```bash
cd server
npm test
```

Build the production frontend bundle:

```bash
cd client
npm run build
```

---

## Key Features & Ethical Safeguards

1. **HTTP-Only Cookie Authentication**: Bcrypt password hashing (`bcryptjs`) and JWT stored in `httpOnly` cookies.
2. **Real Ephemeris Only**: Planetary placements come exclusively from Free Astrology API (`/planets/extended` with `/planets` fallback and `/geo-details` coordinate lookup). Missing or failed API calls return explicit errors without fabricating planetary positions.
3. **Six-Chapter Written Consultation**:
   - **A. Personal Astrology Reading**
   - **B. Name & Numerology Analysis** (with transparent Chaldean calculation ledger)
   - **C. Business Astrology**
   - **D. Product & Brand Analysis**
   - **E. Market Performance Outlook** (includes clear scientific disclaimer)
   - **F. Recommendations** (practical business & optional reflection guidance)
4. **Expandable Technical Appendix & Print/PDF**: Raw planetary positions and original API JSON remain accessible in an expandable appendix at the end of the report, and reports support clean Print / Save as PDF formatting.
