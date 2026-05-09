const app = require("./app");
const env = require("./config/env");
const { initPostgres } = require("./db/postgres");
const { initMongo } = require("./db/mongo");

async function startServer() {
  try {
    await initPostgres();
    await initMongo();
  } catch (error) {
    console.warn("Database init warning:", error.message);
  }

  app.listen(env.port, () => {
    console.log(`Backend listening on http://localhost:${env.port}`);
  });
}

startServer();
