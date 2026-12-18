import { ImageResponse } from "next/og";
import { COLORS, SHARE_SIZE, portraitDataUrl, shareFonts } from "@/app/_lib/shareImage";
import { SITE } from "@/app/_lib/site";

/** The card shown when the site (or a page without its own image) is shared: name, title, domain and portrait. */
export const alt = `${SITE.name}, ${SITE.jobTitle}`;
export const size = SHARE_SIZE;
export const contentType = "image/png";

/** How large the (square) photo is drawn, in px, for the crop inside the 368 × 408 frame. */
const PHOTO_SCALE = 680;

export default async function Image() {
  const [fonts, portrait] = await Promise.all([shareFonts(), portraitDataUrl()]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 80px 0 88px",
          background: COLORS.wash,
          color: COLORS.ink,
          fontFamily: "Space Grotesk",
          border: `16px solid ${COLORS.ink}`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 104, fontWeight: 700, lineHeight: 1 }}>
            <span>Ayomide</span>
            {/* The hero's blue highlight behind the surname. */}
            <span
              style={{
                display: "flex",
                alignSelf: "flex-start",
                marginTop: 10,
                padding: "2px 22px 14px",
                background: COLORS.blue,
                color: "#ffffff",
                borderRadius: 14,
                transform: "rotate(-1deg)",
              }}
            >
              Atayero
            </span>
          </div>
          <div style={{ display: "flex", marginTop: 40, fontSize: 40, fontWeight: 700 }}>{SITE.jobTitle}</div>
          <div style={{ display: "flex", marginTop: 12, fontSize: 28, color: COLORS.muted }}>ayomideatayero.com</div>
        </div>

        {/* The portrait in the site's card style: thick ink border and a hard offset shadow. */}
        <div style={{ display: "flex", position: "relative", width: 380, height: 420 }}>
          <div
            style={{
              position: "absolute",
              left: 12,
              top: 12,
              width: 368,
              height: 408,
              background: COLORS.ink,
              borderRadius: 24,
            }}
          />
          {/* A head-and-shoulders crop: the photo is drawn larger than its frame and shifted so the face sits in
              the upper third (the full shot is a seated figure, too small to read at share-card size). */}
          <div
            style={{
              display: "flex",
              position: "relative",
              width: 368,
              height: 408,
              overflow: "hidden",
              borderRadius: 24,
              border: `6px solid ${COLORS.ink}`,
              background: "#7a4a33",
            }}
          >
            <img
              src={portrait}
              alt=""
              width={PHOTO_SCALE}
              height={PHOTO_SCALE}
              style={{ position: "absolute", left: -0.3 * PHOTO_SCALE, top: -0.05 * PHOTO_SCALE }}
            />
          </div>
        </div>
      </div>
    ),
    { ...SHARE_SIZE, fonts },
  );
}
