import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { sql } from 'drizzle-orm';

const databaseUrl = "postgresql://neondb_owner:npg_2XB7JpodvHPF@ep-restless-mouse-aqhcj6eu-pooler.c-8.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";
const sqlClient = neon(databaseUrl);
const db = drizzle(sqlClient);

async function main() {
  try {
    const result = await db.execute(sql`
      select c.id, c.name, c.slug, count(ci.novel_id)::int as count
      from collections c
      left join collection_items ci on ci.collection_id = c.id
      group by c.id
      order by c.updated_at desc
    `);
    console.log("collections result:", result);
    console.log("collections result.rows:", result.rows);
  } catch (err) {
    console.error("Error executing query:", err);
  }
}

main().catch(console.error);
