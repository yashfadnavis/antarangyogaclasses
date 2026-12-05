import mongoose from 'mongoose';

mongoose.set('strictQuery', true);

export function isDbUp(): boolean {
  return mongoose.connection.readyState === 1;
}

/** Connect with retry; the HTTP server keeps running (and answers 503) while the database is unavailable. */
export async function connectDb(uri: string, attempt = 1): Promise<void> {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000, maxPoolSize: 10 });
    console.log('[db] connected');
  } catch (err) {
    const delay = Math.min(30_000, 1000 * 2 ** attempt);
    console.error(`[db] connection failed (attempt ${attempt}): ${(err as Error).message}. Retrying in ${delay / 1000}s`);
    setTimeout(() => void connectDb(uri, attempt + 1), delay).unref();
  }
}
