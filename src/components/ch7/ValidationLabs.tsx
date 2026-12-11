import { useEffect, useMemo, useState } from 'react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   Shared linear algebra & deterministic dataset helpers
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
      for (let j = col; j <= n; j++) M[r][j] -= factor * M[col][j];
    }
  }
  return M.map((row) => (Number.isFinite(row[n]) ? row[n] : 0));
}

function fitRidgeWithUnpenalisedBias(X: number[][], y: number[], lambda: number): number[] {
  const n = X.length;
  const d = X[0].length;
  const XtX: number[][] = Array.from({ length: d }, () => Array(d).fill(0));
  const Xty: number[] = Array(d).fill(0);
  for (let i = 0; i < n; i++) {
    const row = X[i];
    const yi = y[i];
    for (let a = 0; a < d; a++) {
      Xty[a] += row[a] * yi;
      for (let b = a; b < d; b++) XtX[a][b] += row[a] * row[b];
    }
  }
  for (let a = 0; a < d; a++) {
    for (let b = 0; b < a; b++) XtX[a][b] = XtX[b][a];
    // Never penalise bias w_0 (index 0); tiny 1e-12 jitter for numerical safety
    XtX[a][a] += a === 0 ? 1e-12 : lambda;
  }
  return solveLinearSystem(XtX, Xty);
}

/* ══════════════════════════════════════════════════════════════════
   LAB 1: Validation Split & U-Shaped Validation Curve (Slides 2–3)
   Side-by-side:
     Left:  U-shaped Train MSE vs Validation MSE over log10(λ)
     Right: The ACTUAL fitted model curve at the chosen λ on Train vs Val points!
   ══════════════════════════════════════════════════════════════════ */

interface Pt {
  x: number;
  y: number;
}

const VAL_TRUE = (x: number) => Math.sin(1.25 * x) + 0.25 * x;
const LAM_EXPS = [-6, -5, -4, -3, -2, -1, 0, 1, 2];
const RBF_M = 16;
const RBF_MUS = Array.from({ length: RBF_M }, (_, i) => -2.8 + (5.6 * i) / (RBF_M - 1));

function rbfRow(x: number, gamma = 2.6): number[] {
  return [1, ...RBF_MUS.map((mu) => Math.exp(-gamma * (x - mu) * (x - mu)))];
}

function evalRow(w: number[], row: number[]): number {
  let s = 0;
  for (let i = 0; i < w.length; i++) s += w[i] * row[i];
  return s;
}

export function ValidationUCurveLab() {
  const [lamIdx, setLamIdx] = useState<number>(5); // 10^-1 (bottom of U)
  const [retrained, setRetrained] = useState<boolean>(false);

  const { trainPts, valPts, results, bestIdx } = useMemo(() => {
    const rng = mulberry32(707);
    const allPts: Pt[] = [];
    for (let i = 0; i < 20; i++) {
      const base = -2.7 + (5.4 * i) / 19;
      const x = Math.max(-2.9, Math.min(2.9, base + (rng() - 0.5) * 0.22));
      const y = VAL_TRUE(x) + randn(rng) * 0.36;
      allPts.push({ x, y });
    }
    // 80% Train (16 pts), 20% Validation (4 pts spread evenly across range)
    const valIndices = new Set([3, 8, 12, 16]);
    const tr: Pt[] = [];
    const va: Pt[] = [];
    allPts.forEach((p, idx) => (valIndices.has(idx) ? va.push(p) : tr.push(p)));

    const Xtr = tr.map((p) => rbfRow(p.x));
    const ytr = tr.map((p) => p.y);
    const Xva = va.map((p) => rbfRow(p.x));
    const yva = va.map((p) => p.y);
    const Xall = allPts.map((p) => rbfRow(p.x));
    const yall = allPts.map((p) => p.y);

    const res = LAM_EXPS.map((exp) => {
      const lam = Math.pow(10, exp);
      const w = fitRidgeWithUnpenalisedBias(Xtr, ytr, lam);
      const wAll = fitRidgeWithUnpenalisedBias(Xall, yall, lam);

      const trMse =
        tr.reduce((s, _, i) => s + (evalRow(w, Xtr[i]) - ytr[i]) ** 2, 0) / tr.length;
      const vaMse =
        va.reduce((s, _, i) => s + (evalRow(w, Xva[i]) - yva[i]) ** 2, 0) / va.length;

      return { exp, lam, w, wAll, trMse, vaMse };
    });

    let bIdx = 0;
    for (let i = 1; i < res.length; i++) {
      if (res[i].vaMse < res[bIdx].vaMse) bIdx = i;
    }

    return { trainPts: tr, valPts: va, results: res, bestIdx: bIdx };
  }, []);

  const cur = results[lamIdx];
  const activeW = retrained ? cur.wAll : cur.w;

  // Left plot (U-curve)
  const W = 330;
  const H = 225;
  const padL = 40;
  const padR = 14;
  const padT = 16;
  const padB = 30;
  const eMin = LAM_EXPS[0];
  const eMax = LAM_EXPS[LAM_EXPS.length - 1];
  const maxErr = Math.min(
    1.0,
    Math.max(0.75, ...results.map((r) => Math.min(1.0, Math.max(r.trMse, r.vaMse))))
  );

  const sxE = (exp: number) => padL + ((exp - eMin) / (eMax - eMin)) * (W - padL - padR);
  const syE = (err: number) =>
    padT + ((maxErr - Math.min(maxErr, err)) / maxErr) * (H - padT - padB);

  const trCurve = results
    .map((r, i) => `${i === 0 ? 'M' : 'L'} ${sxE(r.exp).toFixed(1)} ${syE(r.trMse).toFixed(1)}`)
    .join(' ');
  const vaCurve = results
    .map((r, i) => `${i === 0 ? 'M' : 'L'} ${sxE(r.exp).toFixed(1)} ${syE(r.vaMse).toFixed(1)}`)
    .join(' ');

  // Right plot (Fitted curve at current λ)
  const xMin = -3.1;
  const xMax = 3.1;
  const yMin = -2.2;
  const yMax = 2.2;
  const sxF = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const syF = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * (H - padT - padB);

  const fitPath = useMemo(() => {
    const segs: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const x = xMin + ((xMax - xMin) * i) / 140;
      const y = Math.max(yMin - 0.5, Math.min(yMax + 0.5, evalRow(activeW, rbfRow(x))));
      segs.push(`${i === 0 ? 'M' : 'L'} ${sxF(x).toFixed(1)} ${syF(y).toFixed(1)}`);
    }
    return segs.join(' ');
  }, [activeW]);

  const truePath = useMemo(() => {
    const segs: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const x = xMin + ((xMax - xMin) * i) / 100;
      segs.push(`${i === 0 ? 'M' : 'L'} ${sxF(x).toFixed(1)} ${syF(VAL_TRUE(x)).toFixed(1)}`);
    }
    return segs.join(' ');
  }, []);

  const regime =
    lamIdx < bestIdx - 1
      ? {
          cls: 'gn-red',
          tag: 'Left of U → Overfitting',
          msg: 'Tiny λ gives very low training error (curve chases every blue training point), but high validation error on unseen orange squares!',
        }
      : lamIdx > bestIdx + 1
        ? {
            cls: 'gn-red',
            tag: 'Right of U → Underfitting',
            msg: 'Huge λ flattens the model too much — BOTH training error and validation error shoot up!',
          }
        : {
            cls: 'gn-green',
            tag: 'Bottom of U → Sweet Spot λ*',
            msg: `Lowest validation error occurs at λ = 10^(${results[bestIdx].exp}). Once chosen, retrain on Training + Validation (100%) using λ*!`,
          };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          U-shaped validation curve &amp; live model fit (Slides 2–3)
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${lamIdx === bestIdx ? 'active' : ''}`}
            onClick={() => {
              setRetrained(false);
              setLamIdx(bestIdx);
            }}
          >
            Jump to best λ* (10^{results[bestIdx].exp})
          </button>
          <button
            type="button"
            className={`gn-link-btn ${retrained ? 'active' : ''}`}
            onClick={() => setRetrained((r) => !r)}
          >
            {retrained ? 'Final model: Train+Val (100%)' : 'Step 4: Retrain on Train+Val'}
          </button>
        </div>
      </div>

      {/* Plain-English reading guide */}
      <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem', lineHeight: 1.55 }}>
        <div>
          <strong>How to read these two graphs:</strong>
        </div>
        <div>
          • <strong>Left graph (U-curve)</strong>: x-axis sweeps penalty <MathFormula tex="\lambda" /> from
          tiny (left) to huge (right). <span className="gn-blue">Blue = Training MSE</span> (always grows
          left → right); <span className="gn-green">Green = Validation MSE</span> (forms a{' '}
          <strong>U-shape</strong>).
        </div>
        <div>
          • <strong>Right graph (What the model actually draws at your selected λ)</strong>:{' '}
          <span className="gn-blue">Blue dots</span> = 80% training data;{' '}
          <strong style={{ color: '#d97706' }}>orange squares</strong> = 20% validation data (hidden
          during training).
        </div>
        <div>
          <strong>What we learn:</strong> Never pick <MathFormula tex="\lambda" /> by training error (it
          always picks the leftmost overfitting point!). Pick <MathFormula tex="\lambda^*" /> at the{' '}
          <strong className="gn-green">bottom of the validation U</strong>, then retrain once on{' '}
          <strong>Train + Validation</strong>.
        </div>
      </div>

      <div className="gn-plots-grid">
        {/* Left: U-shaped Training vs Validation Error */}
        <div className="gn-plot-col">
          <div className="gn-plot-heading">
            <h2>Training vs. Validation Error (U-Curve)</h2>
          </div>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Training and validation error vs log10 lambda">
              <defs>
                <clipPath id="ch7-u-clip">
                  <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
                </clipPath>
              </defs>
              {[-6, -4, -2, 0, 2].map((gx) => (
                <g key={gx}>
                  <line x1={sxE(gx)} y1={padT} x2={sxE(gx)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                  <text x={sxE(gx)} y={H - 11} fontSize="10" fill="var(--text-muted)" textAnchor="middle">
                    10^{gx}
                  </text>
                </g>
              ))}
              {[0, maxErr / 2, maxErr].map((gy, i) => (
                <g key={i}>
                  <line x1={padL} y1={syE(gy)} x2={W - padR} y2={syE(gy)} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                  <text x={padL - 6} y={syE(gy) + 3.5} fontSize="10" fill="var(--text-muted)" textAnchor="end">
                    {gy.toFixed(1)}
                  </text>
                </g>
              ))}
              <text x={padL + 2} y={H - 1} fontSize="9.2" fill="var(--gn-red)">
                ← Overfit
              </text>
              <text x={W - padR} y={H - 1} fontSize="9.2" fill="var(--gn-red)" textAnchor="end">
                Underfit →
              </text>

              <g clipPath="url(#ch7-u-clip)">
                {/* Highlight best λ* vertical marker */}
                <line
                  x1={sxE(results[bestIdx].exp)}
                  y1={padT}
                  x2={sxE(results[bestIdx].exp)}
                  y2={H - padB}
                  stroke="var(--gn-green)"
                  strokeWidth="1.4"
                  strokeDasharray="3 3"
                  strokeOpacity="0.65"
                />
                {/* Current λ vertical cursor */}
                <line
                  x1={sxE(cur.exp)}
                  y1={padT}
                  x2={sxE(cur.exp)}
                  y2={H - padB}
                  stroke="var(--text)"
                  strokeWidth="1.5"
                />

                <path d={trCurve} fill="none" stroke="var(--gn-blue)" strokeWidth="2.3" />
                <path d={vaCurve} fill="none" stroke="var(--gn-green)" strokeWidth="2.5" />

                <circle cx={sxE(cur.exp)} cy={syE(cur.trMse)} r="4.5" fill="var(--gn-blue)" />
                <circle cx={sxE(cur.exp)} cy={syE(cur.vaMse)} r="5" fill="var(--gn-green)" stroke="var(--surface)" strokeWidth="1.5" />
              </g>

              {/* In-plot legend */}
              <g transform={`translate(${padL + 8}, ${padT + 6})`}>
                <rect x="0" y="0" width="96" height="34" rx="5" fill="var(--surface)" stroke="var(--gn-rule)" />
                <line x1="7" y1="12" x2="21" y2="12" stroke="var(--gn-blue)" strokeWidth="2.3" />
                <text x="26" y="15" fontSize="9.5" fill="var(--text)">Train MSE</text>
                <line x1="7" y1="25" x2="21" y2="25" stroke="var(--gn-green)" strokeWidth="2.4" />
                <text x="26" y="28" fontSize="9.5" fill="var(--text)">Val MSE</text>
              </g>
            </svg>
          </div>
        </div>

        {/* Right: Actual model curve at chosen λ */}
        <div className="gn-plot-col">
          <div className="gn-plot-heading">
            <h2>
              Model Fit at <MathFormula tex={`\\lambda = 10^{${cur.exp}}`} />
            </h2>
          </div>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Model fit on training and validation points">
              <defs>
                <clipPath id="ch7-fit-clip">
                  <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
                </clipPath>
              </defs>
              {[-2, 0, 2].map((gx) => (
                <g key={gx}>
                  <line x1={sxF(gx)} y1={padT} x2={sxF(gx)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                  <text x={sxF(gx)} y={H - 11} fontSize="10" fill="var(--text-muted)" textAnchor="middle">
                    {gx}
                  </text>
                </g>
              ))}
              {[-2, 0, 2].map((gy) => (
                <g key={gy}>
                  <line x1={padL} y1={syF(gy)} x2={W - padR} y2={syF(gy)} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                  <text x={padL - 6} y={syF(gy) + 3.5} fontSize="10" fill="var(--text-muted)" textAnchor="end">
                    {gy}
                  </text>
                </g>
              ))}
              <g clipPath="url(#ch7-fit-clip)">
                {/* True curve dashed */}
                <path d={truePath} fill="none" stroke="var(--text-muted)" strokeWidth="1.4" strokeDasharray="4 4" />

                {/* Validation residuals */}
                {!retrained &&
                  valPts.map((p, i) => (
                    <line
                      key={`vr-${i}`}
                      x1={sxF(p.x)}
                      y1={syF(p.y)}
                      x2={sxF(p.x)}
                      y2={syF(Math.max(yMin, Math.min(yMax, evalRow(activeW, rbfRow(p.x)))))}
                      stroke="var(--gn-red)"
                      strokeWidth="1.8"
                    />
                  ))}

                {/* Fitted curve */}
                <path
                  d={fitPath}
                  fill="none"
                  stroke={lamIdx === bestIdx ? 'var(--gn-green)' : 'var(--gn-red)'}
                  strokeWidth="2.5"
                />

                {/* Training points (blue circles) */}
                {trainPts.map((p, i) => (
                  <circle key={`tr-${i}`} cx={sxF(p.x)} cy={syF(p.y)} r="3.8" fill="var(--gn-blue)" />
                ))}
                {/* Validation points (orange squares) */}
                {valPts.map((p, i) => (
                  <rect
                    key={`va-${i}`}
                    x={sxF(p.x) - 4}
                    y={syF(p.y) - 4}
                    width="8"
                    height="8"
                    rx="1.5"
                    fill="#d97706"
                    stroke="var(--surface)"
                    strokeWidth="1.3"
                  />
                ))}
              </g>
            </svg>
          </div>
        </div>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Pick λ</span>
          <input
            type="range"
            min={0}
            max={LAM_EXPS.length - 1}
            step={1}
            value={lamIdx}
            onChange={(e) => {
              setRetrained(false);
              setLamIdx(Number(e.target.value));
            }}
          />
          <span className="gn-slider-val">10^{cur.exp}</span>
        </label>
      </div>

      {/* Clickable Slide 2 style error table */}
      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '0.8rem',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <thead>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)', color: 'var(--text-muted)' }}>
              <th style={{ textAlign: 'left', padding: '0.3rem 0.45rem' }}>λ</th>
              <th style={{ textAlign: 'left', padding: '0.3rem 0.45rem' }} className="gn-blue">
                Training MSE
              </th>
              <th style={{ textAlign: 'left', padding: '0.3rem 0.45rem' }} className="gn-green">
                Validation MSE
              </th>
              <th style={{ textAlign: 'left', padding: '0.3rem 0.45rem' }}>Regime</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, idx) => {
              const isSel = idx === lamIdx;
              const isBest = idx === bestIdx;
              return (
                <tr
                  key={r.exp}
                  onClick={() => {
                    setRetrained(false);
                    setLamIdx(idx);
                  }}
                  style={{
                    borderBottom: '1px solid var(--gn-rule)',
                    cursor: 'pointer',
                    background: isSel
                      ? 'var(--gn-blue-soft)'
                      : isBest
                        ? 'var(--gn-green-soft)'
                        : undefined,
                    fontWeight: isSel || isBest ? 700 : 400,
                  }}
                >
                  <td style={{ padding: '0.26rem 0.45rem' }}>10^{r.exp}</td>
                  <td style={{ padding: '0.26rem 0.45rem' }} className="gn-blue">
                    {r.trMse.toFixed(4)}
                  </td>
                  <td
                    style={{ padding: '0.26rem 0.45rem' }}
                    className={isBest ? 'gn-green' : r.vaMse > 0.45 ? 'gn-red' : undefined}
                  >
                    {r.vaMse.toFixed(4)} {isBest ? '← lowest!' : ''}
                  </td>
                  <td style={{ padding: '0.26rem 0.45rem', fontFamily: 'inherit' }}>
                    {isBest
                      ? 'Best λ*'
                      : idx < bestIdx
                        ? 'Overfitting (too small)'
                        : 'Underfitting (too large)'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="gn-readout">
        <div className={regime.cls}>
          <strong>{regime.tag}</strong> — {regime.msg}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 2: Animated K-Fold Cross-Validation & LOOCV (Slide 5)
   Shows K = 3, 5, 10, or N (LOOCV) with sliding red validation fold
   and live averaged CV error across all K runs!
   ══════════════════════════════════════════════════════════════════ */

export function KFoldAnimatorLab() {
  const N_POINTS = 10;
  const [kFolds, setKFolds] = useState<number>(5);
  const [activeRun, setActiveRun] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);

  useEffect(() => {
    setActiveRun(0);
    setPlaying(false);
  }, [kFolds]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setActiveRun((prev) => {
        if (prev >= kFolds - 1) {
          setPlaying(false);
          return kFolds - 1;
        }
        return prev + 1;
      });
    }, 900);
    return () => window.clearInterval(id);
  }, [playing, kFolds]);

  // Real computed per-fold validation errors on a tiny N=10 dataset
  const foldErrors = useMemo(() => {
    const rng = mulberry32(755);
    const pts: Pt[] = Array.from({ length: N_POINTS }, (_, i) => {
      const x = -2.2 + (4.4 * i) / (N_POINTS - 1);
      return { x, y: 0.6 + 0.45 * x * x - 0.3 * x + randn(rng) * 0.35 };
    });
    // Shuffle deterministically so folds mix x-values evenly
    const order = [0, 5, 2, 7, 4, 9, 1, 6, 3, 8];
    const shuffled = order.map((idx) => pts[idx]);

    const errs: number[] = [];
    for (let run = 0; run < kFolds; run++) {
      // Which fold index is validation (matching Slide 5 visual order: right-to-left or left-to-right; left-to-right is super clean!)
      const tr: Pt[] = [];
      const va: Pt[] = [];
      shuffled.forEach((p, idx) => {
        const foldId = Math.floor((idx * kFolds) / N_POINTS);
        if (foldId === run) va.push(p);
        else tr.push(p);
      });
      const Xtr = tr.map((p) => [1, p.x, p.x * p.x]);
      const ytr = tr.map((p) => p.y);
      const w = fitRidgeWithUnpenalisedBias(Xtr, ytr, 0.05);
      const mse =
        va.reduce((s, p) => s + (w[0] + w[1] * p.x + w[2] * p.x * p.x - p.y) ** 2, 0) /
        Math.max(1, va.length);
      errs.push(mse);
    }
    return errs;
  }, [kFolds]);

  const meanCv = foldErrors.reduce((a, b) => a + b, 0) / foldErrors.length;
  const isLoocv = kFolds === N_POINTS;

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Animated {isLoocv ? `LOOCV (K = N = ${N_POINTS})` : `${kFolds}-Fold Cross-Validation`} (Slide 5)
        </span>
        <div className="gn-btn-row">
          {[3, 5, 10].map((k) => (
            <button
              key={k}
              type="button"
              className={`gn-link-btn ${kFolds === k ? 'active' : ''}`}
              onClick={() => setKFolds(k)}
            >
              {k === N_POINTS ? `K = N = ${N_POINTS} (LOOCV)` : `K = ${k}`}
            </button>
          ))}
          <button
            type="button"
            className={`gn-link-btn ${playing ? 'active' : ''}`}
            onClick={() => {
              if (playing) {
                setPlaying(false);
              } else {
                setActiveRun(0);
                setPlaying(true);
              }
            }}
          >
            {playing ? '⏸ Pause' : '▶ Play all runs'}
          </button>
        </div>
      </div>

      {/* Visual fold grid matching Slide 5 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        {Array.from({ length: kFolds }, (_, run) => {
          const isCur = run === activeRun;
          return (
            <div
              key={run}
              onClick={() => {
                setPlaying(false);
                setActiveRun(run);
              }}
              style={{
                display: 'grid',
                gridTemplateColumns: '64px 1fr 78px',
                alignItems: 'center',
                gap: '0.5rem',
                cursor: 'pointer',
                padding: '0.18rem 0.35rem',
                borderRadius: '6px',
                background: isCur ? 'var(--gn-blue-soft)' : undefined,
                border: isCur ? '1px solid var(--gn-blue)' : '1px solid transparent',
              }}
            >
              <span
                style={{
                  fontSize: '0.78rem',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: isCur ? 700 : 500,
                  color: isCur ? 'var(--gn-blue)' : 'var(--text-muted)',
                }}
              >
                Run {run + 1}
              </span>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${kFolds}, minmax(0, 1fr))`,
                  gap: '3px',
                }}
              >
                {Array.from({ length: kFolds }, (_, fold) => {
                  const isVal = fold === run;
                  return (
                    <div
                      key={fold}
                      style={{
                        textAlign: 'center',
                        padding: kFolds > 5 ? '0.22rem 0' : '0.32rem 0',
                        fontSize: kFolds > 5 ? '0.68rem' : '0.76rem',
                        fontWeight: 700,
                        borderRadius: '4px',
                        background: isVal ? 'var(--gn-red)' : 'var(--surface)',
                        color: isVal ? '#fff' : 'var(--gn-blue)',
                        border: `1px solid ${isVal ? 'var(--gn-red)' : 'var(--gn-rule)'}`,
                      }}
                    >
                      {isVal ? (kFolds > 5 ? 'val' : 'valid') : kFolds > 5 ? 'tr' : 'train'}
                    </div>
                  );
                })}
              </div>

              <span
                style={{
                  fontSize: '0.76rem',
                  fontFamily: 'var(--font-mono)',
                  textAlign: 'right',
                  color: isCur ? 'var(--gn-red)' : 'var(--text-secondary)',
                  fontWeight: isCur ? 700 : 500,
                }}
              >
                E={foldErrors[run].toFixed(3)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="gn-readout">
        <div>
          <strong>Run {activeRun + 1} of {kFolds}:</strong> trains on{' '}
          <span className="gn-blue">{kFolds - 1} folds</span> ({Math.round(((kFolds - 1) / kFolds) * 100)}% of data),
          evaluates on <span className="gn-red">1 held-out fold</span> →{' '}
          <span className="gn-red">E_{activeRun + 1} = {foldErrors[activeRun].toFixed(3)}</span>.
        </div>
        <div>
          <strong>Final CV score (average over all {kFolds} runs):</strong>{' '}
          <span className="gn-green">
            <strong>CV_{kFolds} = {meanCv.toFixed(3)}</strong>
          </span>{' '}
          · Every single data point is used for validation <strong>exactly once</strong>!
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 3: Interactive 2D Grid Search Heatmap (Slide 4)
   Searches D₁ × D₂ over (RBF width γ, Ridge penalty λ) + cost counter!
   ══════════════════════════════════════════════════════════════════ */

const GRID_GAMMAS = [0.02, 0.15, 0.6, 2.5, 12];
const GRID_LAMBDAS = [1e-4, 1e-2, 0.1, 1.0, 10];

export function GridSearchHeatmapLab() {
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [scanStep, setScanStep] = useState<number>(25); // 25 = all cells revealed
  const [scanning, setScanning] = useState<boolean>(false);
  const [kForCost, setKForCost] = useState<number>(5);

  useEffect(() => {
    if (!scanning) return;
    const id = window.setInterval(() => {
      setScanStep((prev) => {
        if (prev >= 25) {
          setScanning(false);
          return 25;
        }
        return prev + 1;
      });
    }, 110);
    return () => window.clearInterval(id);
  }, [scanning]);

  const { grid, bestR, bestC, minErr, maxErr } = useMemo(() => {
    const rng = mulberry32(733);
    const tr: Pt[] = [];
    const va: Pt[] = [];
    for (let i = 0; i < 30; i++) {
      const x = -2.8 + (5.6 * i) / 29;
      const p = { x, y: Math.sin(1.4 * x) + randn(rng) * 0.25 };
      if (i % 5 === 2) va.push(p);
      else tr.push(p);
    }

    const centres = tr.map((p) => p.x);
    const mat: number[][] = [];
    let bR = 0;
    let bC = 0;
    let minE = Infinity;
    let maxE = 0;

    GRID_GAMMAS.forEach((g, r) => {
      const row: number[] = [];
      const Xtr = tr.map((p) => [1, ...centres.map((mu) => Math.exp(-g * (p.x - mu) ** 2))]);
      const ytr = tr.map((p) => p.y);
      const Xva = va.map((p) => [1, ...centres.map((mu) => Math.exp(-g * (p.x - mu) ** 2))]);
      const yva = va.map((p) => p.y);

      GRID_LAMBDAS.forEach((lam, c) => {
        const w = fitRidgeWithUnpenalisedBias(Xtr, ytr, lam);
        const mse =
          va.reduce((s, _, i) => s + (evalRow(w, Xva[i]) - yva[i]) ** 2, 0) / va.length;
        row.push(mse);
        if (mse < minE) {
          minE = mse;
          bR = r;
          bC = c;
        }
        if (mse > maxE) maxE = mse;
      });
      mat.push(row);
    });

    return { grid: mat, bestR: bR, bestC: bC, minErr: minE, maxErr: maxE };
  }, []);

  const [curR, curC] = selectedCell ?? [bestR, bestC];
  const totalCombos = GRID_GAMMAS.length * GRID_LAMBDAS.length;
  const totalFits = totalCombos * kForCost;

  const cellBg = (err: number, isBest: boolean) => {
    if (isBest) return 'var(--gn-green-soft)';
    const norm = Math.min(1, Math.max(0, (err - minErr) / Math.max(0.05, maxErr - minErr)));
    if (norm < 0.22) return 'rgba(21, 128, 61, 0.14)';
    if (norm < 0.55) return 'rgba(29, 91, 191, 0.08)';
    return 'var(--gn-red-soft)';
  };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          2D Grid Search over <MathFormula tex="D_\gamma \times D_\lambda" /> (5 × 5 = 25 combinations)
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${scanning ? 'active' : ''}`}
            onClick={() => {
              if (scanning) {
                setScanning(false);
              } else {
                setSelectedCell(null);
                setScanStep(0);
                setScanning(true);
              }
            }}
          >
            {scanning ? '⏸ Pause' : '▶ Animate Grid Search'}
          </button>
          {[1, 5, 10].map((k) => (
            <button
              key={k}
              type="button"
              className={`gn-link-btn ${kForCost === k ? 'active' : ''}`}
              onClick={() => setKForCost(k)}
            >
              {k === 1 ? 'Single split' : `${k}-fold CV`}
            </button>
          ))}
        </div>
      </div>

      <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem', lineHeight: 1.5 }}>
        <strong>How to read this grid:</strong> Each cell tests one pair{' '}
        <MathFormula tex="(\gamma, \lambda)" /> and prints its <strong>Validation MSE</strong> (lower =
        better, <span className="gn-green">green = low error</span>, <span className="gn-red">red = high error</span>).
        Click any cell to inspect it.
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'separate',
            borderSpacing: '4px',
            fontSize: '0.8rem',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '0.3rem', color: 'var(--text-muted)' }}>
                γ \ λ
              </th>
              {GRID_LAMBDAS.map((lam) => (
                <th key={lam} style={{ textAlign: 'center', padding: '0.3rem', color: 'var(--gn-blue)' }}>
                  {lam < 0.01 ? lam.toExponential(0) : lam}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {GRID_GAMMAS.map((g, r) => (
              <tr key={g}>
                <td style={{ padding: '0.35rem 0.4rem', fontWeight: 700, color: 'var(--gn-blue)' }}>
                  γ = {g}
                </td>
                {GRID_LAMBDAS.map((lam, c) => {
                  const flatIdx = r * GRID_LAMBDAS.length + c;
                  const revealed = flatIdx < scanStep;
                  const err = grid[r][c];
                  const isBest = revealed && scanStep >= 25 && r === bestR && c === bestC;
                  const isSel = r === curR && c === curC;
                  return (
                    <td
                      key={`${r}-${c}`}
                      onClick={() => {
                        setScanning(false);
                        setScanStep(25);
                        setSelectedCell([r, c]);
                      }}
                      style={{
                        textAlign: 'center',
                        padding: '0.45rem 0.3rem',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        background: revealed ? cellBg(err, isBest) : 'var(--bg-subtle)',
                        border: isBest
                          ? '2px solid var(--gn-green)'
                          : isSel
                            ? '2px solid var(--gn-blue)'
                            : '1px solid var(--gn-rule)',
                        fontWeight: isBest || isSel ? 700 : 500,
                        color: isBest ? 'var(--gn-green)' : 'var(--text)',
                      }}
                      title={`γ=${g}, λ=${lam}`}
                    >
                      {revealed ? `${err.toFixed(3)}${isBest ? ' ★' : ''}` : '…'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="gn-readout">
        <div>
          <strong>Selected cell:</strong> γ = <span className="gn-blue">{GRID_GAMMAS[curR]}</span>, λ ={' '}
          <span className="gn-blue">{GRID_LAMBDAS[curC]}</span> → Validation MSE ={' '}
          <strong className={curR === bestR && curC === bestC ? 'gn-green' : undefined}>
            {grid[curR][curC].toFixed(3)}
          </strong>{' '}
          {curR === bestR && curC === bestC ? ' (Winner ★!)' : `(Best is γ=${GRID_GAMMAS[bestR]}, λ=${GRID_LAMBDAS[bestC]} at ${minErr.toFixed(3)})`}
        </div>
        <div>
          <strong>Compute cost:</strong> |D₁| × |D₂| = <strong>{totalCombos}</strong> pairs ×{' '}
          <strong>{kForCost}</strong> {kForCost === 1 ? 'run' : 'folds'} ={' '}
          <strong className={totalFits > 150 ? 'gn-red' : 'gn-blue'}>{totalFits} model trainings</strong>{' '}
          (with <em>k</em> hyperparameters of size <em>m</em>, Grid Search costs <MathFormula tex="m^k \cdot K" /> fits!).
        </div>
      </div>
    </div>
  );
}
