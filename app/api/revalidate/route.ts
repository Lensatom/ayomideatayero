import { revalidateTag } from "next/cache";
import { POSTS_TAG } from "@/app/_lib/blog";

/**
 * Called by the admin app after a post is saved or deleted, so the change shows up straight away.
 * Requires the shared REVALIDATE_SECRET in the `x-revalidate-secret` header.
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || request.headers.get("x-revalidate-secret") !== secret) {
    return Response.json({ revalidated: false, error: "Unauthorized" }, { status: 401 });
  }

  // Expire immediately: the author is usually checking the post right after saving it.
  revalidateTag(POSTS_TAG, { expire: 0 });
  return Response.json({ revalidated: true, now: Date.now() });
}
