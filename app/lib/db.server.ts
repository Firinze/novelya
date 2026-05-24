import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { getEnv } from './env.server';

let database: ReturnType<typeof drizzle> | undefined;

export function getDb() {
  if (database) return database;

  const databaseUrl = getEnv('DATABASE_URL');
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required.');
  }

  database = drizzle(neon(databaseUrl));
  return database;
}
