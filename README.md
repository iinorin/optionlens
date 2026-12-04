# OptionLens

**An options strategy analyzer for understanding risk, payoff and Greeks.**

OptionLens is a full-stack web application that allows users to upload option-chain data, construct multi-leg options strategies, and analyze their potential risk and reward.

It provides Black–Scholes pricing, implied volatility, option Greeks, expiry payoff calculations, theoretical P&L visualization and AI-assisted strategy explanations.

---

## Features

### Authentication
- User registration and login using email and password.
- Password hashing with bcrypt.
- JWT-based authentication.
- User-specific strategy management.

### Option Chain Upload
- Upload option-chain data through CSV files.
- Validate required columns and contract information.
- Detect invalid prices, negative values and duplicate contracts.
- Display row-specific validation errors.
- Preview uploaded contracts.
- Store uploaded option contracts in MongoDB.

### Strategy Builder
- Build strategies with up to four option legs.
- Select BUY or SELL positions.
- Select Call (CE) or Put (PE).
- Configure strike, premium and number of lots.
- Automatically populate premiums from uploaded option-chain data.
- Save strategies for later analysis.

**Available presets:**
- Long Straddle
- Bull Call Spread
- Iron Condor

### Options Analysis Engine
- Black–Scholes option pricing.
- Implied volatility calculation using the bisection method.
- Delta, Gamma, Theta and Vega calculations.
- Net strategy Greeks.
- Expiry payoff calculation.
- Maximum profit and maximum loss.
- Exact breakeven calculation.
- Theoretical P&L curve.

### AI Strategy Explanation
- AI provider abstraction with mock and real provider implementations.
- Educational explanations of strategy risk, reward and Greeks.
- Configurable AI provider through environment variables.
- Explanations use supplied analysis results rather than inventing market data.

### Analysis History
- Store strategy data and relationships in PostgreSQL.
- Store uploaded option contracts in MongoDB.
- Save strategy analysis snapshots in MongoDB.
- Retrieve previous analysis snapshots for a strategy.

### Visualization
- Interactive expiry payoff chart.
- Theoretical P&L chart.
- Strategy risk summary.
- Individual leg analysis.
- Net Greeks overview.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Backend | NestJS, Node.js |
| Relational Database | PostgreSQL |
| Document Database | MongoDB |
| ORM | Prisma |
| ODM | Mongoose |
| Authentication | JWT, bcrypt |
| Options Engine | Pure TypeScript |
| AI Integration | Provider abstraction, OpenAI-compatible API |
| Testing | Jest |
| Containerization | Docker, Docker Compose |

---

## Architecture

OptionLens uses a monorepo structure with separate frontend, backend and calculation-engine packages.

```text
optionlens/
│
├── apps/
│   ├── web/
│   │   └── Next.js frontend
│   │
│   └── api/
│       └── NestJS backend
│           ├── auth/
│           ├── market-data/
│           ├── strategies/
│           ├── ai/
│           └── prisma/
│
├── packages/
│   └── engine/
│       └── Pure TypeScript options engine
│
├── REVIEW.md
├── ANSWERS.md
├── AI_USAGE.md
├── .env.example
└── README.md
```

### Design decisions

- The options calculation engine is independent of HTTP and database logic.
- The NestJS API handles authentication, persistence and strategy analysis.
- The Next.js application communicates with the backend through REST APIs.
- PostgreSQL stores users, strategies and strategy legs.
- MongoDB stores uploaded option contracts and analysis snapshots.
- Prisma manages PostgreSQL models and relationships.
- Mongoose manages MongoDB collections.
- The AI integration uses a provider interface, allowing mock and real implementations to be switched without changing the strategy analysis logic.

---

## Getting Started

### Prerequisites

Install the following:

- Node.js 22 or later
- npm
- Docker Desktop with Docker Compose
- Git

For running services without Docker, you will also need PostgreSQL and MongoDB.

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd optionlens
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

The root `.env.example` contains placeholder configuration values.

For running the application with Docker Compose, the database and API environment variables are configured in `docker-compose.yml`. No additional environment files are required for the default Docker setup.

For running the application without Docker, create `apps/api/.env`:

```env
DATABASE_URL="postgresql://optionlens:YOUR_PASSWORD@localhost:5432/optionlens?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
MONGODB_URI="mongodb://localhost:27017/optionlens"

AI_PROVIDER="mock"
AI_API_KEY=""
AI_BASE_URL="https://api.openai.com/v1"
AI_MODEL=""

WEB_ORIGIN="http://localhost:3001"
```

Create `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

Replace the database credentials and secret with your own local values.

Never commit actual credentials, database connection strings or API keys to Git.

### 4. Start services with Docker Compose

From the project root:

```bash
docker compose up --build -d
```

Check the running containers:

```bash
docker compose ps
```

The local services are available at:

| Service | Address |
|---|---|
| Frontend | http://localhost:3001 |
| Backend API | http://localhost:3000 |
| PostgreSQL | localhost:5432 |
| MongoDB | localhost:27017 |

View service logs:

```bash
docker compose logs -f
```

Stop the services:

```bash
docker compose down
```

This command preserves database volumes.

### 5. Run without Docker (optional)

Start PostgreSQL and MongoDB separately and configure the environment variables in `apps/api/.env`.

Start the backend from the project root:

```bash
npm run dev:api
```

Start the frontend in another terminal:

```bash
npm run dev:web
```

The frontend and backend use the addresses configured in their respective environment files.

Register an account to start using OptionLens.


---

## Sample Option Chain CSV

A sample CSV is available at:

```text
apps/api/sample-option-chain.csv
```

The required columns are:

| Column | Description |
|---|---|
| symbol | Underlying symbol |
| expiry | Expiry date |
| strike | Option strike price |
| type | CE or PE |
| ltp | Last traded price |
| bid | Best bid price |
| ask | Best ask price |
| oi | Open interest |

Example:

```csv
symbol,expiry,strike,type,ltp,bid,ask,oi
NIFTY,2026-12-31,26000,CE,250,248,252,12000
NIFTY,2026-12-31,26000,PE,180,178,182,9500
NIFTY,2026-12-31,26100,CE,190,188,192,8000
NIFTY,2026-12-31,25900,PE,150,148,152,7000
```

The application also requires the user to provide:
- Underlying spot price.
- Lot size.
- Snapshot timestamp.

Uploaded option contracts are stored in MongoDB.

---

## Options Calculation Methodology

### Black–Scholes Model

Option prices are calculated using the Black–Scholes model for European-style options.

The current implementation assumes:
- Risk-free interest rate: 6.5%.
- Dividend yield: 0%.
- European-style options.
- Time to expiry calculated using calendar days divided by 365.

### Time to Expiry

The expiry time is treated as **15:30 IST** on the selected expiry date.

The time remaining is calculated from the supplied snapshot timestamp to that expiry timestamp.

Snapshots at or after expiry are rejected.

### Implied Volatility

Implied volatility is solved numerically using the bisection method.

The calculation uses the option's last traded price and the Black–Scholes pricing model.

If a valid IV cannot be determined, the application handles the unavailable value rather than treating it as a valid volatility.

### Greeks

The engine calculates:

- **Delta:** Sensitivity of option price to changes in the underlying price.
- **Gamma:** Rate of change of delta.
- **Theta:** Time decay per calendar day.
- **Vega:** Sensitivity to a one-percentage-point change in implied volatility.

For strategy-level Greeks, individual leg Greeks are adjusted for BUY/SELL direction and multiplied by lots and lot size.

### Expiry Payoff

The expiry payoff engine calculates the combined payoff of all strategy legs.

It identifies:
- Maximum profit.
- Maximum loss.
- Exact breakeven points.
- Potentially unlimited profit or loss.

The expiry payoff is calculated using the piecewise-linear payoff of each option leg.

### Theoretical P&L

The theoretical P&L curve uses Black–Scholes prices across a range of underlying prices.

For this calculation, each leg's implied volatility is held constant.

---

## Hand-Calculated Example: Bull Call Spread

Consider the following NIFTY Bull Call Spread:

| Parameter | Value |
|---|---:|
| Underlying spot | ₹26,000 |
| Lot size | 65 |
| Lower strike | ₹26,000 |
| Higher strike | ₹26,100 |
| Lower strike premium | ₹250 |
| Higher strike premium | ₹190 |

### Strategy Legs

| Leg | Action | Strike | Premium |
|---|---|---:|---:|
| 1 | BUY CE | ₹26,000 | ₹250 |
| 2 | SELL CE | ₹26,100 | ₹190 |

### Step 1: Net Premium

Net debit per unit:

`250 - 190 = ₹60`

Total initial premium:

`60 × 65 = ₹3,900`

### Step 2: Maximum Loss

The maximum loss occurs when NIFTY expires at or below ₹26,000.

`Maximum Loss = Net Debit × Lot Size`

`= 60 × 65`

**Maximum Loss = ₹3,900**

### Step 3: Maximum Profit

The maximum profit occurs when NIFTY expires at or above ₹26,100.

`Maximum Profit = (Higher Strike - Lower Strike - Net Debit) × Lot Size`

`= (26,100 - 26,000 - 60) × 65`

`= 40 × 65`

**Maximum Profit = ₹2,600**

### Step 4: Breakeven

`Breakeven = Lower Strike + Net Debit`

`= 26,000 + 60`

**Breakeven = ₹26,060**

### Expiry Scenarios

| Expiry Spot | Strategy P&L |
|---|---:|
| ₹26,000 | -₹3,900 |
| ₹26,030 | -₹1,950 |
| ₹26,060 | ₹0 |
| ₹26,080 | +₹1,300 |
| ₹26,100 | +₹2,600 |
| ₹26,200 | +₹2,600 |

These calculations exclude brokerage, taxes and other transaction charges.

---

## Running Tests

### Options Engine Tests

From the project root:

```bash
npm run test:engine
```

The engine test suite covers:
- Black–Scholes pricing.
- Implied volatility.
- Greeks.
- Strategy payoff.
- Risk calculations.
- Breakeven calculations.
- Edge cases.

### API Tests

```bash
npm test --workspace=@optionlens/api
```

### Build Checks

```bash
npm run build --workspace=@optionlens/engine
npm run build --workspace=@optionlens/api
npm run build --workspace=@optionlens/web
```

---

## Current Limitations

The following limitations should be considered when interpreting the results:

1. The pricing engine uses Black–Scholes assumptions and does not model dividends.
2. The risk-free rate is configured at 6.5% by default.
3. The theoretical P&L curve assumes constant implied volatility for each leg.
4. Real-time exchange market data is not currently integrated. Users provide option-chain CSV data.
5. Uploaded option contracts and analysis snapshots are stored in MongoDB; PostgreSQL stores relational application data.
6. The current AI demonstration uses a mock provider by default. A real provider is implemented but requires valid API configuration.
7. Authentication currently stores the JWT in browser local storage. A production deployment should use appropriately secured HttpOnly cookies.
8. Market liquidity, slippage, margin requirements and live execution costs are not fully modeled.
9. The application is an educational analysis tool and does not provide investment advice.

---

## Project Documentation

Additional project documents:

- `REVIEW.md` — Review of the supplied trading P&L implementation.
- `ANSWERS.md` — Written answers for Part C.
- `AI_USAGE.md` — AI tools, prompts and verification process.

---

## Disclaimer

OptionLens is an educational options analysis project.

Its calculations are based on supplied market data and model assumptions. Results may differ from actual exchange prices and broker calculations.

Nothing in this application should be considered financial or investment advice.