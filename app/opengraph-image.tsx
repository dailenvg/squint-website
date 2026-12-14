import { ImageResponse } from "next/og";

export const alt = "Squint: visual review for websites and images";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * The site's card. It also answers old app-home cards that point at /opengraph-image here, so
 * this path must always exist.
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 96,
        background: "#18181b",
        color: "#ffffff",
      }}
    >
      <div style={{ fontSize: 112, fontWeight: 700, letterSpacing: -4 }}>Squint</div>
      <div style={{ fontSize: 44, marginTop: 24, color: "#d4d4d8" }}>
        Visual review for websites and images.
      </div>
    </div>,
    size,
  );
}
