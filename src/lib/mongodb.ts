import { Db, MongoClient } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var _mongoConnectionError: string | undefined;
}

const dbName = process.env.MONGODB_DB || "cinepulse";

export function isMongoConfigured(): boolean {
  const uri = process.env.MONGODB_URI?.trim();
  return Boolean(uri && uri.startsWith("mongodb"));
}

export async function getMongoDb(): Promise<{
  db: Db | null;
  error?: string;
}> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri || !uri.startsWith("mongodb")) {
    return {
      db: null,
      error: "MONGODB_URI is not configured. Running in interactive demo store.",
    };
  }

  try {
    if (!global._mongoClientPromise) {
      const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
        maxPoolSize: 10,
      });
      global._mongoClientPromise = client.connect();
    }

    const client = await global._mongoClientPromise;
    global._mongoConnectionError = undefined;
    return { db: client.db(dbName) };
  } catch (err) {
    global._mongoClientPromise = undefined;
    const message =
      err instanceof Error ? err.message : "Failed to connect to MongoDB";
    global._mongoConnectionError = message;
    return { db: null, error: message };
  }
}
