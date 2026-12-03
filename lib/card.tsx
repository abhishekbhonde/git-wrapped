import { ImageResponse } from "next/og";
import type { WrappedData } from "./github";

export const CARD_SIZE = { width: 1200, height: 630 };

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ fontSize: 64, fontWeight: 700, color: "#f4f5f6", letterSpacing: -2, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 22, color: "#9ba1a9", marginTop: 8, textTransform: "uppercase", letterSpacing: 2 }}>
        {label}
      </div>
    </div>
  );
}

export function renderCard(d: WrappedData) {
  const max = Math.max(1, ...d.days.map((x) => x.count));
  // Collapse the year into 53 week columns for a mini heatmap strip.
  // -1 marks padding before Jan 1 so the first column lines up with weekdays.
  const pad = d.days[0]?.weekday ?? 0;
  const cells = [...Array(pad).fill(-1), ...d.days.map((x) => x.count)];
  const weeks: number[][] = [];
  cells.forEach((c, i) => (weeks[Math.floor(i / 7)] ??= []).push(c));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: 60,
          background: "radial-gradient(90% 80% at 50% 0%, rgba(63,214,139,0.22), rgba(8,9,11,0) 70%), #08090b",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={d.avatarUrl} width={96} height={96} style={{ borderRadius: 48, border: "4px solid rgba(255,255,255,0.3)" }} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 44, fontWeight: 800, color: "#fff" }}>{d.name ?? d.login}</div>
            <div style={{ fontSize: 26, color: "rgba(255,255,255,0.6)" }}>{`@${d.login} · ${d.year} Git Wrapped`}</div>
          </div>
          <div style={{ display: "flex", marginLeft: "auto", fontSize: 30, color: "#fff", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.14)", padding: "12px 24px", borderRadius: 999 }}>
            {`${d.archetype.emoji} ${d.archetype.title}`}
          </div>
        </div>

        <div style={{ display: "flex", gap: 70, marginTop: 56 }}>
          <Stat label="contributions" value={d.total.toLocaleString("en-US")} />
          <Stat label="day streak" value={String(d.longestStreak.length)} />
          <Stat label="active days" value={String(d.activeDays)} />
          <Stat label="top language" value={d.languages[0]?.name ?? "—"} />
        </div>

        <div style={{ display: "flex", gap: 4, marginTop: "auto" }}>
          {weeks.map((w, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {w.map((c, j) => (
                <div
                  key={j}
                  style={{
                    width: 15,
                    height: 15,
                    borderRadius: 3,
                    background: c < 0 ? "transparent" : c === 0 ? "rgba(255,255,255,0.08)" : `rgba(63, 214, 139, ${0.3 + 0.7 * Math.sqrt(c / max)})`,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    ),
    CARD_SIZE,
  );
}
