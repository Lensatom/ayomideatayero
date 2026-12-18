import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Shared pieces for the generated share images (opengraph-image.tsx files). */

export const SHARE_SIZE = { width: 1200, height: 630 };

export const COLORS = { ink: "#0b1a3d", blue: "#5b7cff", wash: "#f3f5ff", muted: "rgba(11, 26, 61, 0.6)" };

/**
 * The files the images need, as base64. Each path is written out in full so the build bundles just these files
 * (a computed path makes it bundle the whole project). Cached ("use cache"), so they're read once at build time
 * and the share images are prerendered like the pages instead of rebuilt on every request.
 */
async function readAssets() {
  "use cache";
  const [regular, bold, portrait] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/SpaceGrotesk-Regular.woff")),
    readFile(join(process.cwd(), "assets/fonts/SpaceGrotesk-Bold.woff")),
    readFile(join(process.cwd(), "public/ayomide.jpg")),
  ]);
  return { regular: regular.toString("base64"), bold: bold.toString("base64"), portrait: portrait.toString("base64") };
}

/** The site's font, Space Grotesk (SIL Open Font License, see assets/fonts/OFL.txt), regular and bold. */
export async function shareFonts() {
  const { regular, bold } = await readAssets();
  return [
    { name: "Space Grotesk", data: Buffer.from(regular, "base64"), weight: 400 as const, style: "normal" as const },
    { name: "Space Grotesk", data: Buffer.from(bold, "base64"), weight: 700 as const, style: "normal" as const },
  ];
}

/** The portrait in /public, as a data URL the image renderer can draw. */
export async function portraitDataUrl() {
  return `data:image/jpeg;base64,${(await readAssets()).portrait}`;
}
