import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable");
}
const MONGO_URI = MONGODB_URI;

type CachedConnection = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalWithMongoose = globalThis as typeof globalThis & {
  mongooseCache?: CachedConnection;
};

const cached = globalWithMongoose.mongooseCache ??= {
  conn: null,
  promise: null,
};

async function dbConnect() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGO_URI, { bufferCommands: false });
  }

  const pending = cached.promise;
  try {
    const connection = await pending;
    cached.conn = connection;
    return connection;
  } catch (error) {
    // A stale rejection must never clear a newer retry promise.
    if (cached.promise === pending) {
      cached.promise = null;
      cached.conn = null;
    }
    throw error;
  }
}

export default dbConnect;
