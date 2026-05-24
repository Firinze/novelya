import { neon } from '@neondatabase/serverless';

const databaseUrl = "postgresql://neondb_owner:npg_2XB7JpodvHPF@ep-restless-mouse-aqhcj6eu-pooler.c-8.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";
const sql = neon(databaseUrl);

async function main() {
  const result = await sql.query('SELECT id, title, slug, source_novel_id FROM novels LIMIT 5');
  console.log("Novels:", result);
}

main().catch(console.error);
