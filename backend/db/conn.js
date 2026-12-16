const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");

require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const databasePath = path.resolve(
  __dirname,
  "..",
  process.env.DATABASE_PATH || "./database/party_time.db",
);

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const database = new Database(databasePath);

database.pragma("foreign_keys = ON");
database.pragma("journal_mode = WAL");

module.exports = database;
