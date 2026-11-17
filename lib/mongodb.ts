import mongoose, { ConnectOptions } from "mongoose";

// Cached connection state to prevent opening multiple connections during hot-reloading in development.
// `mongoose.connection` holds the active connection; `isConnected` tracks our local status.
const cached: {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
} = { conn: null, promise: null };

// Fallback URI when the environment variable is not set (e.g., local development).
const MONGODB_URI = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/nextjs_app";

/**
 * Validate that a MongoDB connection string is provided.
 * In production, always supply `MONGODB_URI` through environment variables.
 */
if (!process.env.MONGODB_URI) {
  console.warn(
    "⚠️  No MONGODB_URI environment variable found. Falling back to the default local connection string."
  );
}

/**
 * Configure common connection options shared across environments.
 *
 * - `bufferCommands`: Mongoose buffers model operations until the connection is ready.
 *   Disable this to fail fast rather than silently queueing writes.
 * - `autoIndex`: Disable automatic index creation in production for performance.
 * - `sanitizeFilter`: Protects against MongoDB query selector injection attacks.
 */
const opts: ConnectOptions = {
  bufferCommands: false,
  autoIndex: process.env.NODE_ENV !== "production",
  sanitizeFilter: true,
};

/**
 * Establish a singleton Mongoose connection to MongoDB.
 *
 * On the first call, it creates the connection and caches both the resolved
 * `mongoose` instance and the underlying promise.  Subsequent calls return
 * the cached promise (still pending) or the already-resolved instance, so
 * parallel requests during the same event loop share one connection.
 *
 * @returns A promise that resolves to the connected Mongoose instance.
 */
async function dbConnect(): Promise<typeof mongoose> {
  // Reuse an existing, fully-resolved connection.
  if (cached.conn) {
    return cached.conn;
  }

  // Throw if the URI is somehow empty at runtime.
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not defined. Set it in your environment variables.");
  }

  // First call: create the connection and cache the promise so parallel callers share it.
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, opts).then((result) => {
      // Store the resolved connection for future calls.
      cached.conn = result;
      return result;
    });
  }

  // Await and return the shared promise (handles both the initial and parallel callers).
  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // On failure, clear the cache so the next call can retry.
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

export default dbConnect;
