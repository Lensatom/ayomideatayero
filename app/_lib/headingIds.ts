/**
 * Gives every h2–h4 in a post's HTML an id made from its text (e.g. "Side-by-side comparison" →
 * "side-by-side-comparison"), plus a small "#" link to it, so readers can link straight to a section.
 * Headings that already have an id keep it. Repeated titles get "-2", "-3", ….
 */

const HEADING = /<h([2-4])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi;

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", apos: "'", nbsp: " " };

/** The heading's plain text: tags removed, common entities decoded. */
function plainText(html: string) {
  return html.replace(/<[^>]*>/g, "").replace(/&(amp|lt|gt|quot|#39|apos|nbsp);/g, (_, e: string) => ENTITIES[e]);
}

function slugify(text: string) {
  return (
    text
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "section"
  );
}

export function addHeadingIds(html: string): string {
  const used = new Map<string, number>();

  return html.replace(HEADING, (match, level: string, attrs = "", inner: string) => {
    if (/\sid\s*=/i.test(attrs)) return match;

    const base = slugify(plainText(inner));
    const count = (used.get(base) ?? 0) + 1;
    used.set(base, count);
    const id = count === 1 ? base : `${base}-${count}`;

    return (
      `<h${level}${attrs} id="${id}">${inner}` +
      `<a class="heading-anchor" href="#${id}" aria-label="Link to this section">#</a></h${level}>`
    );
  });
}
