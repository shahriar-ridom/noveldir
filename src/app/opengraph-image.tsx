import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME}: find the right word for your novel`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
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
          background: "#EFE4C8",
          color: "#2B2118",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ fontSize: 44, fontStyle: "italic", color: "#6B5B49" }}>
          I’m looking for a word that…
        </div>
        <div
          style={{
            marginTop: 20,
            fontSize: 84,
            lineHeight: 1.1,
            borderBottom: "4px solid #7A2A22",
            paddingBottom: 16,
          }}
        >
          carries a quiet, private grief
        </div>
        <div style={{ marginTop: 56, fontSize: 34, color: "#7A2A22" }}>{SITE_NAME}</div>
      </div>
    ),
    size,
  );
}
