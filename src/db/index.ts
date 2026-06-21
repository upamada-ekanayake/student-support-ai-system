import { drizzle } from 'drizzle-orm/node-postgres';
import pkg from 'pg';
const { Pool } = pkg;
import * as schema from './schema.ts';
import dotenv from 'dotenv';

dotenv.config();

// Create connection configuration with support for DATABASE_URL (Render standard) or split variables
export const createPool = () => {
  const connectionString = process.env.DATABASE_URL;
  const isProduction = process.env.NODE_ENV === 'production';
  
  // Render database connections outside their internal network or through connection strings require SSL.
  // We use rejectUnauthorized: false because Render self-signs certificates.
  const sslConfig = isProduction ? { rejectUnauthorized: false } : undefined;

  if (connectionString) {
    console.log('Initializing database pool using connection string (DATABASE_URL)...');
    return new Pool({
      connectionString,
      ssl: sslConfig,
      connectionTimeoutMillis: 15000,
    });
  }

  console.log('Initializing database pool using individual SQL credentials...');
  return new Pool({
    host: process.env.SQL_HOST,
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    database: process.env.SQL_DB_NAME,
    ssl: sslConfig,
    connectionTimeoutMillis: 15000,
  });
};

export const pool = createPool();

// Prevent unhandled pool-level errors from crashing the Node server process
pool.on('error', (err) => {
  console.error('Unexpected error on idle SQL pool client:', err);
});

// Initialize Drizzle with the active pool instance
export const db = drizzle(pool, { schema });

/**
 * Validates whether the database pool can successfully connect and run a query.
 */
export async function testConnection(): Promise<boolean> {
  let client;
  try {
    client = await pool.connect();
    await client.query('SELECT 1');
    return true;
  } catch (error: any) {
    console.error('Database connection validation check failed:', error?.message || error);
    return false;
  } finally {
    if (client) {
      client.release();
    }
  }
}
