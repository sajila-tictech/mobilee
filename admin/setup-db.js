require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const Database = require('./classes/Database');
const Login = require('./classes/Login');

async function ensureDatabaseExists(connectionString) {
  const url = new URL(connectionString);
  const dbName = url.pathname.replace(/^\//, '');
  if (!dbName) return;

  url.pathname = '/postgres';
  const client = new Client({ connectionString: url.toString() });
  await client.connect();
  const check = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
  if (check.rowCount === 0) {
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(dbName)) {
      throw new Error(`Invalid database name: ${dbName}`);
    }
    await client.query(`CREATE DATABASE "${dbName}"`);
    console.log(`Created database "${dbName}".`);
  }
  await client.end();
}

async function main() {
  const connStr = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/mobilee_qatar';
  await ensureDatabaseExists(connStr);

  const db = new Database(connStr);
  const login = new Login(db);

  const schemaSql = fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8');
  const seedSql = fs.readFileSync(path.join(__dirname, '..', 'database', 'seed.sql'), 'utf8');

  await db.query(schemaSql);
  await db.query(seedSql);
  const admin = await login.ensureDefaultAdmin();

  console.log('Database schema, seed data, and default admin ready:', admin.email);
  await db.pool.end();
}

main().catch((err) => {
  console.error('Database setup failed:', err.message);
  process.exit(1);
});
