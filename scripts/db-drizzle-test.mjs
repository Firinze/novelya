import { getDb } from './app/lib/db.server.ts';
import { sql } from 'drizzle-orm';
import 'dotenv/config';

async function main() {
  const db = getDb();
  const timeResult = await db.execute(sql`
    select coalesce(sum(duration_seconds), 0)::int as seconds
    from reading_sessions
  `);
  console.log("timeResult:", timeResult);
  console.log("type of timeResult:", typeof timeResult);
  console.log("is array:", Array.isArray(timeResult));
  console.log("keys of timeResult:", Object.keys(timeResult));
}

main().catch(console.error);
