import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { CHRISTMAS } from "@/components/home/christmas/config";
import { ogHat, ogScene } from "@/components/home/christmas/og-scene";

export const alt = "Daniel Osonuga, Product Designer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const read = (...parts: string[]) => readFile(join(process.cwd(), ...parts));

/**
 * Share card in the same quiet style as the home page: a near-white card with
 * the photo, name and role set small in the bottom-left corner.
 * At Christmas it becomes a snowy night with lights and a Santa hat.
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
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: "0 88px 96px",
          backgroundColor: CHRISTMAS ? "#0D141D" : "#FAFAFA",
          fontFamily: "Geist",
        }}
      >
        {CHRISTMAS && (
          <img
            src={ogScene(size.width, size.height)}
            width={size.width}
            height={size.height}
            alt=""
            style={{ position: "absolute", top: 0, left: 0 }}
          />
        )}
        <div style={{ display: "flex", position: "relative", width: 72, height: 72, marginBottom: 32 }}>
          <img src={photoSrc} width={72} height={72} alt="" style={{ borderRadius: 999 }} />
          {CHRISTMAS && (
            <img
              src={ogHat}
              width={68}
              height={56}
              alt=""
              style={{ position: "absolute", left: 10, top: -30, transform: "rotate(14deg)" }}
            />
          )}
        </div>
        <span style={{ fontSize: 48, lineHeight: 1.2, fontWeight: 500, color: CHRISTMAS ? "#FFFFFF" : "#2A2A2A", letterSpacing: "-0.02em" }}>
          Daniel Osonuga
        </span>
        <span style={{ fontSize: 40, lineHeight: 1.3, fontWeight: 400, color: CHRISTMAS ? "#A5B0BC" : "#8F8F8F" }}>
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
