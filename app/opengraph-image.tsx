import { ImageResponse } from "next/og";

export const alt = "Sudipta Mondal — AI Engineer. AI systems that run in production.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The card shown when the site is shared. Built at build time. */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#06070a",
          backgroundImage:
            "radial-gradient(circle at 82% 24%, rgba(122,167,255,0.32), rgba(6,7,10,0) 46%), radial-gradient(circle at 12% 96%, rgba(255,122,61,0.26), rgba(6,7,10,0) 46%)",
          color: "#eef0f4",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 26, color: "#ffb454", letterSpacing: 6 }}>
          AI ENGINEER · GENESYS SOFTWARES
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 104, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>
            Sudipta Mondal
          </div>
          <div style={{ display: "flex", marginTop: 26, fontSize: 46, color: "#a3abb9", letterSpacing: -1 }}>
            AI systems that run in production.
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#a3abb9" }}>
          <div style={{ display: "flex" }}>RAG assistants · AI agents · LLM workflows</div>
          <div style={{ display: "flex" }}>devsudipto.com</div>
        </div>
      </div>
    ),
    size
  );
}
