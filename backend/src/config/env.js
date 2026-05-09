require("dotenv").config();

const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || "development",
  postgresUrl: process.env.POSTGRES_URL || "",
  mongoUrl: process.env.MONGO_URL || "",
  mongoDbName: process.env.MONGO_DB_NAME || "vito_lending",
};

module.exports = env;
