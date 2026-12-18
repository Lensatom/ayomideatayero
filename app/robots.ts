import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/app/_lib/site";

/** /robots.txt: everything is open to crawlers except the API routes, and it points them to the sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
