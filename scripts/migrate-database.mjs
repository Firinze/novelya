import { neon } from '@neondatabase/serverless';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function loadDotEnv() {
  const envPath = path.join(projectRoot, '.env');

  if (!existsSync(envPath)) {
    return;
  }

  const lines = readFileSync(envPath, 'utf8').split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const separatorIndex = trimmed.indexOf('=');

    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    process.env[key] ??= value;
  }
}

loadDotEnv();

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('DATABASE_URL is required to run migrations.');
  process.exit(1);
}

const migrationsDir = path.join(projectRoot, 'database', 'migrations');
const sql = neon(databaseUrl);

function checksum(value) {
  return createHash('sha256').update(value).digest('hex');
}

function splitSqlStatements(input) {
  const statements = [];
  let start = 0;
  let index = 0;
  let dollarQuote = '';
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let inLineComment = false;
  let inBlockComment = false;

  while (index < input.length) {
    const char = input[index];
    const next = input[index + 1];

    if (dollarQuote) {
      if (input.startsWith(dollarQuote, index)) {
        index += dollarQuote.length;
        dollarQuote = '';
        continue;
      }

      index += 1;
      continue;
    }

    if (inLineComment) {
      if (char === '\n') {
        inLineComment = false;
      }

      index += 1;
      continue;
    }

    if (inBlockComment) {
      if (char === '*' && next === '/') {
        inBlockComment = false;
        index += 2;
        continue;
      }

      index += 1;
      continue;
    }

    if (inSingleQuote) {
      if (char === "'" && next === "'") {
        index += 2;
        continue;
      }

      if (char === "'") {
        inSingleQuote = false;
      }

      index += 1;
      continue;
    }

    if (inDoubleQuote) {
      if (char === '"') {
        inDoubleQuote = false;
      }

      index += 1;
      continue;
    }

    if (char === '-' && next === '-') {
      inLineComment = true;
      index += 2;
      continue;
    }

    if (char === '/' && next === '*') {
      inBlockComment = true;
      index += 2;
      continue;
    }

    if (char === "'") {
      inSingleQuote = true;
      index += 1;
      continue;
    }

    if (char === '"') {
      inDoubleQuote = true;
      index += 1;
      continue;
    }

    if (char === '$') {
      const match = input.slice(index).match(/^\$[A-Za-z_][A-Za-z0-9_]*\$|^\$\$/);

      if (match) {
        dollarQuote = match[0];
        index += dollarQuote.length;
        continue;
      }
    }

    if (char === ';') {
      const statement = input.slice(start, index).trim();

      if (statement) {
        statements.push(statement);
      }

      start = index + 1;
    }

    index += 1;
  }

  const tail = input.slice(start).trim();

  if (tail) {
    statements.push(tail);
  }

  return statements;
}

async function ensureMigrationTable() {
  await sql.query('CREATE SCHEMA IF NOT EXISTS novelya_internal');
  await sql.query(`
    CREATE TABLE IF NOT EXISTS novelya_internal.migrations (
      name text PRIMARY KEY,
      checksum varchar(64) NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);
}

async function getAppliedMigration(name) {
  const rows = await sql.query('SELECT checksum FROM novelya_internal.migrations WHERE name = $1', [name]);
  return rows[0] ?? null;
}

async function markApplied(name, migrationChecksum) {
  await sql.query('INSERT INTO novelya_internal.migrations (name, checksum) VALUES ($1, $2)', [
    name,
    migrationChecksum,
  ]);
}

async function run() {
  await ensureMigrationTable();

  const files = (await readdir(migrationsDir)).filter((file) => file.endsWith('.sql')).sort();

  if (files.length === 0) {
    console.log('No migrations found.');
    return;
  }

  for (const file of files) {
    const fullPath = path.join(migrationsDir, file);
    const migrationSql = await readFile(fullPath, 'utf8');
    const migrationChecksum = checksum(migrationSql);
    const applied = await getAppliedMigration(file);

    if (applied) {
      if (applied.checksum !== migrationChecksum) {
        throw new Error(`Migration ${file} was already applied with a different checksum.`);
      }

      console.log(`Skipped ${file}`);
      continue;
    }

    const statements = splitSqlStatements(migrationSql);
    console.log(`Applying ${file} (${statements.length} statements)`);

    for (const statement of statements) {
      await sql.query(statement);
    }

    await markApplied(file, migrationChecksum);
    console.log(`Applied ${file}`);
  }
}

run().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
