import { useMemo, useState } from 'react';
import { MathFormula } from '../Math';

const sigmoid = (z: number) => 1 / (1 + Math.exp(-Math.max(-35, Math.min(35, z))));

/* ══════════════════════════════════════════════════════════════════
   LAB 1 · SLIDE 5–6: PROBABILITY CONTOUR LINES, DECISION BOUNDARY & MISTAKES
   ══════════════════════════════════════════════════════════════════ */
interface Pt2D {
  x1: number;
  x2: number;
  y: 0 | 1;
}

// Deterministic overlapping 2D Gaussian-like clouds (Slide 6 style)
const SLIDE6_PTS: Pt2D[] = [
  // Class 0 (blue, lower-left)
  { x1: -2.2, x2: -1.6, y: 0 },
  { x1: -1.8, x2: -0.7, y: 0 },
  { x1: -1.4, x2: -2.0, y: 0 },
  { x1: -1.1, x2: -0.9, y: 0 },
  { x1: -0.7, x2: -1.8, y: 0 },
  { x1: -0.4, x2: -0.5, y: 0 },
  { x1: -1.6, x2: 0.2, y: 0 },
  { x1: -0.9, x2: 0.4, y: 0 },
  { x1: 0.3, x2: -1.2, y: 0 },
  { x1: 0.6, x2: 0.4, y: 0 }, // overlapping mistake candidate
  { x1: -0.2, x2: 0.9, y: 0 }, // overlapping mistake candidate
  { x1: -2.1, x2: -0.1, y: 0 },
  // Class 1 (orange, upper-right)
  { x1: 1.9, x2: 1.8, y: 1 },
  { x1: 1.4, x2: 1.1, y: 1 },
  { x1: 2.1, x2: 0.7, y: 1 },
  { x1: 0.9, x2: 1.9, y: 1 },
  { x1: 0.5, x2: 1.1, y: 1 },
  { x1: 1.3, x2: -0.2, y: 1 },
  { x1: 0.2, x2: 1.6, y: 1 },
  { x1: 1.7, x2: 2.1, y: 1 },
  { x1: -0.4, x2: 0.2, y: 1 }, // overlapping mistake candidate
  { x1: 0.1, x2: -0.4, y: 1 }, // overlapping mistake candidate
  { x1: 0.8, x2: 0.5, y: 1 },
  { x1: 1.6, x2: 0.2, y: 1 },
];

const CONTOUR_LEVELS = [0.15, 0.3, 0.45, 0.5, 0.6, 0.75, 0.9];

function clipLineToBox(a: number, b: number, c: number, minV: number, maxV: number): [number, number, number, number] | null {
  // Line: a*x1 + b*x2 = c
  const pts: [number, number][] = [];
  if (Math.abs(b) > 1e-6) {
    for (const x1 of [minV, maxV]) {
      const x2 = (c - a * x1) / b;
      if (x2 >= minV - 1e-6 && x2 <= maxV + 1e-6) pts.push([x1, Math.max(minV, Math.min(maxV, x2))]);
    }
  }
  if (Math.abs(a) > 1e-6) {
    for (const x2 of [minV, maxV]) {
      const x1 = (c - b * x2) / a;
      if (x1 >= minV - 1e-6 && x1 <= maxV + 1e-6) pts.push([Math.max(minV, Math.min(maxV, x1)), x2]);
    }
  }
  // Deduplicate close endpoints
  const unique: [number, number][] = [];
  for (const p of pts) {
    if (!unique.some((u) => Math.hypot(u[0] - p[0], u[1] - p[1]) < 1e-3)) unique.push(p);
  }
  if (unique.length < 2) return null;
  return [unique[0][0], unique[0][1], unique[1][0], unique[1][1]];
}

export function ContourLinesAndBoundaryLab() {
  const [w1, setW1] = useState(1.2);
  const [w2, setW2] = useState(1.1);
  const [w0, setW0] = useState(-0.15);
  const [p0Highlight, setP0Highlight] = useState(0.75);
  const [queryPt, setQueryPt] = useState<{ x1: number; x2: number }>({ x1: 0.9, x2: 0.3 });

  const W = 440;
  const H = 310;
  const pad = 34;
  const minV = -2.8;
  const maxV = 2.8;
  const sx = (x: number) => pad + ((x - minV) / (maxV - minV)) * (W - 2 * pad);
  const sy = (y: number) => H - pad - ((y - minV) / (maxV - minV)) * (H - 2 * pad);

  const scaleWeights = (factor: number) => {
    setW1((v) => Number(Math.max(-4, Math.min(4, v * factor)).toFixed(2)));
    setW2((v) => Number(Math.max(-4, Math.min(4, v * factor)).toFixed(2)));
    setW0((v) => Number(Math.max(-4, Math.min(4, v * factor)).toFixed(2)));
  };

  const reset = () => {
    setW1(1.2);
    setW2(1.1);
    setW0(-0.15);
    setP0Highlight(0.75);
    setQueryPt({ x1: 0.9, x2: 0.3 });
  };

  const stats = useMemo(() => {
    let mistakes = 0;
    let nll = 0;
    const classified = SLIDE6_PTS.map((pt) => {
      const z = w0 + w1 * pt.x1 + w2 * pt.x2;
      const mu = sigmoid(z);
      const pred = mu >= 0.5 ? 1 : 0;
      const wrong = pred !== pt.y;
      if (wrong) mistakes++;
      const eps = 1e-9;
      nll += -(pt.y * Math.log(Math.max(eps, mu)) + (1 - pt.y) * Math.log(Math.max(eps, 1 - mu)));
      return { ...pt, mu, wrong };
    });
    return { classified, mistakes, nll };
  }, [w0, w1, w2]);

  const qScore = w0 + w1 * queryPt.x1 + w2 * queryPt.x2;
  const qProb = sigmoid(qScore);
  const logOddsHighlight = Math.log(p0Highlight / (1 - p0Highlight));

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const x1 = minV + ((px - pad) / (W - 2 * pad)) * (maxV - minV);
    const x2 = minV + ((H - pad - py) / (H - 2 * pad)) * (maxV - minV);
    if (x1 >= minV && x1 <= maxV && x2 >= minV && x2 <= maxV) {
      setQueryPt({ x1: Number(x1.toFixed(2)), x2: Number(x2.toFixed(2)) });
    }
  };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">Interactive Lab 1 · Probability Contour Lines &amp; Mistakes (Slides 5–6)</span>
        <div className="gn-btn-row">
          <button type="button" className="gn-link-btn" onClick={() => scaleWeights(0.5)}>
            ½× flatter contours
          </button>
          <button type="button" className="gn-link-btn" onClick={() => scaleWeights(2)}>
            2× sharper (Slide 14!)
          </button>
          <button type="button" className="gn-link-btn" onClick={reset}>
            Reset
          </button>
        </div>
      </div>

      <p className="gn-note" style={{ margin: '0 0 0.5rem', fontSize: '0.84rem' }}>
        Every parallel dashed line is a constant-probability contour <MathFormula tex="\mathbf{x}\cdot\mathbf{w} = \log\frac{p_0}{1-p_0}" />.
        <strong> Starred points (★)</strong> are mistakes (just like Slide 6!). <strong>Click anywhere</strong> on the plot to test a new point, or press <strong>2× sharper</strong> to see how larger weights squeeze contours tightly together.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.85rem', alignItems: 'start' }}>
        <div>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            onClick={handleSvgClick}
            style={{ width: '100%', height: 'auto', borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--gn-rule)', cursor: 'crosshair' }}
          >
            {/* Grid axes */}
            <line x1={sx(minV)} y1={sy(0)} x2={sx(maxV)} y2={sy(0)} stroke="var(--gn-rule)" strokeWidth="1" />
            <line x1={sx(0)} y1={sy(minV)} x2={sx(0)} y2={sy(maxV)} stroke="var(--gn-rule)" strokeWidth="1" />

            {/* Contour lines: 0.15, 0.30, 0.45, 0.50, 0.60, 0.75, 0.90 */}
            {CONTOUR_LEVELS.map((p) => {
              const rhs = Math.log(p / (1 - p)) - w0;
              const seg = clipLineToBox(w1, w2, rhs, minV, maxV);
              if (!seg) return null;
              const isBoundary = Math.abs(p - 0.5) < 1e-6;
              return (
                <g key={p}>
                  <line
                    x1={sx(seg[0])}
                    y1={sy(seg[1])}
                    x2={sx(seg[2])}
                    y2={sy(seg[3])}
                    stroke={isBoundary ? '#16a34a' : p < 0.5 ? 'rgba(37,99,235,0.45)' : 'rgba(217,119,6,0.5)'}
                    strokeWidth={isBoundary ? 2.8 : 1.3}
                    strokeDasharray={isBoundary ? undefined : '4 3'}
                  />
                  <text
                    x={sx(seg[2]) - 4}
                    y={sy(seg[3]) - 3}
                    fontSize="9"
                    fontWeight={isBoundary ? '800' : '600'}
                    fill={isBoundary ? '#16a34a' : 'var(--text-muted)'}
                    textAnchor="end"
                  >
                    {isBoundary ? '0.50 (cut)' : p.toFixed(2)}
                  </text>
                </g>
              );
            })}

            {/* Highlighted custom p0 contour */}
            {(() => {
              const seg = clipLineToBox(w1, w2, logOddsHighlight - w0, minV, maxV);
              if (!seg) return null;
              return (
                <line
                  x1={sx(seg[0])}
                  y1={sy(seg[1])}
                  x2={sx(seg[2])}
                  y2={sy(seg[3])}
                  stroke="#9333ea"
                  strokeWidth="2.4"
                />
              );
            })()}

            {/* Data points (stars for mistakes, just like Slide 6!) */}
            {stats.classified.map((pt, i) =>
              pt.wrong ? (
                <text
                  key={i}
                  x={sx(pt.x1)}
                  y={sy(pt.x2) + 5}
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="800"
                  fill={pt.y === 0 ? '#2563eb' : '#d97706'}
                  stroke="#dc2626"
                  strokeWidth="0.6"
                >
                  ★
                </text>
              ) : (
                <circle
                  key={i}
                  cx={sx(pt.x1)}
                  cy={sy(pt.x2)}
                  r="4.5"
                  fill={pt.y === 0 ? '#2563eb' : '#d97706'}
                  stroke="var(--surface)"
                  strokeWidth="1"
                />
              ),
            )}

            {/* Clicked query point */}
            <circle cx={sx(queryPt.x1)} cy={sy(queryPt.x2)} r="6.5" fill="none" stroke="#16a34a" strokeWidth="2.4" />
            <circle cx={sx(queryPt.x1)} cy={sy(queryPt.x2)} r="2.2" fill="#16a34a" />
          </svg>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
            <span><strong style={{ color: '#2563eb' }}>● Blue</strong> = Class 0</span>
            <span><strong style={{ color: '#d97706' }}>● Orange</strong> = Class 1</span>
            <span><strong style={{ color: '#dc2626' }}>★ Star</strong> = Misclassified</span>
            <span><strong style={{ color: '#9333ea' }}>Purple line</strong> = Your inspected p₀</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.84rem' }}>
          <label className="gn-slider">
            <span>Weight <MathFormula tex="w_1" /> = <strong>{w1.toFixed(2)}</strong></span>
            <input type="range" min={-3.5} max={3.5} step={0.1} value={w1} onChange={(e) => setW1(Number(e.target.value))} />
          </label>
          <label className="gn-slider">
            <span>Weight <MathFormula tex="w_2" /> = <strong>{w2.toFixed(2)}</strong></span>
            <input type="range" min={-3.5} max={3.5} step={0.1} value={w2} onChange={(e) => setW2(Number(e.target.value))} />
          </label>
          <label className="gn-slider">
            <span>Bias <MathFormula tex="w_0" /> = <strong>{w0.toFixed(2)}</strong></span>
            <input type="range" min={-3} max={3} step={0.1} value={w0} onChange={(e) => setW0(Number(e.target.value))} />
          </label>
          <label className="gn-slider">
            <span style={{ color: '#9333ea' }}>Inspect contour <MathFormula tex="p_0" /> = <strong>{p0Highlight.toFixed(2)}</strong></span>
            <input type="range" min={0.05} max={0.95} step={0.05} value={p0Highlight} onChange={(e) => setP0Highlight(Number(e.target.value))} />
          </label>

          <div className="gn-readout" style={{ fontFamily: 'inherit', lineHeight: 1.55 }}>
            <div>
              <strong style={{ color: '#9333ea' }}>Purple contour line:</strong>{' '}
              <code>
                {w0.toFixed(2)} + {w1.toFixed(2)}x₁ + {w2.toFixed(2)}x₂ = ln({p0Highlight.toFixed(2)}/{(1 - p0Highlight).toFixed(2)}) ={' '}
                <strong>{logOddsHighlight.toFixed(2)}</strong>
              </code>
            </div>
            <div style={{ borderTop: '1px solid var(--gn-rule)', paddingTop: '0.35rem', marginTop: '0.35rem' }}>
              <strong className="gn-green">Clicked test point ({queryPt.x1}, {queryPt.x2}):</strong><br />
              Score <MathFormula tex="t = \mathbf{w}\cdot\mathbf{x}" /> = <strong>{qScore.toFixed(2)}</strong> →{' '}
              Prob <MathFormula tex="\sigma(t)" /> = <strong className="gn-green">{(qProb * 100).toFixed(1)}%</strong> →{' '}
              Predicts <strong>Class {qProb >= 0.5 ? '1 (Orange)' : '0 (Blue)'}</strong>
            </div>
            <div style={{ borderTop: '1px solid var(--gn-rule)', paddingTop: '0.35rem', marginTop: '0.35rem' }}>
              Mistakes (★): <strong className="gn-red">{stats.mistakes} / {SLIDE6_PTS.length}</strong> ·{' '}
              Total NLL loss: <strong>{stats.nll.toFixed(2)}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 2 · SLIDES 7–8: CROSS-ENTROPY LOSS & SIGMOID CURVATURE S_ii
   ══════════════════════════════════════════════════════════════════ */
export function CrossEntropyAndGradientLab() {
  const [trueY, setTrueY] = useState<0 | 1>(1);
  const [mu, setMu] = useState(0.8);

  const ceLoss = trueY === 1 ? -Math.log(mu) : -Math.log(1 - mu);
  const sqLoss = (mu - trueY) ** 2;
  const gradFactor = mu - trueY;
  const sWeight = mu * (1 - mu);

  const W = 420;
  const H = 190;
  const padL = 42;
  const padB = 26;
  const padT = 14;
  const padR = 16;
  const sx = (p: number) => padL + p * (W - padL - padR);
  const sy = (loss: number) => H - padB - (Math.min(loss, 4.6) / 4.6) * (H - padT - padB);

  const cePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 1; i <= 99; i++) {
      const p = i / 100;
      const val = trueY === 1 ? -Math.log(p) : -Math.log(1 - p);
      pts.push(`${i === 1 ? 'M' : 'L'} ${sx(p).toFixed(1)} ${sy(val).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [trueY]);

  const sqPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 1; i <= 99; i++) {
      const p = i / 100;
      const val = (p - trueY) ** 2;
      pts.push(`${i === 1 ? 'M' : 'L'} ${sx(p).toFixed(1)} ${sy(val).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [trueY]);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">Interactive Lab 2 · Why Cross-Entropy Punishes Confident Mistakes (Slides 7–8)</span>
        <div className="gn-btn-row">
          <button type="button" className={`gn-link-btn ${trueY === 1 ? 'active' : ''}`} onClick={() => setTrueY(1)}>
            True label y = 1
          </button>
          <button type="button" className={`gn-link-btn ${trueY === 0 ? 'active' : ''}`} onClick={() => setTrueY(0)}>
            True label y = 0
          </button>
        </div>
      </div>

      <p className="gn-note" style={{ margin: '0 0 0.5rem', fontSize: '0.84rem' }}>
        Drag your predicted probability <MathFormula tex="\mu" /> toward the <strong>wrong</strong> side (e.g.{' '}
        <code>0.02</code> when <code>y = 1</code>): Squared error barely reaches <code>1.0</code>, while{' '}
        <strong className="gn-red">Cross-Entropy shoots straight up to ∞</strong>!
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '0.8rem', alignItems: 'center' }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--gn-rule)' }}>
          {/* Horizontal guides */}
          {[0, 1, 2, 3, 4].map((v) => (
            <g key={v}>
              <line x1={padL} y1={sy(v)} x2={W - padR} y2={sy(v)} stroke="var(--gn-rule)" strokeDasharray="3 3" />
              <text x={padL - 6} y={sy(v) + 3} fontSize="9.5" textAnchor="end" fill="var(--text-muted)">{v}</text>
            </g>
          ))}
          {[0, 0.25, 0.5, 0.75, 1].map((p) => (
            <text key={p} x={sx(p)} y={H - 8} fontSize="9.5" textAnchor="middle" fill="var(--text-muted)">{p}</text>
          ))}

          {/* Curves */}
          <path d={sqPath} fill="none" stroke="#2563eb" strokeWidth="2" strokeDasharray="5 3" />
          <path d={cePath} fill="none" stroke="#dc2626" strokeWidth="2.8" />

          {/* Current point */}
          <line x1={sx(mu)} y1={sy(0)} x2={sx(mu)} y2={sy(ceLoss)} stroke="#dc2626" strokeWidth="1.2" strokeDasharray="2 2" />
          <circle cx={sx(mu)} cy={sy(ceLoss)} r="5.5" fill="#dc2626" stroke="var(--surface)" strokeWidth="1.5" />
          <circle cx={sx(mu)} cy={sy(sqLoss)} r="4.5" fill="#2563eb" stroke="var(--surface)" strokeWidth="1.2" />

          <text x={W - padR - 4} y={24} textAnchor="end" fontSize="10" fontWeight="700" fill="#dc2626">
            Red = Cross-Entropy (−log p)
          </text>
          <text x={W - padR - 4} y={38} textAnchor="end" fontSize="10" fontWeight="700" fill="#2563eb">
            Blue dashed = Squared error
          </text>
        </svg>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.85rem' }}>
          <label className="gn-slider">
            <span>Predicted prob <MathFormula tex="\mu = P(y=1\mid x)" /> = <strong>{(mu * 100).toFixed(0)}% ({mu.toFixed(2)})</strong></span>
            <input type="range" min={0.01} max={0.99} step={0.01} value={mu} onChange={(e) => setMu(Number(e.target.value))} />
          </label>
          <div className="gn-readout" style={{ fontFamily: 'inherit', lineHeight: 1.6 }}>
            <div>
              <strong className="gn-red">Cross-Entropy penalty:</strong>{' '}
              <code>{trueY === 1 ? `−ln(${mu.toFixed(2)})` : `−ln(1 − ${mu.toFixed(2)})`}</code> ={' '}
              <strong className="gn-red">{ceLoss.toFixed(3)}</strong> (vs. Squared: {sqLoss.toFixed(3)})
            </div>
            <div>
              <strong>Gradient error factor (<MathFormula tex="\mu - y" />):</strong>{' '}
              <code>{gradFactor >= 0 ? '+' : ''}{gradFactor.toFixed(2)}</code>
            </div>
            <div>
              <strong className="gn-green">Hessian weight (<MathFormula tex="S_{ii} = \mu(1-\mu)" />):</strong>{' '}
              <code>{sWeight.toFixed(3)}</code>{' '}
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>(always &gt; 0 → strictly convex! Max 0.25 at 50%)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 3 · SLIDES 9–11: LIVE NEWTON / IRLS STEPPER VS. GRADIENT DESCENT
   ══════════════════════════════════════════════════════════════════ */
const IRLS_DATA = [
  { x: -2.0, y: 0 },
  { x: -1.0, y: 0 },
  { x: -0.2, y: 0 },
  { x: 0.4, y: 1 },
  { x: 1.2, y: 1 },
  { x: 2.2, y: 1 },
  { x: 0.8, y: 0 }, // mild overlap so MLE stays finite (no Slide 14 divergence!)
];

function computeNll1D(w0: number, w1: number) {
  return IRLS_DATA.reduce((acc, d) => {
    const mu = sigmoid(w0 + w1 * d.x);
    return acc - (d.y * Math.log(Math.max(1e-12, mu)) + (1 - d.y) * Math.log(Math.max(1e-12, 1 - mu)));
  }, 0);
}

function stepIrls1D(w0: number, w1: number): [number, number] {
  // Exact 2x2 Newton / IRLS step: H = X^T S X, g = X^T (mu - y)
  let h00 = 0;
  let h01 = 0;
  let h11 = 0;
  let g0 = 0;
  let g1 = 0;
  for (const d of IRLS_DATA) {
    const mu = sigmoid(w0 + w1 * d.x);
    const s = Math.max(1e-6, mu * (1 - mu));
    h00 += s;
    h01 += s * d.x;
    h11 += s * d.x * d.x;
    g0 += mu - d.y;
    g1 += (mu - d.y) * d.x;
  }
  const det = h00 * h11 - h01 * h01;
  if (Math.abs(det) < 1e-12) return [w0, w1];
  const dw0 = (h11 * g0 - h01 * g1) / det;
  const dw1 = (-h01 * g0 + h00 * g1) / det;
  return [w0 - dw0, w1 - dw1];
}

function stepGd1D(w0: number, w1: number, eta = 0.25): [number, number] {
  let g0 = 0;
  let g1 = 0;
  for (const d of IRLS_DATA) {
    const mu = sigmoid(w0 + w1 * d.x);
    g0 += mu - d.y;
    g1 += (mu - d.y) * d.x;
  }
  return [w0 - eta * g0, w1 - eta * g1];
}

export function IrlsNewtonStepperLab() {
  const [step, setStep] = useState(0);
  const [irlsW, setIrlsW] = useState<[number, number]>([0, 0]);
  const [gdW, setGdW] = useState<[number, number]>([0, 0]);

  const doStep = () => {
    setStep((s) => s + 1);
    setIrlsW(([a, b]) => stepIrls1D(a, b));
    setGdW(([a, b]) => stepGd1D(a, b, 0.25));
  };

  const reset = () => {
    setStep(0);
    setIrlsW([0, 0]);
    setGdW([0, 0]);
  };

  const irlsNll = computeNll1D(irlsW[0], irlsW[1]);
  const gdNll = computeNll1D(gdW[0], gdW[1]);

  const W = 400;
  const H = 185;
  const sx = (x: number) => 36 + ((x + 2.6) / 5.2) * (W - 56);
  const sy = (p: number) => H - 24 - p * (H - 40);

  const curvePath = (w0: number, w1: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const x = -2.6 + (i / 60) * 5.2;
      const p = sigmoid(w0 + w1 * x);
      pts.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(p).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">Interactive Lab 3 · Newton / IRLS vs. Gradient Descent Stepper (Slides 9–11)</span>
        <div className="gn-btn-row">
          <button type="button" className="gn-link-btn active" onClick={doStep}>
            Step +1 (t = {step})
          </button>
          <button type="button" className="gn-link-btn" onClick={reset}>
            Reset (w = 0)
          </button>
        </div>
      </div>

      <p className="gn-note" style={{ margin: '0 0 0.55rem', fontSize: '0.84rem' }}>
        Press <strong>Step +1</strong> four times! Watch <strong className="gn-green">IRLS (Newton)</strong> nail the exact best curve in ~4 steps by re-weighting uncertain points (<MathFormula tex="S_{ii} = \mu_i(1-\mu_i)" />), while <strong className="gn-blue">GD (η = 0.25)</strong> creeps slowly behind.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '0.85rem', alignItems: 'start' }}>
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--gn-rule)' }}>
            <line x1={30} y1={sy(0.5)} x2={W - 14} y2={sy(0.5)} stroke="var(--gn-rule)" strokeDasharray="3 3" />
            <text x={26} y={sy(1) + 4} fontSize="9" textAnchor="end" fill="var(--text-muted)">1</text>
            <text x={26} y={sy(0.5) + 3} fontSize="9" textAnchor="end" fill="var(--text-muted)">0.5</text>
            <text x={26} y={sy(0) + 3} fontSize="9" textAnchor="end" fill="var(--text-muted)">0</text>

            {/* GD curve */}
            <path d={curvePath(gdW[0], gdW[1])} fill="none" stroke="#2563eb" strokeWidth="2" strokeDasharray="5 3" />
            {/* IRLS curve */}
            <path d={curvePath(irlsW[0], irlsW[1])} fill="none" stroke="#16a34a" strokeWidth="2.8" />

            {/* Data dots sized by IRLS weight S_ii! */}
            {IRLS_DATA.map((d, i) => {
              const mu = sigmoid(irlsW[0] + irlsW[1] * d.x);
              const s = mu * (1 - mu);
              return (
                <g key={i}>
                  <circle
                    cx={sx(d.x)}
                    cy={sy(d.y)}
                    r={3.5 + s * 16}
                    fill={d.y === 1 ? 'rgba(217,119,6,0.22)' : 'rgba(37,99,235,0.22)'}
                  />
                  <circle
                    cx={sx(d.x)}
                    cy={sy(d.y)}
                    r="4"
                    fill={d.y === 1 ? '#d97706' : '#2563eb'}
                    stroke="var(--surface)"
                    strokeWidth="1"
                  />
                </g>
              );
            })}
          </svg>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Halo size around each dot = its current IRLS weight <MathFormula tex="S_{ii} = \mu_i(1-\mu_i)" /> (biggest near the uncertain middle!).
          </div>
        </div>

        <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.82rem', lineHeight: 1.55 }}>
          <div>
            <strong className="gn-green">IRLS / Newton (step {step}):</strong>{' '}
            <code>w = [{irlsW[0].toFixed(3)}, {irlsW[1].toFixed(3)}]</code> · NLL = <strong className="gn-green">{irlsNll.toFixed(4)}</strong>
          </div>
          <div style={{ marginBottom: '0.45rem' }}>
            <strong className="gn-blue">Gradient Descent (step {step}):</strong>{' '}
            <code>w = [{gdW[0].toFixed(3)}, {gdW[1].toFixed(3)}]</code> · NLL = <strong className="gn-blue">{gdNll.toFixed(4)}</strong>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.76rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-strong)', color: 'var(--text-muted)', textAlign: 'left' }}>
                <th style={{ padding: '2px 4px' }}>Point x (y)</th>
                <th style={{ padding: '2px 4px' }}>Prob μᵢ</th>
                <th style={{ padding: '2px 4px' }}>Weight Sᵢᵢ = μᵢ(1−μᵢ)</th>
              </tr>
            </thead>
            <tbody>
              {IRLS_DATA.map((d, i) => {
                const mu = sigmoid(irlsW[0] + irlsW[1] * d.x);
                const s = mu * (1 - mu);
                return (
                  <tr key={i} style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '2px 4px' }}><code>x={d.x.toFixed(1)}</code> (y={d.y})</td>
                    <td style={{ padding: '2px 4px' }}>{(mu * 100).toFixed(1)}%</td>
                    <td style={{ padding: '2px 4px', fontWeight: 700, color: s > 0.15 ? 'var(--gn-green)' : 'var(--text-muted)' }}>
                      {s.toFixed(3)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 4 · SLIDES 12–13: MULTI-CLASS SOFTMAX LINEAR BOUNDARIES
   Exact Slide 13 class centres: Red (-1,-1), Blue (1,1), Green (2,-2)
   ══════════════════════════════════════════════════════════════════ */
const SLIDE13_CLUSTERS = [
  { name: 'Red', color: '#dc2626', bg: 'rgba(220,38,38,0.18)', mu: [-1, -1] as const, pts: [[-1.7, -0.6], [-1.2, -1.5], [-0.4, -0.8], [-1.5, -1.8], [-0.8, -0.3], [-1.1, -1.0]] },
  { name: 'Blue', color: '#2563eb', bg: 'rgba(37,99,235,0.18)', mu: [1, 1] as const, pts: [[0.5, 1.4], [1.4, 0.8], [1.2, 1.8], [0.7, 0.5], [1.8, 1.3], [1.0, 1.1]] },
  { name: 'Green', color: '#16a34a', bg: 'rgba(22,163,74,0.18)', mu: [2, -2] as const, pts: [[1.6, -1.6], [2.4, -1.9], [1.9, -2.5], [2.5, -1.3], [1.3, -2.2], [2.1, -2.0]] },
];

export function MultiClassSoftmaxBoundaryLab() {
  const [sharpness, setSharpness] = useState(1.2);
  const [testPt, setTestPt] = useState<{ x1: number; x2: number }>({ x1: 0.4, x2: -0.6 });

  // Exact linear softmax weights derived from equal-variance Gaussian centres μ_c (Slide 13!)
  // w_c = sharpness * [μ_c1, μ_c2], b_c = -0.5 * sharpness * ‖μ_c‖²
  const weights = useMemo(
    () =>
      SLIDE13_CLUSTERS.map((cl) => ({
        w1: sharpness * cl.mu[0],
        w2: sharpness * cl.mu[1],
        b: -0.5 * sharpness * (cl.mu[0] ** 2 + cl.mu[1] ** 2),
      })),
    [sharpness],
  );

  const evalSoftmax = (x1: number, x2: number) => {
    const scores = weights.map((w) => w.b + w.w1 * x1 + w.w2 * x2);
    const maxS = Math.max(...scores);
    const exps = scores.map((s) => Math.exp(s - maxS));
    const sum = exps.reduce((a, b) => a + b, 0);
    return { scores, probs: exps.map((e) => e / sum) };
  };

  const W = 360;
  const H = 260;
  const minV = -3.2;
  const maxV = 3.5;
  const gridN = 36;
  const cellW = W / gridN;
  const cellH = H / gridN;
  const sx = (x: number) => ((x - minV) / (maxV - minV)) * W;
  const sy = (y: number) => H - ((y - minV) / (maxV - minV)) * H;

  const gridCells = useMemo(() => {
    const cells: { ix: number; iy: number; cls: number }[] = [];
    for (let ix = 0; ix < gridN; ix++) {
      for (let iy = 0; iy < gridN; iy++) {
        const x1 = minV + ((ix + 0.5) / gridN) * (maxV - minV);
        const x2 = maxV - ((iy + 0.5) / gridN) * (maxV - minV);
        const { probs } = evalSoftmax(x1, x2);
        const cls = probs[0] >= probs[1] && probs[0] >= probs[2] ? 0 : probs[1] >= probs[2] ? 1 : 2;
        cells.push({ ix, iy, cls });
      }
    }
    return cells;
  }, [weights]);

  const queryRes = evalSoftmax(testPt.x1, testPt.x2);
  const winnerIdx = queryRes.probs.indexOf(Math.max(...queryRes.probs));

  const onClickSvg = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x1 = minV + ((e.clientX - rect.left) / rect.width) * (maxV - minV);
    const x2 = maxV - ((e.clientY - rect.top) / rect.height) * (maxV - minV);
    setTestPt({ x1: Number(x1.toFixed(2)), x2: Number(x2.toFixed(2)) });
  };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">Interactive Lab 4 · Slide 13 Multi-Class Softmax (Linear Decision Regions)</span>
        <button type="button" className="gn-link-btn" onClick={() => { setSharpness(1.2); setTestPt({ x1: 0.4, x2: -0.6 }); }}>
          Reset
        </button>
      </div>

      <p className="gn-note" style={{ margin: '0 0 0.5rem', fontSize: '0.84rem' }}>
        Exact Slide 13 centres: <strong className="gn-red">Red (−1, −1)</strong>, <strong className="gn-blue">Blue (1, 1)</strong>,{' '}
        <strong className="gn-green">Green (2, −2)</strong>. Notice every border between two classes is a{' '}
        <strong>straight line</strong>! <strong>Click anywhere</strong> to compute the 3 linear scores and Softmax probabilities.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.85rem', alignItems: 'center' }}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          onClick={onClickSvg}
          style={{ width: '100%', height: 'auto', borderRadius: 8, border: '1px solid var(--gn-rule)', cursor: 'crosshair' }}
        >
          {gridCells.map((c) => (
            <rect
              key={`${c.ix}-${c.iy}`}
              x={c.ix * cellW}
              y={c.iy * cellH}
              width={cellW + 0.5}
              height={cellH + 0.5}
              fill={SLIDE13_CLUSTERS[c.cls].bg}
            />
          ))}

          {/* Cluster points */}
          {SLIDE13_CLUSTERS.map((cl) =>
            cl.pts.map(([x1, x2], i) => (
              <circle key={`${cl.name}-${i}`} cx={sx(x1)} cy={sy(x2)} r="4.5" fill={cl.color} stroke="var(--surface)" strokeWidth="1.2" />
            )),
          )}

          {/* Clicked test point */}
          <circle cx={sx(testPt.x1)} cy={sy(testPt.x2)} r="6.5" fill="var(--surface)" stroke="#111827" strokeWidth="2.4" />
          <circle cx={sx(testPt.x1)} cy={sy(testPt.x2)} r="2.5" fill={SLIDE13_CLUSTERS[winnerIdx].color} />
        </svg>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.84rem' }}>
          <label className="gn-slider">
            <span>Weight scale (confidence): <strong>{sharpness.toFixed(1)}×</strong></span>
            <input type="range" min={0.3} max={3.0} step={0.1} value={sharpness} onChange={(e) => setSharpness(Number(e.target.value))} />
          </label>
          <div className="gn-readout" style={{ fontFamily: 'inherit', lineHeight: 1.6 }}>
            <div style={{ fontWeight: 700, marginBottom: '0.3rem' }}>
              Test point <code>({testPt.x1}, {testPt.x2})</code> → Winner:{' '}
              <span style={{ color: SLIDE13_CLUSTERS[winnerIdx].color }}>{SLIDE13_CLUSTERS[winnerIdx].name}</span>
            </div>
            {SLIDE13_CLUSTERS.map((cl, idx) => (
              <div key={cl.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                <span style={{ color: cl.color, fontWeight: 700 }}>{cl.name}</span>
                <code>score = {queryRes.scores[idx].toFixed(2)}</code>
                <strong style={{ color: cl.color }}>{(queryRes.probs[idx] * 100).toFixed(1)}%</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 5 · STEP-BY-STEP ERROR & GRADIENT CALCULATOR (3-STUDENT DATASET)
   Shows EXACTLY how we measure error, calculate it row-by-row, and update w!
   ══════════════════════════════════════════════════════════════════ */
interface RowPt {
  label: string;
  x: number;
  y: 0 | 1;
}

const DEFAULT_ROWS: RowPt[] = [
  { label: 'Student 1', x: 1, y: 0 },
  { label: 'Student 2', x: 2, y: 0 },
  { label: 'Student 3', x: 4, y: 1 },
];

export function ErrorAndTrainingWalkthroughLab() {
  const [rows, setRows] = useState<RowPt[]>(DEFAULT_ROWS);
  const [w0, setW0] = useState(-1.0);
  const [w1, setW1] = useState(0.5);
  const [eta, setEta] = useState(0.5);
  const [stepCount, setStepCount] = useState(0);

  const computed = useMemo(() => {
    const details = rows.map((r) => {
      const t = w0 + w1 * r.x;
      const mu = sigmoid(t);
      const safeMu = Math.max(1e-9, Math.min(1 - 1e-9, mu));
      const rowError = r.y === 1 ? -Math.log(safeMu) : -Math.log(1 - safeMu);
      const diff = mu - r.y; // (predicted - actual)
      const grad0 = diff * 1;
      const grad1 = diff * r.x;
      const pred = mu >= 0.5 ? 1 : 0;
      return { ...r, t, mu, rowError, diff, grad0, grad1, pred, wrong: pred !== r.y };
    });
    const totalError = details.reduce((s, d) => s + d.rowError, 0);
    const avgError = totalError / details.length;
    const sumGrad0 = details.reduce((s, d) => s + d.grad0, 0);
    const sumGrad1 = details.reduce((s, d) => s + d.grad1, 0);
    const nextW0 = w0 - eta * sumGrad0;
    const nextW1 = w1 - eta * sumGrad1;
    const mistakes = details.filter((d) => d.wrong).length;
    return { details, totalError, avgError, sumGrad0, sumGrad1, nextW0, nextW1, mistakes };
  }, [rows, w0, w1, eta]);

  const applyOneStep = () => {
    setW0(Number(computed.nextW0.toFixed(3)));
    setW1(Number(computed.nextW1.toFixed(3)));
    setStepCount((c) => c + 1);
  };

  const resetAll = () => {
    setRows(DEFAULT_ROWS);
    setW0(-1.0);
    setW1(0.5);
    setEta(0.5);
    setStepCount(0);
  };

  const toggleRowY = (idx: number) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, y: r.y === 1 ? 0 : 1 } : r)));
  };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">Step-by-Step Calculator · How We Measure Error &amp; Update Weights (Live Numbers)</span>
        <div className="gn-btn-row">
          <button type="button" className="gn-link-btn active" onClick={applyOneStep}>
            Apply 1 Training Step (Step #{stepCount + 1}) → Watch Error Drop!
          </button>
          <button type="button" className="gn-link-btn" onClick={resetAll}>
            Reset
          </button>
        </div>
      </div>

      {/* Controls for current weights */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.6rem', marginBottom: '0.7rem', fontSize: '0.83rem' }}>
        <label className="gn-slider">
          <span>Bias <MathFormula tex="w_0" /> = <strong>{w0.toFixed(3)}</strong></span>
          <input type="range" min={-5} max={5} step={0.1} value={w0} onChange={(e) => setW0(Number(e.target.value))} />
        </label>
        <label className="gn-slider">
          <span>Slope <MathFormula tex="w_1" /> = <strong>{w1.toFixed(3)}</strong></span>
          <input type="range" min={-3} max={4} step={0.1} value={w1} onChange={(e) => setW1(Number(e.target.value))} />
        </label>
        <label className="gn-slider">
          <span>Step size <MathFormula tex="\eta" /> = <strong>{eta.toFixed(2)}</strong></span>
          <input type="range" min={0.05} max={1.0} step={0.05} value={eta} onChange={(e) => setEta(Number(e.target.value))} />
        </label>
      </div>

      {/* Row-by-row calculation table */}
      <div style={{ overflowX: 'auto', marginBottom: '0.75rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.81rem', lineHeight: 1.45, background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.74rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '0.4rem 0.5rem' }}>Row (click y to flip)</th>
              <th style={{ padding: '0.4rem 0.5rem' }}>Step 1: Score <MathFormula tex="t = w_0 + w_1 x" /></th>
              <th style={{ padding: '0.4rem 0.5rem' }}>Step 2: Prob <MathFormula tex="\mu = \sigma(t)" /></th>
              <th style={{ padding: '0.4rem 0.5rem' }}>Step 3: Row Error (if/else!)</th>
              <th style={{ padding: '0.4rem 0.5rem' }}>Step 4: Gradient piece</th>
            </tr>
          </thead>
          <tbody>
            {computed.details.map((d, idx) => (
              <tr key={d.label} style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                <td style={{ padding: '0.42rem 0.5rem', whiteSpace: 'nowrap' }}>
                  <strong>{d.label}</strong>: <code>x={d.x}h</code>{' '}
                  <button
                    type="button"
                    className="gn-link-btn"
                    style={{ fontSize: '0.72rem', padding: '0.08rem 0.35rem', color: d.y === 1 ? 'var(--gn-green)' : 'var(--gn-blue)' }}
                    onClick={() => toggleRowY(idx)}
                  >
                    y={d.y} ({d.y === 1 ? 'Pass' : 'Fail'})
                  </button>
                </td>
                <td style={{ padding: '0.42rem 0.5rem' }}>
                  <code>{w0.toFixed(2)} + {w1.toFixed(2)}·{d.x}</code> = <strong>{d.t.toFixed(2)}</strong>
                </td>
                <td style={{ padding: '0.42rem 0.5rem' }}>
                  <strong className={d.wrong ? 'gn-red' : 'gn-green'}>{(d.mu * 100).toFixed(1)}%</strong>{' '}
                  <code>({d.mu.toFixed(3)})</code>
                </td>
                <td style={{ padding: '0.42rem 0.5rem' }}>
                  <code>{d.y === 1 ? `−ln(${d.mu.toFixed(3)})` : `−ln(1−${d.mu.toFixed(3)})`}</code> ={' '}
                  <strong className="gn-red">{d.rowError.toFixed(3)}</strong>
                </td>
                <td style={{ padding: '0.42rem 0.5rem' }}>
                  <code>μ−y = {d.diff >= 0 ? '+' : ''}{d.diff.toFixed(3)}</code>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    for w₁: <code>({d.diff.toFixed(3)})·{d.x} = {d.grad1.toFixed(3)}</code>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bottom Totals & Update Box */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.65rem', fontSize: '0.84rem' }}>
        <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-red)', lineHeight: 1.6 }}>
          <div style={{ fontWeight: 800, color: 'var(--gn-red)' }}>TOTAL ERROR (Cross-Entropy NLL)</div>
          <div>
            <code>{computed.details.map((d) => d.rowError.toFixed(3)).join(' + ')}</code> ={' '}
            <strong className="gn-red" style={{ fontSize: '1.02rem' }}>{computed.totalError.toFixed(3)}</strong>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Average error per row = <strong>{computed.avgError.toFixed(3)}</strong> · Mistakes at 50% cut:{' '}
            <strong>{computed.mistakes} / {rows.length}</strong>
          </div>
        </div>

        <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-green)', lineHeight: 1.6 }}>
          <div style={{ fontWeight: 800, color: 'var(--gn-green)' }}>HOW WE UPDATE w (Next Step)</div>
          <div>
            <code>grad(w₀) = {computed.sumGrad0.toFixed(3)}</code> →{' '}
            <strong className="gn-green">w₀_new = {w0.toFixed(2)} − {eta}·({computed.sumGrad0.toFixed(2)}) = {computed.nextW0.toFixed(3)}</strong>
          </div>
          <div>
            <code>grad(w₁) = {computed.sumGrad1.toFixed(3)}</code> →{' '}
            <strong className="gn-green">w₁_new = {w1.toFixed(2)} − {eta}·({computed.sumGrad1.toFixed(2)}) = {computed.nextW1.toFixed(3)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
