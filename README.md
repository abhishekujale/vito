# Vitto - MSME Lending Decision System

Full-stack lending decision engine for MSMEs built for a 1-day sprint assessment.

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Databases: PostgreSQL (applications) + MongoDB (audit logs)
- Security/ops: Helmet, CORS, request validation, rate limiting, Docker Compose

## Architecture

- `frontend`: Single-page app to submit profile + loan inputs and display decision output.
- `backend`: REST APIs for submission and decision generation.
- `postgres`: Stores loan applications (structured transactional data).
- `mongodb`: Stores audit logs of submissions and generated decisions (event trail).

## API Endpoints

Base URL: `http://localhost:4000/api`

### Health

- `GET /health`

### Create business profile

- `POST /business-profiles`
- Body:

```json
{
  "ownerName": "Anita Sharma",
  "pan": "ABCDE1234F",
  "businessType": "retail",
  "monthlyRevenue": 250000
}
```

Response:

```json
{
  "success": true,
  "data": {
    "businessProfileId": "uuid"
  }
}
```

### Create loan application

- `POST /loan-applications`
- Body:

```json
{
  "businessProfileId": "uuid",
  "requestedAmount": 800000,
  "tenureMonths": 24,
  "loanPurpose": "Inventory expansion"
}
```

### Get decision

- `GET /decisions/:loanApplicationId`

Response:

```json
{
  "success": true,
  "data": {
    "applicationId": "uuid",
    "decision": "Approved",
    "score": 82,
    "reasons": ["NO_RISK_FLAGS"],
    "metrics": {
      "monthlyEmi": 33333.33,
      "revenueToEmiRatio": 7.5,
      "loanToRevenueMultiple": 3.2
    }
  }
}
```

## Decision Logic

Starting score: `100`

Approval threshold: `>= 65` => `Approved`, else `Rejected`.

Signals and penalties:

- Revenue-to-EMI ratio:
  - `< 1.75` => `-35`, `LOW_REVENUE`
  - `< 2.25` => `-20`, `TIGHT_CASHFLOW`
- Loan amount / monthly revenue:
  - `> 12x` => `-30`, `HIGH_LOAN_RATIO`
  - `> 8x` => `-18`, `ELEVATED_LOAN_RATIO`
- Tenure risk:
  - `< 6 months` => `-20`, `VERY_SHORT_TENURE`
  - `> 60 months` => `-12`, `VERY_LONG_TENURE`
- Consistency/fraud checks:
  - Very high revenue + huge loan (`>=10L revenue and >=5Cr loan`) => `-35`, `DATA_INCONSISTENCY`
  - Loan `> 20x` monthly revenue => `-30`, `DATA_INCONSISTENCY`

Score is clamped to `0..100`.

## Edge Case Handling

- Missing/partial fields -> Joi validation errors (`400`, structured details).
- Invalid formats:
  - Malformed PAN blocked by regex.
  - Negative/non-numeric values blocked by schema constraints.
- Conflicting data handled by risk penalties and `DATA_INCONSISTENCY` reason code.
- Structured server errors returned from centralized error middleware.
- Rate limiting on `/api` routes to prevent abuse.

## Local Setup

### 1) Start databases

```bash
docker compose up -d
```

### 2) Run backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 3) Run frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend: `http://localhost:5173`
Backend: `http://localhost:4000`

## Deployment Guidance

- Frontend: deploy `frontend` on Vercel/Netlify.
- Backend: deploy `backend` on Render/Railway/Fly.
- Add managed Postgres + MongoDB connection strings in backend environment variables.
- Set frontend `VITE_API_BASE_URL` to deployed backend URL.

## What I would improve next

- Add async decision processing with a queue and `/decision-status/:id` polling.
- Add authentication and per-client rate limit quotas.
- Add integration tests and contract tests for API schema.
- Add observability (structured logs + traces + dashboard).
