import { ImageResponse } from "next/og";
import { SITE } from "@/app/_lib/site";

/** The card shown when the site (or any page without its own image) is shared: name, title and domain. */
export const alt = `${SITE.name}, ${SITE.jobTitle}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#0b1a3d";
const BLUE = "#5b7cff";
const WASH = "#f3f5ff";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          background: WASH,
          color: INK,
          border: `16px solid ${INK}`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", fontSize: 120, fontWeight: 700, lineHeight: 1 }}>
          <span>Ayomide</span>
          {/* The hero's blue highlight behind the surname. */}
          <span
            style={{
              display: "flex",
              alignSelf: "flex-start",
              marginTop: 12,
              padding: "4px 24px 14px",
              background: BLUE,
              color: "#ffffff",
              borderRadius: 16,
              transform: "rotate(-1deg)",
            }}
          >
            Atayero
          </span>
        </div>
        <div style={{ display: "flex", marginTop: 44, fontSize: 44, fontWeight: 700 }}>{SITE.jobTitle}</div>
        <div style={{ display: "flex", marginTop: 16, fontSize: 30, color: "rgba(11, 26, 61, 0.6)" }}>
          ayomideatayero.com
        </div>
      </div>
    ),
    size,
  );
}
