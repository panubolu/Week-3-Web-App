import { ImageResponse } from "next/og";

// The picture shown when someone shares a FirstStep link. Made once, at build
// time. The colors match src/theme.ts, which is browser-only code.
export const alt = "FirstStep: find your first step in Tech Fleet";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          padding: 96,
          background: "#FFFFFF",
          borderBottom: "32px solid #0F766E",
        }}
      >
        <div style={{ fontSize: 48, color: "#0F766E" }}>FirstStep</div>
        <div style={{ marginTop: 24, fontSize: 88, color: "#115E59" }}>Find your first step</div>
        <div style={{ marginTop: 32, fontSize: 36, color: "#1F2937" }}>
          Three short questions. First steps in Tech Fleet that fit you.
        </div>
      </div>
    ),
    size,
  );
}
