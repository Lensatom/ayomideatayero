import type { MetadataRoute } from "next";
import { getPublishedPosts } from "@/app/_lib/blog";
import { absoluteUrl } from "@/app/_lib/site";

/**
 * /sitemap.xml: every page search engines should know about, including each published post. Built from the same
 * cached post list as the Blogs page (tagged "posts"), so publishing a post updates it too.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedPosts();
  const newest = posts.map((p) => p.updatedAt).sort().at(-1);

  return [
    { url: absoluteUrl("/"), changeFrequency: "monthly", priority: 1 },
    {
      url: absoluteUrl("/blogs"),
      lastModified: newest ? new Date(newest) : undefined,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...posts.map((post) => ({
      url: absoluteUrl(post.href),
      lastModified: new Date(post.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
