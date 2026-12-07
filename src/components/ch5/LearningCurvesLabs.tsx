import { useMemo, useState } from 'react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   Shared linear algebra & deterministic PRNG helpers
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

function fitPoly(xs: number[], ys: number[], deg: number, xMid: number, xHalf: number, ridge = 1e-9): number[] {
  const n = xs.length;
  const d = deg + 1;
  const XtX: number[][] = Array.from({ length: d }, () => Array(d).fill(0));
  const Xty: number[] = Array(d).fill(0);

  for (let i = 0; i < n; i++) {
    const u = (xs[i] - xMid) / xHalf;
    const row = new Array<number>(d);
    row[0] = 1;
    for (let k = 1; k < d; k++) row[k] = row[k - 1] * u;
    const yi = ys[i];
    for (let a = 0; a < d; a++) {
      Xty[a] += row[a] * yi;
      for (let b = a; b < d; b++) {
        XtX[a][b] += row[a] * row[b];
      }
    }
  }
  for (let a = 0; a < d; a++) {
    for (let b = 0; b < a; b++) XtX[a][b] = XtX[b][a];
    XtX[a][a] += a > 0 ? ridge : 1e-12;
  }
  return solveLinearSystem(XtX, Xty);
}

function evalPoly(w: number[], x: number, xMid: number, xHalf: number): number {
  const u = (x - xMid) / xHalf;
  let pow = 1;
  let sum = 0;
  for (let k = 0; k < w.length; k++) {
    sum += w[k] * pow;
    pow *= u;
  }
  return sum;
}

/* ══════════════════════════════════════════════════════════════════
   LAB 1: Bias-Variance Tradeoff & Model Averaging (Example 5.3, Figs. 5.1–5.4)
   Sample 14 noisy points from a quadratic 5 times:
   - Left: Linear model (High Bias) → all 5 lines consistently wrong;
     averaging them is STILL wrong!
   - Right: Degree-7 polynomial (High Variance) → 5 wild curves;
     averaging them cancels noise & tracks the true quadratic (ensembles)!
   ══════════════════════════════════════════════════════════════════ */

const BV_TRUE = (x: number) => 1.6 - 0.55 * x + 0.22 * x * x;
const BV_XMIN = 0;
const BV_XMAX = 6;
const BV_XMID = 3;
const BV_XHALF = 3;
const SAMPLE_COLORS = ['#2563eb', '#b45309', '#7c3aed', '#0d9488', '#db2777'];

interface SampleRun {
  xs: number[];
  ys: number[];
  wLin: number[];
  wPoly: number[];
}

function generateBvSamples(seedBase: number, count = 5): SampleRun[] {
  const runs: SampleRun[] = [];
  for (let s = 0; s < count; s++) {
    const rng = mulberry32(seedBase + s * 97);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i < 14; i++) {
      const base = 0.25 + (5.5 * i) / 13;
      const x = Math.max(0.1, Math.min(5.9, base + (rng() - 0.5) * 0.35));
      const y = BV_TRUE(x) + randn(rng) * 0.55;
      xs.push(x);
      ys.push(y);
    }
    const wLin = fitPoly(xs, ys, 1, BV_XMID, BV_XHALF, 1e-10);
    const wPoly = fitPoly(xs, ys, 7, BV_XMID, BV_XHALF, 1e-8);
    runs.push({ xs, ys, wLin, wPoly });
  }
  return runs;
}

export function BiasVarianceEnsembleLab() {
  const [seedBase, setSeedBase] = useState(503);
  // 'all' shows all 5 curves overlaid + average; 0..4 highlights a single sampled dataset
  const [activeRun, setActiveRun] = useState<'all' | number>('all');
  const [showAvg, setShowAvg] = useState(true);
  const [showTrue, setShowTrue] = useState(true);

  const runs = useMemo(() => generateBvSamples(seedBase, 5), [seedBase]);

  // Compute empirical Bias² and Variance on an interior evaluation grid [0.5, 5.5]
  const stats = useMemo(() => {
    const gridN = 60;
    const evalType = (getW: (r: SampleRun) => number[]) => {
      let biasSq = 0;
      let variance = 0;
      for (let g = 0; g <= gridN; g++) {
        const x = 0.5 + (5.0 * g) / gridN;
        const preds = runs.map((r) => evalPoly(getW(r), x, BV_XMID, BV_XHALF));
        const meanPred = preds.reduce((a, b) => a + b, 0) / preds.length;
        const truth = BV_TRUE(x);
        biasSq += (meanPred - truth) ** 2;
        variance += preds.reduce((a, p) => a + (p - meanPred) ** 2, 0) / preds.length;
      }
      biasSq /= gridN + 1;
      variance /= gridN + 1;
      return { biasSq, variance, total: biasSq + variance };
    };
    return {
      lin: evalType((r) => r.wLin),
      poly: evalType((r) => r.wPoly),
    };
  }, [runs]);

  const W = 330;
  const H = 225;
  const padL = 34;
  const padR = 14;
  const padT = 14;
  const padB = 28;
  const yMin = -0.5;
  const yMax = 7.5;

  const sx = (x: number) => padL + ((x - BV_XMIN) / (BV_XMAX - BV_XMIN)) * (W - padL - padR);
  const sy = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * (H - padT - padB);

  const buildPath = (fn: (x: number) => number) => {
    const segs: string[] = [];
    let drawing = false;
    for (let i = 0; i <= 140; i++) {
      const x = BV_XMIN + ((BV_XMAX - BV_XMIN) * i) / 140;
      const y = fn(x);
      if (!Number.isFinite(y) || y < yMin - 2 || y > yMax + 2) {
        drawing = false;
        continue;
      }
      segs.push(`${drawing ? 'L' : 'M'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
      drawing = true;
    }
    return segs.join(' ');
  };

  const truePath = useMemo(() => buildPath(BV_TRUE), []);

  const linAvgPath = useMemo(
    () =>
      buildPath(
        (x) =>
          runs.reduce((s, r) => s + evalPoly(r.wLin, x, BV_XMID, BV_XHALF), 0) /
          runs.length
      ),
    [runs]
  );

  const polyAvgPath = useMemo(
    () =>
      buildPath(
        (x) =>
          runs.reduce((s, r) => s + evalPoly(r.wPoly, x, BV_XMID, BV_XHALF), 0) /
          runs.length
      ),
    [runs]
  );

  const renderPanel = (kind: 'lin' | 'poly') => {
    const isLin = kind === 'lin';
    const m = isLin ? stats.lin : stats.poly;
    const avgPath = isLin ? linAvgPath : polyAvgPath;

    return (
      <div className="gn-plot-col">
        <div className="gn-plot-heading">
          <h2>{isLin ? 'Linear Model · High Bias' : 'Degree-7 Polynomial · High Variance'}</h2>
        </div>
        <p className="gn-plot-sub">
          {isLin ? (
            <>
              All 5 lines look nearly identical — <span className="gn-red">consistently wrong</span>.
              Averaging them does <strong>not</strong> fix the bend.
            </>
          ) : (
            <>
              Each sample produces a <span className="gn-red">wildly different</span> curve.
              <span className="gn-green"> Averaging them</span> cancels noise and tracks the truth!
            </>
          )}
        </p>

        <div className="gn-plot-frame">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={isLin ? 'High bias linear models across 5 samples' : 'High variance degree-7 models across 5 samples'}
          >
            <defs>
              <clipPath id={`ch5-bv-clip-${kind}`}>
                <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
              </clipPath>
            </defs>

            {[0, 2, 4, 6].map((gx) => (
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
            {[0, 2, 4, 6].map((gy) => (
              <g key={gy}>
                <line
                  x1={padL}
                  y1={sy(gy)}
                  x2={W - padR}
                  y2={sy(gy)}
                  stroke="var(--gn-rule)"
                  strokeDasharray="3 4"
                />
                <text x={padL - 7} y={sy(gy) + 3.5} fontSize="10.5" fill="var(--text-muted)" textAnchor="end">
                  {gy}
                </text>
              </g>
            ))}

            <g clipPath={`url(#ch5-bv-clip-${kind})`}>
              {/* Individual fitted models */}
              {runs.map((r, idx) => {
                if (activeRun !== 'all' && activeRun !== idx) return null;
                const d = buildPath((x) =>
                  evalPoly(isLin ? r.wLin : r.wPoly, x, BV_XMID, BV_XHALF)
                );
                return (
                  <g key={idx}>
                    <path
                      d={d}
                      fill="none"
                      stroke={SAMPLE_COLORS[idx]}
                      strokeWidth={activeRun === 'all' ? 1.35 : 2.3}
                      strokeOpacity={activeRun === 'all' ? 0.52 : 0.95}
                    />
                    {r.xs.map((px, j) => (
                      <circle
                        key={j}
                        cx={sx(px)}
                        cy={sy(r.ys[j])}
                        r={activeRun === 'all' ? 2.1 : 3.5}
                        fill={SAMPLE_COLORS[idx]}
                        fillOpacity={activeRun === 'all' ? 0.45 : 0.9}
                      />
                    ))}
                  </g>
                );
              })}

              {/* True quadratic function */}
              {showTrue && (
                <path
                  d={truePath}
                  fill="none"
                  stroke="var(--gn-red)"
                  strokeWidth="2.1"
                  strokeDasharray="5 4"
                />
              )}

              {/* Ensemble average of the 5 models */}
              {showAvg && activeRun === 'all' && (
                <path d={avgPath} fill="none" stroke="var(--gn-green)" strokeWidth="2.9" />
              )}
            </g>
          </svg>
        </div>

        <div className="gn-plot-eq-live" style={{ paddingTop: '0.2rem' }}>
          <span className={m.biasSq > 0.12 ? 'gn-red' : 'gn-green'}>
            Bias² = {m.biasSq.toFixed(3)}
          </span>
          <span className={m.variance > 0.12 ? 'gn-red' : 'gn-blue'}>
            Variance = {m.variance.toFixed(3)}
          </span>
          <span>Sum = {m.total.toFixed(3)}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          5 repeated samples of 14 noisy points (Example 5.3)
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${activeRun === 'all' ? 'active' : ''}`}
            onClick={() => setActiveRun('all')}
          >
            All 5 + Average
          </button>
          {[0, 1, 2, 3, 4].map((idx) => (
            <button
              key={idx}
              type="button"
              className={`gn-link-btn ${activeRun === idx ? 'active' : ''}`}
              onClick={() => setActiveRun(idx)}
            >
              S{idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="gn-action-row">
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${showAvg ? 'active' : ''}`}
            onClick={() => setShowAvg((s) => !s)}
          >
            {showAvg ? 'Hide model average (green)' : 'Show model average (green)'}
          </button>
          <button
            type="button"
            className={`gn-link-btn ${showTrue ? 'active' : ''}`}
            onClick={() => setShowTrue((s) => !s)}
          >
            {showTrue ? 'Hide true curve (red dashed)' : 'Show true curve (red dashed)'}
          </button>
        </div>
        <button
          type="button"
          className="gn-link-btn"
          onClick={() => setSeedBase((s) => s + 13)}
        >
          Draw 5 fresh datasets
        </button>
      </div>

      <div className="gn-plots-grid">
        {renderPanel('lin')}
        {renderPanel('poly')}
      </div>

      <div className="gn-readout">
        <span className="gn-green">
          <strong>Ensemble insight:</strong>
        </span>{' '}
        Averaging multiple high-variance models (like decision trees in a <strong>Random Forest</strong>)
        slashes variance and recovers the true signal — whereas averaging high-bias models still leaves the
        same bias untouched.
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 2: Interactive Learning Curves Diagnostic (Sec. 5.2, Fig. 5.5)
   Real train/test MSE curves vs. % of training data used:
   - High Bias (Underfit): curves meet early at HIGH error → more data useless!
   - Good Fit: curves meet early at LOW error → well-balanced!
   - High Variance (Overfit): large persistent gap → more data helps!
   ══════════════════════════════════════════════════════════════════ */

type LcMode = 'underfit' | 'good' | 'overfit';

interface LcPoint {
  pct: number;
  trainMse: number;
  testMse: number;
}

const LC_TRUE = (x: number) => Math.sin(1.0 * x) + 0.28 * x * x - 0.9;

function computeLearningCurve(mode: LcMode): LcPoint[] {
  const deg = mode === 'underfit' ? 1 : mode === 'good' ? 4 : 11;
  const ridge = mode === 'overfit' ? 1e-11 : 1e-8;
  const pcts = [6, 10, 15, 20, 28, 36, 45, 55, 65, 75, 85, 95, 100];
  const totalTrain = 160;
  const totalTest = 140;
  const trials = 14;

  const accTrain = pcts.map(() => 0);
  const accTest = pcts.map(() => 0);

  for (let t = 0; t < trials; t++) {
    const rng = mulberry32(911 + t * 53);
    const trX: number[] = [];
    const trY: number[] = [];
    for (let i = 0; i < totalTrain; i++) {
      const x = -3 + 6 * rng();
      trX.push(x);
      trY.push(LC_TRUE(x) + randn(rng) * 0.42);
    }
    const teX: number[] = [];
    const teY: number[] = [];
    for (let i = 0; i < totalTest; i++) {
      const x = -3 + 6 * rng();
      teX.push(x);
      teY.push(LC_TRUE(x) + randn(rng) * 0.42);
    }

    pcts.forEach((pct, idx) => {
      const nSub = Math.max(deg + 2, Math.round((pct / 100) * totalTrain));
      // For the classic overfitting look (Fig 5.5b) where nSub <= deg+1 gives ~0 train error:
      const actualN = mode === 'overfit' ? Math.max(8, Math.round((pct / 100) * 65)) : nSub;
      const subX = trX.slice(0, actualN);
      const subY = trY.slice(0, actualN);
      const w = fitPoly(subX, subY, deg, 0, 3, ridge);

      let trErr = 0;
      for (let i = 0; i < actualN; i++) {
        const d = evalPoly(w, subX[i], 0, 3) - subY[i];
        trErr += d * d;
      }
      trErr /= actualN;

      let teErr = 0;
      for (let i = 0; i < totalTest; i++) {
        const d = evalPoly(w, teX[i], 0, 3) - teY[i];
        teErr += Math.min(25, d * d);
      }
      teErr /= totalTest;

      accTrain[idx] += trErr;
      accTest[idx] += teErr;
    });
  }

  return pcts.map((pct, i) => ({
    pct,
    trainMse: accTrain[i] / trials,
    testMse: accTest[i] / trials,
  }));
}

export function LearningCurveDiagnosticLab() {
  const [mode, setMode] = useState<LcMode>('overfit');
  const [cursorIdx, setCursorIdx] = useState<number>(8); // 65%

  const curves = useMemo(
    () => ({
      underfit: computeLearningCurve('underfit'),
      good: computeLearningCurve('good'),
      overfit: computeLearningCurve('overfit'),
    }),
    []
  );

  const pts = curves[mode];
  const cur = pts[Math.min(cursorIdx, pts.length - 1)];

  const W = 540;
  const H = 250;
  const padL = 46;
  const padR = 18;
  const padT = 16;
  const padB = 34;
  const yMax = 1.6;

  const sx = (pct: number) => padL + (pct / 100) * (W - padL - padR);
  const sy = (err: number) =>
    padT + ((yMax - Math.min(yMax, err)) / yMax) * (H - padT - padB);

  const makeCurve = (getter: (p: LcPoint) => number) =>
    pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.pct).toFixed(1)} ${sy(getter(p)).toFixed(1)}`)
      .join(' ');

  const trainPath = makeCurve((p) => p.trainMse);
  const testPath = makeCurve((p) => p.testMse);

  const endPt = pts[pts.length - 1];
  const diagnosis =
    mode === 'underfit'
      ? {
          badgeClass: 'gn-red',
          verdict: 'High Bias (Underfitting) — More data is NOT useful',
          why: `Train and test errors meet early and plateau together at a high error (~${endPt.testMse.toFixed(2)}). Adding 10× more data will not lower either curve.`,
          action: 'Increase model capacity: add features, higher-degree polynomial basis, or narrower RBF kernels.',
        }
      : mode === 'good'
        ? {
            badgeClass: 'gn-green',
            verdict: 'Well-Balanced Fit — Low error & tiny gap',
            why: `Train and test errors converge quickly to the low noise floor (~${endPt.testMse.toFixed(2)}). The model captures the signal and generalises cleanly.`,
            action: 'Keep this complexity — extra data gives only minor refinement.',
          }
        : {
            badgeClass: 'gn-red',
            verdict: 'High Variance (Overfitting) — More data WOULD be useful',
            why: 'Train error starts near 0 and slowly climbs while test error stays much higher with a visible gap. In the limit N → ∞ the two curves meet.',
            action: 'Collect more training data, simplify the model (fewer features / wider kernel), or add regularisation (Ch. 6).',
          };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">Diagnose a model from its learning curves (MSE vs. data size)</span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${mode === 'underfit' ? 'active' : ''}`}
            onClick={() => setMode('underfit')}
          >
            High Bias (Underfit)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${mode === 'good' ? 'active' : ''}`}
            onClick={() => setMode('good')}
          >
            Good Fit
          </button>
          <button
            type="button"
            className={`gn-link-btn ${mode === 'overfit' ? 'active' : ''}`}
            onClick={() => setMode('overfit')}
          >
            High Variance (Overfit)
          </button>
        </div>
      </div>

      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Learning curves showing train error vs test error">
          <defs>
            <clipPath id="ch5-lc-clip">
              <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
            </clipPath>
          </defs>

          {[0, 20, 40, 60, 80, 100].map((gx) => (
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
                {gx}%
              </text>
            </g>
          ))}
          {[0, 0.4, 0.8, 1.2, 1.6].map((gy) => (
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
                {gy.toFixed(1)}
              </text>
            </g>
          ))}

          <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--text-muted)" />
          <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--text-muted)" />

          <g clipPath="url(#ch5-lc-clip)">
            {/* Shaded generalisation gap at cursor */}
            <line
              x1={sx(cur.pct)}
              y1={sy(cur.trainMse)}
              x2={sx(cur.pct)}
              y2={sy(cur.testMse)}
              stroke="var(--gn-red)"
              strokeWidth="3"
              strokeOpacity="0.35"
            />
            <line
              x1={sx(cur.pct)}
              y1={padT}
              x2={sx(cur.pct)}
              y2={H - padB}
              stroke="var(--text-muted)"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            {/* Train error (blue) & Test error (red or green) */}
            <path d={trainPath} fill="none" stroke="var(--gn-blue)" strokeWidth="2.5" />
            <path
              d={testPath}
              fill="none"
              stroke={mode === 'good' ? 'var(--gn-green)' : 'var(--gn-red)'}
              strokeWidth="2.5"
            />

            <circle cx={sx(cur.pct)} cy={sy(cur.trainMse)} r="4.5" fill="var(--gn-blue)" />
            <circle
              cx={sx(cur.pct)}
              cy={sy(cur.testMse)}
              r="4.5"
              fill={mode === 'good' ? 'var(--gn-green)' : 'var(--gn-red)'}
            />
          </g>

          {/* Clean in-plot legend */}
          <g transform={`translate(${W - 148}, ${padT + 10})`}>
            <rect
              x="0"
              y="0"
              width="124"
              height="40"
              rx="6"
              fill="var(--surface)"
              stroke="var(--gn-rule)"
            />
            <line x1="10" y1="14" x2="28" y2="14" stroke="var(--gn-blue)" strokeWidth="2.5" />
            <text x="34" y="18" fontSize="11" fill="var(--text)">
              Train Error
            </text>
            <line
              x1="10"
              y1="29"
              x2="28"
              y2="29"
              stroke={mode === 'good' ? 'var(--gn-green)' : 'var(--gn-red)'}
              strokeWidth="2.5"
            />
            <text x="34" y="33" fontSize="11" fill="var(--text)">
              Test Error
            </text>
          </g>
        </svg>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Data used</span>
          <input
            type="range"
            min={0}
            max={pts.length - 1}
            step={1}
            value={cursorIdx}
            onChange={(e) => setCursorIdx(Number(e.target.value))}
          />
          <span className="gn-slider-val">{cur.pct}%</span>
        </label>
      </div>

      <div className="gn-readout">
        <div className={diagnosis.badgeClass}>
          <strong>{diagnosis.verdict}</strong>
        </div>
        <div>
          At <strong>{cur.pct}%</strong> training data: <span className="gn-blue">Train MSE = {cur.trainMse.toFixed(3)}</span>{' '}
          · <span className={mode === 'good' ? 'gn-green' : 'gn-red'}>Test MSE = {cur.testMse.toFixed(3)}</span>{' '}
          · Gap = <strong>{Math.max(0, cur.testMse - cur.trainMse).toFixed(3)}</strong>
        </div>
        <div>{diagnosis.why}</div>
        <div>
          <strong>Fix:</strong> {diagnosis.action}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 3: Fitting Noise Simulator (Example 5.4, Fig. 5.6)
   N = 60 points, D = 56 features X_ij ~ N(0,1), y_i = x_{i,1} + N(0, σ²).
   ONLY feature 1 is real; features 2..56 are pure noise!
   Shows:
   - Left: Train MSE → 0 while Test MSE climbs & explodes as k → N
   - Right: w₁ stays near 1 at small k, then degrades as noise weights fan out
   ══════════════════════════════════════════════════════════════════ */

interface NoiseStep {
  k: number;
  trainMse: number;
  testMse: number;
  w1: number;
  noiseWeights: number[]; // first 16 noise weights for crisp plotting
  maxNoiseAbs: number;
}

const NOISE_N = 60;
const NOISE_TEST_N = 120;
const NOISE_KS = [1, 2, 4, 6, 8, 10, 14, 18, 22, 26, 30, 34, 38, 42, 46, 50, 53, 56];

function simulateFittingNoise(sigma: number, seed: number): NoiseStep[] {
  const rng = mulberry32(seed);
  const maxD = NOISE_KS[NOISE_KS.length - 1];

  const Xtr: number[][] = Array.from({ length: NOISE_N }, () =>
    Array.from({ length: maxD }, () => randn(rng))
  );
  const ytr: number[] = Xtr.map((row) => row[0] + randn(rng) * sigma);

  const Xte: number[][] = Array.from({ length: NOISE_TEST_N }, () =>
    Array.from({ length: maxD }, () => randn(rng))
  );
  const yte: number[] = Xte.map((row) => row[0] + randn(rng) * sigma);

  const steps: NoiseStep[] = [];
  for (const k of NOISE_KS) {
    // Fit linear model without intercept (zero-mean N(0,1) features, matching Ex. 5.4)
    const XtX: number[][] = Array.from({ length: k }, () => Array(k).fill(0));
    const Xty: number[] = Array(k).fill(0);
    for (let i = 0; i < NOISE_N; i++) {
      const row = Xtr[i];
      const yi = ytr[i];
      for (let a = 0; a < k; a++) {
        Xty[a] += row[a] * yi;
        for (let b = a; b < k; b++) {
          XtX[a][b] += row[a] * row[b];
        }
      }
    }
    for (let a = 0; a < k; a++) {
      for (let b = 0; b < a; b++) XtX[a][b] = XtX[b][a];
      XtX[a][a] += 1e-10;
    }
    const w = solveLinearSystem(XtX, Xty);

    let trErr = 0;
    for (let i = 0; i < NOISE_N; i++) {
      let pred = 0;
      for (let j = 0; j < k; j++) pred += w[j] * Xtr[i][j];
      const d = pred - ytr[i];
      trErr += d * d;
    }
    trErr /= NOISE_N;

    let teErr = 0;
    for (let i = 0; i < NOISE_TEST_N; i++) {
      let pred = 0;
      for (let j = 0; j < k; j++) pred += w[j] * Xte[i][j];
      const d = pred - yte[i];
      teErr += d * d;
    }
    teErr /= NOISE_TEST_N;

    let maxNoise = 0;
    const noiseWeights: number[] = [];
    for (let j = 1; j < 17; j++) {
      const val = j < k ? w[j] : 0;
      noiseWeights.push(val);
    }
    for (let j = 1; j < k; j++) {
      if (Math.abs(w[j]) > maxNoise) maxNoise = Math.abs(w[j]);
    }

    steps.push({
      k,
      trainMse: trErr,
      testMse: teErr,
      w1: w[0],
      noiseWeights,
      maxNoiseAbs: maxNoise,
    });
  }
  return steps;
}

export function FittingNoiseLab() {
  const [sigma, setSigma] = useState(0.2);
  const [seed, setSeed] = useState(541);
  const [stepIdx, setStepIdx] = useState(14); // k = 46

  const steps = useMemo(() => simulateFittingNoise(sigma, seed), [sigma, seed]);
  const cur = steps[Math.min(stepIdx, steps.length - 1)];

  const W = 330;
  const H = 220;
  const padL = 42;
  const padR = 14;
  const padT = 14;
  const padB = 28;
  const kMax = NOISE_KS[NOISE_KS.length - 1];

  // Left plot: MSE
  const mseMax = Math.max(0.14, sigma * sigma * 4.5);
  const sx = (k: number) => padL + (k / kMax) * (W - padL - padR);
  const syMse = (e: number) =>
    padT + ((mseMax - Math.min(mseMax, e)) / mseMax) * (H - padT - padB);

  const trPath = steps
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${sx(s.k).toFixed(1)} ${syMse(s.trainMse).toFixed(1)}`)
    .join(' ');
  const tePath = steps
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${sx(s.k).toFixed(1)} ${syMse(s.testMse).toFixed(1)}`)
    .join(' ');

  // Right plot: weights w_j in [-0.5, 1.3]
  const wMin = -0.5;
  const wMax = 1.3;
  const syW = (v: number) =>
    padT + ((wMax - Math.max(wMin, Math.min(wMax, v))) / (wMax - wMin)) * (H - padT - padB);

  const w1Path = steps
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${sx(s.k).toFixed(1)} ${syW(s.w1).toFixed(1)}`)
    .join(' ');

  const noisePaths = useMemo(() => {
    const out: string[] = [];
    for (let j = 0; j < 16; j++) {
      const segs = steps.map(
        (s, i) =>
          `${i === 0 ? 'M' : 'L'} ${sx(s.k).toFixed(1)} ${syW(s.noiseWeights[j]).toFixed(1)}`
      );
      out.push(segs.join(' '));
    }
    return out;
  }, [steps]);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Example 5.4 live: <MathFormula tex="y_i = x_{i,1} + \mathcal{N}(0,\sigma^2)" /> (<MathFormula tex={`N=${NOISE_N}`} />, only feature 1 is real!)
        </span>
        <div className="gn-btn-row">
          {[0.1, 0.2, 0.4].map((sv) => (
            <button
              key={sv}
              type="button"
              className={`gn-link-btn ${sigma === sv ? 'active' : ''}`}
              onClick={() => setSigma(sv)}
            >
              σ = {sv}
            </button>
          ))}
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => setSeed((s) => s + 19)}
          >
            Resample X
          </button>
        </div>
      </div>

      <div className="gn-plots-grid">
        {/* Left: Train vs Test MSE as features increase */}
        <div className="gn-plot-col">
          <div className="gn-plot-heading">
            <h2>Train vs. Test Error as Features Grow</h2>
          </div>
          <p className="gn-plot-sub">
            Adding pure noise features pushes <span className="gn-blue">Train MSE → 0</span> while{' '}
            <span className="gn-red">Test MSE climbs</span>.
          </p>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Train and test error vs number of features">
              <defs>
                <clipPath id="ch5-noise-l">
                  <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
                </clipPath>
              </defs>
              {[0, 15, 30, 45, 56].map((gx) => (
                <g key={gx}>
                  <line x1={sx(gx)} y1={padT} x2={sx(gx)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                  <text x={sx(gx)} y={H - 10} fontSize="10.5" fill="var(--text-muted)" textAnchor="middle">
                    {gx}
                  </text>
                </g>
              ))}
              {[0, mseMax / 2, mseMax].map((gy, idx) => (
                <g key={idx}>
                  <line x1={padL} y1={syMse(gy)} x2={W - padR} y2={syMse(gy)} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                  <text x={padL - 6} y={syMse(gy) + 3.5} fontSize="10" fill="var(--text-muted)" textAnchor="end">
                    {gy.toFixed(2)}
                  </text>
                </g>
              ))}
              <g clipPath="url(#ch5-noise-l)">
                <line x1={sx(cur.k)} y1={padT} x2={sx(cur.k)} y2={H - padB} stroke="var(--text-muted)" strokeDasharray="3 3" />
                <path d={trPath} fill="none" stroke="var(--gn-blue)" strokeWidth="2.3" />
                <path d={tePath} fill="none" stroke="var(--gn-red)" strokeWidth="2.3" strokeDasharray="4 3" />
                <circle cx={sx(cur.k)} cy={syMse(cur.trainMse)} r="4" fill="var(--gn-blue)" />
                <circle cx={sx(cur.k)} cy={syMse(cur.testMse)} r="4" fill="var(--gn-red)" />
              </g>
            </svg>
          </div>
        </div>

        {/* Right: Parameter weights w_1 (signal) vs w_2..k (noise) */}
        <div className="gn-plot-col">
          <div className="gn-plot-heading">
            <h2>Learned Weights <MathFormula tex="w_1" /> vs. Noise Weights</h2>
          </div>
          <p className="gn-plot-sub">
            True weight <span className="gn-blue">w₁ ≈ 1</span> gets drowned out as{' '}
            <span className="gn-red">irrelevant weights</span> fan out to memorise noise.
          </p>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Learned weights vs number of features">
              <defs>
                <clipPath id="ch5-noise-r">
                  <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
                </clipPath>
              </defs>
              {[0, 15, 30, 45, 56].map((gx) => (
                <g key={gx}>
                  <line x1={sx(gx)} y1={padT} x2={sx(gx)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                  <text x={sx(gx)} y={H - 10} fontSize="10.5" fill="var(--text-muted)" textAnchor="middle">
                    {gx}
                  </text>
                </g>
              ))}
              {[-0.4, 0, 0.5, 1.0].map((gy) => (
                <g key={gy}>
                  <line
                    x1={padL}
                    y1={syW(gy)}
                    x2={W - padR}
                    y2={syW(gy)}
                    stroke={gy === 0 ? 'var(--text-muted)' : 'var(--gn-rule)'}
                    strokeDasharray={gy === 0 ? undefined : '3 4'}
                    strokeOpacity={gy === 0 ? 0.55 : 1}
                  />
                  <text x={padL - 6} y={syW(gy) + 3.5} fontSize="10" fill="var(--text-muted)" textAnchor="end">
                    {gy.toFixed(1)}
                  </text>
                </g>
              ))}
              <g clipPath="url(#ch5-noise-r)">
                <line x1={sx(cur.k)} y1={padT} x2={sx(cur.k)} y2={H - padB} stroke="var(--text-muted)" strokeDasharray="3 3" />
                {noisePaths.map((d, j) => (
                  <path
                    key={j}
                    d={d}
                    fill="none"
                    stroke="var(--gn-red)"
                    strokeWidth="1"
                    strokeOpacity="0.4"
                  />
                ))}
                <path d={w1Path} fill="none" stroke="var(--gn-blue)" strokeWidth="2.6" />
                <circle cx={sx(cur.k)} cy={syW(cur.w1)} r="4" fill="var(--gn-blue)" />
              </g>
            </svg>
          </div>
        </div>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Features k</span>
          <input
            type="range"
            min={0}
            max={steps.length - 1}
            step={1}
            value={stepIdx}
            onChange={(e) => setStepIdx(Number(e.target.value))}
          />
          <span className="gn-slider-val">
            {cur.k} / {NOISE_N}
          </span>
        </label>
      </div>

      <div className="gn-readout">
        Using <strong>k = {cur.k}</strong> features (1 real + {cur.k - 1} pure noise):{' '}
        <span className="gn-blue">Train MSE = {cur.trainMse.toFixed(4)}</span> ·{' '}
        <span className="gn-red">Test MSE = {cur.testMse.toFixed(4)}</span> · True weight{' '}
        <span className="gn-blue">w₁ = {cur.w1.toFixed(3)}</span> · Largest noise weight{' '}
        <span className="gn-red">max|w_noise| = {cur.maxNoiseAbs.toFixed(3)}</span>
      </div>
    </div>
  );
}
