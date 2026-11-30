import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("Please add your MongoDB URI to .env");
}

type GlobalWithMongo = typeof globalThis & {
  _mongoClient?: MongoClient;
};

const globalWithMongo = globalThis as GlobalWithMongo;

// One client per process. The driver manages its own connection pool, so the
// client must be created once and reused across requests. Caching it on
// `globalThis` also keeps it alive across dev-mode hot reloads.
const client =
  globalWithMongo._mongoClient ??
  (globalWithMongo._mongoClient = new MongoClient(uri, {
    // Fail fast instead of hanging a serverless invocation for 30s.
    serverSelectionTimeoutMS: 5_000,
  }));

const RETRY_DELAY_MS = 3_000;

let retryTimer: ReturnType<typeof setTimeout> | undefined;

function scheduleReconnect() {
  if (retryTimer) return;

  retryTimer = setTimeout(() => {
    retryTimer = undefined;
    void ensureConnected().catch(() => {});
  }, RETRY_DELAY_MS);

  // Don't keep a serverless invocation alive just for the retry.
  retryTimer.unref?.();
}

/**
 * Resolves once the shared client has an open topology.
 *
 * `client.connect()` is a no-op while the client is connected. If an earlier
 * connection attempt failed, the driver closes that topology but keeps it on
 * the client, which makes every later operation throw
 * `MongoTopologyClosedError: Topology is closed`. Calling `connect()` again
 * builds a fresh topology on the same client, so existing Db/Collection
 * references (including better-auth's adapter) recover automatically.
 */
export async function ensureConnected(): Promise<void> {
  try {
    await client.connect();
  } catch (error) {
    console.error("[db] MongoDB connection failed, retrying shortly", error);
    scheduleReconnect();
    throw error;
  }
}

/**
 * Returns a database handle whose client is connected. Prefer this over using
 * the raw client directly in request paths.
 */
export async function getDb(): Promise<Db> {
  await ensureConnected();
  return client.db();
}

/**
 * Creates the indexes the app relies on. Safe to call repeatedly (createIndex is
 * a no-op when the index already exists). Failures are logged and never thrown.
 */
export async function ensureIndexes(): Promise<void> {
  try {
    const db = await getDb();
    await Promise.all([
      db.collection("cvs").createIndex({ userId: 1, updatedAt: -1 }),
      db.collection("cover_letters").createIndex({ userId: 1, updatedAt: -1 }),
      db.collection("documents").createIndex({ userId: 1, createdAt: -1 }),
      db.collection("job_applications").createIndex({ userId: 1, updatedAt: -1 }),
      db.collection("job_applications").createIndex({ userId: 1, status: 1 }),
      db.collection("user_api_keys").createIndex({ key: 1 }, { unique: true }),
      db.collection("user_api_keys").createIndex({ userId: 1 }),
    ]);
  } catch (error) {
    console.warn("[db] index creation skipped", error);
  }
}

// Kick off the connection when the server boots. Failures are retried in the
// background and must never crash the process (or the build).
void ensureConnected().catch(() => {});

export default client;
