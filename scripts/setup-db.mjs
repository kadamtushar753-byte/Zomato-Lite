import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function loadEnvFile(filename) {
  try {
    const contents = await readFile(path.join(projectRoot, filename), "utf8");
    for (const line of contents.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;

      const equals = trimmed.indexOf("=");
      if (equals === -1) continue;

      const key = trimmed.slice(0, equals).trim();
      let value = trimmed.slice(equals + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      if (!(key in process.env)) process.env[key] = value;
    }
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

await loadEnvFile(".env.local");
await loadEnvFile(".env");

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Add it to .env.local before running npm run db:setup.");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
const schema = await readFile(path.join(projectRoot, "db", "schema.sql"), "utf8");
const statements = schema
  .split(";")
  .map((statement) => statement.trim())
  .filter(Boolean);

for (const statement of statements) {
  await sql.query(statement);
}

const [restaurant] = await sql`
  INSERT INTO restaurants (name, cuisine, area)
  VALUES ('Ludhiana Burrito', 'Indian', 'Sector 32')
  RETURNING id
`;

await sql`
  INSERT INTO reviews (restaurant_id, rating, comment, created_at)
  VALUES
    (${restaurant.id}, 5, 'Paneer burrito is unreal', NOW() - INTERVAL '8 days'),
    (${restaurant.id}, 4, 'Good, but slow service', NOW() - INTERVAL '6 days'),
    (${restaurant.id}, 4, 'Solid. Would repeat.', NOW() - INTERVAL '2 days')
`;

const restaurants = await sql`SELECT id, name, cuisine, area FROM restaurants ORDER BY id`;
const reviews = await sql`
  SELECT id, restaurant_id, rating, comment, created_at
  FROM reviews
  ORDER BY created_at DESC
`;

console.log("Schema applied and seed data inserted.\n");
console.log("restaurants");
console.table(restaurants);
console.log("\nreviews (newest first)");
console.table(reviews);
