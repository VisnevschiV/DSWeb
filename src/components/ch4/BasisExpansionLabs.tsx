import { useEffect, useMemo, useState } from 'react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   Shared linear algebra & deterministic dataset helpers
   ══════════════════════════════════════════════════════════════════ */

function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivot = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(M[r][col]);
      if (v > maxVal) {
        maxVal = v;
        pivot = r;
      }
    }
    if (maxVal < 1e-13) continue;
    if (pivot !== col) {
      const tmp = M[col];
      M[col] = M[pivot];
      M[pivot] = tmp;
    }
    const diag = M[col][col];
    for (let j = col; j <= n; j++) M[col][j] /= diag;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      if (Math.abs(factor) < 1e-15) continue;
      for (let j = col; j <= n; j++) {
        M[r][j] -= factor * M[col][j];
      }
    }
  }
  return M.map((row) => (Number.isFinite(row[n]) ? row[n] : 0));
}

function fitNormalEq(X: number[][], y: number[], ridgeDiag = 1e-9): number[] {
  const n = X.length;
  const d = X[0]?.length ?? 0;
  const XtX: number[][] = Array.from({ length: d }, () => Array(d).fill(0));
  const Xty: number[] = Array(d).fill(0);

  for (let i = 0; i < n; i++) {
    const row = X[i];
    const yi = y[i];
    for (let a = 0; a < d; a++) {
      const ra = row[a];
      Xty[a] += ra * yi;
      for (let b = a; b < d; b++) {
        XtX[a][b] += ra * row[b];
      }
    }
  }
  for (let a = 0; a < d; a++) {
    for (let b = 0; b < a; b++) {
      XtX[a][b] = XtX[b][a];
    }
    if (a > 0) XtX[a][a] += ridgeDiag;
    else XtX[a][a] += 1e-12;
  }
  return solveLinearSystem(XtX, Xty);
}

/** Deterministic PRNG (Mulberry32) so datasets stay crisp & reproducible */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randn(rng: () => number): number {
  const u1 = Math.max(1e-9, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

interface Pt {
  x: number;
  y: number;
}

/* ══════════════════════════════════════════════════════════════════
   LAB 0: Step-by-Step Worked Example of Polynomial Basis Expansion
   Shows WHY linear regression fails on curved data, HOW adding the
   x² column transforms X, and HOW we apply w = (XᵀX)⁻¹Xᵀy & ŷ = w·ψ(x).
   ══════════════════════════════════════════════════════════════════ */

const WALKTHROUGH_CLEAN_Y = [1, 2, 5, 10, 17];
const WALKTHROUGH_NOISY_Y = [1.4, 1.7, 5.3, 9.5, 17.2];
const WALKTHROUGH_X = [0, 1, 2, 3, 4];

function fmtClean(n: number): string {
  const rounded = Math.abs(n) < 1e-6 ? 0 : n;
  if (Math.abs(rounded - Math.round(rounded)) < 0.005) {
    return String(Math.round(rounded));
  }
  return rounded.toFixed(2);
}

function fmtSignedTerm(coeff: number, term: string): string {
  const v = Math.abs(coeff) < 1e-6 ? 0 : coeff;
  const sign = v >= 0 ? ' + ' : ' - ';
  return `${sign}${fmtClean(Math.abs(v))}${term}`;
}

function computeXtXAndXty(X: number[][], y: number[]) {
  const n = X.length;
  const d = X[0].length;
  const XtX: number[][] = Array.from({ length: d }, () => Array(d).fill(0));
  const Xty: number[] = Array(d).fill(0);
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < d; a++) {
      Xty[a] += X[i][a] * y[i];
      for (let b = 0; b < d; b++) {
        XtX[a][b] += X[i][a] * X[i][b];
      }
    }
  }
  const w = solveLinearSystem(XtX, Xty);
  return { XtX, Xty, w };
}

export function PolyBasisWalkthrough() {
  const [ys, setYs] = useState<number[]>(WALKTHROUGH_CLEAN_Y);
  const [queryX, setQueryX] = useState<number>(2.5);

  const pts = useMemo(
    () => WALKTHROUGH_X.map((x, i) => ({ x, y: ys[i] })),
    [ys]
  );

  const { lin, poly } = useMemo(() => {
    const Xlin = pts.map((p) => [1, p.x]);
    const Xpoly = pts.map((p) => [1, p.x, p.x * p.x]);
    const yVec = pts.map((p) => p.y);

    const linSol = computeXtXAndXty(Xlin, yVec);
    const polySol = computeXtXAndXty(Xpoly, yVec);

    const linLoss =
      pts.reduce((acc, p) => {
        const r = linSol.w[0] + linSol.w[1] * p.x - p.y;
        return acc + r * r;
      }, 0) /
      (2 * pts.length);

    const polyLoss =
      pts.reduce((acc, p) => {
        const r =
          polySol.w[0] + polySol.w[1] * p.x + polySol.w[2] * p.x * p.x - p.y;
        return acc + r * r;
      }, 0) /
      (2 * pts.length);

    return {
      lin: { ...linSol, loss: linLoss },
      poly: { ...polySol, loss: polyLoss },
    };
  }, [pts]);

  const linPredAt = (x: number) => lin.w[0] + lin.w[1] * x;
  const polyPredAt = (x: number) => poly.w[0] + poly.w[1] * x + poly.w[2] * x * x;

  const qLin = linPredAt(queryX);
  const qPoly = polyPredAt(queryX);

  // Shared SVG geometry for side-by-side Before / After plots
  const W = 330;
  const H = 225;
  const padL = 38;
  const padR = 14;
  const padT = 14;
  const padB = 30;
  const xMin = -0.3;
  const xMax = 4.6;
  const yMin = -2.5;
  const yMax = Math.max(19.5, ...ys.map((v) => v + 2.5));

  const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const sy = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * (H - padT - padB);

  const polyPath = useMemo(() => {
    const segs: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const x = xMin + ((xMax - xMin) * i) / 100;
      const y = polyPredAt(x);
      segs.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
    }
    return segs.join(' ');
  }, [poly.w, yMax]);

  const linEqTex = `\\hat{y} = ${fmtClean(lin.w[0])}${fmtSignedTerm(lin.w[1], 'x')}`;
  const polyEqTex = `\\hat{y} = ${fmtClean(poly.w[0])}${fmtSignedTerm(poly.w[1], 'x')}${fmtSignedTerm(poly.w[2], 'x^2')}`;

  const xMatTex = `X_{\\text{poly}} = \\begin{bmatrix} ${pts
    .map((p) => `1 & ${p.x} & ${p.x * p.x}`)
    .join(' \\\\ ')} \\end{bmatrix}, \\quad \\mathbf{y} = \\begin{bmatrix} ${pts
    .map((p) => fmtClean(p.y))
    .join(' \\\\ ')} \\end{bmatrix}`;

  const normalEqTex = `X^\\top X = \\begin{bmatrix} ${poly.XtX.map((row) =>
    row.map((v) => fmtClean(v)).join(' & ')
  ).join(' \\\\ ')} \\end{bmatrix}, \\quad X^\\top \\mathbf{y} = \\begin{bmatrix} ${poly.Xty.map(
    (v) => fmtClean(v)
  ).join(' \\\\ ')} \\end{bmatrix} \\;\\implies\\; \\mathbf{w} = \\begin{bmatrix} ${poly.w
    .map((v) => fmtClean(v))
    .join(' \\\\ ')} \\end{bmatrix}`;

  const isClean = ys.every((v, i) => Math.abs(v - WALKTHROUGH_CLEAN_Y[i]) < 1e-6);
  const isNoisy = ys.every((v, i) => Math.abs(v - WALKTHROUGH_NOISY_Y[i]) < 1e-6);

  const renderMiniPlot = (mode: 'linear' | 'poly') => {
    const isLin = mode === 'linear';
    const predFn = isLin ? linPredAt : polyPredAt;
    const curveColor = isLin ? 'var(--gn-red)' : 'var(--gn-green)';
    const qVal = isLin ? qLin : qPoly;

    return (
      <div className="gn-plot-col">
        <div className="gn-plot-heading">
          <h2>
            {isLin
              ? 'Step 1 · Plain Linear Regression'
              : 'Step 2 · After Basis Expansion (+ x²)'}
          </h2>
        </div>
        <p className="gn-plot-sub">
          {isLin ? (
            <>
              Features <MathFormula tex="[1,\, x]" /> only — trapped as a straight line, leaving big{' '}
              <span className="gn-red">red residuals</span>.
            </>
          ) : (
            <>
              Features <MathFormula tex="[1,\, x,\, x^2]" /> — the exact same linear solver now bends smoothly
              through the curve.
            </>
          )}
        </p>

        <div className="gn-plot-frame">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={isLin ? 'Plain linear regression on curved sample' : 'Quadratic basis expansion on curved sample'}
          >
            <defs>
              <clipPath id={`ch4-wt-clip-${mode}`}>
                <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
              </clipPath>
            </defs>

            {[0, 1, 2, 3, 4].map((gx) => (
              <g key={gx}>
                <line
                  x1={sx(gx)}
                  y1={padT}
                  x2={sx(gx)}
                  y2={H - padB}
                  stroke="var(--gn-rule)"
                  strokeDasharray="3 4"
                />
                <text x={sx(gx)} y={H - 10} fontSize="10.5" fill="var(--text-muted)" textAnchor="middle">
                  {gx}
                </text>
              </g>
            ))}
            {[0, 5, 10, 15].map((gy) => (
              <g key={gy}>
                <line
                  x1={padL}
                  y1={sy(gy)}
                  x2={W - padR}
                  y2={sy(gy)}
                  stroke={gy === 0 ? 'var(--text-muted)' : 'var(--gn-rule)'}
                  strokeDasharray={gy === 0 ? undefined : '3 4'}
                  strokeOpacity={gy === 0 ? 0.5 : 1}
                />
                <text x={padL - 7} y={sy(gy) + 3.5} fontSize="10.5" fill="var(--text-muted)" textAnchor="end">
                  {gy}
                </text>
              </g>
            ))}

            <g clipPath={`url(#ch4-wt-clip-${mode})`}>
              {/* Residuals */}
              {pts.map((p, i) => (
                <line
                  key={`r-${i}`}
                  x1={sx(p.x)}
                  y1={sy(p.y)}
                  x2={sx(p.x)}
                  y2={sy(predFn(p.x))}
                  stroke="var(--gn-red)"
                  strokeWidth="2"
                />
              ))}

              {/* Fitted model */}
              {isLin ? (
                <line
                  x1={sx(xMin)}
                  y1={sy(linPredAt(xMin))}
                  x2={sx(xMax)}
                  y2={sy(linPredAt(xMax))}
                  stroke={curveColor}
                  strokeWidth="2.5"
                />
              ) : (
                <path d={polyPath} fill="none" stroke={curveColor} strokeWidth="2.5" />
              )}

              {/* Query x marker */}
              <line
                x1={sx(queryX)}
                y1={padT}
                x2={sx(queryX)}
                y2={H - padB}
                stroke={curveColor}
                strokeWidth="1.2"
                strokeDasharray="3 3"
                strokeOpacity="0.65"
              />
              <circle
                cx={sx(queryX)}
                cy={sy(qVal)}
                r="5"
                fill="var(--surface)"
                stroke={curveColor}
                strokeWidth="2.4"
              />

              {/* Observed blue points */}
              {pts.map((p, i) => (
                <circle key={`p-${i}`} cx={sx(p.x)} cy={sy(p.y)} r="4.5" fill="var(--gn-blue)" />
              ))}
            </g>
          </svg>
        </div>

        <div className="gn-plot-eq">
          <div className={isLin ? 'gn-red' : 'gn-plot-eq-main'}>
            <MathFormula tex={isLin ? linEqTex : polyEqTex} />
          </div>
          <div className="gn-plot-eq-live">
            <span className="gn-red">
              Loss L = {(isLin ? lin.loss : poly.loss).toFixed(2)}
            </span>
            <span className={isLin ? 'gn-red' : 'gn-green'}>
              at x={queryX.toFixed(1)}: ŷ = {qVal.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Worked example: 5 curved points — before &amp; after adding <MathFormula tex="x^2" />
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${isClean ? 'active' : ''}`}
            onClick={() => setYs(WALKTHROUGH_CLEAN_Y)}
          >
            Clean (y = 1 + x²)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${isNoisy ? 'active' : ''}`}
            onClick={() => setYs(WALKTHROUGH_NOISY_Y)}
          >
            Noisy sample
          </button>
        </div>
      </div>

      {/* Editable compact feature table showing the new x² column being created */}
      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '0.84rem',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <thead>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)', color: 'var(--text-muted)' }}>
              <th style={{ textAlign: 'left', padding: '0.35rem 0.5rem' }}>Point</th>
              <th style={{ textAlign: 'left', padding: '0.35rem 0.5rem' }} className="gn-blue">
                Input x
              </th>
              <th style={{ textAlign: 'left', padding: '0.35rem 0.5rem' }} className="gn-blue">
                Observed y (editable)
              </th>
              <th style={{ textAlign: 'left', padding: '0.35rem 0.5rem' }}>Bias 1</th>
              <th style={{ textAlign: 'left', padding: '0.35rem 0.5rem' }}>Feature x</th>
              <th
                style={{
                  textAlign: 'left',
                  padding: '0.35rem 0.5rem',
                  background: 'var(--gn-green-soft)',
                  borderRadius: '4px 4px 0 0',
                }}
                className="gn-green"
              >
                + New feature x²
              </th>
            </tr>
          </thead>
          <tbody>
            {pts.map((p, idx) => (
              <tr key={p.x} style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                <td style={{ padding: '0.3rem 0.5rem', color: 'var(--text-muted)' }}>i = {idx + 1}</td>
                <td style={{ padding: '0.3rem 0.5rem' }} className="gn-blue">
                  {p.x}
                </td>
                <td style={{ padding: '0.3rem 0.5rem' }}>
                  <input
                    type="number"
                    className="gn-num"
                    step={0.5}
                    value={p.y}
                    aria-label={`y value for x=${p.x}`}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isFinite(val)) return;
                      setYs((prev) => prev.map((old, j) => (j === idx ? val : old)));
                    }}
                  />
                </td>
                <td style={{ padding: '0.3rem 0.5rem' }}>1</td>
                <td style={{ padding: '0.3rem 0.5rem' }}>{p.x}</td>
                <td
                  style={{
                    padding: '0.3rem 0.5rem',
                    fontWeight: 700,
                    background: 'var(--gn-green-soft)',
                  }}
                  className="gn-green"
                >
                  {p.x * p.x}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Side-by-side Before (Linear) vs After (Basis Expansion) */}
      <div className="gn-plots-grid">
        {renderMiniPlot('linear')}
        {renderMiniPlot('poly')}
      </div>

      {/* Step-by-step "How we apply the formulas" */}
      <div className="gn-matrix-block">
        <div className="gn-matrix-line">
          <span className="gn-matrix-tag gn-blue">1. Build expanded X</span>
          <div>
            <MathFormula tex={xMatTex} />
          </div>
        </div>
        <div className="gn-matrix-line">
          <span className="gn-matrix-tag gn-green">2. Same normal eq.</span>
          <div>
            <MathFormula tex="\mathbf{w} = (X^\top X)^{-1} X^\top \mathbf{y}" />
            <div style={{ marginTop: '0.35rem' }}>
              <MathFormula tex={normalEqTex} />
            </div>
          </div>
        </div>
        <div className="gn-matrix-line">
          <span className="gn-matrix-tag gn-green">3. Predict at x = {queryX.toFixed(1)}</span>
          <div>
            <MathFormula
              tex={`\\psi(${queryX.toFixed(1)}) = \\begin{bmatrix} 1 & ${queryX.toFixed(1)} & ${(queryX * queryX).toFixed(2)} \\end{bmatrix}^\\top`}
            />
            <div style={{ marginTop: '0.3rem' }} className="gn-green">
              <MathFormula
                tex={`\\hat{y} = \\mathbf{w}\\cdot\\psi(${queryX.toFixed(1)}) = (${fmtClean(poly.w[0])})(1) + (${fmtClean(poly.w[1])})(${queryX.toFixed(1)}) + (${fmtClean(poly.w[2])})(${(queryX * queryX).toFixed(2)}) = ${qPoly.toFixed(2)}`}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Test x</span>
          <input
            type="range"
            min={0}
            max={4.5}
            step={0.1}
            value={queryX}
            onChange={(e) => setQueryX(Number(e.target.value))}
          />
          <span className="gn-slider-val">{queryX.toFixed(1)}</span>
        </label>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 1: Polynomial Basis Expansion (Sec. 4.1)
   Underfitting (d=1), Good fit (d=2), Overfitting (d=7, d=10),
   and how More Data cures high-degree overfitting but NOT d=1!
   ══════════════════════════════════════════════════════════════════ */

const POLY_TRUE = (x: number) => 2.6 - 0.32 * x + 0.115 * x * x;

function makePolyDataset(count: number, seed: number): Pt[] {
  const rng = mulberry32(seed);
  const pts: Pt[] = [];
  for (let i = 0; i < count; i++) {
    // Spread across [0.4, 7.6] so extrapolation past 7.6 is also visible
    const base = 0.45 + (7.1 * i) / Math.max(1, count - 1);
    const jitter = count <= 15 ? (rng() - 0.5) * 0.35 : (rng() - 0.5) * 0.18;
    const x = Math.max(0.25, Math.min(7.85, base + jitter));
    const noise = randn(rng) * 0.42;
    pts.push({ x, y: POLY_TRUE(x) + noise });
  }
  return pts;
}

const SMALL_POLY_PTS = makePolyDataset(12, 401);
const LARGE_POLY_PTS = makePolyDataset(72, 409);

function polyFeatures(x: number, deg: number): number[] {
  const u = (x - 4.5) / 4.5;
  const f = new Array<number>(deg + 1);
  f[0] = 1;
  for (let k = 1; k <= deg; k++) f[k] = f[k - 1] * u;
  return f;
}

function evalPoly(w: number[], x: number): number {
  const f = polyFeatures(x, w.length - 1);
  let s = 0;
  for (let k = 0; k < w.length; k++) s += w[k] * f[k];
  return s;
}

export function PolyOverfitDataLab() {
  const [degree, setDegree] = useState<number>(2);
  const [dataSize, setDataSize] = useState<'small' | 'large'>('small');
  const [extraPts, setExtraPts] = useState<Pt[]>([]);
  const [showTrue, setShowTrue] = useState(true);
  const [queryX, setQueryX] = useState<number>(5.0);

  const basePts = dataSize === 'small' ? SMALL_POLY_PTS : LARGE_POLY_PTS;
  const pts = useMemo(() => [...basePts, ...extraPts], [basePts, extraPts]);

  const { w, trainLoss, trueMse } = useMemo(() => {
    const X = pts.map((p) => polyFeatures(p.x, degree));
    const y = pts.map((p) => p.y);
    // Tiny numerical stabiliser only (keeps small-N high-degree interpolation faithful)
    const weights = fitNormalEq(X, y, 1e-10);
    let tr = 0;
    for (const p of pts) {
      const r = evalPoly(weights, p.x) - p.y;
      tr += r * r;
    }
    tr /= 2 * pts.length;

    let te = 0;
    const gridN = 80;
    for (let i = 0; i <= gridN; i++) {
      const x = 0.4 + (7.6 * i) / gridN;
      const diff = evalPoly(weights, x) - POLY_TRUE(x);
      te += diff * diff;
    }
    te /= 2 * (gridN + 1);
    return { w: weights, trainLoss: tr, trueMse: te };
  }, [pts, degree]);

  // SVG coordinates
  const W = 560;
  const H = 290;
  const padL = 44;
  const padR = 18;
  const padT = 16;
  const padB = 34;
  const xMin = 0;
  const xMax = 9.5;
  const yMin = 0;
  const yMax = 11.5;

  const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const sy = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * (H - padT - padB);
  const invX = (px: number) => xMin + ((px - padL) / (W - padL - padR)) * (xMax - xMin);
  const invY = (py: number) => yMax - ((py - padT) / (H - padT - padB)) * (yMax - yMin);

  const curvePath = useMemo(() => {
    const segs: string[] = [];
    let drawing = false;
    const steps = 220;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + ((xMax - xMin) * i) / steps;
      const y = evalPoly(w, x);
      if (y < yMin - 3 || y > yMax + 3 || !Number.isFinite(y)) {
        drawing = false;
        continue;
      }
      const cmd = drawing ? 'L' : 'M';
      segs.push(`${cmd} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
      drawing = true;
    }
    return segs.join(' ');
  }, [w]);

  const truePath = useMemo(() => {
    const segs: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = xMin + ((xMax - xMin) * i) / 120;
      const y = POLY_TRUE(x);
      segs.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
    }
    return segs.join(' ');
  }, []);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const x = invX(px);
    const y = invY(py);
    if (x >= xMin + 0.1 && x <= xMax - 0.1 && y >= yMin + 0.1 && y <= yMax - 0.1) {
      setExtraPts((prev) => [...prev, { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) }]);
    }
  };

  const qPred = evalPoly(w, queryX);
  const qTrue = POLY_TRUE(queryX);

  const regime =
    degree === 1
      ? {
          cls: 'gn-red',
          text:
            dataSize === 'large'
              ? 'Still underfitting — extra data cannot fix a line that lacks x²'
              : 'Underfitting — a straight line misses the quadratic bend',
        }
      : degree === 2
        ? {
            cls: 'gn-green',
            text: 'Good fit — degree 2 matches the true quadratic structure',
          }
        : dataSize === 'small'
          ? {
              cls: 'gn-red',
              text: `Overfitting — degree ${degree} chases noise on only ${pts.length} points and blows up outside the data`,
            }
          : {
              cls: 'gn-green',
              text: `More data tames degree ${degree} — with ${pts.length} points the wiggles largely vanish on the data range`,
            };

  const curveColor =
    degree === 2 || (degree > 2 && dataSize === 'large') ? 'var(--gn-green)' : 'var(--gn-red)';

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Degree <MathFormula tex={`d = ${degree}`} /> &amp; dataset size (<MathFormula tex={`N = ${pts.length}`} />)
        </span>
        <div className="gn-btn-row">
          {[1, 2, 7, 10].map((d) => (
            <button
              key={d}
              type="button"
              className={`gn-link-btn ${degree === d ? 'active' : ''}`}
              onClick={() => setDegree(d)}
            >
              Deg {d}
            </button>
          ))}
        </div>
      </div>

      <div className="gn-action-row">
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${dataSize === 'small' ? 'active' : ''}`}
            onClick={() => setDataSize('small')}
          >
            Small data (N=12)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${dataSize === 'large' ? 'active' : ''}`}
            onClick={() => setDataSize('large')}
          >
            More data (N=72)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${showTrue ? 'active' : ''}`}
            onClick={() => setShowTrue((s) => !s)}
          >
            {showTrue ? 'Hide true curve' : 'Show true curve'}
          </button>
        </div>
        {extraPts.length > 0 && (
          <button type="button" className="gn-link-btn" onClick={() => setExtraPts([])}>
            Reset +{extraPts.length} added
          </button>
        )}
      </div>

      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} onClick={handleSvgClick} role="img" aria-label="Polynomial basis expansion fit">
          <defs>
            <clipPath id="ch4-poly-clip">
              <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
            </clipPath>
          </defs>

          {/* Subtle grid */}
          {[2, 4, 6, 8].map((gx) => (
            <g key={`gx-${gx}`}>
              <line
                x1={sx(gx)}
                y1={padT}
                x2={sx(gx)}
                y2={H - padB}
                stroke="var(--gn-rule)"
                strokeDasharray="3 4"
              />
              <text x={sx(gx)} y={H - 12} fontSize="11" fill="var(--text-muted)" textAnchor="middle">
                {gx}
              </text>
            </g>
          ))}
          {[2, 4, 6, 8, 10].map((gy) => (
            <g key={`gy-${gy}`}>
              <line
                x1={padL}
                y1={sy(gy)}
                x2={W - padR}
                y2={sy(gy)}
                stroke="var(--gn-rule)"
                strokeDasharray="3 4"
              />
              <text x={padL - 8} y={sy(gy) + 4} fontSize="11" fill="var(--text-muted)" textAnchor="end">
                {gy}
              </text>
            </g>
          ))}

          {/* Axes */}
          <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--text-muted)" />
          <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--text-muted)" />
          <text x={W - padR - 4} y={H - 12} fontSize="11" fill="var(--text-muted)" textAnchor="end">
            x
          </text>
          <text x={padL - 10} y={padT + 10} fontSize="11" fill="var(--text-muted)" textAnchor="end">
            y
          </text>

          <g clipPath="url(#ch4-poly-clip)">
            {/* Residuals (only on small data so large data stays clean) */}
            {dataSize === 'small' &&
              pts.map((p, i) => {
                const yhat = Math.max(yMin - 1, Math.min(yMax + 1, evalPoly(w, p.x)));
                return (
                  <line
                    key={`res-${i}`}
                    x1={sx(p.x)}
                    y1={sy(p.y)}
                    x2={sx(p.x)}
                    y2={sy(yhat)}
                    stroke="var(--gn-red)"
                    strokeWidth="1.5"
                    strokeOpacity="0.65"
                  />
                );
              })}

            {/* True underlying quadratic */}
            {showTrue && (
              <path
                d={truePath}
                fill="none"
                stroke="var(--text-muted)"
                strokeWidth="1.8"
                strokeDasharray="5 5"
              />
            )}

            {/* Fitted polynomial */}
            <path d={curvePath} fill="none" stroke={curveColor} strokeWidth="2.6" />

            {/* Query vertical marker */}
            <line
              x1={sx(queryX)}
              y1={padT}
              x2={sx(queryX)}
              y2={H - padB}
              stroke="var(--gn-green)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              strokeOpacity="0.6"
            />
            {qPred >= yMin - 0.5 && qPred <= yMax + 0.5 && (
              <circle
                cx={sx(queryX)}
                cy={sy(qPred)}
                r="5.5"
                fill="var(--surface)"
                stroke={curveColor}
                strokeWidth="2.5"
              />
            )}

            {/* Observed points */}
            {pts.map((p, i) => (
              <circle
                key={`pt-${i}`}
                cx={sx(p.x)}
                cy={sy(p.y)}
                r={dataSize === 'small' ? 4.3 : 2.9}
                fill="var(--gn-blue)"
                fillOpacity={dataSize === 'small' ? 0.92 : 0.65}
              />
            ))}
          </g>
        </svg>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Degree d</span>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={degree}
            onChange={(e) => setDegree(Number(e.target.value))}
          />
          <span className="gn-slider-val">{degree}</span>
        </label>
        <label className="gn-slider-row">
          <span>Query x</span>
          <input
            type="range"
            min={0.5}
            max={9.0}
            step={0.1}
            value={queryX}
            onChange={(e) => setQueryX(Number(e.target.value))}
          />
          <span className="gn-slider-val">{queryX.toFixed(1)}</span>
        </label>
      </div>

      <div className="gn-readout">
        <div className={regime.cls}>
          <strong>{regime.text}</strong>
        </div>
        <div>
          Train loss <span className="gn-red">L = {trainLoss.toFixed(3)}</span> · True-curve gap{' '}
          <span className={trueMse > 0.25 ? 'gn-red' : 'gn-green'}>{trueMse.toFixed(3)}</span> · At{' '}
          <span className="gn-blue">x = {queryX.toFixed(1)}</span>:{' '}
          <span className={curveColor === 'var(--gn-green)' ? 'gn-green' : 'gn-red'}>
            ŷ = {qPred.toFixed(2)}
          </span>{' '}
          (true = {qTrue.toFixed(2)}). Click plot to add a point.
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 1B: Animated Kernel Table Walkthrough ("What do kernels DO?")
   Bridges the exact gap from Basis Expansion (adding x² column) to
   Kernels (adding similarity columns κ(μ₁, x), κ(μ₂, x), κ(μ₃, x)
   and running the EXACT same linear regression on that table!).
   ══════════════════════════════════════════════════════════════════ */

const KT_PTS: Pt[] = [
  { x: -4, y: 0.2 },
  { x: -2, y: 1.8 },
  { x: 0, y: 0.3 },
  { x: 2, y: 1.5 },
  { x: 4, y: 0.2 },
];
const KT_CENTRES = [-2, 0, 2];
const KT_COLORS = ['var(--gn-blue)', 'var(--gn-green)', '#d97706'];

type KernelKind = 'rbf' | 'poly';

function evalKernel1D(kind: KernelKind, mu: number, x: number): number {
  if (kind === 'rbf') {
    return Math.exp(-0.5 * (x - mu) * (x - mu));
  }
  // Normalised polynomial kernel ((x*mu)/4 + 1)^2 so numbers stay clean & readable
  const s = (x * mu) / 4 + 1;
  return s * s;
}

export function KernelTableWalkthrough() {
  const [kind, setKind] = useState<KernelKind>('rbf');
  // stage: 0 = Raw data + linear fail, 1 = Place centres μ, 2..6 = Fill row 0..4, 7 = Fit linear model on kernel table!
  const [stage, setStage] = useState<number>(7);
  const [playing, setPlaying] = useState<boolean>(false);
  const [queryX, setQueryX] = useState<number>(-1.5);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStage((prev) => {
        if (prev >= 7) {
          setPlaying(false);
          return 7;
        }
        return prev + 1;
      });
    }, 1150);
    return () => window.clearInterval(id);
  }, [playing]);

  const startAnimation = () => {
    setStage(0);
    setPlaying(true);
  };

  const { linW, linLoss, kMatrix, kWeights, kLoss } = useMemo(() => {
    const Xlin = KT_PTS.map((p) => [1, p.x]);
    const yVec = KT_PTS.map((p) => p.y);
    const wL = fitNormalEq(Xlin, yVec, 1e-10);
    const lL =
      KT_PTS.reduce((s, p) => s + (wL[0] + wL[1] * p.x - p.y) ** 2, 0) /
      (2 * KT_PTS.length);

    const Xk = KT_PTS.map((p) => [
      1,
      ...KT_CENTRES.map((mu) => evalKernel1D(kind, mu, p.x)),
    ]);
    const wK = fitNormalEq(Xk, yVec, 1e-5);
    const lK =
      KT_PTS.reduce((s, p, idx) => {
        const pred = Xk[idx].reduce((a, v, j) => a + v * wK[j], 0);
        return s + (pred - p.y) ** 2;
      }, 0) /
      (2 * KT_PTS.length);

    return { linW: wL, linLoss: lL, kMatrix: Xk, kWeights: wK, kLoss: lK };
  }, [kind]);

  const predictKernel = (x: number) => {
    let s = kWeights[0];
    for (let m = 0; m < KT_CENTRES.length; m++) {
      s += kWeights[m + 1] * evalKernel1D(kind, KT_CENTRES[m], x);
    }
    return s;
  };

  const queryFeatures = [1, ...KT_CENTRES.map((mu) => evalKernel1D(kind, mu, queryX))];
  const queryPred = queryFeatures.reduce((acc, v, j) => acc + v * kWeights[j], 0);

  const filledRows = stage < 2 ? 0 : stage >= 7 ? KT_PTS.length : stage - 1;
  const activeRowIdx = stage >= 2 && stage <= 6 ? stage - 2 : -1;

  // SVG setup
  const W = 560;
  const H = 240;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const xMin = -4.8;
  const xMax = 4.8;
  const yMin = -0.35;
  const yMax = 2.35;

  const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const sy = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * (H - padT - padB);

  const centreBasisPaths = useMemo(() => {
    return KT_CENTRES.map((mu) => {
      const segs: string[] = [];
      for (let i = 0; i <= 140; i++) {
        const x = xMin + ((xMax - xMin) * i) / 140;
        const val = evalKernel1D(kind, mu, x);
        // Scale down poly kernel slightly for display so curves fit inside [0, 2.2]
        const displayY = kind === 'rbf' ? val : Math.min(2.2, val * 0.22);
        segs.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(displayY).toFixed(1)}`);
      }
      return segs.join(' ');
    });
  }, [kind]);

  const fittedPath = useMemo(() => {
    const segs: string[] = [];
    for (let i = 0; i <= 180; i++) {
      const x = xMin + ((xMax - xMin) * i) / 180;
      const y = Math.max(yMin - 0.5, Math.min(yMax + 0.5, predictKernel(x)));
      segs.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
    }
    return segs.join(' ');
  }, [kWeights, kind]);

  const stageCaption =
    stage === 0
      ? 'Step 1 · Raw table (x, y): two bumps! Plain linear regression (red dashed) is trapped as a flat line.'
      : stage === 1
        ? 'Step 2 · Pick 3 landmarks (centres μ₁ = −2, μ₂ = 0, μ₃ = +2): each landmark defines a new similarity column.'
        : stage <= 6
          ? `Step 3 · Fill row i = ${activeRowIdx + 1} (x = ${KT_PTS[activeRowIdx].x}): measure kernel similarity to μ₁, μ₂, μ₃ and write them into the table!`
          : 'Step 4 · Run the EXACT SAME linear regression w = (XᵀX)⁻¹Xᵀy on the kernel table → the green curve bends through BOTH bumps!';

  const maxCellVal = kind === 'rbf' ? 1 : 9;

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Animated walkthrough: how a kernel turns <MathFormula tex="x" /> into table columns
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${kind === 'rbf' ? 'active' : ''}`}
            onClick={() => setKind('rbf')}
          >
            RBF kernel exp(−0.5(x−μ)²)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${kind === 'poly' ? 'active' : ''}`}
            onClick={() => setKind('poly')}
          >
            Poly kernel (x·μ/4 + 1)²
          </button>
        </div>
      </div>

      {/* Animation playback controls */}
      <div className="gn-action-row">
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${playing ? 'active' : ''}`}
            onClick={() => (playing ? setPlaying(false) : startAnimation())}
          >
            {playing ? '⏸ Pause' : '▶ Play animation'}
          </button>
          <button
            type="button"
            className={`gn-link-btn ${stage === 0 ? 'active' : ''}`}
            onClick={() => {
              setPlaying(false);
              setStage(0);
            }}
          >
            1. Raw data
          </button>
          <button
            type="button"
            className={`gn-link-btn ${stage === 1 ? 'active' : ''}`}
            onClick={() => {
              setPlaying(false);
              setStage(1);
            }}
          >
            2. Place μ
          </button>
          <button
            type="button"
            className={`gn-link-btn ${stage >= 2 && stage <= 6 ? 'active' : ''}`}
            onClick={() => {
              setPlaying(false);
              setStage((s) => (s >= 2 && s < 6 ? s + 1 : 2));
            }}
          >
            3. Fill rows ({Math.min(5, filledRows)}/5)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${stage === 7 ? 'active' : ''}`}
            onClick={() => {
              setPlaying(false);
              setStage(7);
            }}
          >
            4. Fit model
          </button>
        </div>
      </div>

      <div className="gn-readout" style={{ padding: '0.5rem 0.75rem' }}>
        <strong className={stage === 7 ? 'gn-green' : stage === 0 ? 'gn-red' : 'gn-blue'}>
          {stageCaption}
        </strong>
      </div>

      {/* Animated SVG visualization */}
      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Animated kernel table construction and fit">
          <defs>
            <clipPath id="ch4-kt-clip">
              <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
            </clipPath>
          </defs>

          {[-4, -2, 0, 2, 4].map((gx) => (
            <g key={gx}>
              <line x1={sx(gx)} y1={padT} x2={sx(gx)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
              <text x={sx(gx)} y={H - 10} fontSize="11" fill="var(--text-muted)" textAnchor="middle">
                {gx}
              </text>
            </g>
          ))}
          {[0, 0.5, 1, 1.5, 2].map((gy) => (
            <g key={gy}>
              <line
                x1={padL}
                y1={sy(gy)}
                x2={W - padR}
                y2={sy(gy)}
                stroke={gy === 0 ? 'var(--text-muted)' : 'var(--gn-rule)'}
                strokeDasharray={gy === 0 ? undefined : '3 4'}
                strokeOpacity={gy === 0 ? 0.5 : 1}
              />
              <text x={padL - 8} y={sy(gy) + 4} fontSize="10.5" fill="var(--text-muted)" textAnchor="end">
                {gy.toFixed(1)}
              </text>
            </g>
          ))}

          <g clipPath="url(#ch4-kt-clip)">
            {/* Step 0: Plain linear regression (red dashed) showing why a straight line fails */}
            {(stage === 0 || stage === 7) && (
              <line
                x1={sx(xMin)}
                y1={sy(linW[0] + linW[1] * xMin)}
                x2={sx(xMax)}
                y2={sy(linW[0] + linW[1] * xMax)}
                stroke="var(--gn-red)"
                strokeWidth={stage === 0 ? 2.4 : 1.5}
                strokeDasharray="6 4"
                strokeOpacity={stage === 0 ? 0.9 : 0.45}
              />
            )}

            {/* Step 1+: Show 3 landmark kernel curves & vertical μ pins */}
            {stage >= 1 &&
              KT_CENTRES.map((mu, m) => (
                <g key={mu}>
                  <line
                    x1={sx(mu)}
                    y1={padT}
                    x2={sx(mu)}
                    y2={sy(0)}
                    stroke={KT_COLORS[m]}
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                    strokeOpacity="0.45"
                  />
                  <path
                    d={centreBasisPaths[m]}
                    fill="none"
                    stroke={KT_COLORS[m]}
                    strokeWidth={stage === 7 ? 1.3 : 2.1}
                    strokeOpacity={stage === 7 ? 0.35 : 0.85}
                  />
                  <text
                    x={sx(mu)}
                    y={padT + 12}
                    fontSize="11"
                    fontWeight="700"
                    fill={KT_COLORS[m]}
                    textAnchor="middle"
                  >
                    μ{m + 1}={mu}
                  </text>
                </g>
              ))}

            {/* Step 2..6: Highlight the active row being measured against all 3 centres */}
            {activeRowIdx >= 0 && (
              <g>
                <line
                  x1={sx(KT_PTS[activeRowIdx].x)}
                  y1={padT}
                  x2={sx(KT_PTS[activeRowIdx].x)}
                  y2={sy(0)}
                  stroke="var(--text)"
                  strokeWidth="1.8"
                  strokeDasharray="4 3"
                />
                {KT_CENTRES.map((mu, m) => {
                  const val = evalKernel1D(kind, mu, KT_PTS[activeRowIdx].x);
                  const dispY = kind === 'rbf' ? val : Math.min(2.2, val * 0.22);
                  return (
                    <circle
                      key={`act-${m}`}
                      cx={sx(KT_PTS[activeRowIdx].x)}
                      cy={sy(dispY)}
                      r="5.5"
                      fill={KT_COLORS[m]}
                      stroke="var(--surface)"
                      strokeWidth="2"
                    />
                  );
                })}
              </g>
            )}

            {/* Step 7: Fitted kernel linear model curve (bright green!) + live query marker */}
            {stage === 7 && (
              <>
                <path d={fittedPath} fill="none" stroke="var(--gn-green)" strokeWidth="3" />
                <line
                  x1={sx(queryX)}
                  y1={padT}
                  x2={sx(queryX)}
                  y2={sy(0)}
                  stroke="var(--gn-green)"
                  strokeWidth="1.3"
                  strokeDasharray="3 3"
                />
                <circle
                  cx={sx(queryX)}
                  cy={sy(Math.max(yMin, Math.min(yMax, queryPred)))}
                  r="5.5"
                  fill="var(--surface)"
                  stroke="var(--gn-green)"
                  strokeWidth="2.6"
                />
              </>
            )}

            {/* Observed blue data points */}
            {KT_PTS.map((p, idx) => {
              const isAct = idx === activeRowIdx;
              return (
                <g key={p.x}>
                  {isAct && (
                    <circle
                      cx={sx(p.x)}
                      cy={sy(p.y)}
                      r="9.5"
                      fill="none"
                      stroke="var(--gn-blue)"
                      strokeWidth="2"
                    />
                  )}
                  <circle cx={sx(p.x)} cy={sy(p.y)} r="4.8" fill="var(--gn-blue)" />
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Live Kernel Feature Table — EXACT same mental model as adding x²! */}
      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '0.82rem',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <thead>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)', color: 'var(--text-muted)' }}>
              <th style={{ textAlign: 'left', padding: '0.35rem 0.45rem' }} className="gn-blue">
                x
              </th>
              <th style={{ textAlign: 'left', padding: '0.35rem 0.45rem' }} className="gn-blue">
                y
              </th>
              <th style={{ textAlign: 'left', padding: '0.35rem 0.45rem' }}>Bias 1</th>
              {KT_CENTRES.map((mu, m) => (
                <th
                  key={mu}
                  style={{
                    textAlign: 'left',
                    padding: '0.35rem 0.45rem',
                    color: KT_COLORS[m],
                    background: 'var(--gn-green-soft)',
                  }}
                >
                  κ(μ{m + 1}={mu}, x)
                </th>
              ))}
              {stage === 7 && (
                <th style={{ textAlign: 'left', padding: '0.35rem 0.45rem' }} className="gn-green">
                  ŷ = w·ψ(x)
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {KT_PTS.map((p, i) => {
              const rowFilled = i < filledRows;
              const isAct = i === activeRowIdx;
              const rowVals = kMatrix[i];
              const pred = rowVals.reduce((a, v, j) => a + v * kWeights[j], 0);
              return (
                <tr
                  key={p.x}
                  onClick={() => {
                    setPlaying(false);
                    setStage(i + 2);
                  }}
                  style={{
                    borderBottom: '1px solid var(--gn-rule)',
                    background: isAct ? 'var(--gn-blue-soft)' : undefined,
                    cursor: 'pointer',
                    transition: 'background 0.2s ease',
                  }}
                  title="Click row to inspect how its kernel columns are computed"
                >
                  <td style={{ padding: '0.32rem 0.45rem', fontWeight: 700 }} className="gn-blue">
                    {p.x}
                  </td>
                  <td style={{ padding: '0.32rem 0.45rem' }} className="gn-blue">
                    {p.y.toFixed(1)}
                  </td>
                  <td style={{ padding: '0.32rem 0.45rem' }}>{rowFilled ? '1' : '—'}</td>
                  {[1, 2, 3].map((col) => {
                    const val = rowVals[col];
                    const pct = Math.min(100, Math.round((val / maxCellVal) * 100));
                    return (
                      <td
                        key={col}
                        style={{
                          padding: '0.32rem 0.45rem',
                          position: 'relative',
                        }}
                      >
                        {rowFilled ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <span style={{ minWidth: '38px', fontWeight: pct > 70 ? 700 : 500 }}>
                              {val.toFixed(2)}
                            </span>
                            <span
                              style={{
                                display: 'inline-block',
                                height: '6px',
                                width: '44px',
                                background: 'var(--gn-rule)',
                                borderRadius: '3px',
                                overflow: 'hidden',
                              }}
                            >
                              <span
                                style={{
                                  display: 'block',
                                  height: '100%',
                                  width: `${pct}%`,
                                  background: KT_COLORS[col - 1],
                                  transition: 'width 0.3s ease',
                                }}
                              />
                            </span>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>…</span>
                        )}
                      </td>
                    );
                  })}
                  {stage === 7 && (
                    <td style={{ padding: '0.32rem 0.45rem', fontWeight: 700 }} className="gn-green">
                      {pred.toFixed(2)}
                    </td>
                  )}
                </tr>
              );
            })}

            {/* Live Query Row in Stage 7 */}
            {stage === 7 && (
              <tr style={{ background: 'var(--gn-green-soft)' }}>
                <td style={{ padding: '0.36rem 0.45rem', fontWeight: 700 }} className="gn-green">
                  x={queryX.toFixed(1)}
                </td>
                <td style={{ padding: '0.36rem 0.45rem', color: 'var(--text-muted)' }}>?</td>
                <td style={{ padding: '0.36rem 0.45rem' }}>1</td>
                {[1, 2, 3].map((col) => (
                  <td key={col} style={{ padding: '0.36rem 0.45rem', fontWeight: 600 }}>
                    {queryFeatures[col].toFixed(2)}
                  </td>
                ))}
                <td style={{ padding: '0.36rem 0.45rem', fontWeight: 700 }} className="gn-green">
                  {queryPred.toFixed(2)}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Live formula readout for the active row OR fitted weights + query slider */}
      {activeRowIdx >= 0 && (
        <div className="gn-readout">
          <div>
            <strong>
              Row {activeRowIdx + 1} (x = {KT_PTS[activeRowIdx].x}):
            </strong>{' '}
            {KT_CENTRES.map((mu, m) => {
              const v = evalKernel1D(kind, mu, KT_PTS[activeRowIdx].x);
              return (
                <span key={mu} style={{ marginRight: '0.85rem', color: KT_COLORS[m] }}>
                  κ({mu}, {KT_PTS[activeRowIdx].x}) = <strong>{v.toFixed(2)}</strong>
                </span>
              );
            })}
          </div>
          <div>
            {kind === 'rbf'
              ? 'Notice: when x sits right on μ, similarity = 1.00; when x is far from μ, similarity drops toward 0!'
              : 'Notice: one tiny formula (x·μ/4 + 1)² fills each column directly — no explicit φ(x) expansion needed!'}
          </div>
        </div>
      )}

      {stage === 7 && (
        <>
          <div className="gn-controls-quiet">
            <label className="gn-slider-row">
              <span>Test x</span>
              <input
                type="range"
                min={-4.5}
                max={4.5}
                step={0.1}
                value={queryX}
                onChange={(e) => setQueryX(Number(e.target.value))}
              />
              <span className="gn-slider-val">{queryX.toFixed(1)}</span>
            </label>
          </div>
          <div className="gn-readout">
            <div>
              <strong>Solved weights from w = (XᵀX)⁻¹Xᵀy:</strong>{' '}
              <span className="gn-green">
                w = [{kWeights.map((v) => v.toFixed(2)).join(', ')}]ᵀ
              </span>
            </div>
            <div>
              Plain linear loss <span className="gn-red">L = {linLoss.toFixed(3)}</span> → Kernel table
              loss <span className={kLoss < 0.05 ? 'gn-green' : 'gn-red'}>L = {kLoss.toFixed(3)}</span>.
              Notice how the <strong>RBF kernel table</strong> fits both bumps effortlessly, while the
              degree-2 polynomial kernel can only bend once!
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   HELPER LAB: Polynomial Feature Explosion O(D^p) vs Kernel O(D + log p)
   ══════════════════════════════════════════════════════════════════ */

function binomial(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  const m = Math.min(k, n - k);
  for (let i = 1; i <= m; i++) {
    res = (res * (n - m + i)) / i;
  }
  return Math.round(res);
}

export function FeatureExplosionLab() {
  const [dim, setDim] = useState(10);
  const [deg, setDeg] = useState(4);

  const polyFeaturesCount = binomial(dim + deg, deg);
  const kernelOps = dim + Math.max(1, Math.ceil(Math.log2(deg)));

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Feature explosion: explicit <MathFormula tex="O(D^p)" /> vs. kernel <MathFormula tex="O(D + \log p)" />
        </span>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Dim D</span>
          <input
            type="range"
            min={1}
            max={50}
            step={1}
            value={dim}
            onChange={(e) => setDim(Number(e.target.value))}
          />
          <span className="gn-slider-val">{dim}</span>
        </label>
        <label className="gn-slider-row">
          <span>Degree p</span>
          <input
            type="range"
            min={1}
            max={6}
            step={1}
            value={deg}
            onChange={(e) => setDeg(Number(e.target.value))}
          />
          <span className="gn-slider-val">{deg}</span>
        </label>
      </div>

      <div className="gn-readout">
        <div>
          Explicit polynomial features <MathFormula tex="\binom{D+p}{p}" />:{' '}
          <strong className={polyFeaturesCount > 500 ? 'gn-red' : 'gn-blue'}>
            {polyFeaturesCount.toLocaleString()}
          </strong>{' '}
          features (grows like <span className="gn-red">O(D^p)</span>)
        </div>
        <div>
          Kernel evaluation <MathFormula tex="(\mathbf{x}\cdot\mathbf{x}' + \theta)^p" />:{' '}
          <strong className="gn-green">≈ {kernelOps} ops</strong> (dot product in D dims + fast power in{' '}
          <span className="gn-green">O(log p)</span>)
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 2: Polynomial Kernel Trick Verifier (Examples 4.4 & 4.5)
   Shows exact equality: (x · x' + θ)² === φ(x) · φ(x')
   ══════════════════════════════════════════════════════════════════ */

export function PolyKernelTrickLab() {
  const [x1, setX1] = useState(2);
  const [x2, setX2] = useState(-1);
  const [xp1, setXp1] = useState(3);
  const [xp2, setXp2] = useState(4);
  const [theta, setTheta] = useState(1);

  const dot = x1 * xp1 + x2 * xp2;
  const kernelVal = (dot + theta) ** 2;

  const s2 = Math.SQRT2;
  const s2t = theta > 0 ? Math.sqrt(2 * theta) : 0;

  const phiX =
    theta === 0
      ? [x1 * x1, x2 * x2, s2 * x1 * x2]
      : [x1 * x1, x2 * x2, s2 * x1 * x2, s2t * x1, s2t * x2, theta];

  const phiXp =
    theta === 0
      ? [xp1 * xp1, xp2 * xp2, s2 * xp1 * xp2]
      : [xp1 * xp1, xp2 * xp2, s2 * xp1 * xp2, s2t * xp1, s2t * xp2, theta];

  const explicitDot = phiX.reduce((acc, v, i) => acc + v * phiXp[i], 0);

  const labels =
    theta === 0
      ? ['x₁²', 'x₂²', '√2·x₁x₂']
      : ['x₁²', 'x₂²', '√2·x₁x₂', '√(2θ)·x₁', '√(2θ)·x₂', 'θ'];

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Live check: <MathFormula tex="\kappa_{\text{poly}}(\mathbf{x}',\mathbf{x}) = (\mathbf{x}\cdot\mathbf{x}' + \theta)^2" /> (2D, <MathFormula tex="p=2" />)
        </span>
        <div className="gn-btn-row">
          {[0, 1, 2].map((t) => (
            <button
              key={t}
              type="button"
              className={`gn-link-btn ${theta === t ? 'active' : ''}`}
              onClick={() => setTheta(t)}
            >
              θ = {t} {t === 0 ? '(Ex. 4.4)' : t === 1 ? '(Ex. 4.5)' : ''}
            </button>
          ))}
        </div>
      </div>

      <div className="gn-inline-inputs">
        <span className="gn-blue">
          <strong>x</strong> = [
        </span>
        <input
          type="number"
          className="gn-num"
          value={x1}
          step={0.5}
          onChange={(e) => setX1(Number(e.target.value) || 0)}
          aria-label="x1"
        />
        <span>,</span>
        <input
          type="number"
          className="gn-num"
          value={x2}
          step={0.5}
          onChange={(e) => setX2(Number(e.target.value) || 0)}
          aria-label="x2"
        />
        <span className="gn-blue">]ᵀ</span>

        <span style={{ marginLeft: '0.6rem' }} className="gn-blue">
          <strong>x′</strong> = [
        </span>
        <input
          type="number"
          className="gn-num"
          value={xp1}
          step={0.5}
          onChange={(e) => setXp1(Number(e.target.value) || 0)}
          aria-label="x1 prime"
        />
        <span>,</span>
        <input
          type="number"
          className="gn-num"
          value={xp2}
          step={0.5}
          onChange={(e) => setXp2(Number(e.target.value) || 0)}
          aria-label="x2 prime"
        />
        <span className="gn-blue">]ᵀ</span>
      </div>

      <div className="gn-plots-grid" style={{ gap: '1rem' }}>
        <div className="gn-readout">
          <div className="gn-green">
            <strong>1. Kernel trick — direct in ℝ²</strong>
          </div>
          <div>
            x · x′ = ({x1})({xp1}) + ({x2})({xp2}) = <strong>{dot.toFixed(2)}</strong>
          </div>
          <div>
            (x · x′ + θ)² = ({dot.toFixed(2)} + {theta})² ={' '}
            <strong className="gn-green">{kernelVal.toFixed(3)}</strong>
          </div>
        </div>

        <div className="gn-readout">
          <div className="gn-blue">
            <strong>2. Explicit dot product in ℝ^{phiX.length}</strong>
          </div>
          <div style={{ fontSize: '0.76rem' }}>
            {labels.map((lbl, i) => (
              <div key={lbl}>
                {lbl}: ({phiX[i].toFixed(2)}) × ({phiXp[i].toFixed(2)}) = {(phiX[i] * phiXp[i]).toFixed(3)}
              </div>
            ))}
          </div>
          <div style={{ borderTop: '1px solid var(--gn-rule)', marginTop: '0.25rem', paddingTop: '0.2rem' }}>
            φ(x) · φ(x′) = <strong className="gn-green">{explicitDot.toFixed(3)}</strong> (exact match!)
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 3A: RBF Feature Map Intuition (Sec. 4.3.2 & Fig. 4.6)
   3 bell curves at μ = -5, 0, 5; drag/slide query x & width γ
   ══════════════════════════════════════════════════════════════════ */

const RBF_CENTRES = [-5, 0, 5];

export function RbfFeatureMapLab() {
  const [gamma, setGamma] = useState(0.25);
  const [queryX, setQueryX] = useState(-3.0);

  const vals = RBF_CENTRES.map((mu) => Math.exp(-gamma * (queryX - mu) ** 2));

  const W = 540;
  const H = 210;
  const padL = 40;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const xMin = -10;
  const xMax = 10;

  const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const sy = (y: number) => padT + ((1.12 - y) / 1.15) * (H - padT - padB);
  const invX = (px: number) => xMin + ((px - padL) / (W - padL - padR)) * (xMax - xMin);

  const bellPaths = useMemo(() => {
    return RBF_CENTRES.map((mu) => {
      const segs: string[] = [];
      for (let i = 0; i <= 160; i++) {
        const x = xMin + ((xMax - xMin) * i) / 160;
        const y = Math.exp(-gamma * (x - mu) ** 2);
        segs.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
      }
      return segs.join(' ');
    });
  }, [gamma]);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const x = Math.max(-9.8, Math.min(9.8, invX(px)));
    setQueryX(Number(x.toFixed(1)));
  };

  const bellColors = ['var(--gn-blue)', 'var(--gn-green)', 'var(--gn-red)'];

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          How an input <MathFormula tex="x" /> becomes RBF features <MathFormula tex="\psi_{\text{RBF}}(x)" />
        </span>
        <span className="gn-formula-live">Centres μ = −5, 0, +5 · click plot to move x</span>
      </div>

      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} onClick={handleSvgClick} role="img" aria-label="RBF bell curves feature map">
          {[-10, -5, 0, 5, 10].map((gx) => (
            <g key={gx}>
              <line
                x1={sx(gx)}
                y1={padT}
                x2={sx(gx)}
                y2={H - padB}
                stroke="var(--gn-rule)"
                strokeDasharray="3 4"
              />
              <text x={sx(gx)} y={H - 10} fontSize="11" fill="var(--text-muted)" textAnchor="middle">
                {gx}
              </text>
            </g>
          ))}
          {[0, 0.5, 1].map((gy) => (
            <g key={gy}>
              <line
                x1={padL}
                y1={sy(gy)}
                x2={W - padR}
                y2={sy(gy)}
                stroke="var(--gn-rule)"
                strokeDasharray="3 4"
              />
              <text x={padL - 8} y={sy(gy) + 4} fontSize="11" fill="var(--text-muted)" textAnchor="end">
                {gy}
              </text>
            </g>
          ))}

          <line x1={padL} y1={sy(0)} x2={W - padR} y2={sy(0)} stroke="var(--text-muted)" />

          {/* Vertical query line */}
          <line
            x1={sx(queryX)}
            y1={padT}
            x2={sx(queryX)}
            y2={sy(0)}
            stroke="var(--text)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />

          {/* Three RBF bell curves */}
          {bellPaths.map((d, i) => (
            <path
              key={RBF_CENTRES[i]}
              d={d}
              fill="none"
              stroke={bellColors[i]}
              strokeWidth="2.3"
            />
          ))}

          {/* Height dots at queryX */}
          {vals.map((v, i) => (
            <circle
              key={`dot-${i}`}
              cx={sx(queryX)}
              cy={sy(v)}
              r="5"
              fill={bellColors[i]}
              stroke="var(--surface)"
              strokeWidth="1.8"
            />
          ))}
        </svg>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Input x</span>
          <input
            type="range"
            min={-9.5}
            max={9.5}
            step={0.1}
            value={queryX}
            onChange={(e) => setQueryX(Number(e.target.value))}
          />
          <span className="gn-slider-val">{queryX.toFixed(1)}</span>
        </label>
        <label className="gn-slider-row">
          <span>Width γ</span>
          <input
            type="range"
            min={0.02}
            max={2.5}
            step={0.02}
            value={gamma}
            onChange={(e) => setGamma(Number(e.target.value))}
          />
          <span className="gn-slider-val">{gamma.toFixed(2)}</span>
        </label>
      </div>

      <div className="gn-readout">
        <div>
          <MathFormula tex={`\\psi_{\\text{RBF}}(${queryX.toFixed(1)}) = \\big[1,\\; ${vals.map((v) => v.toFixed(3)).join(',\\; ')}\\big]^\\top`} />
        </div>
        <div>
          Larger <strong className="gn-red">γ</strong> → narrower bumps (points must sit very close to μ to activate).
          Smaller <strong className="gn-blue">γ</strong> → wider bumps (nearly constant everywhere).
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 3B: RBF Linear Model & γ Hyperparameter (Sec. 4.4, Ex. 4.8–4.13)
   Sinc wave y = sin(x)/x on [-10, 10]:
   - Small γ (wide) → underfit (more data does NOT help)
   - Good γ → smooth accurate fit
   - Large γ (narrow) → spiky overfit (more data DOES help!)
   ══════════════════════════════════════════════════════════════════ */

function sincTrue(x: number): number {
  if (Math.abs(x) < 1e-6) return 1;
  return Math.sin(x) / x;
}

function makeSincDataset(count: number, seed: number): Pt[] {
  const rng = mulberry32(seed);
  const pts: Pt[] = [];
  for (let i = 0; i < count; i++) {
    const base = -9.4 + (18.8 * i) / Math.max(1, count - 1);
    const jitter = count <= 18 ? (rng() - 0.5) * 0.45 : (rng() - 0.5) * 0.2;
    const x = Math.max(-9.8, Math.min(9.8, base + jitter));
    const noise = randn(rng) * 0.08;
    pts.push({ x, y: sincTrue(x) + noise });
  }
  return pts;
}

const SMALL_SINC_PTS = makeSincDataset(15, 701);
const LARGE_SINC_PTS = makeSincDataset(60, 719);

export function RbfFitGammaLab() {
  // Store log10(gamma) so the slider spans [0.001, 25] smoothly
  const [logGamma, setLogGamma] = useState<number>(Math.log10(0.4));
  const [dataSize, setDataSize] = useState<'small' | 'large'>('small');
  const [showBumps, setShowBumps] = useState<boolean>(true);
  const [showTrue, setShowTrue] = useState<boolean>(true);
  const [extraPts, setExtraPts] = useState<Pt[]>([]);

  const gamma = Math.pow(10, logGamma);
  const basePts = dataSize === 'small' ? SMALL_SINC_PTS : LARGE_SINC_PTS;
  const pts = useMemo(() => [...basePts, ...extraPts], [basePts, extraPts]);

  // Centres = training data points (Sec. 4.4: N x N kernel matrix)
  const centres = useMemo(() => pts.map((p) => p.x), [pts]);

  const { w, trainLoss, trueLoss } = useMemo(() => {
    const X = pts.map((p) => [
      1,
      ...centres.map((mu) => Math.exp(-gamma * (p.x - mu) ** 2)),
    ]);
    const y = pts.map((p) => p.y);
    // Tiny numerical damping prevents 0/0 rank collapse when γ is tiny (nearly constant columns)
    // while keeping γ = 15 sharply interpolating every training point.
    const weights = fitNormalEq(X, y, 2e-3);

    const predict = (x: number) => {
      let s = weights[0];
      for (let m = 0; m < centres.length; m++) {
        s += weights[m + 1] * Math.exp(-gamma * (x - centres[m]) ** 2);
      }
      return s;
    };

    let tr = 0;
    for (const p of pts) {
      const r = predict(p.x) - p.y;
      tr += r * r;
    }
    tr /= 2 * pts.length;

    let te = 0;
    const gridN = 120;
    for (let i = 0; i <= gridN; i++) {
      const x = -9.5 + (19 * i) / gridN;
      const diff = predict(x) - sincTrue(x);
      te += diff * diff;
    }
    te /= 2 * (gridN + 1);

    return { w: weights, trainLoss: tr, trueLoss: te };
  }, [pts, centres, gamma]);

  const predict = (x: number) => {
    let s = w[0];
    for (let m = 0; m < centres.length; m++) {
      s += w[m + 1] * Math.exp(-gamma * (x - centres[m]) ** 2);
    }
    return s;
  };

  const W = 560;
  const H = 290;
  const padL = 44;
  const padR = 16;
  const padT = 16;
  const padB = 34;
  const xMin = -10;
  const xMax = 10;
  const yMin = -0.55;
  const yMax = 1.3;

  const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const sy = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * (H - padT - padB);
  const invX = (px: number) => xMin + ((px - padL) / (W - padL - padR)) * (xMax - xMin);
  const invY = (py: number) => yMax - ((py - padT) / (H - padT - padB)) * (yMax - yMin);

  const curvePath = useMemo(() => {
    const segs: string[] = [];
    const steps = 280;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + ((xMax - xMin) * i) / steps;
      const y = Math.max(yMin - 0.5, Math.min(yMax + 0.5, predict(x)));
      segs.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
    }
    return segs.join(' ');
  }, [w, centres, gamma]);

  const truePath = useMemo(() => {
    const segs: string[] = [];
    for (let i = 0; i <= 180; i++) {
      const x = xMin + ((xMax - xMin) * i) / 180;
      segs.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(sincTrue(x)).toFixed(1)}`);
    }
    return segs.join(' ');
  }, []);

  // Show individual weighted bumps on small N (or every 4th bump on large N so SVG stays clean)
  const bumpPaths = useMemo(() => {
    if (!showBumps) return [];
    const step = centres.length > 24 ? 4 : 1;
    const paths: string[] = [];
    for (let m = 0; m < centres.length; m += step) {
      const mu = centres[m];
      const wm = w[m + 1];
      if (Math.abs(wm) < 0.015) continue;
      const segs: string[] = [];
      for (let i = 0; i <= 120; i++) {
        const x = xMin + ((xMax - xMin) * i) / 120;
        const y = wm * Math.exp(-gamma * (x - mu) ** 2);
        const clamped = Math.max(yMin - 0.3, Math.min(yMax + 0.3, y));
        segs.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(clamped).toFixed(1)}`);
      }
      paths.push(segs.join(' '));
    }
    return paths;
  }, [showBumps, centres, w, gamma]);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const x = invX(px);
    const y = invY(py);
    if (x >= xMin + 0.1 && x <= xMax - 0.1 && y >= yMin + 0.05 && y <= yMax - 0.05) {
      setExtraPts((prev) => [...prev, { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) }]);
    }
  };

  const regime =
    gamma < 0.02
      ? {
          cls: 'gn-red',
          curve: 'var(--gn-red)',
          text:
            dataSize === 'large'
              ? 'Too wide (small γ) → STILL underfits even with 60 points! More data does not fix underfitting.'
              : 'Too wide (small γ) → Underfitting: wide bumps blur everything into a nearly flat curve.',
        }
      : gamma > 4
        ? {
            cls: dataSize === 'large' ? 'gn-green' : 'gn-red',
            curve: dataSize === 'large' ? 'var(--gn-green)' : 'var(--gn-red)',
            text:
              dataSize === 'large'
                ? 'Too narrow (large γ) + More data → overlapping dense bumps reduce overfitting (though a moderate γ is cleaner).'
                : 'Too narrow (large γ) → Overfitting: spiky needle at each training point, drops to baseline in between.',
          }
        : {
            cls: 'gn-green',
            curve: 'var(--gn-green)',
            text: 'Suitable γ → Smoothly captures the true sinc wave and generalises between points.',
          };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          RBF fit on <MathFormula tex="y = \sin(x)/x" /> · <MathFormula tex={`\\gamma = ${gamma < 0.01 ? gamma.toFixed(4) : gamma < 1 ? gamma.toFixed(2) : gamma.toFixed(1)}`} />
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${gamma < 0.01 ? 'active' : ''}`}
            onClick={() => setLogGamma(Math.log10(0.001))}
          >
            Too wide (γ=0.001)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${gamma >= 0.1 && gamma <= 1.2 ? 'active' : ''}`}
            onClick={() => setLogGamma(Math.log10(0.4))}
          >
            Suitable (γ=0.4)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${gamma > 8 ? 'active' : ''}`}
            onClick={() => setLogGamma(Math.log10(15))}
          >
            Too narrow (γ=15)
          </button>
        </div>
      </div>

      <div className="gn-action-row">
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${dataSize === 'small' ? 'active' : ''}`}
            onClick={() => setDataSize('small')}
          >
            Small data (N=15)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${dataSize === 'large' ? 'active' : ''}`}
            onClick={() => setDataSize('large')}
          >
            More data (N=60)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${showBumps ? 'active' : ''}`}
            onClick={() => setShowBumps((b) => !b)}
          >
            {showBumps ? 'Hide bumps' : 'Show weighted bumps'}
          </button>
          <button
            type="button"
            className={`gn-link-btn ${showTrue ? 'active' : ''}`}
            onClick={() => setShowTrue((s) => !s)}
          >
            {showTrue ? 'Hide true sinc' : 'Show true sinc'}
          </button>
        </div>
        {extraPts.length > 0 && (
          <button type="button" className="gn-link-btn" onClick={() => setExtraPts([])}>
            Reset +{extraPts.length} added
          </button>
        )}
      </div>

      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} onClick={handleSvgClick} role="img" aria-label="RBF kernel regression with varying gamma">
          <defs>
            <clipPath id="ch4-rbf-clip">
              <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
            </clipPath>
          </defs>

          {[-10, -5, 0, 5, 10].map((gx) => (
            <g key={gx}>
              <line
                x1={sx(gx)}
                y1={padT}
                x2={sx(gx)}
                y2={H - padB}
                stroke="var(--gn-rule)"
                strokeDasharray="3 4"
              />
              <text x={sx(gx)} y={H - 12} fontSize="11" fill="var(--text-muted)" textAnchor="middle">
                {gx}
              </text>
            </g>
          ))}
          {[-0.4, 0, 0.5, 1.0].map((gy) => (
            <g key={gy}>
              <line
                x1={padL}
                y1={sy(gy)}
                x2={W - padR}
                y2={sy(gy)}
                stroke={gy === 0 ? 'var(--text-muted)' : 'var(--gn-rule)'}
                strokeDasharray={gy === 0 ? undefined : '3 4'}
                strokeOpacity={gy === 0 ? 0.55 : 1}
              />
              <text x={padL - 8} y={sy(gy) + 4} fontSize="11" fill="var(--text-muted)" textAnchor="end">
                {gy.toFixed(1)}
              </text>
            </g>
          ))}

          <g clipPath="url(#ch4-rbf-clip)">
            {/* Individual weighted RBF basis functions */}
            {bumpPaths.map((d, i) => (
              <path
                key={`bump-${i}`}
                d={d}
                fill="none"
                stroke="var(--gn-blue)"
                strokeWidth="1"
                strokeOpacity="0.28"
              />
            ))}

            {/* True sinc curve */}
            {showTrue && (
              <path
                d={truePath}
                fill="none"
                stroke="var(--text-muted)"
                strokeWidth="1.7"
                strokeDasharray="5 5"
              />
            )}

            {/* Fitted RBF sum */}
            <path d={curvePath} fill="none" stroke={regime.curve} strokeWidth="2.6" />

            {/* Observed points (also serve as centres μ_i) */}
            {pts.map((p, i) => (
              <circle
                key={`rbf-pt-${i}`}
                cx={sx(p.x)}
                cy={sy(p.y)}
                r={dataSize === 'small' ? 4.2 : 2.8}
                fill="var(--gn-blue)"
                fillOpacity={dataSize === 'small' ? 0.92 : 0.7}
              />
            ))}
          </g>
        </svg>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>log₁₀(γ)</span>
          <input
            type="range"
            min={-3}
            max={1.4}
            step={0.05}
            value={logGamma}
            onChange={(e) => setLogGamma(Number(e.target.value))}
          />
          <span className="gn-slider-val">
            {gamma < 0.01 ? gamma.toFixed(4) : gamma < 1 ? gamma.toFixed(2) : gamma.toFixed(1)}
          </span>
        </label>
      </div>

      <div className="gn-readout">
        <div className={regime.cls}>
          <strong>{regime.text}</strong>
        </div>
        <div>
          Centres <span className="gn-blue">M = N = {pts.length}</span> (matrix size{' '}
          <span className="gn-blue">{pts.length}×{pts.length}</span>) · Train loss{' '}
          <span className="gn-red">{trainLoss.toFixed(4)}</span> · True-curve error{' '}
          <span className={trueLoss > 0.015 ? 'gn-red' : 'gn-green'}>{trueLoss.toFixed(4)}</span>. Click plot to add a point.
        </div>
      </div>
    </div>
  );
}
