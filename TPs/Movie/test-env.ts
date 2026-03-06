/**
 * Script pour tester la validation des variables d'environnement (Zod)
 * et la connexion à PostgreSQL.
 *
 * Usage (PowerShell depuis TPs/Movie/) :
 *   $env:DB_HOST="localhost"; $env:DB_PORT="5434"; $env:DB_USER="postgres"; $env:DB_PASSWORD="postgres"; $env:DB_NAME="db"
 *   npx tsx test-env.ts
 */

import { env } from "./config.js";
import { pool } from "./Infrastructure/DB.js";

console.log("Variables d'environnement (validées par Zod) :");
console.log("  DB_HOST:", env.DB_HOST);
console.log("  DB_PORT:", env.DB_PORT);
console.log("  DB_USER:", env.DB_USER);
console.log("  DB_NAME:", env.DB_NAME);
console.log("  DB_PASSWORD:", "***");

try {
  const result = await pool.query<{ now: string }>("SELECT now() AS now");
  console.log("\nConnexion PostgreSQL OK — now:", result.rows[0]?.now ?? "?");
} catch (err) {
  console.error("\nErreur connexion PostgreSQL:", err);
  process.exit(1);
} finally {
  await pool.end();
}

console.log("\nTout est OK.");
