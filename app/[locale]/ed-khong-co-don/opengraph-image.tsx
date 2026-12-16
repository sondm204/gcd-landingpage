import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import content from "@/plus/content.json";

export const alt = content.meta.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function AcademyImage() {
  const logo = await readFile(join(process.cwd(), "public/images/logo_ThangLong.png"));
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: 64, background: "#0a0f29", color: "white" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <div style={{ display: "flex", padding: "12px 20px", background: "white", borderRadius: 10 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/png;base64,${logo.toString("base64")}`} width={160} height={72} alt="JCI Thang Long" style={{ objectFit: "contain" }} />
        </div>
        <span style={{ color: "#a4dbf3", fontSize: 26 }}>JCI ED Academy</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", fontSize: 80, fontWeight: 700, letterSpacing: -4 }}>{content.hero.headline}</div>
        <div style={{ display: "flex", color: "#c6d1e3", fontSize: 29 }}>Kết nối đội ngũ. Cùng dẫn dắt sự kiện.</div>
      </div>
      <div style={{ display: "flex", gap: 36, paddingTop: 24, borderTop: "1px solid #3e526d", fontSize: 23, color: "#b2e4db" }}>
        {content.hero.stats.map(stat => <span key={stat.value}>{stat.value}</span>)}
      </div>
    </div>, size,
  );
}
