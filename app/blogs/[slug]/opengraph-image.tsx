import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { getPublishedPost, getPublishedPosts } from "@/app/_lib/blog";
import { COLORS, SHARE_SIZE, shareFonts } from "@/app/_lib/shareImage";
import { SITE } from "@/app/_lib/site";

/** Each post's share card: its title large, with the author and domain, so a shared link reads at a glance. */
export const alt = `Article by ${SITE.name}`;
export const size = SHARE_SIZE;
export const contentType = "image/png";


/** One image per published post, made at build time like the posts themselves. */
export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, fonts] = await Promise.all([getPublishedPost(slug), shareFonts()]);
  if (!post) notFound();

  // Long titles step down a size so they still fit in three or four lines.
  const titleSize = post.title.length > 70 ? 60 : post.title.length > 40 ? 72 : 84;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 88px",
          background: "#ffffff",
          color: COLORS.ink,
          fontFamily: "Space Grotesk",
          borderLeft: `24px solid ${COLORS.blue}`,
        }}
      >
        <div style={{ display: "flex", fontSize: 28, fontWeight: 700, letterSpacing: 4, color: COLORS.blue }}>
          ARTICLE
        </div>
        <div style={{ display: "flex", fontSize: titleSize, fontWeight: 700, lineHeight: 1.1 }}>{post.title}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30 }}>
          <span style={{ fontWeight: 700 }}>{SITE.name}</span>
          <span style={{ color: COLORS.muted }}>ayomideatayero.com</span>
        </div>
      </div>
    ),
    { ...SHARE_SIZE, fonts },
  );
}
