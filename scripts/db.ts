import { Client } from "pg";

export function connectionString() {
  try { (process as any).loadEnvFile?.(".env"); } catch { /* .env optional */ }
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set (see .env.example)");
  return url.replace(/[?&]schema=[^&]+/, "");
}

export async function withClient<T>(fn: (c: Client) => Promise<T>): Promise<T> {
  const client = new Client({ connectionString: connectionString() });
  await client.connect();
  try { return await fn(client); } finally { await client.end(); }
}
