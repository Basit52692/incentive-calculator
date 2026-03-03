import { useState, useMemo } from "react";

const PRODUCTS = [
  { id: 1,  name: "Misar AM 5/40",        tp: 561,   tiers: { t86: 3,    t90: 10.01, t100: 20.01, t106: 24.01, t116: 26.01 } },
  { id: 2,  name: "Misar AM 5/80",        tp: 727.6, tiers: { t86: 3,    t90: 10.01, t100: 20.01, t106: 24.01, t116: 26.01 } },
  { id: 3,  name: "Misar AM 10/40",       tp: 578,   tiers: { t86: 3,    t90: 10.01, t100: 20.01, t106: 24.01, t116: 26.01 } },
  { id: 4,  name: "Misar AM 10/80",       tp: 731,   tiers: { t86: 3,    t90: 10.01, t100: 20.01, t106: 24.01, t116: 26.01 } },
  { id: 5,  name: "Daploz 5 mg",          tp: 262,   tiers: { t86: 4.14, t90: 13.8,  t100: 27.6,  t106: 33.12, t116: 35.88 } },
  { id: 6,  name: "Daploz 10 mg",         tp: 453,   tiers: { t86: 4.14, t90: 13.8,  t100: 27.6,  t106: 33.12, t116: 35.88 } },
  { id: 7,  name: "Daplozmet 5/850",      tp: 322,   tiers: { t86: 3.11, t90: 10.35, t100: 20.7,  t106: 24.84, t116: 26.91 } },
  { id: 8,  name: "Daplozmet 5/1000",     tp: 334,   tiers: { t86: 3.11, t90: 10.35, t100: 20.7,  t106: 24.84, t116: 26.91 } },
  { id: 9,  name: "Daplozmet XR 5/500",   tp: 226,   tiers: { t86: 5.69, t90: 18.98, t100: 37.95, t106: 45.54, t116: 49.34 } },
  { id: 10, name: "Daplozmet XR 5/1000",  tp: 274,   tiers: { t86: 5.69, t90: 18.98, t100: 37.95, t106: 45.54, t116: 49.34 } },
  { id: 11, name: "Daplozmet XR 10/500",  tp: 274,   tiers: { t86: 5.69, t90: 18.98, t100: 37.95, t106: 45.54, t116: 49.34 } },
  { id: 12, name: "Daplozmet XR 10/1000", tp: 271,   tiers: { t86: 5.69, t90: 18.98, t100: 37.95, t106: 45.54, t116: 49.34 } },
  { id: 13, name: "Loprin 75",            tp: 65,    tiers: { t86: 0.16, t90: 0.52,  t100: 1.04,  t106: 1.24,  t116: 1.35  } },
];

const TIER_DEFS = [
  { key: "t86",  range: [86, 89],   label: "86 – 89%",    short: "86–89",   color: "#dc2626", light: "#fef2f2", border: "#fecaca" },
  { key: "t90",  range: [90, 99],   label: "90 – 99%",    short: "90–99",   color: "#d97706", light: "#fffbeb", border: "#fde68a" },
  { key: "t100", range: [100, 105], label: "100 – 105%",  short: "100–105", color: "#059669", light: "#ecfdf5", border: "#a7f3d0" },
  { key: "t106", range: [106, 115], label: "106 – 115%",  short: "106–115", color: "#2563eb", light: "#eff6ff", border: "#bfdbfe" },
  { key: "t116", range: [116, 999], label: "116% & Above",short: "116+",    color: "#7c3aed", light: "#f5f3ff", border: "#ddd6fe" },
];

function getTier(ach) {
  if (ach === null || ach < 86) return null;
  return TIER_DEFS.find(t => ach >= t.range[0] && ach <= t.range[1]) || TIER_DEFS[4];
}

function compute(p, tgt, act) {
  if (!tgt || !act || tgt <= 0 || act <= 0) return { ach: null, tier: null, incentive: 0, rate: 0 };
  const ach = (act / tgt) * 100;
  const tier = getTier(ach);
  const rate = tier ? p.tiers[tier.key] : 0;
  return { ach, tier, incentive: rate * act, rate };
}

const fmt = n => n.toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtPct = n => n.toFixed(1) + "%";

export default function App() {
  const [qty, setQty] = useState({});
  const set = (id, f, v) => setQty(p => ({ ...p, [id]: { ...p[id], [f]: v } }));
  const reset = () => setQty({});

  const rows = useMemo(() => PRODUCTS.map(p => {
    const tgt = parseFloat(qty[p.id]?.target) || 0;
    const act = parseFloat(qty[p.id]?.actual) || 0;
    return { ...p, tgt, act, ...compute(p, tgt, act) };
  }), [qty]);

  const totalInc = rows.reduce((s, r) => s + r.incentive, 0);
  const filledRows = rows.filter(r => r.ach !== null);
  const onTarget = filledRows.filter(r => r.ach >= 100).length;
  const avgAch = filledRows.length ? filledRows.reduce((s, r) => s + r.ach, 0) / filledRows.length : null;

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>

      {/* ── NAV ── */}
      <div style={{
        background: "#fff", borderBottom: "1px solid #e2e8f0",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 32px", height: 60,
        boxShadow: "0 1px 3px rgba(0,0,0,0.06)"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 8,
            background: "linear-gradient(135deg, #1e40af, #3b82f6)",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", lineHeight: 1.2 }}>SalesTrack</div>
            <div style={{ fontSize: 10, color: "#94a3b8", letterSpacing: "0.5px" }}>INCENTIVE MANAGEMENT</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <span style={{ fontSize: 13, color: "#64748b" }}>Q1 Performance · 2025</span>
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            background: "linear-gradient(135deg, #1e40af, #3b82f6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, fontWeight: 700, color: "#fff"
          }}>SR</div>
        </div>
      </div>

      <div style={{ maxWidth: 1320, margin: "0 auto", padding: "28px 24px 60px" }}>

        {/* ── PAGE TITLE ── */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <div style={{ width: 4, height: 18, borderRadius: 4, background: "linear-gradient(180deg, #1e40af, #3b82f6)" }} />
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#0f172a" }}>Incentive Calculator</h1>
          </div>
          <p style={{ fontSize: 13, color: "#64748b", marginLeft: 12 }}>
            Enter Target and Actual Qty for each product to calculate your incentive payout.
          </p>
        </div>

        {/* ── KPI CARDS ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
          {[
            {
              label: "Total Incentive Earned",
              value: `₨ ${fmt(totalInc)}`,
              icon: "💰",
              accent: "#1e40af",
              bg: "linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 100%)",
              light: true,
            },
            {
              label: "Products Entered",
              value: `${filledRows.length} / ${PRODUCTS.length}`,
              icon: "📦",
              accent: "#0891b2",
              bg: "#fff",
            },
            {
              label: "On / Above Target",
              value: `${onTarget} Products`,
              icon: "🎯",
              accent: "#059669",
              bg: "#fff",
            },
            {
              label: "Average Achievement",
              value: avgAch !== null ? fmtPct(avgAch) : "—",
              icon: "📊",
              accent: avgAch ? (avgAch >= 100 ? "#059669" : avgAch >= 86 ? "#d97706" : "#dc2626") : "#94a3b8",
              bg: "#fff",
            },
          ].map((c, i) => (
            <div key={i} style={{
              background: c.bg,
              borderRadius: 12,
              padding: "20px 22px",
              border: c.light ? "none" : "1px solid #e2e8f0",
              boxShadow: c.light
                ? "0 4px 20px rgba(30,64,175,0.25)"
                : "0 1px 4px rgba(0,0,0,0.06)",
            }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: c.light ? "rgba(255,255,255,0.65)" : "#94a3b8", letterSpacing: "0.8px", textTransform: "uppercase", marginBottom: 10 }}>
                {c.label}
              </div>
              <div style={{ fontSize: c.light ? 22 : 24, fontWeight: 700, color: c.light ? "#fff" : c.accent }}>
                {c.value}
              </div>
            </div>
          ))}
        </div>

        {/* ── INCENTIVE POLICY BANNER ── */}
        <div style={{
          background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12,
          padding: "14px 20px", marginBottom: 16,
          display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap",
          boxShadow: "0 1px 4px rgba(0,0,0,0.05)"
        }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#475569", letterSpacing: "1px", textTransform: "uppercase", whiteSpace: "nowrap" }}>
            Incentive Policy
          </span>
          <div style={{ width: 1, height: 20, background: "#e2e8f0" }} />
          {TIER_DEFS.map(t => (
            <div key={t.key} style={{
              display: "flex", alignItems: "center", gap: 6,
              background: t.light, border: `1px solid ${t.border}`,
              borderRadius: 6, padding: "5px 12px"
            }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: t.color, flexShrink: 0 }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: t.color }}>{t.label}</span>
            </div>
          ))}
          <div style={{
            display: "flex", alignItems: "center", gap: 6,
            background: "#f8fafc", border: "1px solid #e2e8f0",
            borderRadius: 6, padding: "5px 12px", marginLeft: "auto"
          }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#cbd5e1", flexShrink: 0 }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8" }}>Below 86% — No Incentive</span>
          </div>
        </div>

        {/* ── TABLE ── */}
        <div style={{
          background: "#fff", borderRadius: 14,
          border: "1px solid #e2e8f0",
          boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
          overflow: "hidden"
        }}>
          {/* Table header bar */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "16px 24px", borderBottom: "1px solid #f1f5f9"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
              <span style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>Product-wise Incentive Matrix</span>
              <span style={{
                background: "#eff6ff", color: "#3b82f6",
                fontSize: 11, fontWeight: 600, borderRadius: 20,
                padding: "2px 10px", border: "1px solid #bfdbfe"
              }}>{PRODUCTS.length} Products</span>
            </div>
            <button onClick={reset} style={{
              display: "flex", alignItems: "center", gap: 6,
              background: "#fff", border: "1px solid #e2e8f0",
              borderRadius: 8, padding: "7px 14px",
              fontSize: 12, fontWeight: 600, color: "#64748b",
              cursor: "pointer", transition: "all .15s"
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor="#fca5a5"; e.currentTarget.style.color="#dc2626"; e.currentTarget.style.background="#fff5f5"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor="#e2e8f0"; e.currentTarget.style.color="#64748b"; e.currentTarget.style.background="#fff"; }}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.5"/></svg>
              Reset All
            </button>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
                  {[
                    { label: "#", w: 44 },
                    { label: "Product Name", w: 200 },
                    { label: "Trade Price", w: 100, align: "center" },
                    { label: "Target Qty", w: 110, align: "center" },
                    { label: "Actual Qty", w: 110, align: "center" },
                    { label: "Ach %", w: 160 },
                    { label: "Tier", w: 110, align: "center" },
                    { label: "Rate / Unit", w: 100, align: "right" },
                    { label: "Incentive (₨)", w: 140, align: "right" },
                  ].map((h, i) => (
                    <th key={i} style={{
                      padding: "11px 14px", textAlign: h.align || "left", width: h.w,
                      fontSize: 10, fontWeight: 700, letterSpacing: "0.8px",
                      textTransform: "uppercase", color: "#64748b"
                    }}>{h.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => {
                  const even = i % 2 === 0;
                  const pct = r.ach !== null ? Math.min(r.ach, 130) : 0;
                  return (
                    <tr key={r.id} style={{ background: even ? "#fff" : "#fafbfc", borderBottom: "1px solid #f1f5f9", transition: "background .12s" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#f0f7ff"}
                      onMouseLeave={e => e.currentTarget.style.background = even ? "#fff" : "#fafbfc"}
                    >
                      {/* # */}
                      <td style={{ padding: "12px 14px", color: "#cbd5e1", fontSize: 11, fontWeight: 600 }}>
                        {String(i + 1).padStart(2, "0")}
                      </td>
                      {/* Name */}
                      <td style={{ padding: "12px 14px" }}>
                        <span style={{ fontWeight: 600, color: "#1e293b" }}>{r.name}</span>
                      </td>
                      {/* TP */}
                      <td style={{ padding: "12px 14px", textAlign: "center" }}>
                        <span style={{ fontSize: 12, color: "#94a3b8", fontVariantNumeric: "tabular-nums" }}>
                          {r.tp.toLocaleString()}
                        </span>
                      </td>
                      {/* Target */}
                      <td style={{ padding: "8px 14px", textAlign: "center" }}>
                        <input
                          type="number" min="0" placeholder="0"
                          value={qty[r.id]?.target || ""}
                          onChange={e => set(r.id, "target", e.target.value)}
                          style={{
                            width: 80, padding: "7px 10px", textAlign: "center",
                            border: "1.5px solid #e2e8f0", borderRadius: 8,
                            fontSize: 13, fontWeight: 500, color: "#1e293b",
                            background: "#f8fafc", outline: "none",
                            fontVariantNumeric: "tabular-nums"
                          }}
                          onFocus={e => { e.target.style.borderColor = "#3b82f6"; e.target.style.background = "#fff"; e.target.style.boxShadow = "0 0 0 3px rgba(59,130,246,0.12)"; }}
                          onBlur={e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.background = "#f8fafc"; e.target.style.boxShadow = "none"; }}
                        />
                      </td>
                      {/* Actual */}
                      <td style={{ padding: "8px 14px", textAlign: "center" }}>
                        <input
                          type="number" min="0" placeholder="0"
                          value={qty[r.id]?.actual || ""}
                          onChange={e => set(r.id, "actual", e.target.value)}
                          style={{
                            width: 80, padding: "7px 10px", textAlign: "center",
                            border: "1.5px solid #e2e8f0", borderRadius: 8,
                            fontSize: 13, fontWeight: 500, color: "#1e293b",
                            background: "#f8fafc", outline: "none",
                            fontVariantNumeric: "tabular-nums"
                          }}
                          onFocus={e => { e.target.style.borderColor = "#3b82f6"; e.target.style.background = "#fff"; e.target.style.boxShadow = "0 0 0 3px rgba(59,130,246,0.12)"; }}
                          onBlur={e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.background = "#f8fafc"; e.target.style.boxShadow = "none"; }}
                        />
                      </td>
                      {/* Achievement bar */}
                      <td style={{ padding: "12px 14px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ flex: 1, height: 7, background: "#f1f5f9", borderRadius: 100, overflow: "hidden" }}>
                            <div style={{
                              height: "100%", borderRadius: 100,
                              width: `${(pct / 130) * 100}%`,
                              background: r.tier
                                ? `linear-gradient(90deg, ${r.tier.color}bb, ${r.tier.color})`
                                : "#e2e8f0",
                              transition: "width .4s ease"
                            }} />
                          </div>
                          <span style={{
                            fontSize: 12, fontWeight: 700, minWidth: 48, textAlign: "right",
                            color: r.tier ? r.tier.color : "#cbd5e1",
                            fontVariantNumeric: "tabular-nums"
                          }}>
                            {r.ach !== null ? fmtPct(r.ach) : "—"}
                          </span>
                        </div>
                      </td>
                      {/* Tier badge */}
                      <td style={{ padding: "12px 14px", textAlign: "center" }}>
                        {r.tier
                          ? <span style={{
                              display: "inline-flex", alignItems: "center", gap: 5,
                              background: r.tier.light, border: `1px solid ${r.tier.border}`,
                              color: r.tier.color, borderRadius: 6,
                              padding: "4px 10px", fontSize: 11, fontWeight: 700,
                              whiteSpace: "nowrap"
                            }}>
                              {r.tier.short}
                            </span>
                          : <span style={{ color: "#e2e8f0", fontSize: 13 }}>—</span>
                        }
                      </td>
                      {/* Rate */}
                      <td style={{ padding: "12px 14px", textAlign: "right", fontSize: 12, color: "#94a3b8", fontVariantNumeric: "tabular-nums" }}>
                        {r.rate > 0 ? r.rate.toFixed(2) : "—"}
                      </td>
                      {/* Incentive */}
                      <td style={{ padding: "12px 14px", textAlign: "right" }}>
                        <span style={{
                          fontSize: 13, fontWeight: 700,
                          color: r.incentive > 0 ? "#1e293b" : "#e2e8f0",
                          fontVariantNumeric: "tabular-nums"
                        }}>
                          {r.incentive > 0 ? fmt(r.incentive) : "—"}
                        </span>
                      </td>
                    </tr>
                  );
                })}

                {/* ── TOTAL ROW ── */}
                <tr style={{ background: "#1e3a8a", borderTop: "2px solid #1e40af" }}>
                  <td colSpan={7} style={{ padding: "16px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
                      <span style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.5)", letterSpacing: "1.5px", textTransform: "uppercase" }}>
                        Grand Total — {filledRows.length} products entered
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: "16px 14px", textAlign: "right" }}>
                    <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", fontWeight: 600 }}>TOTAL</span>
                  </td>
                  <td style={{ padding: "16px 14px", textAlign: "right" }}>
                    <span style={{ fontSize: 18, fontWeight: 800, color: "#fff", fontVariantNumeric: "tabular-nums" }}>
                      ₨ {fmt(totalInc)}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* ── FOOTER ── */}
        <div style={{ marginTop: 20, textAlign: "center", fontSize: 12, color: "#94a3b8" }}>
          Incentive calculated based on approved policy slabs · All amounts in Pakistani Rupees (₨)
        </div>
      </div>
    </div>
  );
}
