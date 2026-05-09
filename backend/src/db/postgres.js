const { Pool } = require("pg");
const env = require("../config/env");

let pool = null;

async function initPostgres() {
  if (!env.postgresUrl) {
    return;
  }
  pool = new Pool({ connectionString: env.postgresUrl });
  await pool.query(`
    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      owner_name TEXT NOT NULL,
      pan TEXT NOT NULL,
      business_type TEXT NOT NULL,
      monthly_revenue NUMERIC NOT NULL,
      requested_amount NUMERIC NOT NULL,
      tenure_months INTEGER NOT NULL,
      loan_purpose TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);
}

async function saveApplication(application) {
  if (!pool) return;
  await pool.query(
    `INSERT INTO applications (
      id, owner_name, pan, business_type, monthly_revenue,
      requested_amount, tenure_months, loan_purpose
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
    ON CONFLICT (id) DO NOTHING`,
    [
      application.id,
      application.ownerName,
      application.pan,
      application.businessType,
      application.monthlyRevenue,
      application.requestedAmount,
      application.tenureMonths,
      application.loanPurpose,
    ]
  );
}

module.exports = {
  initPostgres,
  saveApplication,
};
