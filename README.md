# 🌾 Agrofy — Agricultural Supply Chain Traceability

> A full-stack hackathon-grade web application for transparent, blockchain-anchored agricultural supply chain tracking.

---

## 📦 Tech Stack

| Layer        | Technology                        |
|-------------|-----------------------------------|
| Frontend     | React.js, Pure CSS (Glassmorphism)|
| Backend      | Node.js, Express.js               |
| Database     | MongoDB (Mongoose)                |
| Storage      | IPFS via Pinata                   |
| Blockchain   | Solidity, Hardhat (local/Sepolia) |
| Auth         | JWT + bcrypt                      |
| QR Code      | qrcode (Node), qrcode.react       |

---

## 🗂 Project Structure

```
agrofy/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Signup, Login, GetMe
│   │   ├── productController.js   # Farmer creates product
│   │   ├── distributorController.js
│   │   ├── retailerController.js
│   │   └── consumerController.js  # Public product journey
│   ├── middleware/
│   │   └── auth.js                # JWT protect + role authorize
│   ├── models/
│   │   ├── User.js                # User schema (farmer/distributor/retailer)
│   │   └── Product.js             # Full product lifecycle schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── distributorRoutes.js
│   │   ├── retailerRoutes.js
│   │   └── consumerRoutes.js
│   ├── utils/
│   │   ├── ipfs.js                # Pinata IPFS upload
│   │   ├── qrCode.js              # QR generation
│   │   ├── trustScore.js          # Trust score algorithm
│   │   └── blockchain.js          # Ethers.js contract calls
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   └── common/
│       │       ├── Navbar.js
│       │       ├── TrustScoreCard.js
│       │       ├── Timeline.js
│       │       ├── ProductCard.js
│       │       └── ImageGallery.js
│       ├── context/
│       │   └── AuthContext.js
│       ├── pages/
│       │   ├── LandingPage.js
│       │   ├── LoginPage.js
│       │   ├── SignupPage.js
│       │   ├── FarmerDashboard.js
│       │   ├── DistributorDashboard.js
│       │   ├── RetailerDashboard.js
│       │   └── ConsumerPage.js
│       ├── styles/
│       │   └── global.css
│       ├── utils/
│       │   └── api.js
│       ├── App.js
│       └── index.js
│
└── blockchain/
    ├── contracts/
    │   └── AgrofyTraceability.sol
    ├── scripts/
    │   └── deploy.js
    ├── hardhat.config.js
    └── package.json
```

---

## 🚀 Setup & Run

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Git

---

### 1. Clone & Install

```bash
git clone <your-repo>
cd agrofy

# Install backend
cd backend && npm install

# Install frontend
cd ../frontend && npm install

# Install blockchain
cd ../blockchain && npm install
```

---

### 2. Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/agrofy
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d

# Pinata IPFS (get free at pinata.cloud)
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_API_KEY=your_pinata_secret
PINATA_GATEWAY=https://gateway.pinata.cloud/ipfs/

# Blockchain (fill after deploying contract)
BLOCKCHAIN_RPC_URL=http://127.0.0.1:8545
CONTRACT_ADDRESS=0x...
DEPLOYER_PRIVATE_KEY=0x...

FRONTEND_URL=http://localhost:3000
```

> ⚠️ If Pinata keys are not set, the app runs in **mock IPFS mode** — images get mock CIDs but everything else works normally.

---

### 3. Deploy Smart Contract (Optional but recommended)

**Terminal 1 — Start Hardhat node:**
```bash
cd blockchain
npx hardhat node
```

**Terminal 2 — Deploy:**
```bash
cd blockchain
npx hardhat run scripts/deploy.js --network localhost
```

Copy the `CONTRACT_ADDRESS` and one of the private keys printed by `npx hardhat node` into your backend `.env`.

---

### 4. Start the App

**Backend:**
```bash
cd backend
npm run dev
# Runs on http://localhost:5000
```

**Frontend:**
```bash
cd frontend
npm start
# Runs on http://localhost:3000
```

---

## 👥 User Roles & Flow

### 🌱 Farmer
1. Sign up with role = `farmer`
2. Go to `/farmer` dashboard
3. Click "Create Product" — fill name, quantity, price, location, images
4. System: uploads images to IPFS, registers on blockchain, generates QR

### 🚚 Distributor
1. Sign up with role = `distributor`
2. Go to `/distributor` dashboard
3. Enter the Product ID from farmer (e.g. `AGFY-A1B2C3D4`)
4. Fill logistics: transport type, temperature, pickup/delivery locations, times
5. Submit — product moves to distributor stage

### 🏪 Retailer
1. Sign up with role = `retailer`
2. Go to `/retailer` dashboard
3. Enter Product ID (must already be at distributor stage)
4. Fill: store name, location, selling price, stock
5. Submit — product lifecycle is complete

### 🛒 Consumer (No Login)
1. Scan QR code OR visit `/product/AGFY-XXXXXXXX`
2. View full journey: timeline, images, logistics, trust score
3. Leave a star review

---

## 🛡 Trust Score Algorithm

Scores 0–100, composed of 6 weighted factors:

| Factor | Max Score | Based On |
|--------|-----------|----------|
| Product Images | 20 | Number of IPFS images (7 pts each, max 20) |
| Origin Location | 15 | Farm location provided |
| Supply Chain Stages | 30 | Stages completed (10 pts each) |
| Logistics Transparency | 15 | Distributor fields filled |
| Timeline Data | 10 | Days in transit |
| Consumer Reviews | 10 | Number of reviews |

Returns both `trustScore` and `trustBreakdown` (explainable breakdown array).

---

## 🔗 API Endpoints

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/signup` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Protected |

### Products (Farmer)
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/products/create` | Farmer |
| GET | `/api/products/my` | Farmer |
| GET | `/api/products/:productId` | Protected |

### Distributor
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/distributor/product/:id` | Distributor |
| PUT | `/api/distributor/update/:id` | Distributor |
| GET | `/api/distributor/my-products` | Distributor |

### Retailer
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/retailer/product/:id` | Retailer |
| PUT | `/api/retailer/update/:id` | Retailer |
| GET | `/api/retailer/my-products` | Retailer |

### Consumer (Public)
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/consumer/product/:id` | Public |
| POST | `/api/consumer/product/:id/review` | Public |

---

## ⛓ Smart Contract

**`AgrofyTraceability.sol`** — Deployed on Hardhat local or Sepolia testnet.

Functions:
- `registerProduct(productId, farmerName, origin, timestamp)` — Farmer stage
- `updateStage(productId, stage, actorName, timestamp)` — Distributor/Retailer
- `getProduct(productId)` — Read product info
- `getStageRecord(productId, index)` — Read history

---

## 🎨 Design System

Pure CSS glassmorphism with:
- `--glass-bg`: `rgba(255,255,255,0.10)` + `backdrop-filter: blur(18px)`
- Deep forest green background gradient
- Fonts: **Playfair Display** (headings) + **DM Sans** (body) + **JetBrains Mono** (IDs/hashes)
- Role accent colors: Green (Farmer), Blue (Distributor), Purple (Retailer), Amber (Consumer)

---

## 🧪 Quick Test Flow

```bash
# 1. Register farmer
POST /api/auth/signup
{ "name": "Raj Kumar", "email": "raj@farm.in", "password": "test123", "role": "farmer" }

# 2. Create product (use returned JWT as Bearer token)
POST /api/products/create
{ "name": "Alphonso Mango", "quantity": 100, "harvestDate": "2025-03-15",
  "basePrice": 80, "farmerLocation": "Ratnagiri, Maharashtra", "category": "Fruit" }

# 3. Get productId from response, e.g. "AGFY-A1B2C3D4"

# 4. Register distributor & add logistics
PUT /api/distributor/update/AGFY-A1B2C3D4
{ "transportType": "Refrigerated Truck", "temperature": 8,
  "pickupLocation": "Ratnagiri", "deliveryLocation": "Mumbai" }

# 5. Register retailer & finalize
PUT /api/retailer/update/AGFY-A1B2C3D4
{ "sellingPrice": 120, "stock": 50, "storeName": "FreshMart", "storeLocation": "Juhu, Mumbai" }

# 6. Consumer views (no auth)
GET /api/consumer/product/AGFY-A1B2C3D4
```

---

## 🏆 Hackathon Highlights

- ✅ End-to-end traceability: Farmer → Distributor → Retailer → Consumer
- ✅ IPFS decentralized image storage (Pinata)
- ✅ Blockchain-anchored product identity (Solidity + Hardhat)
- ✅ JWT role-based authentication (3 roles)
- ✅ QR code generation linked to public product page
- ✅ Explainable Trust Score (0–100) with breakdown
- ✅ Glassmorphism UI with animated timeline
- ✅ Consumer public page — zero login friction
- ✅ Mock mode for IPFS & blockchain (works without external services)

---

*Built with ❤️ for agricultural transparency*
