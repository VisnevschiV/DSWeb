import { useMemo, useState } from 'react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   LAB 1 · SLIDES 1–2: ONE-VS-ONE (OvO) VS. ONE-VS-REST (OvR) CALCULATOR
   ══════════════════════════════════════════════════════════════════ */
export function OvOVsOvRCalculatorLab() {
  const [C, setC] = useState(4);
  const [N, setN] = useState(1200);

  const ovoModels = (C * (C - 1)) / 2;
  const ovoRowsPerModel = Math.round((2 / C) * N);
  const ovrModels = C;
  const ovrPos = Math.round(N / C);
  const ovrNeg = N - ovrPos;

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">Interactive Calculator · One-vs-One vs. One-vs-Rest Cost (Slides 1–2)</span>
        <button type="button" className="gn-link-btn" onClick={() => { setC(4); setN(1200); }}>
          Reset
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.7rem', marginBottom: '0.75rem', fontSize: '0.84rem' }}>
        <label className="gn-slider">
          <span>Number of classes <MathFormula tex="C" /> = <strong>{C}</strong></span>
          <input type="range" min={3} max={10} step={1} value={C} onChange={(e) => setC(Number(e.target.value))} />
        </label>
        <label className="gn-slider">
          <span>Total training rows <MathFormula tex="N" /> = <strong>{N}</strong></span>
          <input type="range" min={300} max={3000} step={100} value={N} onChange={(e) => setN(Number(e.target.value))} />
        </label>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.7rem', fontSize: '0.84rem' }}>
        <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-blue)', lineHeight: 1.6 }}>
          <div style={{ fontWeight: 800, color: 'var(--gn-blue)' }}>One-vs-One (OvO)</div>
          <div>
            Models trained: <code>C(C−1)/2 = {C}×{C - 1}/2</code> = <strong className="gn-blue">{ovoModels}</strong>
          </div>
          <div>
            Rows per model: <code>(2/C)·N = (2/{C})·{N}</code> ≈ <strong>{ovoRowsPerModel}</strong> ({((2 / C) * 100).toFixed(0)}%)
          </div>
          <div style={{ fontSize: '0.79rem', color: 'var(--text-secondary)' }}>
            Balanced 50/50 pairs (~{Math.round(ovoRowsPerModel / 2)} vs {Math.round(ovoRowsPerModel / 2)}) → &ldquo;natural&rdquo; binary tasks!
          </div>
        </div>

        <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-green)', lineHeight: 1.6 }}>
          <div style={{ fontWeight: 800, color: 'var(--gn-green)' }}>One-vs-Rest (OvR)</div>
          <div>
            Models trained: <code>C</code> = <strong className="gn-green">{ovrModels}</strong>
          </div>
          <div>
            Rows per model: <strong>100% ({N} rows)</strong>
          </div>
          <div style={{ fontSize: '0.79rem', color: 'var(--text-secondary)' }}>
            Imbalanced split: <strong className="gn-green">{ovrPos} positive</strong> vs. <strong className="gn-red">{ovrNeg} negative</strong> (ratio 1 : {C - 1})!
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 2 · SLIDES 4–9: ZURICH TRAM VIRAL INFECTION → CONFUSION MATRIX → ROC & AUC
   ══════════════════════════════════════════════════════════════════ */
interface TramRider {
  id: number;
  mins: number;
  infected: 0 | 1; // 1 = actual yes, 0 = actual no
}

// 8 passengers sorted by minutes without mask on a tram (realistic slight overlap at 11 & 14 min!)
const TRAM_RIDERS: TramRider[] = [
  { id: 1, mins: 2, infected: 0 },
  { id: 2, mins: 5, infected: 0 },
  { id: 3, mins: 8, infected: 0 },
  { id: 4, mins: 11, infected: 1 },
  { id: 5, mins: 14, infected: 0 },
  { id: 6, mins: 18, infected: 1 },
  { id: 7, mins: 22, infected: 1 },
  { id: 8, mins: 27, infected: 1 },
];

// Meaningful cut points (Slide 7: "only try thresholds that make a difference!")
const TRAM_THRESHOLDS = [30, 24, 20, 16, 12.5, 9.5, 6.5, 3.5, 0];

function evaluateThreshold(riders: TramRider[], thresh: number) {
  let tp = 0;
  let fp = 0;
  let fn = 0;
  let tn = 0;
  for (const r of riders) {
    const pred = r.mins >= thresh ? 1 : 0;
    if (pred === 1 && r.infected === 1) tp++;
    else if (pred === 1 && r.infected === 0) fp++;
    else if (pred === 0 && r.infected === 1) fn++;
    else tn++;
  }
  const pos = tp + fn;
  const neg = fp + tn;
  const tpr = pos > 0 ? tp / pos : 0;
  const fpr = neg > 0 ? fp / neg : 0;
  const spec = 1 - fpr;
  const prec = tp + fp > 0 ? tp / (tp + fp) : 1;
  const acc = (tp + tn) / riders.length;
  const f1 = prec + tpr > 0 ? (2 * prec * tpr) / (prec + tpr) : 0;
  return { tp, fp, fn, tn, pos, neg, tpr, fpr, spec, prec, acc, f1 };
}

export function TramRocStepByStepLab() {
  const [thresh, setThresh] = useState(12.5);

  const cur = useMemo(() => evaluateThreshold(TRAM_RIDERS, thresh), [thresh]);

  const rocCurve = useMemo(() => {
    const pts = TRAM_THRESHOLDS.map((t) => ({ t, ...evaluateThreshold(TRAM_RIDERS, t) }));
    // Trapezoidal AUC
    let auc = 0;
    for (let i = 1; i < pts.length; i++) {
      auc += (pts[i].fpr - pts[i - 1].fpr) * ((pts[i].tpr + pts[i - 1].tpr) / 2);
    }
    return { pts, auc };
  }, []);

  const W1 = 440;
  const H1 = 92;
  const sxTime = (m: number) => 24 + (m / 30) * (W1 - 48);

  const W2 = 240;
  const H2 = 215;
  const padL = 34;
  const padB = 28;
  const padT = 14;
  const padR = 14;
  const sxR = (fpr: number) => padL + fpr * (W2 - padL - padR);
  const syR = (tpr: number) => H2 - padB - tpr * (H2 - padT - padB);

  const rocLineD = rocCurve.pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${sxR(p.fpr).toFixed(1)} ${syR(p.tpr).toFixed(1)}`).join(' ');
  const rocFillD = `${rocLineD} L ${sxR(1).toFixed(1)} ${syR(0).toFixed(1)} L ${sxR(0).toFixed(1)} ${syR(0).toFixed(1)} Z`;

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">Interactive Walkthrough · Zurich Tram Infections → Confusion Matrix → ROC &amp; AUC (Slides 4–9)</span>
        <button type="button" className="gn-link-btn" onClick={() => setThresh(12.5)}>
          Reset (t = 12.5 min)
        </button>
      </div>

      <p className="gn-note" style={{ margin: '0 0 0.5rem', fontSize: '0.84rem' }}>
        Rule: <strong>Predict &ldquo;Infected (Yes)&rdquo; if minutes without mask ≥ threshold <MathFormula tex="t" /></strong>.
        Slide <MathFormula tex="t" /> (or click preset cuts) to watch the <strong>Confusion Matrix</strong>, every <strong>exact fraction</strong>, and the active point on the <strong>ROC Curve</strong> update together!
      </p>

      {/* 1D Tram Timeline */}
      <svg viewBox={`0 0 ${W1} ${H1}`} style={{ width: '100%', height: 'auto', borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--gn-rule)', marginBottom: '0.35rem' }}>
        {/* Shaded prediction halves: left = Predict NO (soft red), right = Predict YES (soft green) */}
        <rect x={sxTime(0)} y={12} width={Math.max(0, sxTime(thresh) - sxTime(0))} height={50} fill="rgba(220,38,38,0.08)" />
        <rect x={sxTime(thresh)} y={12} width={Math.max(0, sxTime(30) - sxTime(thresh))} height={50} fill="rgba(22,163,74,0.09)" />
        <text x={sxTime(0) + 6} y={24} fontSize="9.5" fontWeight="700" fill="#991b1b">Predict NO (&lt; {thresh.toFixed(1)} min)</text>
        <text x={sxTime(30) - 6} y={24} fontSize="9.5" fontWeight="700" fill="#14532d" textAnchor="end">Predict YES (≥ {thresh.toFixed(1)} min)</text>

        {/* Axis */}
        <line x1={sxTime(0)} y1={62} x2={sxTime(30)} y2={62} stroke="var(--border-strong)" strokeWidth="1.5" />
        {[0, 5, 10, 15, 20, 25, 30].map((m) => (
          <text key={m} x={sxTime(m)} y={78} fontSize="9" textAnchor="middle" fill="var(--text-muted)">{m}m</text>
        ))}

        {/* Threshold line */}
        <line x1={sxTime(thresh)} y1={8} x2={sxTime(thresh)} y2={66} stroke="#15803d" strokeWidth="2.8" />

        {/* Passengers: Fill = Actual (Light/Bright Green = Pos, Soft Red = Neg); Thick Border = Prediction (Deep Forest Green = Pred Yes, Deep Dark Red = Pred No) */}
        {TRAM_RIDERS.map((r) => {
          const pred = r.mins >= thresh ? 1 : 0;
          const tag = pred === 1 && r.infected === 1 ? 'TP' : pred === 1 && r.infected === 0 ? 'FP' : pred === 0 && r.infected === 1 ? 'FN' : 'TN';
          const fillCol = r.infected === 1 ? '#4ade80' : '#fb7185'; // bright mint green (actual +) vs soft rose red (actual −)
          const borderCol = pred === 1 ? '#14532d' : '#991b1b'; // deep forest green (pred +) vs deep crimson (pred −)
          const textCol = r.infected === 1 ? '#052e16' : '#4c0519';
          return (
            <g key={r.id}>
              <circle
                cx={sxTime(r.mins)}
                cy={44}
                r="8.8"
                fill={fillCol}
                stroke={borderCol}
                strokeWidth="3.2"
              />
              <text x={sxTime(r.mins)} y={47} fontSize="7.4" fontWeight="900" fill={textCol} textAnchor="middle">{tag}</text>
            </g>
          );
        })}
      </svg>

      {/* Clear colour key for fill vs border */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.76rem', color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#4ade80', border: '1px solid #16a34a', display: 'inline-block' }} />
          <strong>Inside = Actual:</strong> Mint Green = Positive (Infected), Rose Red = Negative
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: 'transparent', border: '3px solid #14532d', display: 'inline-block' }} />
          <strong>Border = Prediction:</strong> Dark Green Ring = Pred Yes, Dark Red Ring = Pred No
        </span>
      </div>

      {/* Fixed-layout Slider (never jumps when number changes!) + meaningful presets */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '0.85rem', padding: '0.55rem 0.7rem', borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--gn-rule)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.86rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums', minWidth: 190 }}>
            Decision Threshold <MathFormula tex="t" /> = <strong className="gn-green">{thresh.toFixed(1)} min</strong>
          </span>
          <div className="gn-btn-row" style={{ gap: '0.28rem' }}>
            {[30, 16, 12.5, 9.5, 0].map((t) => (
              <button key={t} type="button" className={`gn-link-btn ${thresh === t ? 'active' : ''}`} style={{ fontSize: '0.73rem', padding: '0.16rem 0.42rem' }} onClick={() => setThresh(t)}>
                t={t.toFixed(1)}m
              </button>
            ))}
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={30}
          step={0.5}
          value={thresh}
          onChange={(e) => setThresh(Number(e.target.value))}
          style={{ width: '100%', display: 'block', margin: '0.1rem 0' }}
        />
      </div>

      {/* Synchronised Confusion Matrix + ROC Curve + Big Observable Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.85rem', alignItems: 'start', marginBottom: '0.85rem' }}>
        {/* Left: Named Confusion Matrix */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text)' }}>Confusion Matrix</span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Rows = Prediction · Cols = Actual</span>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', textAlign: 'center', background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)' }}>
                <th style={{ padding: '0.45rem', border: '1px solid var(--gn-rule)' }}>Pred \ Actual</th>
                <th style={{ padding: '0.45rem', border: '1px solid var(--gn-rule)', color: '#15803d' }}>Actual YES (4)</th>
                <th style={{ padding: '0.45rem', border: '1px solid var(--gn-rule)', color: '#b91c1c' }}>Actual NO (4)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: '0.5rem', border: '1px solid var(--gn-rule)', fontWeight: 700, color: '#14532d' }}>Pred YES</td>
                <td style={{ padding: '0.5rem', border: '1px solid var(--gn-rule)', background: 'var(--gn-green-soft)', fontWeight: 800, fontSize: '0.95rem' }} className="gn-green">
                  TP = {cur.tp}
                </td>
                <td style={{ padding: '0.5rem', border: '1px solid var(--gn-rule)', background: 'var(--coral-soft)', fontWeight: 800, fontSize: '0.95rem' }} className="gn-red">
                  FP = {cur.fp}
                </td>
              </tr>
              <tr>
                <td style={{ padding: '0.5rem', border: '1px solid var(--gn-rule)', fontWeight: 700, color: '#991b1b' }}>Pred NO</td>
                <td style={{ padding: '0.5rem', border: '1px solid var(--gn-rule)', background: 'var(--coral-soft)', fontWeight: 800, fontSize: '0.95rem' }} className="gn-red">
                  FN = {cur.fn}
                </td>
                <td style={{ padding: '0.5rem', border: '1px solid var(--gn-rule)', background: 'var(--gn-green-soft)', fontWeight: 800, fontSize: '0.95rem' }} className="gn-green">
                  TN = {cur.tn}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Right: Live ROC Curve + Shaded AUC */}
        <div>
          <svg viewBox={`0 0 ${W2} ${H2}`} style={{ width: '100%', height: 'auto', borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--gn-rule)' }}>
            {/* Diagonal coin-flip line */}
            <line x1={sxR(0)} y1={syR(0)} x2={sxR(1)} y2={syR(1)} stroke="var(--text-muted)" strokeDasharray="4 3" strokeWidth="1.2" />
            <text x={sxR(0.55)} y={syR(0.42)} fontSize="8.5" fill="var(--text-muted)">Random (AUC=0.5)</text>

            {/* Shaded AUC */}
            <path d={rocFillD} fill="rgba(22,163,74,0.16)" />
            {/* ROC polyline */}
            <path d={rocLineD} fill="none" stroke="#16a34a" strokeWidth="2.4" />

            {/* All threshold dots */}
            {rocCurve.pts.map((p) => (
              <circle
                key={p.t}
                cx={sxR(p.fpr)}
                cy={syR(p.tpr)}
                r="3.2"
                fill="var(--surface)"
                stroke="#16a34a"
                strokeWidth="1.5"
                style={{ cursor: 'pointer' }}
                onClick={() => setThresh(p.t)}
              />
            ))}

            {/* Active dot */}
            <circle cx={sxR(cur.fpr)} cy={syR(cur.tpr)} r="6" fill="#16a34a" stroke="#fff" strokeWidth="2" />

            {/* Axes */}
            <line x1={sxR(0)} y1={syR(0)} x2={sxR(1)} y2={syR(0)} stroke="var(--border-strong)" />
            <line x1={sxR(0)} y1={syR(0)} x2={sxR(0)} y2={syR(1)} stroke="var(--border-strong)" />
            <text x={W2 / 2} y={H2 - 6} fontSize="9.5" textAnchor="middle" fontWeight="700" fill="var(--text-secondary)">FPR (False Positive Rate)</text>
            <text x={11} y={H2 / 2} fontSize="9.5" textAnchor="middle" fontWeight="700" fill="var(--text-secondary)" transform={`rotate(-90 11 ${H2 / 2})`}>TPR (Recall)</text>
            <text x={sxR(0.98)} y={syR(0.12)} fontSize="10" textAnchor="end" fontWeight="800" fill="#16a34a">
              AUC = {rocCurve.auc.toFixed(3)}
            </text>
          </svg>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Active dot: <strong>(FPR={cur.fpr.toFixed(2)}, TPR={cur.tpr.toFixed(2)})</strong>. Click any dot on the ROC curve to jump straight to that threshold!
          </div>
        </div>
      </div>

      {/* Big, High-Visibility Live Metric Cards (TPR, FPR, Specificity, Precision, Accuracy) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.55rem', fontVariantNumeric: 'tabular-nums' }}>
        {[
          {
            title: 'TPR (Recall)',
            val: `${(cur.tpr * 100).toFixed(0)}%`,
            frac: `TP / (TP+FN) = ${cur.tp} / ${cur.pos}`,
            color: 'var(--gn-green)',
            bg: 'var(--gn-green-soft)',
          },
          {
            title: 'FPR (False Alarm)',
            val: `${(cur.fpr * 100).toFixed(0)}%`,
            frac: `FP / (FP+TN) = ${cur.fp} / ${cur.neg}`,
            color: 'var(--gn-red)',
            bg: 'var(--coral-soft)',
          },
          {
            title: 'Specificity (1−FPR)',
            val: `${(cur.spec * 100).toFixed(0)}%`,
            frac: `TN / (FP+TN) = ${cur.tn} / ${cur.neg}`,
            color: 'var(--text)',
            bg: 'var(--bg-subtle)',
          },
          {
            title: 'Precision',
            val: cur.tp + cur.fp > 0 ? `${(cur.prec * 100).toFixed(0)}%` : 'n/a',
            frac: `TP / (TP+FP) = ${cur.tp} / ${cur.tp + cur.fp}`,
            color: 'var(--gn-blue)',
            bg: 'var(--accent-soft)',
          },
          {
            title: 'Accuracy',
            val: `${(cur.acc * 100).toFixed(0)}%`,
            frac: `(TP+TN) / 8 = ${cur.tp + cur.tn} / 8`,
            color: 'var(--violet)',
            bg: 'var(--violet-soft)',
          },
        ].map((m) => (
          <div
            key={m.title}
            style={{
              padding: '0.55rem 0.65rem',
              borderRadius: 9,
              border: `1.5px solid ${m.color}`,
              background: m.bg,
              display: 'flex',
              flexDirection: 'column',
              gap: '0.15rem',
            }}
          >
            <span style={{ fontSize: '0.73rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.03em', color: m.color }}>
              {m.title}
            </span>
            <span style={{ fontSize: '1.35rem', fontWeight: 900, color: m.color, lineHeight: 1.15 }}>
              {m.val}
            </span>
            <span style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
              {m.frac}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 3 · SLIDES 10–12: ROC QUIZ 1 (EXACT A/B/C/D) & RARE-DISEASE ROC VS PR
   ══════════════════════════════════════════════════════════════════ */
const SLIDE10_POINTS = [
  { id: 'A', fpr: 0.2, tpr: 0.6, color: '#dc2626', note: 'Closest to top-left (0,1)! Best balanced accuracy = (0.6 + 0.8)/2 = 70%.' },
  { id: 'B', fpr: 0.4, tpr: 0.7, color: '#2563eb', note: 'Higher Recall (0.7) but double the False Alarms (0.4). Balanced acc = 65%.' },
  { id: 'C', fpr: 0.5, tpr: 0.5, color: '#db2777', note: 'Right on the random coin-flip diagonal! Balanced acc = 50%.' },
  { id: 'D', fpr: 0.8, tpr: 0.2, color: '#b45309', note: 'Worse than random (20% acc) — BUT if you FLIP its Yes/No output, it jumps to (0.2, 0.8) = 80% accuracy!' },
];

export function RocQuizAndImbalanceLab() {
  const [selectedClf, setSelectedClf] = useState<string>('A');
  const [flipD, setFlipD] = useState(false);
  const [nNeg, setNNeg] = useState<number>(100); // Toggle 100 (balanced) vs 10000 (rare disease!)

  // Slide 11 (ROC Quiz 2) interactive state
  const [s11Mode, setS11Mode] = useState<'slide11' | 'crossing'>('slide11');
  const [cutMode, setCutMode] = useState<'fpr' | 'tpr'>('fpr');
  const [cutVal, setCutVal] = useState<number>(0.25);

  const blueTpr = (x: number) => (s11Mode === 'slide11' ? Math.pow(x, 0.25) : Math.pow(x, 0.22));
  const redTpr = (x: number) => (s11Mode === 'slide11' ? Math.pow(x, 0.36) : 1 - Math.pow(1 - x, 4.2));
  // Inverse functions (FPR needed to achieve a given TPR)
  const blueFprForTpr = (y: number) => (s11Mode === 'slide11' ? Math.pow(y, 1 / 0.25) : Math.pow(y, 1 / 0.22));
  const redFprForTpr = (y: number) => (s11Mode === 'slide11' ? Math.pow(y, 1 / 0.36) : 1 - Math.pow(1 - y, 1 / 4.2));

  // Analytical AUCs: integral_0^1 x^p dx = 1/(p+1); integral_0^1 (1-(1-x)^k) dx = k/(k+1)
  const blueAuc = s11Mode === 'slide11' ? 1 / 1.25 : 1 / 1.22;
  const redAuc = s11Mode === 'slide11' ? 1 / 1.36 : 4.2 / 5.2;

  // Rare disease scenario: 100 sick people, fixed TPR=90%, FPR=5%
  const nPos = 100;
  const tp = 90;
  const fp = Math.round(0.05 * nNeg);
  const tn = nNeg - fp;
  const fpr = fp / nNeg;
  const tpr = tp / nPos;
  const prec = tp / (tp + fp);

  const W = 230;
  const H = 200;
  const padL = 32;
  const padB = 26;
  const padT = 12;
  const padR = 14;
  const sx = (x: number) => padL + x * (W - padL - padR);
  const sy = (y: number) => H - padB - y * (H - padT - padB);

  const chosen = SLIDE10_POINTS.find((p) => p.id === selectedClf) ?? SLIDE10_POINTS[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {/* Part A: Exact Slide 10 ROC Quiz 1 */}
      <div className="gn-lab">
        <div className="gn-lab-head">
          <span className="gn-lab-title">Slide 10 Live · ROC Quiz 1 (Click A, B, C, or D!)</span>
          <button type="button" className={`gn-link-btn ${flipD ? 'active' : ''}`} onClick={() => setFlipD((v) => !v)}>
            {flipD ? 'Unflip D' : 'Secret trick: Flip D’s predictions!'}
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.8rem', alignItems: 'center' }}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--gn-rule)' }}>
            <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(1)} stroke="var(--text-muted)" strokeDasharray="4 3" />
            <circle cx={sx(0)} cy={sy(1)} r="4" fill="#16a34a" />
            <text x={sx(0) + 6} y={sy(1) + 4} fontSize="8.5" fontWeight="700" fill="#16a34a">Perfect (0, 1)</text>

            {SLIDE10_POINTS.map((p) => (
              <g key={p.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedClf(p.id)}>
                <circle
                  cx={sx(p.fpr)}
                  cy={sy(p.tpr)}
                  r={selectedClf === p.id ? 8 : 5.5}
                  fill={p.color}
                  stroke="#fff"
                  strokeWidth="1.8"
                />
                <text x={sx(p.fpr) + 10} y={sy(p.tpr) + 4} fontSize="11" fontWeight="800" fill={p.color}>{p.id}</text>
              </g>
            ))}

            {flipD && (
              <g>
                <line x1={sx(0.8)} y1={sy(0.2)} x2={sx(0.2)} y2={sy(0.8)} stroke="#16a34a" strokeWidth="1.6" strokeDasharray="3 3" />
                <circle cx={sx(0.2)} cy={sy(0.8)} r="7" fill="#16a34a" stroke="#fff" strokeWidth="1.8" />
                <text x={sx(0.2) + 10} y={sy(0.8) + 4} fontSize="10" fontWeight="800" fill="#16a34a">D flipped (80%!)</text>
              </g>
            )}

            <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(0)} stroke="var(--border-strong)" />
            <line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(1)} stroke="var(--border-strong)" />
            <text x={W / 2} y={H - 5} fontSize="9" textAnchor="middle" fill="var(--text-secondary)">FPR</text>
            <text x={11} y={H / 2} fontSize="9" textAnchor="middle" fill="var(--text-secondary)" transform={`rotate(-90 11 ${H / 2})`}>TPR</text>
          </svg>

          <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem', lineHeight: 1.6 }}>
            <div style={{ fontWeight: 800, color: chosen.color, marginBottom: '0.25rem' }}>
              Classifier {chosen.id}: FPR = {chosen.fpr}, TPR = {chosen.tpr}
            </div>
            <div>{chosen.note}</div>
            <div style={{ marginTop: '0.45rem', fontSize: '0.8rem', color: 'var(--text-secondary)', borderTop: '1px solid var(--gn-rule)', paddingTop: '0.35rem' }}>
              <strong>Exam answer (without flipping):</strong> <strong className="gn-red">A</strong> is most accurate on balanced data (70% vs B&rsquo;s 65%, C&rsquo;s 50%, D&rsquo;s 20%). If you are allowed to invert predictions, flipping D gives 80%!
            </div>
          </div>
        </div>
      </div>

      {/* Part A2: Exact Slide 11 — ROC Quiz 2 (Reading ROC Curves: Higher = Better!) */}
      <div className="gn-lab">
        <div className="gn-lab-head">
          <span className="gn-lab-title">Slide 11 Live · ROC Quiz 2 — Why Higher Curve = Better Classifier!</span>
          <div className="gn-btn-row">
            <button
              type="button"
              className={`gn-link-btn ${s11Mode === 'slide11' ? 'active' : ''}`}
              onClick={() => { setS11Mode('slide11'); setCutMode('fpr'); setCutVal(0.25); }}
            >
              Slide 11 (Blue beats Red)
            </button>
            <button
              type="button"
              className={`gn-link-btn ${s11Mode === 'crossing' ? 'active' : ''}`}
              onClick={() => { setS11Mode('crossing'); setCutMode('fpr'); setCutVal(0.15); }}
            >
              What if curves CROSS?
            </button>
          </div>
        </div>

        {/* Fixed-width slider + Fix FPR vs Fix TPR toggle (never jumps!) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', padding: '0.5rem 0.65rem', borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--gn-rule)', marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums', minWidth: 230 }}>
              {cutMode === 'fpr'
                ? <>Fix allowed False Alarms (FPR) = <strong className="gn-blue">{(cutVal * 100).toFixed(0)}%</strong></>
                : <>Fix target Recall (TPR) = <strong className="gn-green">{(cutVal * 100).toFixed(0)}%</strong></>}
            </span>
            <div className="gn-btn-row" style={{ gap: '0.28rem' }}>
              <button type="button" className={`gn-link-btn ${cutMode === 'fpr' ? 'active' : ''}`} style={{ fontSize: '0.73rem' }} onClick={() => { setCutMode('fpr'); setCutVal(0.25); }}>
                Slice vertically (Fix FPR)
              </button>
              <button type="button" className={`gn-link-btn ${cutMode === 'tpr' ? 'active' : ''}`} style={{ fontSize: '0.73rem' }} onClick={() => { setCutMode('tpr'); setCutVal(0.75); }}>
                Slice horizontally (Fix TPR)
              </button>
            </div>
          </div>
          <input
            type="range"
            min={0.05}
            max={0.95}
            step={0.05}
            value={cutVal}
            onChange={(e) => setCutVal(Number(e.target.value))}
            style={{ width: '100%', display: 'block' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(235px, 1fr))', gap: '0.85rem', alignItems: 'center' }}>
          {(() => {
            const W11 = 260;
            const H11 = 215;
            const pL = 34;
            const pB = 28;
            const pT = 14;
            const pR = 16;
            const sx11 = (x: number) => pL + x * (W11 - pL - pR);
            const sy11 = (y: number) => H11 - pB - y * (H11 - pT - pB);

            const makePath = (fn: (x: number) => number) => {
              const pts: string[] = [];
              for (let i = 0; i <= 50; i++) {
                const x = i / 50;
                pts.push(`${i === 0 ? 'M' : 'L'} ${sx11(x).toFixed(1)} ${sy11(fn(x)).toFixed(1)}`);
              }
              return pts.join(' ');
            };

            const blueD = makePath(blueTpr);
            const redD = makePath(redTpr);
            const blueFill = `${blueD} L ${sx11(1).toFixed(1)} ${sy11(0).toFixed(1)} L ${sx11(0).toFixed(1)} ${sy11(0).toFixed(1)} Z`;

            const bY = cutMode === 'fpr' ? blueTpr(cutVal) : cutVal;
            const rY = cutMode === 'fpr' ? redTpr(cutVal) : cutVal;
            const bX = cutMode === 'fpr' ? cutVal : blueFprForTpr(cutVal);
            const rX = cutMode === 'fpr' ? cutVal : redFprForTpr(cutVal);

            const blueWinsHere = cutMode === 'fpr' ? bY >= rY : bX <= rX;

            return (
              <>
                <svg viewBox={`0 0 ${W11} ${H11}`} style={{ width: '100%', height: 'auto', borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--gn-rule)' }}>
                  {/* Shaded AUC under Blue */}
                  <path d={blueFill} fill="rgba(37,99,235,0.10)" />
                  {/* Coin-flip diagonal */}
                  <line x1={sx11(0)} y1={sy11(0)} x2={sx11(1)} y2={sy11(1)} stroke="var(--text-muted)" strokeDasharray="4 3" strokeWidth="1.2" />
                  <text x={sx11(0.62)} y={sy11(0.45)} fontSize="8.5" fill="var(--text-muted)">Random (0.50)</text>

                  {/* Perfect top-left marker */}
                  <circle cx={sx11(0)} cy={sy11(1)} r="4" fill="#16a34a" />
                  <text x={sx11(0) + 6} y={sy11(1) + 4} fontSize="8.5" fontWeight="800" fill="#16a34a">Best (0, 1)</text>

                  {/* Red & Blue ROC curves */}
                  <path d={redD} fill="none" stroke="#dc2626" strokeWidth="2.5" />
                  <path d={blueD} fill="none" stroke="#2563eb" strokeWidth="2.7" />

                  {/* Slice line & comparison segment */}
                  {cutMode === 'fpr' ? (
                    <>
                      <line x1={sx11(cutVal)} y1={sy11(0)} x2={sx11(cutVal)} y2={sy11(1)} stroke="var(--text-muted)" strokeDasharray="3 3" strokeWidth="1.2" />
                      <line x1={sx11(cutVal)} y1={sy11(rY)} x2={sx11(cutVal)} y2={sy11(bY)} stroke="#16a34a" strokeWidth="3.2" />
                    </>
                  ) : (
                    <>
                      <line x1={sx11(0)} y1={sy11(cutVal)} x2={sx11(1)} y2={sy11(cutVal)} stroke="var(--text-muted)" strokeDasharray="3 3" strokeWidth="1.2" />
                      <line x1={sx11(bX)} y1={sy11(cutVal)} x2={sx11(rX)} y2={sy11(cutVal)} stroke="#16a34a" strokeWidth="3.2" />
                    </>
                  )}

                  {/* Active intersection dots */}
                  <circle cx={sx11(rX)} cy={sy11(rY)} r="5.2" fill="#dc2626" stroke="#fff" strokeWidth="1.6" />
                  <circle cx={sx11(bX)} cy={sy11(bY)} r="5.5" fill="#2563eb" stroke="#fff" strokeWidth="1.6" />

                  {/* Axes */}
                  <line x1={sx11(0)} y1={sy11(0)} x2={sx11(1)} y2={sy11(0)} stroke="var(--border-strong)" />
                  <line x1={sx11(0)} y1={sy11(0)} x2={sx11(0)} y2={sy11(1)} stroke="var(--border-strong)" />
                  <text x={W11 / 2} y={H11 - 6} fontSize="9.5" textAnchor="middle" fontWeight="700" fill="var(--text-secondary)">FPR (False Alarms — want LEFT)</text>
                  <text x={11} y={H11 / 2} fontSize="9.5" textAnchor="middle" fontWeight="700" fill="var(--text-secondary)" transform={`rotate(-90 11 ${H11 / 2})`}>TPR (Caught — want UP)</text>
                </svg>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.84rem' }}>
                  {/* Live comparison at your slice */}
                  <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: `4px solid ${blueWinsHere ? '#2563eb' : '#dc2626'}`, lineHeight: 1.6 }}>
                    <div style={{ fontWeight: 800, color: blueWinsHere ? '#2563eb' : '#dc2626' }}>
                      At this slice → {blueWinsHere ? 'BLUE WINS!' : 'RED WINS HERE!'}
                    </div>
                    {cutMode === 'fpr' ? (
                      <div>
                        Same <strong>{(cutVal * 100).toFixed(0)}%</strong> false alarms:<br />
                        • <strong style={{ color: '#2563eb' }}>Blue</strong> catches <strong>{(bY * 100).toFixed(1)}%</strong> of positives<br />
                        • <strong style={{ color: '#dc2626' }}>Red</strong> catches <strong>{(rY * 100).toFixed(1)}%</strong> of positives
                      </div>
                    ) : (
                      <div>
                        Same <strong>{(cutVal * 100).toFixed(0)}%</strong> Recall:<br />
                        • <strong style={{ color: '#2563eb' }}>Blue</strong> needs only <strong>{(bX * 100).toFixed(1)}%</strong> false alarms<br />
                        • <strong style={{ color: '#dc2626' }}>Red</strong> needs <strong>{(rX * 100).toFixed(1)}%</strong> false alarms
                      </div>
                    )}
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      Overall Area: <strong style={{ color: '#2563eb' }}>Blue AUC = {blueAuc.toFixed(2)}</strong> vs.{' '}
                      <strong style={{ color: '#dc2626' }}>Red AUC = {redAuc.toFixed(2)}</strong>
                    </div>
                  </div>

                  {/* 4-rule cheat sheet for reading ANY ROC graph on the exam */}
                  <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-green)', fontSize: '0.81rem', lineHeight: 1.55 }}>
                    <div style={{ fontWeight: 800, color: 'var(--gn-green)', marginBottom: '0.15rem' }}>How to read ANY ROC graph on the exam:</div>
                    <div>1. <strong>Dashed diagonal (TPR = FPR, AUC = 0.5):</strong> A blind <strong>coin-flip</strong> guesser! If you randomly say &ldquo;Yes&rdquo; 30% of the time, you catch 30% of sick people AND falsely flag 30% of healthy people → <code>(0.3, 0.3)</code>.</div>
                    <div>2. <strong>Higher &amp; closer to top-left (0, 1) = BETTER</strong> (above diagonal = actually learning; below diagonal = backwards, flip Yes/No!).</div>
                    <div>3. <strong>Slide 11 verdict:</strong> <strong style={{ color: '#2563eb' }}>Blue</strong> sits above Red <em>everywhere</em> → strictly better trade-off &amp; larger AUC!</div>
                    <div>4. <strong>If two curves CROSS:</strong> Left side wins for strict low-FPR needs; Right side wins for catching almost all positives (high TPR).</div>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      </div>

      {/* Part B: Slide 12 — Rare Disease Imbalance (Visual + Same Text!) */}
      <div className="gn-lab">
        <div className="gn-lab-head">
          <span className="gn-lab-title">Slide 12 Live · Why ROC Hides False Alarms on Rare Diseases (PR Exposes Them!)</span>
          <div className="gn-btn-row">
            <button type="button" className={`gn-link-btn ${nNeg === 100 ? 'active' : ''}`} onClick={() => setNNeg(100)}>
              Balanced (100 sick / 100 healthy)
            </button>
            <button type="button" className={`gn-link-btn ${nNeg === 10000 ? 'active' : ''}`} onClick={() => setNNeg(10000)}>
              Rare Disease (100 sick / 10,000 healthy!)
            </button>
          </div>
        </div>

        {/* Visualisation: See the False-Alarm Flood vs. Frozen FPR immediately! */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.75rem', marginBottom: '0.75rem' }}>
          {/* Left Visual: Alarm Inbox Composition (TP vs FP) */}
          <div style={{ padding: '0.65rem 0.75rem', borderRadius: 9, background: 'var(--bg-subtle)', border: '1px solid var(--gn-rule)' }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
              Who got flagged &ldquo;SICK&rdquo;? ({tp + fp} total alarms)
            </div>
            <svg viewBox="0 0 260 66" style={{ width: '100%', height: 'auto', display: 'block' }}>
              {/* Stacked horizontal bar showing exact proportion TP vs FP */}
              {(() => {
                const totalFlagged = tp + fp;
                const tpW = (tp / totalFlagged) * 244;
                const fpW = (fp / totalFlagged) * 244;
                return (
                  <g>
                    <rect x="8" y="8" width={tpW} height="28" rx="4" fill="#22c55e" />
                    <rect x={8 + tpW} y="8" width={fpW} height="28" rx="4" fill="#ef4444" />
                    {tpW > 42 && (
                      <text x={8 + tpW / 2} y="26" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#052e16">
                        {tp} Real
                      </text>
                    )}
                    {fpW > 48 && (
                      <text x={8 + tpW + fpW / 2} y="26" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#fff">
                        {fp} False Alarms!
                      </text>
                    )}
                    <text x="8" y="54" fontSize="10" fontWeight="700" fill="#16a34a">
                      ■ Real Sick (TP): {tp}
                    </text>
                    <text x="252" y="54" textAnchor="end" fontSize="10" fontWeight="700" fill="#dc2626">
                      ■ False Alarms (FP): {fp}
                    </text>
                  </g>
                );
              })()}
            </svg>
          </div>

          {/* Right Visual: ROC (FPR frozen!) vs Precision (Crashes!) Meter Bars */}
          <div style={{ padding: '0.65rem 0.75rem', borderRadius: 9, background: 'var(--bg-subtle)', border: '1px solid var(--gn-rule)' }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
              ROC vs. Precision Meter (Watch what moves!)
            </div>
            <svg viewBox="0 0 260 66" style={{ width: '100%', height: 'auto', display: 'block' }}>
              {/* FPR Bar */}
              <text x="6" y="13" fontSize="9.5" fontWeight="700" fill="#2563eb">ROC FPR (always frozen!)</text>
              <text x="254" y="13" textAnchor="end" fontSize="10" fontWeight="800" fill="#2563eb">{(fpr * 100).toFixed(1)}%</text>
              <rect x="6" y="17" width="248" height="10" rx="4" fill="var(--surface)" stroke="var(--gn-rule)" />
              <rect x="6" y="17" width={Math.max(4, fpr * 248)} height="10" rx="4" fill="#2563eb" />

              {/* Precision Bar */}
              <text x="6" y="44" fontSize="9.5" fontWeight="700" fill={prec < 0.3 ? '#dc2626' : '#16a34a'}>
                PR Precision {prec < 0.3 ? '(CRASHED!)' : '(High)'}
              </text>
              <text x="254" y="44" textAnchor="end" fontSize="10" fontWeight="800" fill={prec < 0.3 ? '#dc2626' : '#16a34a'}>
                {(prec * 100).toFixed(1)}%
              </text>
              <rect x="6" y="48" width="248" height="12" rx="4" fill="var(--surface)" stroke="var(--gn-rule)" />
              <rect x="6" y="48" width={Math.max(4, prec * 248)} height="12" rx="4" fill={prec < 0.3 ? '#dc2626' : '#16a34a'} />
            </svg>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.7rem', fontSize: '0.84rem' }}>
          <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-blue)', lineHeight: 1.6 }}>
            <div style={{ fontWeight: 800, color: 'var(--gn-blue)' }}>ROC View (TPR &amp; FPR)</div>
            <div>TPR (Recall) = <code>{tp}/{nPos}</code> = <strong>{(tpr * 100).toFixed(0)}%</strong></div>
            <div>FPR = <code>{fp}/{nNeg}</code> = <strong>{(fpr * 100).toFixed(1)}%</strong> (TN = {tn})</div>
            <div style={{ fontSize: '0.79rem', color: 'var(--text-secondary)' }}>
              Notice: <strong>FPR stayed 5.0% in BOTH cases</strong> — ROC looks identical even though false alarms jumped from 5 to 500!
            </div>
          </div>

          <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: `4px solid ${prec < 0.3 ? 'var(--gn-red)' : 'var(--gn-green)'}`, lineHeight: 1.6 }}>
            <div style={{ fontWeight: 800, color: prec < 0.3 ? 'var(--gn-red)' : 'var(--gn-green)' }}>Precision–Recall View</div>
            <div>
              Precision = <code>TP / (TP + FP) = {tp} / ({tp} + {fp})</code> ={' '}
              <strong style={{ color: prec < 0.3 ? 'var(--gn-red)' : 'var(--gn-green)', fontSize: '1.02rem' }}>
                {(prec * 100).toFixed(1)}%
              </strong>
            </div>
            <div style={{ fontSize: '0.79rem', color: 'var(--text-secondary)' }}>
              {nNeg === 10000
                ? 'CRASHED to 15.3%! Out of 590 people told they are sick, 500 are actually healthy! Precision ignores TN, catching the disaster immediately.'
                : 'Looks great at 94.7% — now click "Rare Disease (10,000 healthy)" above to see Precision crash!'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 4 · SLIDE 13: 3×3 MULTICLASS CONFUSION MATRIX (N_{i,j})
   ══════════════════════════════════════════════════════════════════ */
const CLASSES3 = ['Cat', 'Dog', 'Fox'] as const;

export function MulticlassConfusionMatrixLab() {
  // mat[predRow][actualCol] = N_{i,j} (Slide 13 exact convention!)
  const [mat, setMat] = useState<number[][]>([
    [18, 2, 1], // Predicted Cat
    [3, 15, 2], // Predicted Dog
    [1, 3, 15], // Predicted Fox
  ]);

  const bump = (r: number, c: number, delta: number) => {
    setMat((prev) =>
      prev.map((row, ri) => row.map((v, ci) => (ri === r && ci === c ? Math.max(0, v + delta) : v))),
    );
  };

  const total = mat.flat().reduce((a, b) => a + b, 0);
  const diag = mat[0][0] + mat[1][1] + mat[2][2];
  const acc = total > 0 ? diag / total : 0;

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">Slide 13 Interactive · Multiclass Confusion Matrix <MathFormula tex="N_{i,j}" /></span>
        <button type="button" className="gn-link-btn" onClick={() => setMat([[18, 2, 1], [3, 15, 2], [1, 3, 15]])}>
          Reset
        </button>
      </div>
      <p className="gn-note" style={{ margin: '0 0 0.5rem', fontSize: '0.84rem' }}>
        Slide 13 rule: <strong><MathFormula tex="N_{i,j}" /> = # items actually from class <MathFormula tex="j" /> (column) predicted as class <MathFormula tex="i" /> (row)</strong>.
        Green diagonal = correct guesses (want BIG); red off-diagonal = mistakes (want SMALL). Click any cell to add +1!
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.8rem', alignItems: 'center' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'center', background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)' }}>
              <th style={{ padding: '0.4rem', border: '1px solid var(--gn-rule)' }}>Pred i \ Actual j</th>
              {CLASSES3.map((c) => (
                <th key={c} style={{ padding: '0.4rem', border: '1px solid var(--gn-rule)' }}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CLASSES3.map((rowCls, r) => (
              <tr key={rowCls}>
                <td style={{ padding: '0.4rem', border: '1px solid var(--gn-rule)', fontWeight: 700 }}>{rowCls}</td>
                {CLASSES3.map((colCls, c) => {
                  const isDiag = r === c;
                  return (
                    <td
                      key={colCls}
                      onClick={() => bump(r, c, 1)}
                      title="Click to +1"
                      style={{
                        padding: '0.42rem',
                        border: '1px solid var(--gn-rule)',
                        background: isDiag ? 'var(--gn-green-soft)' : mat[r][c] > 0 ? 'var(--coral-soft)' : undefined,
                        fontWeight: isDiag ? 800 : 600,
                        color: isDiag ? 'var(--gn-green)' : mat[r][c] > 0 ? 'var(--gn-red)' : 'var(--text-muted)',
                        cursor: 'pointer',
                      }}
                    >
                      {mat[r][c]}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontVariantNumeric: 'tabular-nums' }}>
          {/* Big Overall Accuracy Card */}
          <div
            style={{
              padding: '0.65rem 0.85rem',
              borderRadius: 9,
              border: '1.8px solid var(--gn-green)',
              background: 'var(--gn-green-soft)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.4rem',
            }}
          >
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.03em', color: 'var(--gn-green)' }}>
                Overall Accuracy (Diagonal ÷ Total)
              </div>
              <div style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', marginTop: 2 }}>
                ({mat[0][0]} + {mat[1][1]} + {mat[2][2]}) ÷ {total} = {diag} / {total}
              </div>
            </div>
            <div style={{ fontSize: '1.65rem', fontWeight: 900, color: 'var(--gn-green)', lineHeight: 1 }}>
              {(acc * 100).toFixed(1)}%
            </div>
          </div>

          {/* 3 Per-Class Precision & Recall Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))', gap: '0.45rem' }}>
            {CLASSES3.map((cls, idx) => {
              const rowSum = mat[idx][0] + mat[idx][1] + mat[idx][2];
              const colSum = mat[0][idx] + mat[1][idx] + mat[2][idx];
              const p = rowSum > 0 ? (mat[idx][idx] / rowSum) * 100 : 0;
              const rec = colSum > 0 ? (mat[idx][idx] / colSum) * 100 : 0;
              return (
                <div
                  key={cls}
                  style={{
                    padding: '0.5rem 0.6rem',
                    borderRadius: 8,
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.25rem',
                  }}
                >
                  <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text)', borderBottom: '1px solid var(--gn-rule)', paddingBottom: '0.18rem' }}>
                    {cls}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '0.8rem' }}>
                    <span style={{ color: 'var(--gn-blue)', fontWeight: 700 }}>Precision</span>
                    <strong className="gn-blue" style={{ fontSize: '0.96rem' }}>{p.toFixed(0)}%</strong>
                  </div>
                  <div style={{ fontSize: '0.73rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginTop: -3 }}>
                    row: {mat[idx][idx]} / {rowSum}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '0.8rem', marginTop: 2 }}>
                    <span style={{ color: 'var(--gn-green)', fontWeight: 700 }}>Recall</span>
                    <strong className="gn-green" style={{ fontSize: '0.96rem' }}>{rec.toFixed(0)}%</strong>
                  </div>
                  <div style={{ fontSize: '0.73rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginTop: -3 }}>
                    col: {mat[idx][idx]} / {colSum}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 5 · EXAM-STYLE EXERCISE 1 — COMPLETE ROC TABLE, DRAW CURVE, AUC & THRESHOLD
   Interactive one-step-at-a-time solver: (a) -> (b) -> (c) -> (d)
   ══════════════════════════════════════════════════════════════════ */
interface Ex1Obs {
  id: string;
  y: 0 | 1;
  p: number;
}

const EX1_OBS: Ex1Obs[] = [
  { id: 'A', y: 1, p: 0.9 },
  { id: 'B', y: 0, p: 0.8 },
  { id: 'C', y: 1, p: 0.7 },
  { id: 'D', y: 1, p: 0.6 },
  { id: 'E', y: 0, p: 0.5 },
  { id: 'F', y: 1, p: 0.4 },
  { id: 'G', y: 0, p: 0.3 },
  { id: 'H', y: 0, p: 0.2 },
];

const EX1_THRESHOLDS = [1.0, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2];

interface Ex1SolutionRow {
  t: number;
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  fpr: number;
  tpr: number;
}

const EX1_SOLUTIONS: Ex1SolutionRow[] = EX1_THRESHOLDS.map((t) => {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  for (const o of EX1_OBS) {
    const pred = o.p >= t - 1e-9 ? 1 : 0;
    if (pred === 1 && o.y === 1) tp++;
    else if (pred === 1 && o.y === 0) fp++;
    else if (pred === 0 && o.y === 0) tn++;
    else fn++;
  }
  return { t, tp, fp, tn, fn, fpr: fp / 4, tpr: tp / 4 };
});

type RowInputs = { tp: string; fp: string; tn: string; fn: string; fpr: string; tpr: string };

function parseNumOrFrac(raw: string): number {
  const s = raw.trim().replace(',', '.');
  if (!s) return NaN;
  if (s.includes('/')) {
    const [a, b] = s.split('/').map(Number);
    return b ? a / b : NaN;
  }
  return Number(s);
}

const EX1_GRID_VALS = [0, 0.25, 0.5, 0.75, 1.0];

export function RocExamExercise1Lab() {
  const [step, setStep] = useState<'a' | 'b' | 'c' | 'd'>('a');
  const [showFormulas, setShowFormulas] = useState(false);

  // Step (a): table inputs & row checking
  const [activeT, setActiveT] = useState<number>(1.0);
  const [inputs, setInputs] = useState<Record<string, RowInputs>>(() => {
    const init: Record<string, RowInputs> = {};
    for (const t of EX1_THRESHOLDS) {
      init[t.toFixed(1)] = { tp: '', fp: '', tn: '', fn: '', fpr: '', tpr: '' };
    }
    return init;
  });
  const [checkedRows, setCheckedRows] = useState<Record<string, boolean>>({});

  // Step (b): interactive ROC grid clicking
  const [userPts, setUserPts] = useState<string[]>([]);
  const [revealCurve, setRevealCurve] = useState(false);

  // Step (c): AUC input & rectangle hint
  const [aucInput, setAucInput] = useState('');
  const [aucStatus, setAucStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showRectHint, setShowRectHint] = useState(false);
  const [showAucSolution, setShowAucSolution] = useState(false);

  // Step (d): best threshold with FPR <= 0.25
  const [pickedT, setPickedT] = useState<number | null>(null);
  const [showDSolution, setShowDSolution] = useState(false);

  const setCell = (tKey: string, field: keyof RowInputs, val: string) => {
    setInputs((prev) => ({ ...prev, [tKey]: { ...prev[tKey], [field]: val } }));
  };

  const revealRow = (sol: Ex1SolutionRow) => {
    const k = sol.t.toFixed(1);
    setInputs((prev) => ({
      ...prev,
      [k]: {
        tp: String(sol.tp),
        fp: String(sol.fp),
        tn: String(sol.tn),
        fn: String(sol.fn),
        fpr: sol.fpr.toFixed(2),
        tpr: sol.tpr.toFixed(2),
      },
    }));
    setCheckedRows((prev) => ({ ...prev, [k]: true }));
  };

  const revealAllRows = () => {
    const nextIn: Record<string, RowInputs> = {};
    const nextChk: Record<string, boolean> = {};
    for (const sol of EX1_SOLUTIONS) {
      const k = sol.t.toFixed(1);
      nextIn[k] = {
        tp: String(sol.tp),
        fp: String(sol.fp),
        tn: String(sol.tn),
        fn: String(sol.fn),
        fpr: sol.fpr.toFixed(2),
        tpr: sol.tpr.toFixed(2),
      };
      nextChk[k] = true;
    }
    setInputs(nextIn);
    setCheckedRows(nextChk);
  };

  const checkAllRows = () => {
    const nextChk: Record<string, boolean> = {};
    for (const t of EX1_THRESHOLDS) nextChk[t.toFixed(1)] = true;
    setCheckedRows(nextChk);
  };

  const resetAll = () => {
    const init: Record<string, RowInputs> = {};
    for (const t of EX1_THRESHOLDS) init[t.toFixed(1)] = { tp: '', fp: '', tn: '', fn: '', fpr: '', tpr: '' };
    setInputs(init);
    setCheckedRows({});
    setUserPts([]);
    setRevealCurve(false);
    setAucInput('');
    setAucStatus('idle');
    setShowRectHint(false);
    setShowAucSolution(false);
    setPickedT(null);
    setShowDSolution(false);
    setStep('a');
  };

  const isCellCorrect = (sol: Ex1SolutionRow, field: keyof RowInputs): boolean => {
    const v = parseNumOrFrac(inputs[sol.t.toFixed(1)]?.[field] ?? '');
    if (Number.isNaN(v)) return false;
    return Math.abs(v - sol[field]) < 0.015;
  };

  const toggleGridPt = (fpr: number, tpr: number) => {
    const key = `${fpr.toFixed(2)},${tpr.toFixed(2)}`;
    setUserPts((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const trueCurveKeys = useMemo(
    () => Array.from(new Set(EX1_SOLUTIONS.map((s) => `${s.fpr.toFixed(2)},${s.tpr.toFixed(2)}`))),
    [],
  );

  const checkAuc = () => {
    const v = parseNumOrFrac(aucInput);
    setAucStatus(!Number.isNaN(v) && Math.abs(v - 0.75) < 0.01 ? 'correct' : 'wrong');
  };

  // Shared SVG coordinates for steps (b), (c), (d)
  const W = 280;
  const H = 240;
  const pL = 38;
  const pB = 32;
  const pT = 16;
  const pR = 18;
  const sx = (x: number) => pL + x * (W - pL - pR);
  const sy = (y: number) => H - pB - y * (H - pT - pB);

  const truePathD = EX1_SOLUTIONS.map((s, i) => `${i === 0 ? 'M' : 'L'} ${sx(s.fpr).toFixed(1)} ${sy(s.tpr).toFixed(1)}`).join(' ');

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">Exam-Style Exercise 1 · Complete ROC Curve, AUC &amp; Threshold Selection</span>
        <div className="gn-btn-row">
          <button type="button" className={`gn-link-btn ${showFormulas ? 'active' : ''}`} onClick={() => setShowFormulas((v) => !v)}>
            {showFormulas ? 'Hide Formulas' : 'Show Formulas'}
          </button>
          <button type="button" className="gn-link-btn" onClick={resetAll}>
            Reset Exercise
          </button>
        </div>
      </div>

      {/* Given Data Table (A–H) + Classification Rule */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.75rem', marginBottom: '0.75rem', alignItems: 'start' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'center', background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)' }}>
                <th style={{ padding: '0.32rem 0.45rem' }}>Obs</th>
                <th style={{ padding: '0.32rem 0.45rem' }}>Actual <MathFormula tex="y" /></th>
                <th style={{ padding: '0.32rem 0.45rem' }}>Prob <MathFormula tex="p" /></th>
                {step === 'a' && <th style={{ padding: '0.32rem 0.45rem' }}>At t={activeT.toFixed(1)}</th>}
              </tr>
            </thead>
            <tbody>
              {EX1_OBS.map((o) => {
                const pred = o.p >= activeT - 1e-9 ? 1 : 0;
                const tag = pred === 1 && o.y === 1 ? 'TP' : pred === 1 && o.y === 0 ? 'FP' : pred === 0 && o.y === 0 ? 'TN' : 'FN';
                return (
                  <tr key={o.id} style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.26rem 0.45rem', fontWeight: 800 }}>{o.id}</td>
                    <td style={{ padding: '0.26rem 0.45rem', fontWeight: 700, color: o.y === 1 ? 'var(--gn-green)' : 'var(--gn-red)' }}>{o.y}</td>
                    <td style={{ padding: '0.26rem 0.45rem', fontFamily: 'var(--font-mono)' }}>{o.p.toFixed(1)}</td>
                    {step === 'a' && (
                      <td style={{ padding: '0.26rem 0.45rem', fontSize: '0.76rem', fontWeight: 700, color: tag === 'TP' || tag === 'TN' ? 'var(--gn-green)' : 'var(--gn-red)' }}>
                        ŷ={pred} ({tag})
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.84rem' }}>
          <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-blue)', lineHeight: 1.55 }}>
            <div><strong>Rule:</strong> <MathFormula tex="\hat{y} = 1 \text{ if } p \ge t,\quad \hat{y} = 0 \text{ if } p < t" /></div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
              Count totals first: <strong className="gn-green">4 Actual Positives</strong> (A, C, D, F) and <strong className="gn-red">4 Actual Negatives</strong> (B, E, G, H).
            </div>
          </div>

          {showFormulas && (
            <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-green)' }}>
              <MathFormula tex="\text{FPR} = \frac{FP}{FP + TN} = \frac{FP}{4}, \qquad \text{TPR} = \frac{TP}{TP + FN} = \frac{TP}{4}" display />
            </div>
          )}

          {/* One-step-at-a-time navigation pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.32rem' }}>
            {(
              [
                ['a', 'Step (a): Fill Table'],
                ['b', 'Step (b): Draw ROC'],
                ['c', 'Step (c): Compute AUC'],
                ['d', 'Step (d): Best t (FPR ≤ 0.25)'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                className={`gn-link-btn ${step === k ? 'active' : ''}`}
                onClick={() => setStep(k)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── STEP (a): COMPLETE THE TABLE ── */}
      {step === 'a' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>
              a) Fill in TP, FP, TN, FN, FPR, TPR (fractions like <code>1/4</code> or decimals like <code>0.25</code> both work! Click any threshold to preview ŷ on the A–H table):
            </span>
            <div className="gn-btn-row">
              <button type="button" className="gn-link-btn active" onClick={checkAllRows}>Check All</button>
              <button type="button" className="gn-link-btn" onClick={revealAllRows}>Reveal All</button>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'center', background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)' }}>
                  <th style={{ padding: '0.35rem' }}>Threshold t</th>
                  <th style={{ padding: '0.35rem' }}>TP</th>
                  <th style={{ padding: '0.35rem' }}>FP</th>
                  <th style={{ padding: '0.35rem' }}>TN</th>
                  <th style={{ padding: '0.35rem' }}>FN</th>
                  <th style={{ padding: '0.35rem' }}>FPR</th>
                  <th style={{ padding: '0.35rem' }}>TPR</th>
                  <th style={{ padding: '0.35rem' }}>Row</th>
                </tr>
              </thead>
              <tbody>
                {EX1_SOLUTIONS.map((sol) => {
                  const k = sol.t.toFixed(1);
                  const chk = Boolean(checkedRows[k]);
                  const isAct = Math.abs(activeT - sol.t) < 1e-6;
                  return (
                    <tr
                      key={k}
                      onClick={() => setActiveT(sol.t)}
                      style={{
                        borderBottom: '1px solid var(--gn-rule)',
                        background: isAct ? 'color-mix(in srgb, var(--accent-soft) 55%, var(--surface))' : undefined,
                      }}
                    >
                      <td style={{ padding: '0.3rem', fontWeight: 800, cursor: 'pointer', color: isAct ? 'var(--gn-blue)' : undefined }}>
                        {k}
                      </td>
                      {(['tp', 'fp', 'tn', 'fn', 'fpr', 'tpr'] as const).map((field) => {
                        const ok = isCellCorrect(sol, field);
                        const border = chk ? (ok ? '1.5px solid #16a34a' : '1.5px solid #dc2626') : '1px solid var(--gn-rule)';
                        return (
                          <td key={field} style={{ padding: '0.24rem' }}>
                            <input
                              type="text"
                              value={inputs[k]?.[field] ?? ''}
                              onChange={(e) => setCell(k, field, e.target.value)}
                              onFocus={() => setActiveT(sol.t)}
                              placeholder={field === 'fpr' || field === 'tpr' ? '0.25' : '0'}
                              style={{
                                width: field === 'fpr' || field === 'tpr' ? 54 : 38,
                                textAlign: 'center',
                                padding: '0.2rem',
                                borderRadius: 5,
                                border,
                                background: 'var(--bg)',
                                color: 'var(--text)',
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.8rem',
                              }}
                            />
                          </td>
                        );
                      })}
                      <td style={{ padding: '0.24rem', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          className="gn-link-btn"
                          style={{ fontSize: '0.7rem', padding: '0.12rem 0.35rem', marginRight: 3 }}
                          onClick={(e) => { e.stopPropagation(); setCheckedRows((p) => ({ ...p, [k]: true })); }}
                        >
                          Check
                        </button>
                        <button
                          type="button"
                          className="gn-link-btn"
                          style={{ fontSize: '0.7rem', padding: '0.12rem 0.35rem' }}
                          onClick={(e) => { e.stopPropagation(); revealRow(sol); }}
                        >
                          Show
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: '0.6rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="gn-link-btn active" onClick={() => setStep('b')}>
              Next → Step (b): Draw the ROC Curve
            </button>
          </div>
        </div>
      )}

      {/* ── STEP (b): DRAW THE ROC CURVE ── */}
      {step === 'b' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.85rem', alignItems: 'center' }}>
          <div>
            <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--gn-rule)' }}>
              {/* Grid lines at 0, 0.25, 0.5, 0.75, 1 */}
              {EX1_GRID_VALS.map((v) => (
                <g key={v}>
                  <line x1={sx(v)} y1={sy(0)} x2={sx(v)} y2={sy(1)} stroke="var(--gn-rule)" strokeDasharray="2 2" />
                  <line x1={sx(0)} y1={sy(v)} x2={sx(1)} y2={sy(v)} stroke="var(--gn-rule)" strokeDasharray="2 2" />
                  <text x={sx(v)} y={H - 14} fontSize="8.5" textAnchor="middle" fill="var(--text-muted)">{v.toFixed(2)}</text>
                  <text x={pL - 6} y={sy(v) + 3} fontSize="8.5" textAnchor="end" fill="var(--text-muted)">{v.toFixed(2)}</text>
                </g>
              ))}
              {/* Diagonal */}
              <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(1)} stroke="var(--text-muted)" strokeDasharray="4 3" strokeWidth="1.2" />

              {/* Revealed true ROC staircase */}
              {revealCurve && (
                <>
                  <path d={truePathD} fill="none" stroke="#16a34a" strokeWidth="2.8" />
                  {EX1_SOLUTIONS.map((s) => (
                    <g key={s.t}>
                      <circle cx={sx(s.fpr)} cy={sy(s.tpr)} r="4.5" fill="#16a34a" stroke="#fff" strokeWidth="1.4" />
                      <text x={sx(s.fpr) + 6} y={sy(s.tpr) - 5} fontSize="7.5" fontWeight="700" fill="#16a34a">
                        t={s.t.toFixed(1)}
                      </text>
                    </g>
                  ))}
                </>
              )}

              {/* Clickable grid intersections so user can plot points themselves */}
              {EX1_GRID_VALS.map((x) =>
                EX1_GRID_VALS.map((y) => {
                  const key = `${x.toFixed(2)},${y.toFixed(2)}`;
                  const picked = userPts.includes(key);
                  const isTrue = trueCurveKeys.includes(key);
                  return (
                    <circle
                      key={key}
                      cx={sx(x)}
                      cy={sy(y)}
                      r={picked ? 6 : 4}
                      fill={picked ? (revealCurve ? (isTrue ? '#16a34a' : '#dc2626') : '#2563eb') : 'transparent'}
                      stroke={picked ? '#fff' : 'rgba(100,116,139,0.28)'}
                      strokeWidth={picked ? 1.5 : 1}
                      style={{ cursor: 'pointer' }}
                      onClick={() => toggleGridPt(x, y)}
                    />
                  );
                }),
              )}

              <text x={W / 2} y={H - 2} fontSize="9.5" textAnchor="middle" fontWeight="700" fill="var(--text-secondary)">FPR</text>
              <text x={11} y={H / 2} fontSize="9.5" textAnchor="middle" fontWeight="700" fill="var(--text-secondary)" transform={`rotate(-90 11 ${H / 2})`}>TPR</text>
            </svg>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.84rem' }}>
            <div className="gn-readout" style={{ fontFamily: 'inherit', lineHeight: 1.6 }}>
              <strong>b) Plot the 9 (FPR, TPR) points on the grid!</strong><br />
              Click any grid intersection on the left to drop a blue dot (click again to remove). You&rsquo;ve placed{' '}
              <strong>{userPts.length}</strong> dot(s).
            </div>
            <div className="gn-btn-row">
              <button type="button" className="gn-link-btn active" onClick={() => setRevealCurve((v) => !v)}>
                {revealCurve ? 'Hide True ROC Curve' : 'Reveal True ROC Curve'}
              </button>
              <button type="button" className="gn-link-btn" onClick={() => setUserPts([])}>
                Clear My Dots
              </button>
            </div>
            {revealCurve && (
              <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-green)', fontSize: '0.81rem', lineHeight: 1.55 }}>
                <strong>Path from t = 1.0 → 0.2:</strong><br />
                <code>(0, 0) → (0, 0.25) → (0.25, 0.25) → (0.25, 0.50) → (0.25, 0.75) → (0.50, 0.75) → (0.50, 1.00) → (0.75, 1.00) → (1.00, 1.00)</code>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="gn-link-btn active" onClick={() => setStep('c')}>
                Next → Step (c): Calculate AUC
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── STEP (c): CALCULATE THE AUC ── */}
      {step === 'c' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.85rem', alignItems: 'center' }}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--gn-rule)' }}>
            {/* 4 vertical strips under the staircase (shown when hint or solution is active!) */}
            {(showRectHint || showAucSolution) &&
              [
                { x0: 0, h: 0.25, col: 'rgba(37,99,235,0.22)', lbl: '1/16' },
                { x0: 0.25, h: 0.75, col: 'rgba(22,163,74,0.22)', lbl: '3/16' },
                { x0: 0.5, h: 1.0, col: 'rgba(147,51,234,0.18)', lbl: '4/16' },
                { x0: 0.75, h: 1.0, col: 'rgba(217,119,6,0.18)', lbl: '4/16' },
              ].map((r) => (
                <g key={r.x0}>
                  <rect
                    x={sx(r.x0)}
                    y={sy(r.h)}
                    width={sx(r.x0 + 0.25) - sx(r.x0)}
                    height={sy(0) - sy(r.h)}
                    fill={r.col}
                    stroke="var(--border-strong)"
                    strokeWidth="0.9"
                  />
                  {showAucSolution && (
                    <text
                      x={sx(r.x0 + 0.125)}
                      y={(sy(r.h) + sy(0)) / 2 + 3}
                      fontSize="9.5"
                      fontWeight="800"
                      textAnchor="middle"
                      fill="var(--text)"
                    >
                      {r.lbl}
                    </text>
                  )}
                </g>
              ))}

            <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(1)} stroke="var(--text-muted)" strokeDasharray="4 3" />
            <path d={truePathD} fill="none" stroke="#16a34a" strokeWidth="2.8" />
            <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(0)} stroke="var(--border-strong)" />
            <line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(1)} stroke="var(--border-strong)" />
            {EX1_GRID_VALS.map((v) => (
              <g key={v}>
                <text x={sx(v)} y={H - 14} fontSize="8.5" textAnchor="middle" fill="var(--text-muted)">{v.toFixed(2)}</text>
                <text x={pL - 6} y={sy(v) + 3} fontSize="8.5" textAnchor="end" fill="var(--text-muted)">{v.toFixed(2)}</text>
              </g>
            ))}
            <text x={W / 2} y={H - 2} fontSize="9.5" textAnchor="middle" fontWeight="700" fill="var(--text-secondary)">FPR (4 strips of width 0.25)</text>
          </svg>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.84rem' }}>
            <div><strong>c) Calculate the exact Area Under the ROC Curve (AUC):</strong></div>
            <div className="gn-inline-inputs" style={{ gap: '0.45rem' }}>
              <input
                type="text"
                className="gn-num"
                style={{ width: 130 }}
                placeholder="e.g. 3/4 or 0.75"
                value={aucInput}
                onChange={(e) => setAucInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') checkAuc(); }}
              />
              <button type="button" className="gn-link-btn active" onClick={checkAuc}>Check AUC</button>
              {aucStatus === 'correct' && <strong className="gn-green">✓ Exact! (3/4 = 0.75)</strong>}
              {aucStatus === 'wrong' && <strong className="gn-red">✗ Try slicing into 4 strips of width 0.25!</strong>}
            </div>
            <div className="gn-btn-row">
              <button type="button" className={`gn-link-btn ${showRectHint ? 'active' : ''}`} onClick={() => setShowRectHint((v) => !v)}>
                1. Show Rectangle Hint
              </button>
              <button type="button" className={`gn-link-btn ${showAucSolution ? 'active' : ''}`} onClick={() => { setShowRectHint(true); setShowAucSolution((v) => !v); }}>
                2. Show Full AUC Calculation
              </button>
            </div>
            {showAucSolution && (
              <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-green)', lineHeight: 1.6 }}>
                <div><strong>Sum of 4 vertical rectangles (each width = 0.25 = 1/4):</strong></div>
                <MathFormula tex="\text{AUC} = \tfrac{1}{4}\!\left(\tfrac{1}{4}\right) + \tfrac{1}{4}\!\left(\tfrac{3}{4}\right) + \tfrac{1}{4}(1) + \tfrac{1}{4}(1) = \frac{1 + 3 + 4 + 4}{16} = \frac{12}{16} = \mathbf{\frac{3}{4} = 0.75}" display />
                <div style={{ fontSize: '0.79rem', color: 'var(--text-secondary)' }}>
                  Quick check (pairs): A beats 4 negs, C beats 3, D beats 3, F beats 2 → <code>(4+3+3+2)/16 = 12/16 = 0.75</code> ✓!
                </div>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="gn-link-btn active" onClick={() => setStep('d')}>
                Next → Step (d): Pick Best Threshold
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── STEP (d): CHOOSE THRESHOLD MAXIMISING TPR WITH FPR <= 0.25 ── */}
      {step === 'd' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.85rem', alignItems: 'center' }}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--gn-rule)' }}>
            {/* Green allowed zone: FPR <= 0.25 */}
            <rect x={sx(0)} y={sy(1)} width={sx(0.25) - sx(0)} height={sy(0) - sy(1)} fill="rgba(22,163,74,0.16)" />
            <line x1={sx(0.25)} y1={sy(0)} x2={sx(0.25)} y2={sy(1)} stroke="#16a34a" strokeWidth="1.8" strokeDasharray="4 3" />
            <text x={sx(0.125)} y={sy(0.93)} fontSize="8" fontWeight="800" textAnchor="middle" fill="#16a34a">Allowed</text>
            <text x={sx(0.125)} y={sy(0.86)} fontSize="7.5" fontWeight="700" textAnchor="middle" fill="#16a34a">FPR ≤ 0.25</text>

            <path d={truePathD} fill="none" stroke="#2563eb" strokeWidth="2.4" />
            {EX1_SOLUTIONS.map((s) => {
              const isBest = Math.abs(s.t - 0.6) < 1e-6;
              return (
                <circle
                  key={s.t}
                  cx={sx(s.fpr)}
                  cy={sy(s.tpr)}
                  r={showDSolution && isBest ? 7 : 4}
                  fill={showDSolution && isBest ? '#16a34a' : '#2563eb'}
                  stroke="#fff"
                  strokeWidth="1.5"
                />
              );
            })}
            {showDSolution && (
              <text x={sx(0.25) + 8} y={sy(0.75) + 4} fontSize="10" fontWeight="900" fill="#16a34a">
                t = 0.6 (TPR = 0.75!)
              </text>
            )}
            <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(0)} stroke="var(--border-strong)" />
            <line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(1)} stroke="var(--border-strong)" />
            {EX1_GRID_VALS.map((v) => (
              <g key={v}>
                <text x={sx(v)} y={H - 14} fontSize="8.5" textAnchor="middle" fill="var(--text-muted)">{v.toFixed(2)}</text>
                <text x={pL - 6} y={sy(v) + 3} fontSize="8.5" textAnchor="end" fill="var(--text-muted)">{v.toFixed(2)}</text>
              </g>
            ))}
            <text x={W / 2} y={H - 2} fontSize="9.5" textAnchor="middle" fontWeight="700" fill="var(--text-secondary)">FPR</text>
          </svg>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.84rem' }}>
            <div><strong>d) Which threshold maximises TPR while keeping FPR ≤ 0.25?</strong></div>
            <div className="gn-btn-row" style={{ gap: '0.3rem' }}>
              {EX1_THRESHOLDS.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`gn-link-btn ${pickedT === t ? 'active' : ''}`}
                  onClick={() => setPickedT(t)}
                >
                  t = {t.toFixed(1)}
                </button>
              ))}
            </div>
            {pickedT !== null && (
              <div
                className="gn-readout"
                style={{
                  fontFamily: 'inherit',
                  borderLeft: `4px solid ${Math.abs(pickedT - 0.6) < 1e-6 ? 'var(--gn-green)' : 'var(--gn-red)'}`,
                }}
              >
                {Math.abs(pickedT - 0.6) < 1e-6 ? (
                  <strong className="gn-green">
                    ✓ Spot on! At t = 0.6, FPR = 0.25 (≤ 0.25) and TPR = 0.75 (3/4) — the highest point inside the green zone!
                  </strong>
                ) : (
                  (() => {
                    const row = EX1_SOLUTIONS.find((r) => Math.abs(r.t - pickedT) < 1e-6)!;
                    return (
                      <span className="gn-red">
                        ✗ At t = {pickedT.toFixed(1)}, FPR = {row.fpr.toFixed(2)} and TPR = {row.tpr.toFixed(2)}.{' '}
                        {row.fpr > 0.25 ? 'That breaks FPR ≤ 0.25!' : 'You can still go higher on TPR while staying at FPR ≤ 0.25!'}
                      </span>
                    );
                  })()
                )}
              </div>
            )}
            <div>
              <button type="button" className="gn-link-btn" onClick={() => setShowDSolution((v) => !v)}>
                {showDSolution ? 'Hide Solution' : 'Show Solution'}
              </button>
            </div>
            {showDSolution && (
              <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-green)', fontSize: '0.81rem', lineHeight: 1.55 }}>
                Valid thresholds with FPR ≤ 0.25: <code>t=1.0 (TPR=0)</code>, <code>t=0.9 (0.25)</code>, <code>t=0.8 (0.25)</code>, <code>t=0.7 (0.50)</code>,{' '}
                <strong className="gn-green">t=0.6 (TPR=0.75)</strong>. Dropping to <code>t=0.5</code> jumps FPR to <code>0.50 &gt; 0.25</code>. So choose{' '}
                <strong className="gn-green">t = 0.6</strong>!
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
