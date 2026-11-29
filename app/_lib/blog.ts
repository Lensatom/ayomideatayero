import { cacheLife, cacheTag } from "next/cache";
import type { Post } from "@/app/(home)/_helpers/content";

/**
 * Published blog posts, read from the Cloudflare D1 database the admin app writes to.
 * Results are cached and tagged "posts"; the admin calls /api/revalidate after every save to refresh them.
 */

export const POSTS_TAG = "posts";

export type BlogPost = Post & {
  slug: string;
  /** Rendered, syntax-highlighted HTML written by the admin's editor. */
  html: string;
  updatedAt: string;
};

type Row = {
  slug: string;
  title: string;
  excerpt: string;
  cover_url: string | null;
  tags: string;
  reading_minutes: number;
  published_at: string;
  updated_at: string;
  content_html?: string;
};

function configured() {
  const { CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_D1_DATABASE_ID, CLOUDFLARE_D1_TOKEN } = process.env;
  return CLOUDFLARE_ACCOUNT_ID && CLOUDFLARE_D1_DATABASE_ID && CLOUDFLARE_D1_TOKEN
    ? { account: CLOUDFLARE_ACCOUNT_ID, database: CLOUDFLARE_D1_DATABASE_ID, token: CLOUDFLARE_D1_TOKEN }
    : null;
}

/** One SELECT over D1's HTTP API. Returns null (not throw) when D1 is unconfigured or unreachable. */
async function query<T>(sql: string, params: unknown[] = []): Promise<T[] | null> {
  const config = configured();
  if (!config) {
    console.warn("[blog] D1 env vars are not set; showing no posts. See .env.example.");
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
    console.error("[blog] D1 query failed:", error);
    return null;
  }
}

function parseTags(raw: string): string[] {
  try {
    const tags: unknown = JSON.parse(raw);
    return Array.isArray(tags) ? tags.filter((t): t is string => typeof t === "string") : [];
  } catch {
    return [];
  }
}

function toPost(row: Row): BlogPost {
  const tags = parseTags(row.tags);
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    date: row.published_at,
    href: `/blogs/${row.slug}`,
    readingMinutes: row.reading_minutes,
    tags: tags.length ? tags : undefined,
    cover: row.cover_url ?? undefined,
    html: row.content_html ?? "",
    updatedAt: row.updated_at,
  };
}

const CARD_COLUMNS = "slug, title, excerpt, cover_url, tags, reading_minutes, published_at, updated_at";

/** Published posts for cards and lists, newest first (no body HTML). */
export async function getPublishedPosts(): Promise<BlogPost[]> {
  "use cache";
  cacheTag(POSTS_TAG);

  const rows = await query<Row>(
    `SELECT ${CARD_COLUMNS} FROM posts WHERE status = 'published' ORDER BY published_at DESC`,
  );
  // A failed read is cached briefly, so a D1 hiccup doesn't hide the blog for long.
  if (rows) cacheLife("days");
  else cacheLife("minutes");
  return (rows ?? []).map(toPost);
}

/** One published post with its body, or null. */
export async function getPublishedPost(slug: string): Promise<BlogPost | null> {
  "use cache";
  cacheTag(POSTS_TAG, `post:${slug}`);

  const rows = await query<Row>(
    `SELECT ${CARD_COLUMNS}, content_html FROM posts WHERE status = 'published' AND slug = ? LIMIT 1`,
    [slug],
  );
  if (rows) cacheLife("days");
  else cacheLife("minutes");
  return rows?.[0] ? toPost(rows[0]) : null;
}
