/**
 * Runs SQL on the Cloudflare D1 database over its HTTP API.
 * Pass the token for the access the caller needs: the blog reads with a read-only token, the puzzle
 * leaderboard writes with one that has D1 Edit permission.
 */

export type D1Token = "read" | "write";

function configured(access: D1Token) {
  const { CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_D1_DATABASE_ID, CLOUDFLARE_D1_TOKEN, CLOUDFLARE_D1_WRITE_TOKEN } =
    process.env;
  const token = access === "write" ? CLOUDFLARE_D1_WRITE_TOKEN : CLOUDFLARE_D1_TOKEN;
  return CLOUDFLARE_ACCOUNT_ID && CLOUDFLARE_D1_DATABASE_ID && token
    ? { account: CLOUDFLARE_ACCOUNT_ID, database: CLOUDFLARE_D1_DATABASE_ID, token }
    : null;
}

export function d1Configured(access: D1Token) {
  return configured(access) !== null;
}

/**
 * One SQL statement. Returns its rows, or null (not throw) when D1 is unconfigured or the query fails;
 * `label` prefixes the log line.
 */
export async function d1Query<T>(
  sql: string,
  params: unknown[] = [],
  { access = "read", label = "d1" }: { access?: D1Token; label?: string } = {},
): Promise<T[] | null> {
  const config = configured(access);
  if (!config) {
    console.warn(`[${label}] D1 env vars are not set. See .env.example.`);
    return null;
  }
  try {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${config.account}/d1/database/${config.database}/query`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ sql, params }),
      },
    );
    const body = (await res.json()) as { success: boolean; errors?: { message: string }[]; result?: { results: T[] }[] };
    if (!res.ok || !body.success) throw new Error(body.errors?.map((e) => e.message).join("; ") || `HTTP ${res.status}`);
    return body.result?.[0]?.results ?? [];
  } catch (error) {
    console.error(`[${label}] D1 query failed:`, error);
    return null;
  }
}
