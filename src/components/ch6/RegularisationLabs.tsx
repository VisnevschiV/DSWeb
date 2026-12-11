import { useEffect, useMemo, useState } from 'react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   Shared linear algebra, soft-thresholding & PRNG helpers
   ══════════════════════════════════════════════════════════════════ */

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

function softThreshold(z: number, thresh: number): number {
  if (z > thresh) return z - thresh;
  if (z < -thresh) return z + thresh;
  return 0;
}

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
      for (let j = col; j <= n; j++) M[r][j] -= factor * M[col][j];
    }
  }
  return M.map((row) => (Number.isFinite(row[n]) ? row[n] : 0));
}

/**
 * Exact cyclic coordinate descent for LASSO:
 *   min_w  (Xw - y)^T (Xw - y) + lambda * sum_j |w_j|
 * Uses Gram matrix G = X^T X and c = X^T y (fast & machine-accurate).
 */
function solveLassoGram(G: number[][], c: number[], lambda: number, iters = 90): number[] {
  const d = c.length;
  const w = new Array<number>(d).fill(0);
  if (lambda <= 1e-12) {
    const regG = G.map((row, i) => row.map((v, j) => (i === j ? v + 1e-10 : v)));
    return solveLinearSystem(regG, c);
  }
  const halfLam = lambda / 2;
  for (let it = 0; it < iters; it++) {
    let maxDiff = 0;
    for (let j = 0; j < d; j++) {
      const diag = G[j][j];
      if (diag < 1e-12) continue;
      let dot = 0;
      const row = G[j];
      for (let k = 0; k < d; k++) {
        if (k !== j) dot += row[k] * w[k];
      }
      const next = softThreshold(c[j] - dot, halfLam) / diag;
      const diff = Math.abs(next - w[j]);
      if (diff > maxDiff) maxDiff = diff;
      w[j] = next;
    }
    if (maxDiff < 1e-9) break;
  }
  return w;
}

function solveRidgeGram(G: number[][], c: number[], lambda: number): number[] {
  const A = G.map((row, i) => row.map((v, j) => (i === j ? v + lambda : v)));
  return solveLinearSystem(A, c);
}

/* ══════════════════════════════════════════════════════════════════
   LAB 1: Celsius vs Fahrenheit Scaling Trap & Standardisation (Slides 4–5)
   Shows why unstandardised Ridge changes predictions when units change,
   and why standardising x -> (x - μ)/σ makes both units identical!
   ══════════════════════════════════════════════════════════════════ */

const TEMP_C = [0, 5, 10, 15, 20, 25, 30];
const TEMP_Y = [10.4, 15.1, 20.3, 24.8, 30.2, 35.0, 39.7]; // roughly y = 10 + 1.0 * C

function fit1DRidgeUnpenalisedBias(xs: number[], ys: number[], lambda: number) {
  const n = xs.length;
  const xBar = xs.reduce((a, b) => a + b, 0) / n;
  const yBar = ys.reduce((a, b) => a + b, 0) / n;
  let sxx = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - xBar;
    sxx += dx * dx;
    sxy += dx * (ys[i] - yBar);
  }
  const w1 = sxy / (sxx + lambda);
  const w0 = yBar - w1 * xBar;
  return { w0, w1, xBar, yBar, sxx };
}

export function StandardisationDemo() {
  const [lambda, setLambda] = useState(400);
  const [standardised, setStandardised] = useState(false);

  const stats = useMemo(() => {
    const tempF = TEMP_C.map((c) => (c * 9) / 5 + 32);

    const std = (arr: number[]) => {
      const m = arr.reduce((a, b) => a + b, 0) / arr.length;
      const sd = Math.sqrt(arr.reduce((a, b) => a + (b - m) ** 2, 0) / arr.length);
      return { m, sd, z: arr.map((v) => (v - m) / sd) };
    };

    const sC = std(TEMP_C);
    const sF = std(tempF);

    const xC = standardised ? sC.z : TEMP_C;
    const xF = standardised ? sF.z : tempF;
    const lamUsed = standardised ? lambda / 100 : lambda;

    const fitC = fit1DRidgeUnpenalisedBias(xC, TEMP_Y, lamUsed);
    const fitF = fit1DRidgeUnpenalisedBias(xF, TEMP_Y, lamUsed);

    // Evaluate both models at 30°C (= 86°F)
    const testC = 30;
    const testF = 86;
    const predC = standardised
      ? fitC.w0 + fitC.w1 * ((testC - sC.m) / sC.sd)
      : fitC.w0 + fitC.w1 * testC;
    const predF = standardised
      ? fitF.w0 + fitF.w1 * ((testF - sF.m) / sF.sd)
      : fitF.w0 + fitF.w1 * testF;

    return {
      fitC,
      fitF,
      predC,
      predF,
      penC: lamUsed * fitC.w1 * fitC.w1,
      penF: lamUsed * fitF.w1 * fitF.w1,
      lamUsed,
    };
  }, [lambda, standardised]);

  const diff = Math.abs(stats.predC - stats.predF);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Scaling trap: Ridge on temperature in <MathFormula tex="^\circ\text{C}" /> vs.{' '}
          <MathFormula tex="^\circ\text{F}" />
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${!standardised ? 'active' : ''}`}
            onClick={() => setStandardised(false)}
          >
            Raw units (°C vs °F)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${standardised ? 'active' : ''}`}
            onClick={() => setStandardised(true)}
          >
            Standardised (x − μ)/σ
          </button>
        </div>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Penalty λ</span>
          <input
            type="range"
            min={0}
            max={1200}
            step={20}
            value={lambda}
            onChange={(e) => setLambda(Number(e.target.value))}
          />
          <span className="gn-slider-val">{stats.lamUsed.toFixed(1)}</span>
        </label>
      </div>

      <div className="gn-plots-grid" style={{ gap: '1rem' }}>
        <div className="gn-readout">
          <div className="gn-blue">
            <strong>Model trained on °C {standardised ? '(standardised)' : '(raw)'}</strong>
          </div>
          <div>
            Slope w₁ = <strong>{stats.fitC.w1.toFixed(3)}</strong> · Penalty λw₁² ={' '}
            <span className="gn-red">{stats.penC.toFixed(1)}</span>
          </div>
          <div>
            Prediction at 30 °C: <strong className="gn-green">ŷ = {stats.predC.toFixed(2)}</strong>
          </div>
        </div>

        <div className="gn-readout">
          <div className="gn-blue">
            <strong>Model trained on °F {standardised ? '(standardised)' : '(raw)'}</strong>
          </div>
          <div>
            Slope w₁′ = <strong>{stats.fitF.w1.toFixed(3)}</strong> · Penalty λ(w₁′)² ={' '}
            <span className="gn-red">{stats.penF.toFixed(1)}</span>
          </div>
          <div>
            Prediction at 86 °F (= 30 °C):{' '}
            <strong className={diff > 0.05 ? 'gn-red' : 'gn-green'}>ŷ = {stats.predF.toFixed(2)}</strong>
          </div>
        </div>
      </div>

      <div className="gn-readout">
        {standardised ? (
          <span className="gn-green">
            <strong>Exact match!</strong> Standardising maps both °C and °F to identical zero-mean,
            unit-variance numbers — both Ridge and LASSO give the exact same predictions regardless of units.
          </span>
        ) : (
          <span className="gn-red">
            <strong>Unit mismatch ({diff.toFixed(2)} apart)!</strong> Because °F is stretched by 9/5, its
            slope is 5/9 smaller so its ℓ₂ penalty is only 25/81 (&lt; 1/3) as large (and its ℓ₁ penalty is
            5/9 as large) — any weight penalty shrinks °C much harder than °F unless you standardise first!
          </span>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 2: Ridge (ℓ₂ Disk) vs LASSO (ℓ₁ Diamond) 2D Geometry (Slides 9 & 14)
   Interactive side-by-side contour plots + playable λ sweep!
   Shows WHY LASSO hits corners on the axes (exact zeros) while Ridge stays round!
   ══════════════════════════════════════════════════════════════════ */

// Positive-definite tilted quadratic bowl matching Slides 9 & 14:
//   OLS minimum at w_ols = (1.35, 1.75) with positive off-diagonal correlation
//   so the ellipses tilt diagonally and intersect the LASSO diamond corner at w_1 = 0!
const GEO_H: number[][] = [
  [3.2, -1.4],
  [-1.4, 3.0],
];
const GEO_W_OLS: [number, number] = [1.2, 1.85];
const GEO_C: [number, number] = [
  GEO_H[0][0] * GEO_W_OLS[0] + GEO_H[0][1] * GEO_W_OLS[1],
  GEO_H[1][0] * GEO_W_OLS[0] + GEO_H[1][1] * GEO_W_OLS[1],
];

function evalQuadLoss(w1: number, w2: number): number {
  const d1 = w1 - GEO_W_OLS[0];
  const d2 = w2 - GEO_W_OLS[1];
  return GEO_H[0][0] * d1 * d1 + 2 * GEO_H[0][1] * d1 * d2 + GEO_H[1][1] * d2 * d2;
}

/** Generate an SVG closed path for the ellipse (w - w_ols)^T H (w - w_ols) = level */
function ellipsePath(
  level: number,
  sx: (x: number) => number,
  sy: (y: number) => number
): string {
  // Eigen-decomposition of 2x2 symmetric H = [[a, b], [b, d]]
  const a = GEO_H[0][0];
  const b = GEO_H[0][1];
  const d = GEO_H[1][1];
  const tr = a + d;
  const det = a * d - b * b;
  const disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - det));
  const lam1 = tr / 2 + disc;
  const lam2 = tr / 2 - disc;

  // Eigenvector for lam1
  const v1x = b;
  const v1y = lam1 - a;
  const n1 = Math.hypot(v1x, v1y) || 1;
  const ux = v1x / n1;
  const uy = v1y / n1;
  const vx = -uy;
  const vy = ux;

  const r1 = Math.sqrt(level / lam1);
  const r2 = Math.sqrt(level / lam2);

  const segs: string[] = [];
  const N = 72;
  for (let i = 0; i <= N; i++) {
    const theta = (2 * Math.PI * i) / N;
    const ct = Math.cos(theta);
    const st = Math.sin(theta);
    const w1 = GEO_W_OLS[0] + r1 * ct * ux + r2 * st * vx;
    const w2 = GEO_W_OLS[1] + r1 * ct * uy + r2 * st * vy;
    segs.push(`${i === 0 ? 'M' : 'L'} ${sx(w1).toFixed(1)} ${sy(w2).toFixed(1)}`);
  }
  return segs.join(' ') + ' Z';
}

export function RidgeVsLassoGeometryLab() {
  // t in [0, 100]: 0 = huge penalty (λ → ∞, R = 0), 100 = no penalty (λ = 0, OLS)
  const [t, setT] = useState<number>(36);
  const [playing, setPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setT((prev) => {
        if (prev >= 100) {
          setPlaying(false);
          return 100;
        }
        return prev + 2;
      });
    }, 85);
    return () => window.clearInterval(id);
  }, [playing]);

  // Precompute complete smooth paths for both Ridge and LASSO across t = 0..100
  const pathSamples = useMemo(() => {
    const out: {
      t: number;
      lamRidge: number;
      lamLasso: number;
      wRidge: [number, number];
      wLasso: [number, number];
      rRidge: number;
      rLasso: number;
    }[] = [];
    for (let s = 0; s <= 100; s++) {
      // Map s in [0, 100] -> λ smoothly from high down to 0
      const lamRidge = s === 0 ? 1e6 : s === 100 ? 0 : Math.pow(10, 2.2 - (s / 100) * 4.2);
      const lamLasso = s === 0 ? 9.0 : s === 100 ? 0 : 7.8 * (1 - s / 100);

      const wr = solveRidgeGram(GEO_H, GEO_C, lamRidge);
      const wl = solveLassoGram(GEO_H, GEO_C, lamLasso, 120);
      const wRidge: [number, number] = [wr[0], wr[1]];
      const wLasso: [number, number] = [
        Math.abs(wl[0]) < 1e-4 ? 0 : wl[0],
        Math.abs(wl[1]) < 1e-4 ? 0 : wl[1],
      ];
      out.push({
        t: s,
        lamRidge,
        lamLasso,
        wRidge,
        wLasso,
        rRidge: wRidge[0] ** 2 + wRidge[1] ** 2,
        rLasso: Math.abs(wLasso[0]) + Math.abs(wLasso[1]),
      });
    }
    return out;
  }, []);

  const cur = pathSamples[Math.round(t)];

  const W = 320;
  const H = 300;
  const pad = 34;
  const minW = -1.6;
  const maxW = 2.8;
  const sx = (x: number) => pad + ((x - minW) / (maxW - minW)) * (W - 2 * pad);
  const sy = (y: number) => pad + ((maxW - y) / (maxW - minW)) * (H - 2 * pad);
  const scale = (W - 2 * pad) / (maxW - minW);

  const contourLevels = [0.25, 0.8, 1.8, 3.2, 5.2, 7.8, 11.2];
  const staticEllipses = useMemo(
    () => contourLevels.map((lvl) => ellipsePath(lvl, sx, sy)),
    []
  );

  const ridgeTraj = useMemo(
    () =>
      pathSamples
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.wRidge[0]).toFixed(1)} ${sy(p.wRidge[1]).toFixed(1)}`)
        .join(' '),
    [pathSamples]
  );

  const lassoTraj = useMemo(
    () =>
      pathSamples
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.wLasso[0]).toFixed(1)} ${sy(p.wLasso[1]).toFixed(1)}`)
        .join(' '),
    [pathSamples]
  );

  const renderContourPanel = (kind: 'ridge' | 'lasso') => {
    const isRidge = kind === 'ridge';
    const wStar = isRidge ? cur.wRidge : cur.wLasso;
    const R = isRidge ? cur.rRidge : cur.rLasso;
    const lam = isRidge ? cur.lamRidge : cur.lamLasso;
    const touchLevel = evalQuadLoss(wStar[0], wStar[1]);
    const touchEllipse = touchLevel > 0.01 ? ellipsePath(touchLevel, sx, sy) : '';

    const rRadiusPx = Math.sqrt(R) * scale;
    const diamondPts = `${sx(0)},${sy(R)} ${sx(R)},${sy(0)} ${sx(0)},${sy(-R)} ${sx(-R)},${sy(0)}`;
    const hasExactZero = !isRidge && (wStar[0] === 0 || wStar[1] === 0) && R > 0.01;

    return (
      <div className="gn-plot-col">
        <div className="gn-plot-heading">
          <h2>
            {isRidge ? 'Ridge (ℓ₂) · Circle w₁² + w₂² ≤ R' : 'LASSO (ℓ₁) · Diamond |w₁| + |w₂| ≤ R'}
          </h2>
        </div>
        <p className="gn-plot-sub">
          {isRidge ? (
            <>
              Smooth circular disk — tangent point sits off the axes, shrinking both weights{' '}
              <strong>without hitting 0</strong>.
            </>
          ) : (
            <>
              Sharp diamond corners on the axes — expanding ellipses hit a corner first, forcing{' '}
              <strong className="gn-green">w₁ = 0 exactly</strong>!
            </>
          )}
        </p>

        <div className="gn-plot-frame">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={isRidge ? 'Ridge L2 circular constraint geometry' : 'LASSO L1 diamond constraint geometry'}
          >
            <defs>
              <clipPath id={`ch6-geo-${kind}`}>
                <rect x={pad} y={pad} width={W - 2 * pad} height={H - 2 * pad} />
              </clipPath>
            </defs>

            {/* Grid & axes */}
            {[-1, 0, 1, 2].map((g) => (
              <g key={g}>
                <line
                  x1={sx(g)}
                  y1={pad}
                  x2={sx(g)}
                  y2={H - pad}
                  stroke={g === 0 ? 'var(--text-muted)' : 'var(--gn-rule)'}
                  strokeOpacity={g === 0 ? 0.6 : 1}
                  strokeDasharray={g === 0 ? undefined : '3 4'}
                />
                <line
                  x1={pad}
                  y1={sy(g)}
                  x2={W - pad}
                  y2={sy(g)}
                  stroke={g === 0 ? 'var(--text-muted)' : 'var(--gn-rule)'}
                  strokeOpacity={g === 0 ? 0.6 : 1}
                  strokeDasharray={g === 0 ? undefined : '3 4'}
                />
                <text x={sx(g)} y={H - 12} fontSize="10" fill="var(--text-muted)" textAnchor="middle">
                  {g}
                </text>
                <text x={pad - 8} y={sy(g) + 3.5} fontSize="10" fill="var(--text-muted)" textAnchor="end">
                  {g}
                </text>
              </g>
            ))}
            <text x={W - pad + 12} y={sy(0) + 4} fontSize="11" fill="var(--text-muted)">
              w₁
            </text>
            <text x={sx(0)} y={pad - 10} fontSize="11" fill="var(--text-muted)" textAnchor="middle">
              w₂
            </text>

            <g clipPath={`url(#ch6-geo-${kind})`}>
              {/* Background OLS elliptical loss contours */}
              {staticEllipses.map((d, idx) => (
                <path
                  key={idx}
                  d={d}
                  fill="none"
                  stroke="var(--gn-blue)"
                  strokeWidth="1"
                  strokeOpacity="0.32"
                />
              ))}

              {/* Active tangent OLS contour touching the constraint boundary */}
              {touchEllipse && (
                <path
                  d={touchEllipse}
                  fill="none"
                  stroke="var(--gn-blue)"
                  strokeWidth="1.9"
                  strokeOpacity="0.85"
                />
              )}

              {/* Constraint region: Circle (Ridge) or Diamond (LASSO) */}
              {isRidge ? (
                <circle
                  cx={sx(0)}
                  cy={sy(0)}
                  r={Math.max(0.5, rRadiusPx)}
                  fill="var(--gn-green)"
                  fillOpacity="0.14"
                  stroke="var(--gn-green)"
                  strokeWidth="2"
                  strokeDasharray="5 3"
                />
              ) : (
                <polygon
                  points={diamondPts}
                  fill="var(--gn-green)"
                  fillOpacity="0.16"
                  stroke="var(--gn-green)"
                  strokeWidth="2"
                  strokeDasharray="5 3"
                />
              )}

              {/* Solution trajectory path from (0,0) to w_OLS */}
              <path
                d={isRidge ? ridgeTraj : lassoTraj}
                fill="none"
                stroke="var(--gn-red)"
                strokeWidth="1.7"
                strokeOpacity="0.65"
              />

              {/* Unconstrained OLS solution */}
              <circle cx={sx(GEO_W_OLS[0])} cy={sy(GEO_W_OLS[1])} r="4.5" fill="var(--gn-blue)" />
              <text
                x={sx(GEO_W_OLS[0]) + 7}
                y={sy(GEO_W_OLS[1]) - 6}
                fontSize="10.5"
                fontWeight="700"
                fill="var(--gn-blue)"
              >
                w_OLS
              </text>

              {/* Current regularised optimum w* */}
              <circle
                cx={sx(wStar[0])}
                cy={sy(wStar[1])}
                r="6"
                fill="var(--gn-red)"
                stroke="var(--surface)"
                strokeWidth="2"
              />
              {hasExactZero && (
                <text
                  x={sx(wStar[0]) + 9}
                  y={sy(wStar[1]) + 4}
                  fontSize="10.5"
                  fontWeight="700"
                  fill="var(--gn-green)"
                >
                  Corner! w₁ = 0
                </text>
              )}
            </g>
          </svg>
        </div>

        <div className="gn-plot-eq-live" style={{ paddingTop: '0.2rem' }}>
          <span>
            w* = (
            <strong className={hasExactZero && wStar[0] === 0 ? 'gn-green' : undefined}>
              {wStar[0].toFixed(2)}
            </strong>
            ,{' '}
            <strong className={hasExactZero && wStar[1] === 0 ? 'gn-green' : undefined}>
              {wStar[1].toFixed(2)}
            </strong>
            )
          </span>
          <span className="gn-green">
            R = {R.toFixed(2)} · λ = {lam > 1000 ? '∞' : lam.toFixed(2)}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive 2D geometry: why LASSO creates exact zeros (Slides 9 &amp; 14)
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${playing ? 'active' : ''}`}
            onClick={() => {
              if (playing) {
                setPlaying(false);
              } else {
                setT(0);
                setPlaying(true);
              }
            }}
          >
            {playing ? '⏸ Pause' : '▶ Sweep λ: ∞ → 0'}
          </button>
          <button
            type="button"
            className={`gn-link-btn ${t === 0 ? 'active' : ''}`}
            onClick={() => {
              setPlaying(false);
              setT(0);
            }}
          >
            λ = ∞ (R=0)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${t === 36 ? 'active' : ''}`}
            onClick={() => {
              setPlaying(false);
              setT(36);
            }}
          >
            Corner hit (w₁=0)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${t === 100 ? 'active' : ''}`}
            onClick={() => {
              setPlaying(false);
              setT(100);
            }}
          >
            λ = 0 (OLS)
          </button>
        </div>
      </div>

      <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem', lineHeight: 1.55 }}>
        <div>
          <strong>How to read this graph (axes = candidate weights w₁, w₂, NOT data points):</strong>
        </div>
        <div>
          • <strong className="gn-blue">Blue dot (w_OLS) &amp; blue ovals</strong>: Plain OLS optimum
          and contours of equal training error (inner ovals = lower error, outer ovals = higher error).
        </div>
        <div>
          • <strong className="gn-green">Green dashed shape (budget R)</strong>: The <em>allowed zone</em>{' '}
          of weights — your model must stay inside this circle (Ridge) or diamond (LASSO).
        </div>
        <div>
          • <strong className="gn-red">Red dot (w*) &amp; red trail</strong>: Best allowed weights — the
          first point where an expanding blue oval touches the green shape.
        </div>
        <div>
          <strong>What we learn:</strong> LASSO&rsquo;s diamond has{' '}
          <strong className="gn-green">sharp corners right on the axes</strong>, so blue ovals often touch
          a corner first and force a weight to <strong>exact 0</strong> (deleting that feature). Ridge&rsquo;s
          round circle rarely touches an axis, so weights shrink but stay non-zero.
        </div>
      </div>

      <div className="gn-plots-grid">
        {renderContourPanel('ridge')}
        {renderContourPanel('lasso')}
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Budget R ↑</span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={t}
            onChange={(e) => {
              setPlaying(false);
              setT(Number(e.target.value));
            }}
          />
          <span className="gn-slider-val">{t === 0 ? 'λ=∞' : t === 100 ? 'λ=0' : `${t}%`}</span>
        </label>
      </div>

      <div className="gn-readout">
        {cur.wLasso[0] === 0 && cur.rLasso > 0.01 ? (
          <span className="gn-green">
            <strong>Look right now:</strong> The ellipse touches the LASSO diamond right at its top
            corner, giving <strong>w₁ = 0.00 (exact sparse zero!)</strong> while Ridge has{' '}
            <strong>w₁ = {cur.wRidge[0].toFixed(2)}</strong> (still non-zero).
          </span>
        ) : t === 0 ? (
          <span>
            At <strong>λ = ∞ (R = 0)</strong>, the constraint shrinks to a single point at the origin:
            both models output <strong>w = (0, 0)</strong> (maximum bias / underfitting).
          </span>
        ) : t === 100 ? (
          <span>
            At <strong>λ = 0 (large R)</strong>, the constraint contains <strong>w_OLS</strong> inside
            it, so the penalty becomes irrelevant and both models return plain OLS{' '}
            <strong>(1.20, 1.85)</strong>.
          </span>
        ) : (
          <span>
            As budget <strong>R grows</strong> (penalty <strong>λ shrinks</strong>), both optima move
            along the red trajectory from <strong>(0, 0)</strong> toward <strong>w_OLS</strong>.
          </span>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 3: Side-by-Side Ridge vs LASSO Regularisation Paths (Slides 10, 15, 16)
   6 standardised features (3 real signal, 3 pure noise) across -log10(λ)
   ══════════════════════════════════════════════════════════════════ */

const PATH_COLORS = ['#1d5bbf', '#15803d', '#0d9488', '#dc2626', '#d97706', '#7c3aed'];
const PATH_NAMES = ['w₁ (strong +)', 'w₂ (strong −)', 'w₃ (moderate)', 'w₄ (noise)', 'w₅ (noise)', 'w₆ (noise)'];

export function RegularisationPathsLab() {
  const [cursorIdx, setCursorIdx] = useState(14);

  const { negLogs, ridgePaths, lassoPaths } = useMemo(() => {
    const rng = mulberry32(611);
    const N = 80;
    const D = 6;
    const X: number[][] = Array.from({ length: N }, () =>
      Array.from({ length: D }, () => randn(rng))
    );
    // True weights: [4.2, -3.1, 1.6, 0, 0, 0]
    const y = X.map((row) => 4.2 * row[0] - 3.1 * row[1] + 1.6 * row[2] + randn(rng) * 1.1);

    const G: number[][] = Array.from({ length: D }, () => Array(D).fill(0));
    const c: number[] = Array(D).fill(0);
    for (let i = 0; i < N; i++) {
      for (let a = 0; a < D; a++) {
        c[a] += X[i][a] * y[i];
        for (let b = 0; b < D; b++) G[a][b] += X[i][a] * X[i][b];
      }
    }

    const nSteps = 32;
    const nl: number[] = [];
    const rP: number[][] = [];
    const lP: number[][] = [];
    for (let s = 0; s < nSteps; s++) {
      // -log10(λ) from -3.2 (huge λ) to +0.5 (tiny λ)
      const val = -3.2 + (3.7 * s) / (nSteps - 1);
      const lam = Math.pow(10, -val);
      nl.push(val);
      rP.push(solveRidgeGram(G, c, lam));
      lP.push(solveLassoGram(G, c, lam, 100));
    }
    return { negLogs: nl, ridgePaths: rP, lassoPaths: lP };
  }, []);

  const W = 330;
  const H = 220;
  const padL = 38;
  const padR = 14;
  const padT = 14;
  const padB = 30;
  const xMin = negLogs[0];
  const xMax = negLogs[negLogs.length - 1];
  const yMin = -4.0;
  const yMax = 5.0;

  const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const sy = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * (H - padT - padB);

  const curNegLog = negLogs[cursorIdx];
  const curLam = Math.pow(10, -curNegLog);
  const curRidge = ridgePaths[cursorIdx];
  const curLasso = lassoPaths[cursorIdx];
  const lassoExactZeros = curLasso.filter((v) => Math.abs(v) < 1e-4).length;

  const renderPathPlot = (kind: 'ridge' | 'lasso') => {
    const data = kind === 'ridge' ? ridgePaths : lassoPaths;
    return (
      <div className="gn-plot-col">
        <div className="gn-plot-heading">
          <h2>{kind === 'ridge' ? 'Ridge Path (ℓ₂)' : 'LASSO Path (ℓ₁ · Sparse)'}</h2>
        </div>
        <div className="gn-plot-frame">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${kind} regularisation path`}>
            {[-3, -2, -1, 0].map((gx) => (
              <g key={gx}>
                <line x1={sx(gx)} y1={padT} x2={sx(gx)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                <text x={sx(gx)} y={H - 10} fontSize="10" fill="var(--text-muted)" textAnchor="middle">
                  {gx}
                </text>
              </g>
            ))}
            {[-3, 0, 3].map((gy) => (
              <g key={gy}>
                <line
                  x1={padL}
                  y1={sy(gy)}
                  x2={W - padR}
                  y2={sy(gy)}
                  stroke={gy === 0 ? 'var(--text-muted)' : 'var(--gn-rule)'}
                  strokeDasharray={gy === 0 ? undefined : '3 4'}
                  strokeOpacity={gy === 0 ? 0.65 : 1}
                />
                <text x={padL - 7} y={sy(gy) + 3.5} fontSize="10" fill="var(--text-muted)" textAnchor="end">
                  {gy}
                </text>
              </g>
            ))}
            <text x={padL + 2} y={H - 1} fontSize="9.2" fill="var(--text-muted)" textAnchor="start">
              ← Huge λ (all 0)
            </text>
            <text x={W - padR} y={H - 1} fontSize="9.2" fill="var(--text-muted)" textAnchor="end">
              Small λ (OLS) →
            </text>
            <text x={padL + 4} y={padT + 10} fontSize="9.5" fill="var(--text-muted)">
              Weight value
            </text>

            {/* Cursor line */}
            <line
              x1={sx(curNegLog)}
              y1={padT}
              x2={sx(curNegLog)}
              y2={H - padB}
              stroke="var(--text)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              strokeOpacity="0.6"
            />

            {/* 6 weight trajectories */}
            {[0, 1, 2, 3, 4, 5].map((j) => {
              const d = data
                .map((row, s) => `${s === 0 ? 'M' : 'L'} ${sx(negLogs[s]).toFixed(1)} ${sy(row[j]).toFixed(1)}`)
                .join(' ');
              const isNoise = j >= 3;
              const endVal = data[data.length - 1][j];
              return (
                <g key={j}>
                  <path
                    d={d}
                    fill="none"
                    stroke={PATH_COLORS[j]}
                    strokeWidth={isNoise ? 1.5 : 2.2}
                    strokeDasharray={isNoise ? '4 2' : undefined}
                  />
                  <circle
                    cx={sx(curNegLog)}
                    cy={sy(data[cursorIdx][j])}
                    r="3.4"
                    fill={PATH_COLORS[j]}
                  />
                  {!isNoise && (
                    <text
                      x={W - padR - 2}
                      y={sy(endVal) - 4}
                      fontSize="9.5"
                      fontWeight="700"
                      fill={PATH_COLORS[j]}
                      textAnchor="end"
                    >
                      w{j + 1}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Comparing weight paths as <MathFormula tex="\lambda" /> decreases (Slides 10, 15, 16)
        </span>
        <span className="gn-formula-live">Solid = 3 true features · Dashed = 3 noise features</span>
      </div>

      <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem', lineHeight: 1.55 }}>
        <div>
          <strong>How to read this graph (6 features: 3 real + 3 random noise):</strong>
        </div>
        <div>
          • <strong>Left → Right (x-axis)</strong>: Penalty strength <MathFormula tex="\lambda" /> gets{' '}
          <em>weaker</em> as you move right (left = huge penalty crushing all weights to 0; right = plain OLS).
        </div>
        <div>
          • <strong>Each curve (y-axis)</strong>: The value of one weight <MathFormula tex="w_j" />.{' '}
          <strong>Solid lines</strong> (<MathFormula tex="w_1, w_2, w_3" />) are real features;{' '}
          <strong>dashed lines</strong> (<MathFormula tex="w_4, w_5, w_6" />) are pure noise (ideal value = 0).
        </div>
        <div>
          <strong>What we learn:</strong> In <strong>Ridge (left)</strong>, all 6 curves leave the zero
          line immediately together — noise features never turn fully off. In{' '}
          <strong className="gn-green">LASSO (right)</strong>, the 3 dashed noise lines stay{' '}
          <strong>completely flat at 0.00</strong> while the real features turn on one by one!
        </div>
      </div>

      <div className="gn-plots-grid">
        {renderPathPlot('ridge')}
        {renderPathPlot('lasso')}
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>−log₁₀(λ)</span>
          <input
            type="range"
            min={0}
            max={negLogs.length - 1}
            step={1}
            value={cursorIdx}
            onChange={(e) => setCursorIdx(Number(e.target.value))}
          />
          <span className="gn-slider-val">λ={curLam >= 10 ? curLam.toFixed(0) : curLam.toFixed(2)}</span>
        </label>
      </div>

      <div className="gn-readout">
        <div>
          At <strong>λ = {curLam >= 10 ? curLam.toFixed(0) : curLam.toFixed(2)}</strong>: Ridge has{' '}
          <span className="gn-blue"><strong>0 / 6</strong> exact zeros</span> (all 6 weights active) · LASSO has{' '}
          <span className="gn-green"><strong>{lassoExactZeros} / 6</strong> exact zeros</span> (automatic feature selection!).
        </div>
        <div style={{ fontSize: '0.76rem', marginTop: '0.2rem' }}>
          {PATH_NAMES.map((name, j) => (
            <span key={name} style={{ marginRight: '0.75rem', color: PATH_COLORS[j] }}>
              {name.split(' ')[0]}: R={curRidge[j].toFixed(2)}, L=<strong>{Math.abs(curLasso[j]) < 1e-4 ? '0.00' : curLasso[j].toFixed(2)}</strong>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 4: Back to the Overfitting Experiment (Slide 17!)
   y_i = x_{i,1} + N(0, 0.2²), 1 real feature + pure noise features.
   Compare OLS vs Ridge vs LASSO on Train/Test MSE & learned weights!
   ══════════════════════════════════════════════════════════════════ */

type RegMethod = 'ols' | 'ridge' | 'lasso';

const RESCUE_N = 55;
const RESCUE_TEST_N = 140;
const RESCUE_KS = [1, 3, 6, 10, 15, 20, 26, 32, 38, 44, 50];

interface RescuePoint {
  k: number;
  olsTr: number;
  olsTe: number;
  ridgeTr: number;
  ridgeTe: number;
  lassoTr: number;
  lassoTe: number;
  wOls: number[];
  wRidge: number[];
  wLasso: number[];
}

export function OverfitRescueLab() {
  const [method, setMethod] = useState<RegMethod>('lasso');

  const steps = useMemo<RescuePoint[]>(() => {
    const rng = mulberry32(617);
    const maxD = RESCUE_KS[RESCUE_KS.length - 1];
    const Xtr = Array.from({ length: RESCUE_N }, () =>
      Array.from({ length: maxD }, () => randn(rng))
    );
    const ytr = Xtr.map((row) => row[0] + randn(rng) * 0.2);

    const Xte = Array.from({ length: RESCUE_TEST_N }, () =>
      Array.from({ length: maxD }, () => randn(rng))
    );
    const yte = Xte.map((row) => row[0] + randn(rng) * 0.2);

    const mse = (X: number[][], y: number[], w: number[], k: number) => {
      let s = 0;
      for (let i = 0; i < X.length; i++) {
        let p = 0;
        for (let j = 0; j < k; j++) p += w[j] * X[i][j];
        const d = p - y[i];
        s += d * d;
      }
      return s / X.length;
    };

    return RESCUE_KS.map((k) => {
      const G: number[][] = Array.from({ length: k }, () => Array(k).fill(0));
      const c: number[] = Array(k).fill(0);
      for (let i = 0; i < RESCUE_N; i++) {
        const row = Xtr[i];
        const yi = ytr[i];
        for (let a = 0; a < k; a++) {
          c[a] += row[a] * yi;
          for (let b = a; b < k; b++) G[a][b] += row[a] * row[b];
        }
      }
      for (let a = 0; a < k; a++) for (let b = 0; b < a; b++) G[a][b] = G[b][a];

      const wOls = solveRidgeGram(G, c, 1e-9);
      const wRidge = solveRidgeGram(G, c, 12.0);
      const wLasso = solveLassoGram(G, c, 9.0, 90);

      const pad15 = (arr: number[]) =>
        Array.from({ length: 16 }, (_, j) => (j < arr.length ? arr[j] : 0));

      return {
        k,
        olsTr: mse(Xtr, ytr, wOls, k),
        olsTe: mse(Xte, yte, wOls, k),
        ridgeTr: mse(Xtr, ytr, wRidge, k),
        ridgeTe: mse(Xte, yte, wRidge, k),
        lassoTr: mse(Xtr, ytr, wLasso, k),
        lassoTe: mse(Xte, yte, wLasso, k),
        wOls: pad15(wOls),
        wRidge: pad15(wRidge),
        wLasso: pad15(wLasso),
      };
    });
  }, []);

  const W = 330;
  const H = 220;
  const padL = 42;
  const padR = 14;
  const padT = 14;
  const padB = 28;
  const kMax = RESCUE_KS[RESCUE_KS.length - 1];
  const mseMax = 0.14;

  const sx = (k: number) => padL + (k / kMax) * (W - padL - padR);
  const syM = (e: number) =>
    padT + ((mseMax - Math.min(mseMax, e)) / mseMax) * (H - padT - padB);
  const syW = (v: number) =>
    padT + ((1.2 - Math.max(-0.35, Math.min(1.2, v))) / 1.55) * (H - padT - padB);

  const mkMsePath = (get: (s: RescuePoint) => number) =>
    steps.map((s, i) => `${i === 0 ? 'M' : 'L'} ${sx(s.k).toFixed(1)} ${syM(get(s)).toFixed(1)}`).join(' ');

  const getW = (s: RescuePoint) =>
    method === 'ols' ? s.wOls : method === 'ridge' ? s.wRidge : s.wLasso;

  const w1Path = steps
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${sx(s.k).toFixed(1)} ${syW(getW(s)[0]).toFixed(1)}`)
    .join(' ');

  const last = steps[steps.length - 1];

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Slide 17 live: rescuing the noise-fitting experiment (<MathFormula tex="y_i = x_{i,1} + \mathcal{N}(0, 0.2^2)" />)
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${method === 'ols' ? 'active' : ''}`}
            onClick={() => setMethod('ols')}
          >
            No regularisation (OLS)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${method === 'ridge' ? 'active' : ''}`}
            onClick={() => setMethod('ridge')}
          >
            Ridge (ℓ₂)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${method === 'lasso' ? 'active' : ''}`}
            onClick={() => setMethod('lasso')}
          >
            LASSO (ℓ₁)
          </button>
        </div>
      </div>

      <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem', lineHeight: 1.55 }}>
        <div>
          <strong>How to read these two graphs (1 real feature + up to 49 pure-noise features):</strong>
        </div>
        <div>
          • <strong>x-axis on both plots</strong>: Total number of features <MathFormula tex="k" /> fed
          into the model (from <MathFormula tex="k=1" /> up to <MathFormula tex="k=50" /> — only{' '}
          <MathFormula tex="x_1" /> actually determines <MathFormula tex="y" />!).
        </div>
        <div>
          • <strong>Left graph (Test Error — lower is better)</strong>: Compares unseen test MSE of{' '}
          <span className="gn-red">OLS</span>, <span className="gn-blue">Ridge</span>, and{' '}
          <span className="gn-green">LASSO</span>. The gray line at <code>0.04</code> is the best
          possible error (<MathFormula tex="\sigma^2 = 0.2^2" />).
        </div>
        <div>
          • <strong>Right graph (Weights inside the method you selected above)</strong>:{' '}
          <span className="gn-blue">Bold blue line</span> = true feature weight <MathFormula tex="w_1" />{' '}
          (ideal = <code>1.0</code>); <span className="gn-red">thin red lines</span> = useless noise
          weights (ideal = <code>0.0</code>).
        </div>
        <div>
          <strong>What we learn:</strong> Click <strong>OLS → Ridge → LASSO</strong> and watch the right
          graph: OLS lets red noise weights explode; Ridge squeezes them into a small fuzzy band (slightly
          shrinking <MathFormula tex="w_1" />); <strong className="gn-green">LASSO wipes every red noise weight to exact 0</strong>{' '}
          and keeps test error flat near <code>0.04</code>!
        </div>
      </div>

      <div className="gn-plots-grid">
        {/* Left: Test Error comparison across OLS, Ridge, LASSO */}
        <div className="gn-plot-col">
          <div className="gn-plot-heading">
            <h2>Test MSE vs. # Features Used</h2>
          </div>
          <p className="gn-plot-sub">
            <span className="gn-red">OLS explodes</span>, <span className="gn-blue">Ridge dampens it</span>, and{' '}
            <span className="gn-green">LASSO stays flat</span> near optimal <MathFormula tex="\sigma^2=0.04" />!
          </p>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Test MSE comparison OLS vs Ridge vs LASSO">
              <defs>
                <clipPath id="ch6-res-l">
                  <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
                </clipPath>
              </defs>
              {[0, 15, 30, 50].map((gx) => (
                <g key={gx}>
                  <line x1={sx(gx)} y1={padT} x2={sx(gx)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                  <text x={sx(gx)} y={H - 11} fontSize="10" fill="var(--text-muted)" textAnchor="middle">
                    {gx}
                  </text>
                </g>
              ))}
              {[0, 0.04, 0.08, 0.12].map((gy) => (
                <g key={gy}>
                  <line
                    x1={padL}
                    y1={syM(gy)}
                    x2={W - padR}
                    y2={syM(gy)}
                    stroke={gy === 0.04 ? 'var(--text-muted)' : 'var(--gn-rule)'}
                    strokeDasharray="3 4"
                    strokeOpacity={gy === 0.04 ? 0.65 : 1}
                  />
                  <text x={padL - 6} y={syM(gy) + 3.5} fontSize="10" fill="var(--text-muted)" textAnchor="end">
                    {gy.toFixed(2)}
                  </text>
                </g>
              ))}
              <text x={(padL + W - padR) / 2} y={H - 1} fontSize="9.5" fill="var(--text-muted)" textAnchor="middle">
                # features k (1 real + k−1 noise)
              </text>
              <g clipPath="url(#ch6-res-l)">
                <path
                  d={mkMsePath((s) => s.olsTe)}
                  fill="none"
                  stroke="var(--gn-red)"
                  strokeWidth={method === 'ols' ? 2.6 : 1.5}
                  strokeDasharray="4 3"
                  strokeOpacity={method === 'ols' ? 1 : 0.45}
                />
                <path
                  d={mkMsePath((s) => s.ridgeTe)}
                  fill="none"
                  stroke="var(--gn-blue)"
                  strokeWidth={method === 'ridge' ? 2.6 : 1.5}
                  strokeOpacity={method === 'ridge' ? 1 : 0.45}
                />
                <path
                  d={mkMsePath((s) => s.lassoTe)}
                  fill="none"
                  stroke="var(--gn-green)"
                  strokeWidth={method === 'lasso' ? 2.8 : 1.6}
                  strokeOpacity={method === 'lasso' ? 1 : 0.5}
                />
              </g>
              {/* Compact in-plot legend */}
              <g transform={`translate(${W - 96}, ${padT + 6})`}>
                <rect x="0" y="0" width="76" height="46" rx="5" fill="var(--surface)" stroke="var(--gn-rule)" />
                <line x1="7" y1="12" x2="21" y2="12" stroke="var(--gn-red)" strokeWidth="2.2" strokeDasharray="3 2" />
                <text x="26" y="15" fontSize="9.5" fill="var(--text)">OLS</text>
                <line x1="7" y1="24" x2="21" y2="24" stroke="var(--gn-blue)" strokeWidth="2.2" />
                <text x="26" y="27" fontSize="9.5" fill="var(--text)">Ridge</text>
                <line x1="7" y1="36" x2="21" y2="36" stroke="var(--gn-green)" strokeWidth="2.4" />
                <text x="26" y="39" fontSize="9.5" fill="var(--text)">LASSO</text>
              </g>
            </svg>
          </div>
        </div>

        {/* Right: Weights for the selected method */}
        <div className="gn-plot-col">
          <div className="gn-plot-heading">
            <h2>
              Weights ({method === 'ols' ? 'OLS' : method === 'ridge' ? 'Ridge' : 'LASSO'})
            </h2>
          </div>
          <p className="gn-plot-sub">
            {method === 'ols'
              ? 'Noise weights fan out wildly and drag w₁ down.'
              : method === 'ridge'
                ? 'Noise weights are shrunk into a tight band, but still non-zero.'
                : 'LASSO zeroes out the noise features completely and locks onto w₁!'}
          </p>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Learned weights under selected regularisation">
              <defs>
                <clipPath id="ch6-res-r">
                  <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
                </clipPath>
              </defs>
              {[0, 15, 30, 50].map((gx) => (
                <g key={gx}>
                  <line x1={sx(gx)} y1={padT} x2={sx(gx)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                  <text x={sx(gx)} y={H - 11} fontSize="10" fill="var(--text-muted)" textAnchor="middle">
                    {gx}
                  </text>
                </g>
              ))}
              {[-0.2, 0, 0.5, 1.0].map((gy) => (
                <g key={gy}>
                  <line
                    x1={padL}
                    y1={syW(gy)}
                    x2={W - padR}
                    y2={syW(gy)}
                    stroke={gy === 0 ? 'var(--text-muted)' : 'var(--gn-rule)'}
                    strokeDasharray={gy === 0 ? undefined : '3 4'}
                    strokeOpacity={gy === 0 ? 0.6 : 1}
                  />
                  <text x={padL - 6} y={syW(gy) + 3.5} fontSize="10" fill="var(--text-muted)" textAnchor="end">
                    {gy.toFixed(1)}
                  </text>
                </g>
              ))}
              <text x={(padL + W - padR) / 2} y={H - 1} fontSize="9.5" fill="var(--text-muted)" textAnchor="middle">
                # features k used
              </text>
              <g clipPath="url(#ch6-res-r)">
                {Array.from({ length: 15 }, (_, idx) => {
                  const j = idx + 1;
                  const d = steps
                    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${sx(s.k).toFixed(1)} ${syW(getW(s)[j]).toFixed(1)}`)
                    .join(' ');
                  return (
                    <path
                      key={j}
                      d={d}
                      fill="none"
                      stroke="var(--gn-red)"
                      strokeWidth="1.1"
                      strokeOpacity="0.45"
                    />
                  );
                })}
                <path d={w1Path} fill="none" stroke="var(--gn-blue)" strokeWidth="2.6" />
              </g>
              {/* Compact in-plot legend */}
              <g transform={`translate(${W - 134}, ${padT + 42})`}>
                <rect x="0" y="0" width="114" height="34" rx="5" fill="var(--surface)" stroke="var(--gn-rule)" />
                <line x1="7" y1="12" x2="21" y2="12" stroke="var(--gn-blue)" strokeWidth="2.5" />
                <text x="26" y="15" fontSize="9.5" fill="var(--text)">w₁ (real = 1.0)</text>
                <line x1="7" y1="25" x2="21" y2="25" stroke="var(--gn-red)" strokeWidth="1.4" />
                <text x="26" y="28" fontSize="9.5" fill="var(--text)">noise (ideal = 0)</text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      <div className="gn-readout">
        At <strong>k = {last.k}</strong> features (1 signal + {last.k - 1} noise):{' '}
        <span className="gn-red">OLS Test MSE = {last.olsTe.toFixed(3)}</span> ·{' '}
        <span className="gn-blue">Ridge Test MSE = {last.ridgeTe.toFixed(3)}</span> ·{' '}
        <span className="gn-green">LASSO Test MSE = {last.lassoTe.toFixed(3)}</span> (noise floor ≈ 0.040).
      </div>
    </div>
  );
}
