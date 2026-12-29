import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

process.env.MONGODB_URI ||= "mongodb://127.0.0.1:27017/serenity-db-connect-unit";
const { default: dbConnect } = await import("../src/lib/dbConnect.ts");
const cache = globalThis.mongooseCache;

test("dbConnect shares concurrent attempts, clears a rejected promise and reuses success", async (t) => {
  const original = { conn: cache.conn, promise: cache.promise };
  t.after(() => {
    cache.conn = original.conn;
    cache.promise = original.promise;
  });
  cache.conn = null;
  cache.promise = null;

  let rejectFirst;
  let calls = 0;
  const firstAttempt = new Promise((_, reject) => {
    rejectFirst = reject;
  });
  const failure = new Error("simulated connection failure");
  t.mock.method(mongoose, "connect", async () => {
    calls += 1;
    if (calls === 1) return firstAttempt;
    return mongoose;
  });

  const first = dbConnect();
  const concurrent = dbConnect();
  assert.equal(calls, 1, "simultaneous requests share one connect call");
  rejectFirst(failure);
  await assert.rejects(first, (error) => error === failure);
  await assert.rejects(concurrent, (error) => error === failure);
  assert.equal(cache.promise, null, "a rejected promise is cleared");

  const recovered = await dbConnect();
  assert.equal(recovered, mongoose);
  assert.equal(calls, 2, "a later call attempts a fresh connection");
  assert.equal(await dbConnect(), mongoose);
  assert.equal(calls, 2, "successful connection is reused");
});
