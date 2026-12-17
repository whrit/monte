"use strict";

const pgPools = new Map();

function shouldUseNeonDriver(databaseUrl, env = process.env) {
  const override = typeof env.DATABASE_DRIVER === "string" ? env.DATABASE_DRIVER.trim().toLowerCase() : "";
  if (override === "neon") return true;
  if (override === "pg" || override === "postgres") return false;
  try {
    const hostname = new URL(databaseUrl).hostname.toLowerCase();
    return hostname.endsWith(".neon.tech") || hostname.endsWith(".neon.build");
  } catch {
    return false;
  }
}

async function createDatabaseQuery(databaseUrl, env = process.env) {
  if (shouldUseNeonDriver(databaseUrl, env)) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(databaseUrl, { fullResults: true });
    return async (queryText, params = []) => {
      const result = await sql.query(queryText, params);
      return result.rows || result;
    };
  }
  const { Pool } = require("pg");
  let pool = pgPools.get(databaseUrl);
  if (!pool) {
    pool = new Pool({
      connectionString: databaseUrl,
      max: 4,
      idleTimeoutMillis: 30_000,
    });
    pgPools.set(databaseUrl, pool);
  }
  return async (queryText, params = []) => {
    const result = await pool.query(queryText, params);
    return result.rows || [];
  };
}

module.exports = {
  createDatabaseQuery,
  shouldUseNeonDriver,
};
