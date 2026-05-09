const { MongoClient } = require("mongodb");
const env = require("../config/env");

let client = null;
let collection = null;

async function initMongo() {
  if (!env.mongoUrl) {
    return;
  }
  client = new MongoClient(env.mongoUrl);
  await client.connect();
  collection = client.db(env.mongoDbName).collection("audit_logs");
}

async function saveAuditLog(entry) {
  if (!collection) return;
  await collection.insertOne({
    ...entry,
    createdAt: new Date(),
  });
}

module.exports = {
  initMongo,
  saveAuditLog,
};
