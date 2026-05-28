import { useState, useRef, useEffect } from "react";

const COLORS = {
  revenue: "#378ADD",
  expenses: "#D85A30",
  profit: "#1D9E75",
  assets: "#7F77DD",
  liabilities: "#D4537E",
  cashIn: "#639922",
  cashOut: "#BA7517",
  forecast: "#888780",
};

const DATA = {
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  revenue:   [420, 445, 510, 490, 535, 560, 580, 620, 595, 640, 675, 710],
  expenses:  [310, 325, 360, 345, 375, 385, 400, 420, 410, 435, 450, 470],
  cashIn:    [400, 430, 500, 475, 520, 545, 570, 610, 580, 625, 660, 695],
  cashOut:   [290, 310, 345, 330, 360, 370, 385, 405, 395, 420, 438, 460],
  assets:    [2100, 2180, 2240, 2290, 2380, 2450, 2520, 2600, 2670, 2730, 2810, 2900],
  liabilities:[980, 960, 950, 935, 920, 905, 890, 870, 855, 840, 820, 800],
};

const FORECAST = {
  months: ["Jan", "Feb", "Mar"],
  revenue:   [745, 780, 820],
  expenses:  [485, 505, 525],
  cashIn:    [730, 765, 805],
  cashOut:   [472, 490, 510],
};

function kf(v) { return v >= 1000 ? `$${(v/1000).toFixed(1)}M` : `$${v}K`; }
function pct(a, b) { return ((a - b) / b * 100).toFixed(1); }

function Sparkline({ data, color, width = 80, height = 32 }) {
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / (max - min || 1)) * (height - 4) - 2;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg width={width} height={height} style={{ display: "block" }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BarChart({ labels, datasets, height = 220 }) {
  const maxVal = Math.max(...datasets.flatMap(d => d.data));
  const barW = Math.floor(560 / (labels.length * datasets.length + labels.length));
  const groupW = barW * datasets.length + 6;
  const svgW = labels.length * groupW + 60;

  return (
    <svg viewBox={`0 0 ${svgW} ${height + 40}`} width="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Bar chart">
      {[0, 0.25, 0.5, 0.75, 1].map(t => {
        const y = 10 + (1 - t) * height;
        return (
          <g key={t}>
            <line x1={50} y1={y} x2={svgW} y2={y} stroke="rgba(128,128,128,0.15)" strokeWidth="0.5" />
            <text x={46} y={y + 4} textAnchor="end" fontSize="9" fill="#888780">{kf(maxVal * t)}</text>
          </g>
        );
      })}
      {labels.map((label, i) => (
        <g key={i}>
          {datasets.map((ds, di) => {
            const x = 52 + i * groupW + di * barW;
            const bh = (ds.data[i] / maxVal) * height;
            const y = 10 + height - bh;
            return (
              <rect key={di} x={x} y={y} width={barW - 2} height={bh}
                fill={ds.color} rx="2" opacity="0.9" />
            );
          })}
          <text x={52 + i * groupW + (groupW / 2) - 4} y={height + 26} textAnchor="middle" fontSize="9" fill="#888780">{label}</text>
        </g>
      ))}
    </svg>
  );
}

function LineChart({ labels, datasets, forecastStart, height = 200 }) {
  const allVals = datasets.flatMap(d => d.data);
  const minV = Math.min(...allVals) * 0.92;
  const maxV = Math.max(...allVals) * 1.05;
  const svgW = 560;
  const padL = 52, padR = 12, padT = 12, padB = 24;
  const chartW = svgW - padL - padR;
  const chartH = height - padT - padB;

  function xPos(i, total) { return padL + (i / (total - 1)) * chartW; }
  function yPos(v) { return padT + chartH - ((v - minV) / (maxV - minV)) * chartH; }

  return (
    <svg viewBox={`0 0 ${svgW} ${height}`} width="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Line chart">
      {[0, 0.25, 0.5, 0.75, 1].map(t => {
        const v = minV + t * (maxV - minV);
        const y = yPos(v);
        return (
          <g key={t}>
            <line x1={padL} y1={y} x2={svgW - padR} y2={y} stroke="rgba(128,128,128,0.12)" strokeWidth="0.5" />
            <text x={padL - 4} y={y + 3} textAnchor="end" fontSize="9" fill="#888780">{kf(v)}</text>
          </g>
        );
      })}
      {forecastStart !== undefined && (
        <rect x={xPos(forecastStart, labels.length)} y={padT} width={chartW - xPos(forecastStart, labels.length) + padL} height={chartH} fill="rgba(136,135,128,0.05)" />
      )}
      {datasets.map((ds, di) => {
        const pts = ds.data.map((v, i) => `${xPos(i, labels.length)},${yPos(v)}`).join(" ");
        const isDashed = ds.dashed;
        return (
          <g key={di}>
            <polyline points={pts} fill="none" stroke={ds.color} strokeWidth="2"
              strokeDasharray={isDashed ? "5,3" : undefined}
              strokeLinecap="round" strokeLinejoin="round" opacity={isDashed ? 0.7 : 1} />
            {ds.data.map((v, i) => i === ds.data.length - 1 && (
              <circle key={i} cx={xPos(i, labels.length)} cy={yPos(v)} r="3" fill={ds.color} />
            ))}
          </g>
        );
      })}
      {labels.map((l, i) => (
        <text key={i} x={xPos(i, labels.length)} y={height - 4} textAnchor="middle" fontSize="9" fill="#888780">{l}</text>
      ))}
    </svg>
  );
}

function DonutChart({ segments, size = 120 }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  let angle = -90;
  const cx = size / 2, cy = size / 2, r = size * 0.38, inner = size * 0.24;
  const arcs = segments.map(seg => {
    const deg = (seg.value / total) * 360;
    const start = angle;
    angle += deg;
    const end = angle;
    const s = start * Math.PI / 180, e = end * Math.PI / 180;
    const x1 = cx + r * Math.cos(s), y1 = cy + r * Math.sin(s);
    const x2 = cx + r * Math.cos(e), y2 = cy + r * Math.sin(e);
    const ix1 = cx + inner * Math.cos(s), iy1 = cy + inner * Math.sin(s);
    const ix2 = cx + inner * Math.cos(e), iy2 = cy + inner * Math.sin(e);
    const large = deg > 180 ? 1 : 0;
    return { ...seg, path: `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${ix2} ${iy2} A ${inner} ${inner} 0 ${large} 0 ${ix1} ${iy1} Z` };
  });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {arcs.map((a, i) => <path key={i} d={a.path} fill={a.color} />)}
    </svg>
  );
}

function KpiCard({ label, value, prev, spark, color, prefix = "$", suffix = "K" }) {
  const delta = prev ? pct(value, prev) : null;
  const up = delta > 0;
  return (
    <div style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding: "14px 16px", display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontSize: 11, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</span>
      <span style={{ fontSize: 22, fontWeight: 500, color: "var(--color-text-primary)" }}>{prefix}{value.toLocaleString()}{suffix}</span>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        {delta !== null && (
          <span style={{ fontSize: 11, color: up ? COLORS.profit : COLORS.expenses, fontWeight: 500 }}>
            {up ? "▲" : "▼"} {Math.abs(delta)}% vs last yr
          </span>
        )}
        {spark && <Sparkline data={spark} color={color} />}
      </div>
    </div>
  );
}

const TABS = ["Overview", "Income Statement", "Balance Sheet", "Cash Flow", "Forecast"];

export default function App() {
  const [tab, setTab] = useState(0);
  const [forecastPeriod, setForecastPeriod] = useState(3);

  const rev = DATA.revenue;
  const exp = DATA.expenses;
  const profit = rev.map((v, i) => v - exp[i]);
  const equity = DATA.assets.map((a, i) => a - DATA.liabilities[i]);
  const netCash = DATA.cashIn.map((v, i) => v - DATA.cashOut[i]);

  const lastRev = rev[rev.length - 1];
  const lastExp = exp[exp.length - 1];
  const lastProfit = profit[profit.length - 1];
  const lastAssets = DATA.assets[DATA.assets.length - 1];
  const lastLiab = DATA.liabilities[DATA.liabilities.length - 1];
  const lastEquity = equity[equity.length - 1];
  const lastCash = netCash[netCash.length - 1];

  const fMonths = [...DATA.months, ...FORECAST.months.slice(0, forecastPeriod)];
  const fRev = [...rev, ...FORECAST.revenue.slice(0, forecastPeriod)];
  const fExp = [...exp, ...FORECAST.expenses.slice(0, forecastPeriod)];
  const fProfit = fRev.map((v, i) => v - fExp[i]);

  const profitMargin = ((lastProfit / lastRev) * 100).toFixed(1);
  const currentRatio = (lastAssets / lastLiab).toFixed(2);
  const debtEquity = (lastLiab / lastEquity).toFixed(2);

  return (
    <div style={{ fontFamily: "var(--font-sans)", padding: "1.5rem 1rem", maxWidth: 720, margin: "0 auto" }}>
      <h2 style={{ sr: "only", position: "absolute", left: "-9999px" }}>Financial Health Dashboard</h2>
      <div style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
          <div>
            <p style={{ fontSize: 20, fontWeight: 500, margin: 0, color: "var(--color-text-primary)" }}>Financial health dashboard</p>
            <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: 0 }}>FY 2024 · Acme SME Ltd · All figures in USD thousands</p>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {["▲ Revenue", "▼ Expenses", "◆ Profit"].map((l, i) => (
              <span key={i} style={{ fontSize: 10, padding: "3px 8px", borderRadius: 20, border: "0.5px solid var(--color-border-tertiary)", color: "var(--color-text-secondary)", whiteSpace: "nowrap" }}>{l}</span>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 4, marginBottom: "1.5rem", borderBottom: "0.5px solid var(--color-border-tertiary)", paddingBottom: 0 }}>
        {TABS.map((t, i) => (
          <button key={i} onClick={() => setTab(i)} style={{
            background: "none", border: "none", padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: tab === i ? 500 : 400,
            color: tab === i ? "var(--color-text-primary)" : "var(--color-text-secondary)",
            borderBottom: tab === i ? `2px solid ${COLORS.revenue}` : "2px solid transparent",
            marginBottom: -1
          }}>{t}</button>
        ))}
      </div>

      {tab === 0 && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: "1.5rem" }}>
            <KpiCard label="Annual Revenue" value={lastRev} prev={rev[0]} spark={rev} color={COLORS.revenue} />
            <KpiCard label="Net Profit" value={lastProfit} prev={profit[0]} spark={profit} color={COLORS.profit} />
            <KpiCard label="Total Assets" value={lastAssets} prev={DATA.assets[0]} spark={DATA.assets} color={COLORS.assets} />
            <KpiCard label="Net Cash Flow" value={lastCash} spark={netCash} color={COLORS.cashIn} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: "1.5rem" }}>
            {[
              { label: "Profit margin", value: `${profitMargin}%`, note: "Net profit / revenue", ok: profitMargin > 10 },
              { label: "Current ratio", value: currentRatio, note: "Assets / liabilities", ok: currentRatio > 1.5 },
              { label: "Debt-to-equity", value: debtEquity, note: "Liabilities / equity", ok: debtEquity < 1 },
            ].map((kpi, i) => (
              <div key={i} style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding: "12px 14px" }}>
                <p style={{ margin: 0, fontSize: 11, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{kpi.label}</p>
                <p style={{ margin: "4px 0 2px", fontSize: 20, fontWeight: 500 }}>{kpi.value}</p>
                <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 20,
                  background: kpi.ok ? "#EAF3DE" : "#FAECE7",
                  color: kpi.ok ? "#3B6D11" : "#993C1D" }}>
                  {kpi.ok ? "Healthy" : "Watch"} · {kpi.note}
                </span>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 11, color: "var(--color-text-secondary)", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Revenue vs expenses — monthly</p>
          <BarChart labels={DATA.months} datasets={[
            { data: rev, color: COLORS.revenue },
            { data: exp, color: COLORS.expenses },
          ]} />
          <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
            {[["Revenue", COLORS.revenue], ["Expenses", COLORS.expenses]].map(([l, c]) => (
              <span key={l} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "var(--color-text-secondary)" }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: "inline-block" }} />{l}
              </span>
            ))}
          </div>
        </div>
      )}

      {tab === 1 && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: "1.5rem" }}>
            <KpiCard label="Total Revenue" value={rev.reduce((a, b) => a + b, 0)} spark={rev} color={COLORS.revenue} />
            <KpiCard label="Total Expenses" value={exp.reduce((a, b) => a + b, 0)} spark={exp} color={COLORS.expenses} />
            <KpiCard label="Net Profit" value={profit.reduce((a, b) => a + b, 0)} spark={profit} color={COLORS.profit} />
            <KpiCard label="Avg Margin" value={`${(profit.map((p, i) => p / rev[i]).reduce((a, b) => a + b, 0) / 12 * 100).toFixed(1)}`} suffix="%" prefix="" spark={profit.map((p, i) => p / rev[i] * 100)} color={COLORS.profit} />
          </div>
          <p style={{ fontSize: 11, color: "var(--color-text-secondary)", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Profitability trend</p>
          <LineChart labels={DATA.months} datasets={[
            { data: rev, color: COLORS.revenue, label: "Revenue" },
            { data: exp, color: COLORS.expenses, label: "Expenses" },
            { data: profit, color: COLORS.profit, label: "Profit" },
          ]} />
          <div style={{ display: "flex", gap: 16, margin: "8px 0 1.5rem" }}>
            {[["Revenue", COLORS.revenue], ["Expenses", COLORS.expenses], ["Net profit", COLORS.profit]].map(([l, c]) => (
              <span key={l} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "var(--color-text-secondary)" }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: "inline-block" }} />{l}
              </span>
            ))}
          </div>
          <div style={{ border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", overflow: "hidden" }}>
            <table style={{ width: "100%", fontSize: 12, borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "var(--color-background-secondary)" }}>
                  {["Month", "Revenue", "Expenses", "Gross Profit", "Margin"].map(h => (
                    <th key={h} style={{ padding: "8px 12px", textAlign: h === "Month" ? "left" : "right", fontWeight: 500, fontSize: 11, color: "var(--color-text-secondary)", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DATA.months.map((m, i) => (
                  <tr key={i} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                    <td style={{ padding: "7px 12px", fontWeight: 500 }}>{m}</td>
                    <td style={{ padding: "7px 12px", textAlign: "right", color: COLORS.revenue }}>${rev[i]}K</td>
                    <td style={{ padding: "7px 12px", textAlign: "right", color: COLORS.expenses }}>${exp[i]}K</td>
                    <td style={{ padding: "7px 12px", textAlign: "right", color: COLORS.profit, fontWeight: 500 }}>${profit[i]}K</td>
                    <td style={{ padding: "7px 12px", textAlign: "right" }}>{((profit[i] / rev[i]) * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 2 && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: "1.5rem" }}>
            <KpiCard label="Total Assets" value={lastAssets} prev={DATA.assets[0]} spark={DATA.assets} color={COLORS.assets} />
            <KpiCard label="Total Liabilities" value={lastLiab} prev={DATA.liabilities[0]} spark={DATA.liabilities} color={COLORS.liabilities} />
            <KpiCard label="Equity" value={lastEquity} prev={equity[0]} spark={equity} color={COLORS.profit} />
            <KpiCard label="Debt-to-Equity" value={debtEquity} suffix="" prefix="" spark={DATA.liabilities.map((l, i) => l / equity[i])} color={COLORS.liabilities} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding: "1rem" }}>
              <p style={{ margin: "0 0 8px", fontSize: 11, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Asset composition</p>
              <DonutChart size={110} segments={[
                { value: 1740, color: COLORS.assets, label: "Fixed" },
                { value: 870, color: "#AFA9EC", label: "Current" },
                { value: 290, color: "#CECBF6", label: "Other" },
              ]} />
              <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap", justifyContent: "center" }}>
                {[["Fixed assets", COLORS.assets, "60%"], ["Current", "#AFA9EC", "30%"], ["Other", "#CECBF6", "10%"]].map(([l, c, p]) => (
                  <span key={l} style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 10, color: "var(--color-text-secondary)" }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: c, display: "inline-block" }} />{l} {p}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding: "1rem" }}>
              <p style={{ margin: "0 0 8px", fontSize: 11, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Liability breakdown</p>
              <DonutChart size={110} segments={[
                { value: 480, color: COLORS.liabilities, label: "Long-term" },
                { value: 200, color: "#ED93B1", label: "Short-term" },
                { value: 120, color: "#F4C0D1", label: "Other" },
              ]} />
              <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap", justifyContent: "center" }}>
                {[["Long-term", COLORS.liabilities, "60%"], ["Short-term", "#ED93B1", "25%"], ["Other", "#F4C0D1", "15%"]].map(([l, c, p]) => (
                  <span key={l} style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 10, color: "var(--color-text-secondary)" }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: c, display: "inline-block" }} />{l} {p}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <p style={{ fontSize: 11, color: "var(--color-text-secondary)", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Assets vs liabilities over time</p>
          <LineChart labels={DATA.months} datasets={[
            { data: DATA.assets, color: COLORS.assets },
            { data: DATA.liabilities, color: COLORS.liabilities },
            { data: equity, color: COLORS.profit },
          ]} />
          <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
            {[["Assets", COLORS.assets], ["Liabilities", COLORS.liabilities], ["Equity", COLORS.profit]].map(([l, c]) => (
              <span key={l} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "var(--color-text-secondary)" }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: "inline-block" }} />{l}
              </span>
            ))}
          </div>
        </div>
      )}

      {tab === 3 && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: "1.5rem" }}>
            <KpiCard label="Total Cash In" value={DATA.cashIn.reduce((a, b) => a + b, 0)} spark={DATA.cashIn} color={COLORS.cashIn} />
            <KpiCard label="Total Cash Out" value={DATA.cashOut.reduce((a, b) => a + b, 0)} spark={DATA.cashOut} color={COLORS.cashOut} />
            <KpiCard label="Net Cash Flow" value={netCash.reduce((a, b) => a + b, 0)} spark={netCash} color={COLORS.profit} />
            <KpiCard label="Avg Monthly" value={(netCash.reduce((a, b) => a + b, 0) / 12).toFixed(0)} spark={netCash} color={COLORS.profit} />
          </div>
          <p style={{ fontSize: 11, color: "var(--color-text-secondary)", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Cash in vs cash out</p>
          <BarChart labels={DATA.months} datasets={[
            { data: DATA.cashIn, color: COLORS.cashIn },
            { data: DATA.cashOut, color: COLORS.cashOut },
          ]} />
          <div style={{ display: "flex", gap: 16, margin: "8px 0 1.5rem" }}>
            {[["Cash in", COLORS.cashIn], ["Cash out", COLORS.cashOut]].map(([l, c]) => (
              <span key={l} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "var(--color-text-secondary)" }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: "inline-block" }} />{l}
              </span>
            ))}
          </div>
          <p style={{ fontSize: 11, color: "var(--color-text-secondary)", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Net cash flow trend</p>
          <LineChart labels={DATA.months} datasets={[{ data: netCash, color: COLORS.profit }]} />
        </div>
      )}

      {tab === 4 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: "1rem", background: "var(--color-background-secondary)", padding: "12px 16px", borderRadius: "var(--border-radius-md)" }}>
            <span style={{ fontSize: 12, color: "var(--color-text-secondary)", whiteSpace: "nowrap" }}>Forecast period</span>
            <input type="range" min={1} max={3} step={1} value={forecastPeriod} onChange={e => setForecastPeriod(+e.target.value)} style={{ flex: 1 }} />
            <span style={{ fontSize: 12, fontWeight: 500, minWidth: 60 }}>{forecastPeriod} month{forecastPeriod > 1 ? "s" : ""}</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: "1.5rem" }}>
            {Array.from({ length: forecastPeriod }, (_, i) => (
              <div key={i} style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding: "12px 14px" }}>
                <p style={{ margin: 0, fontSize: 11, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{FORECAST.months[i]} forecast</p>
                <p style={{ margin: "4px 0 2px", fontSize: 18, fontWeight: 500 }}>${FORECAST.revenue[i]}K</p>
                <span style={{ fontSize: 10, color: COLORS.profit }}>+{pct(FORECAST.revenue[i], rev[rev.length - 1 - (forecastPeriod - 1 - i)])}% proj. growth</span>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 11, color: "var(--color-text-secondary)", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Revenue forecast with trend</p>
          <LineChart labels={fMonths} datasets={[
            { data: [...rev, ...Array(forecastPeriod).fill(null)].filter(v => v !== null), color: COLORS.revenue },
            { data: fRev, color: COLORS.revenue, dashed: true },
          ]} forecastStart={12} />
          <div style={{ display: "flex", gap: 16, margin: "8px 0 1rem" }}>
            {[["Actual revenue", COLORS.revenue, false], ["Forecast", COLORS.revenue, true]].map(([l, c, dash]) => (
              <span key={l} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "var(--color-text-secondary)" }}>
                <span style={{ width: 16, height: 2, background: c, display: "inline-block", opacity: dash ? 0.6 : 1, borderTop: dash ? `2px dashed ${c}` : undefined }} />{l}
              </span>
            ))}
          </div>
          <p style={{ fontSize: 11, color: "var(--color-text-secondary)", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Profit forecast</p>
          <LineChart labels={fMonths} datasets={[
            { data: profit, color: COLORS.profit },
            { data: fProfit, color: COLORS.profit, dashed: true },
          ]} forecastStart={12} />
          <div style={{ marginTop: "1rem", padding: "12px 16px", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", borderLeft: `3px solid ${COLORS.profit}` }}>
            <p style={{ margin: 0, fontSize: 12, fontWeight: 500 }}>Budget planning insight</p>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--color-text-secondary)" }}>
              Based on current trends, revenue is projected to reach <strong>${FORECAST.revenue[forecastPeriod - 1]}K</strong> by {FORECAST.months[forecastPeriod - 1]}, with expenses of <strong>${FORECAST.expenses[forecastPeriod - 1]}K</strong>. Net profit margin is expected to hold above <strong>30%</strong>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
