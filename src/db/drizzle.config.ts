import { defineConfig } from "drizzle-kit";
import * as dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

const connectionString = process.env.DATABASE_URL;
const isProduction = process.env.NODE_ENV === "production";

let dbCredentialsConfig: any;

if (connectionString) {
  dbCredentialsConfig = {
    url: connectionString,
    ssl: isProduction ? { rejectUnauthorized: false } : false,
  };
} else {
  const sqlHost = process.env.SQL_HOST || "localhost";
  const sqlDbName = process.env.SQL_DB_NAME || "student_support";
  const user = process.env.SQL_ADMIN_USER || process.env.SQL_USER || "postgres";
  const password = process.env.SQL_ADMIN_PASSWORD || process.env.SQL_PASSWORD || "";

  dbCredentialsConfig = {
    host: sqlHost,
    user: user,
    password: password,
    database: sqlDbName,
    ssl: isProduction ? { rejectUnauthorized: false } : false,
  };
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle", // Output directory for migrations.
  dialect: "postgresql",
  schemaFilter: ["public"],
  dbCredentials: dbCredentialsConfig,
  verbose: true,
});
