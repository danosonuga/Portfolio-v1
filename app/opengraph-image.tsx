import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Daniel Osonuga, Product Designer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const read = (...parts: string[]) => readFile(join(process.cwd(), ...parts));

/**
 * Share card in the same quiet style as the home page: a near-white card with
 * the photo, name and role set small in the bottom-left corner.
 */
export default async function OGImage() {
  const [photo, regular, medium] = await Promise.all([
    read("public", "profile pic.png"),
    read("assets", "fonts", "Geist-Regular.ttf"),
    read("assets", "fonts", "Geist-Medium.ttf"),
  ]);
  const photoSrc = `data:image/png;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: "0 88px 96px",
          backgroundColor: "#FAFAFA",
          fontFamily: "Geist",
        }}
      >
        <img src={photoSrc} width={72} height={72} alt="" style={{ borderRadius: 999, marginBottom: 32 }} />
        <span style={{ fontSize: 48, lineHeight: 1.2, fontWeight: 500, color: "#2A2A2A", letterSpacing: "-0.02em" }}>
          Daniel Osonuga
        </span>
        <span style={{ fontSize: 40, lineHeight: 1.3, fontWeight: 400, color: "#8F8F8F" }}>
          Product Designer
        </span>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: regular, weight: 400, style: "normal" },
        { name: "Geist", data: medium, weight: 500, style: "normal" },
      ],
    }
  );
}
