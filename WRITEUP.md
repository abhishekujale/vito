# Vitto Assessment Write-up (1-2 pages draft)

## 1) Architecture decisions

- Chose a split between profile and loan endpoints to mirror real lending flows where KYC/business onboarding happens before product requests.
- Kept decision engine deterministic and synchronous for transparency in a 1-day sprint.
- Used PostgreSQL for canonical application records and MongoDB for append-only audit events.
- Kept frontend to a single page for speed and lower UX complexity while still demonstrating full lifecycle.

## 2) Trade-offs made

- Persisted profile + application in-memory for decision retrieval in this sprint version, while still writing key records/events to databases when configured.
- Skipped auth and multi-tenant partitioning to prioritize core product objective.
- Implemented rule-based scoring instead of ML for explainability and defensibility under time constraints.
- Used aggregate error schema and Joi middleware for fast but robust validation.

## 3) Decision logic rationale

- Primary signal: repayment affordability (`monthlyRevenue / EMI`) to estimate operating buffer.
- Secondary signal: credit appetite (`requestedAmount / monthlyRevenue`) to avoid disproportionate leverage.
- Tenure penalties capture repayment schedule risk at extreme short/long tenures.
- Added inconsistency penalties to catch potentially fraudulent or contradictory declarations.
- Binary decision threshold set to 65 to balance approvals and risk controls.

## 4) Reliability and edge case strategy

- Invalid/missing payloads return `400` with structured error details.
- Unknown IDs return `404` with explicit error code.
- Centralized error middleware returns consistent `500` payloads.
- Global API rate limit reduces abuse risk and accidental overload.
- Docker Compose simplifies local reproducibility for evaluator machines.

## 5) What I would improve next

- Async decision queue with status polling for better scalability and auditability.
- Comprehensive test coverage (unit + integration + contract tests).
- DB-backed read path for decisions to remove in-memory dependency.
- Rule configuration store + admin controls for dynamic threshold tuning.
- Observability stack (structured logs, metrics, trace IDs, alerting).
