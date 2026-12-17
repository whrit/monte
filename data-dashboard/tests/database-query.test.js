"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { shouldUseNeonDriver } = require("../lib/database-query");

test("uses neon serverless driver for Neon hostnames and pg for standard Postgres", () => {
  assert.equal(shouldUseNeonDriver("postgresql://u:p@ep-cool-123.us-east-1.aws.neon.tech/neondb?sslmode=require", {}), true);
  assert.equal(shouldUseNeonDriver("postgresql://monte:secret@127.0.0.1:5432/monte?sslmode=disable", {}), false);
  assert.equal(shouldUseNeonDriver("postgresql://monte:secret@localhost:5432/monte", {}), false);
  assert.equal(shouldUseNeonDriver("postgresql://monte:secret@127.0.0.1:5432/monte", { DATABASE_DRIVER: "neon" }), true);
  assert.equal(shouldUseNeonDriver("postgresql://u:p@ep-cool.neon.tech/db", { DATABASE_DRIVER: "pg" }), false);
});
