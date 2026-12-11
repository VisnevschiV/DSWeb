import { useEffect, useMemo, useState } from 'react';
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
      for (let j = col; j <= n; j++) M[r][j] -= factor * M[col][j];
    }
  }
  return M.map((row) => (Number.isFinite(row[n]) ? row[n] : 0));
}

function fitOlsSubset(Xtr: number[][], ytr: number[], cols: number[]): number[] {
  const n = Xtr.length;
  const d = cols.length + 1;
  const XtX: number[][] = Array.from({ length: d }, () => Array(d).fill(0));
  const Xty: number[] = Array(d).fill(0);
  for (let i = 0; i < n; i++) {
    const row = [1, ...cols.map((c) => Xtr[i][c])];
    const yi = ytr[i];
    for (let a = 0; a < d; a++) {
      Xty[a] += row[a] * yi;
      for (let b = a; b < d; b++) XtX[a][b] += row[a] * row[b];
    }
  }
  for (let a = 0; a < d; a++) {
    for (let b = 0; b < a; b++) XtX[a][b] = XtX[b][a];
    XtX[a][a] += 1e-9;
  }
  return solveLinearSystem(XtX, Xty);
}

function evalSubsetMse(X: number[][], y: number[], cols: number[], w: number[]): number {
  let s = 0;
  for (let i = 0; i < X.length; i++) {
    let pred = w[0];
    for (let j = 0; j < cols.length; j++) pred += w[j + 1] * X[i][cols[j]];
    const d = pred - y[i];
    s += d * d;
  }
  return s / X.length;
}

/* ══════════════════════════════════════════════════════════════════
   LAB 1: Animated Forward Stepwise Selection (Slide 4)
   5 candidate features:
     x1 = strong real signal
     x2 = redundant copy of x1 (strongly correlated!)
     x3 = second real signal
     x4, x5 = pure noise
   Shows greedy selection skipping redundant x2 after picking x1!
   ══════════════════════════════════════════════════════════════════ */

const FS_META = [
  { id: 0, code: 'x₁', role: 'Real signal #1 (strong)' },
  { id: 1, code: 'x₂', role: 'Redundant copy of x₁' },
  { id: 2, code: 'x₃', role: 'Real signal #2' },
  { id: 3, code: 'x₄', role: 'Irrelevant noise' },
  { id: 4, code: 'x₅', role: 'Irrelevant noise' },
];

interface StepRecord {
  step: number; // 1..5
  alreadySelected: number[];
  candidates: { col: number; valMse: number; trMse: number }[];
  winnerCol: number;
  winnerValMse: number;
}

export function ForwardStepwiseAnimatorLab() {
  const [stepIdx, setStepIdx] = useState<number>(1); // 0..4 => Step 1..5
  const [playing, setPlaying] = useState<boolean>(false);
  const [nForCost, setNForCost] = useState<number>(12);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= 4) {
          setPlaying(false);
          return 4;
        }
        return prev + 1;
      });
    }, 1200);
    return () => window.clearInterval(id);
  }, [playing]);

  const { history, bestKStep } = useMemo(() => {
    const rng = mulberry32(800);
    const makeData = (count: number) => {
      const X: number[][] = [];
      const y: number[] = [];
      for (let i = 0; i < count; i++) {
        const x1 = randn(rng);
        const x2 = x1 + randn(rng) * 0.32; // strongly correlated with x1 (redundant!)
        const x3 = randn(rng);
        const x4 = randn(rng);
        const x5 = randn(rng);
        X.push([x1, x2, x3, x4, x5]);
        y.push(2.2 * x1 - 1.3 * x3 + randn(rng) * 0.75);
      }
      return { X, y };
    };

    const tr = makeData(18);
    const va = makeData(45);

    const selected: number[] = [];
    const remaining = [0, 1, 2, 3, 4];
    const hist: StepRecord[] = [];

    for (let s = 1; s <= 5; s++) {
      const cands = remaining.map((col) => {
        const cols = [...selected, col];
        const w = fitOlsSubset(tr.X, tr.y, cols);
        return {
          col,
          trMse: evalSubsetMse(tr.X, tr.y, cols, w),
          valMse: evalSubsetMse(va.X, va.y, cols, w),
        };
      });
      cands.sort((a, b) => a.valMse - b.valMse);
      const win = cands[0];
      hist.push({
        step: s,
        alreadySelected: [...selected],
        candidates: cands,
        winnerCol: win.col,
        winnerValMse: win.valMse,
      });
      selected.push(win.col);
      const rIdx = remaining.indexOf(win.col);
      remaining.splice(rIdx, 1);
    }

    let bestS = 0;
    for (let i = 1; i < hist.length; i++) {
      if (hist[i].winnerValMse < hist[bestS].winnerValMse) bestS = i;
    }

    return { history: hist, bestKStep: bestS };
  }, []);

  const cur = history[stepIdx];
  const exhaustiveCount = Math.pow(2, nForCost);
  const forwardCount = (nForCost * (nForCost + 1)) / 2;

  // Mini validation curve across k = 1..5
  const W = 280;
  const H = 170;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 28;
  const maxVal = Math.max(...history.map((h) => h.winnerValMse)) * 1.15;
  const sx = (k: number) => padL + ((k - 1) / 4) * (W - padL - padR);
  const sy = (v: number) => padT + ((maxVal - v) / maxVal) * (H - padT - padB);

  const curvePath = history
    .map((h, i) => `${i === 0 ? 'M' : 'L'} ${sx(h.step).toFixed(1)} ${sy(h.winnerValMse).toFixed(1)}`)
    .join(' ');

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Forward Stepwise Selection walkthrough (5 features → 15 models instead of 2⁵ = 32)
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${playing ? 'active' : ''}`}
            onClick={() => {
              if (playing) {
                setPlaying(false);
              } else {
                setStepIdx(0);
                setPlaying(true);
              }
            }}
          >
            {playing ? '⏸ Pause' : '▶ Play Q₁ → Q₅'}
          </button>
          {[0, 1, 2, 3, 4].map((idx) => (
            <button
              key={idx}
              type="button"
              className={`gn-link-btn ${stepIdx === idx ? 'active' : ''}`}
              onClick={() => {
                setPlaying(false);
                setStepIdx(idx);
              }}
            >
              Q{idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem', lineHeight: 1.5 }}>
        <strong>How to read this:</strong> Only <span className="gn-blue">x₁</span> and{' '}
        <span className="gn-blue">x₃</span> truly generate <code>y</code>; <strong>x₂</strong> is a
        nearly identical <em>redundant copy</em> of x₁, and <strong>x₄, x₅</strong> are noise. Watch{' '}
        <strong>Q₁ → Q₂</strong>: x₂ looks great in Q₁, yet once x₁ is chosen, Q₂ skips redundant x₂ and
        picks x₃!
      </div>

      <div className="gn-plots-grid" style={{ alignItems: 'center' }}>
        {/* Left: Candidate evaluation table at step Q_i */}
        <div>
          <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            Q{cur.step}: Best {cur.step}-feature model{' '}
            {cur.alreadySelected.length > 0
              ? `keeping {${cur.alreadySelected.map((c) => FS_META[c].code).join(', ')}}`
              : '(starting from empty set)'}
          </div>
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
                <th style={{ textAlign: 'left', padding: '0.28rem 0.4rem' }}>Try adding</th>
                <th style={{ textAlign: 'left', padding: '0.28rem 0.4rem' }}>Val MSE</th>
                <th style={{ textAlign: 'left', padding: '0.28rem 0.4rem' }}>Role</th>
              </tr>
            </thead>
            <tbody>
              {cur.candidates.map((c, idx) => {
                const isWin = idx === 0;
                return (
                  <tr
                    key={c.col}
                    style={{
                      borderBottom: '1px solid var(--gn-rule)',
                      background: isWin ? 'var(--gn-green-soft)' : undefined,
                      fontWeight: isWin ? 700 : 400,
                    }}
                  >
                    <td
                      style={{ padding: '0.28rem 0.4rem' }}
                      className={isWin ? 'gn-green' : undefined}
                    >
                      + {FS_META[c.col].code} {isWin ? '✓ pick' : ''}
                    </td>
                    <td
                      style={{ padding: '0.28rem 0.4rem' }}
                      className={isWin ? 'gn-green' : undefined}
                    >
                      {c.valMse.toFixed(3)}
                    </td>
                    <td style={{ padding: '0.28rem 0.4rem', fontFamily: 'inherit', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      {FS_META[c.col].role}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Right: Best Validation MSE vs subset size k */}
        <div className="gn-plot-col">
          <div className="gn-plot-heading">
            <h2>Best Val MSE vs. Subset Size k</h2>
          </div>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Validation MSE across forward stepwise sizes">
              {[1, 2, 3, 4, 5].map((k) => (
                <g key={k}>
                  <line x1={sx(k)} y1={padT} x2={sx(k)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                  <text x={sx(k)} y={H - 10} fontSize="10" fill="var(--text-muted)" textAnchor="middle">
                    k={k}
                  </text>
                </g>
              ))}
              <path d={curvePath} fill="none" stroke="var(--gn-green)" strokeWidth="2.4" />
              {history.map((h, i) => (
                <circle
                  key={h.step}
                  cx={sx(h.step)}
                  cy={sy(h.winnerValMse)}
                  r={i === stepIdx ? 5.5 : 3.5}
                  fill={i === bestKStep ? 'var(--gn-green)' : i === stepIdx ? 'var(--gn-blue)' : 'var(--text-muted)'}
                  stroke="var(--surface)"
                  strokeWidth="1.4"
                />
              ))}
              <text
                x={sx(history[bestKStep].step)}
                y={sy(history[bestKStep].winnerValMse) - 8}
                fontSize="9.5"
                fontWeight="700"
                fill="var(--gn-green)"
                textAnchor="middle"
              >
                Best k={bestKStep + 1} ★
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* Complexity comparison slider: 2^n vs n(n+1)/2 */}
      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Features n</span>
          <input
            type="range"
            min={5}
            max={25}
            step={1}
            value={nForCost}
            onChange={(e) => setNForCost(Number(e.target.value))}
          />
          <span className="gn-slider-val">{nForCost}</span>
        </label>
      </div>
      <div className="gn-readout">
        For <strong>n = {nForCost}</strong> features: Exhaustive search tests{' '}
        <strong className="gn-red">2^{nForCost} = {exhaustiveCount.toLocaleString()}</strong> subsets ·
        Forward Stepwise trains only{' '}
        <strong className="gn-green">n(n+1)/2 = {forwardCount.toLocaleString()}</strong> models{' '}
        (<MathFormula tex="O(n^2)" />, or just <strong>1 model&rsquo;s cost</strong> for linear regression
        via Efroymson 1960!).
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 2: Empirical Mutual Information I(X, Y) Calculator (Slide 5)
   Editable 2×2 count table proving how p(x), p(y), p(x,y) and I(X,Y)
   are calculated directly from training counts!
   ══════════════════════════════════════════════════════════════════ */

type CountGrid = [[number, number], [number, number]];

const MI_PRESETS: Record<string, { label: string; grid: CountGrid }> = {
  indep: { label: 'Independent (I = 0)', grid: [[25, 25], [25, 25]] },
  partial: { label: 'Useful feature', grid: [[40, 10], [12, 38]] },
  perfect: { label: 'Perfect predictor', grid: [[50, 0], [0, 50]] },
};

export function MutualInfoCalculatorLab() {
  const [counts, setCounts] = useState<CountGrid>(MI_PRESETS.partial.grid);

  const calc = useMemo(() => {
    const N = counts[0][0] + counts[0][1] + counts[1][0] + counts[1][1];
    if (N <= 0) return { N: 0, px: [0, 0], py: [0, 0], terms: [], mi: 0 };
    const px = [(counts[0][0] + counts[0][1]) / N, (counts[1][0] + counts[1][1]) / N];
    const py = [(counts[0][0] + counts[1][0]) / N, (counts[0][1] + counts[1][1]) / N];

    const terms: { x: number; y: number; pxy: number; denom: number; val: number }[] = [];
    let mi = 0;
    for (let x = 0; x < 2; x++) {
      for (let y = 0; y < 2; y++) {
        const pxy = counts[x][y] / N;
        const denom = px[x] * py[y];
        const val = pxy > 0 && denom > 0 ? pxy * Math.log2(pxy / denom) : 0;
        mi += val;
        terms.push({ x, y, pxy, denom, val });
      }
    }
    return { N, px, py, terms, mi };
  }, [counts]);

  const setCell = (r: 0 | 1, c: 0 | 1, raw: string) => {
    const v = Math.max(0, Math.round(Number(raw) || 0));
    setCounts((prev) => {
      const next: CountGrid = [[...prev[0]], [...prev[1]]];
      next[r][c] = v;
      return next;
    });
  };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Hands-on <MathFormula tex="I(X, Y)" /> from empirical training counts (Slide 5)
        </span>
        <div className="gn-btn-row">
          {Object.entries(MI_PRESETS).map(([key, p]) => (
            <button
              key={key}
              type="button"
              className={`gn-link-btn ${
                JSON.stringify(counts) === JSON.stringify(p.grid) ? 'active' : ''
              }`}
              onClick={() => setCounts(p.grid)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="gn-plots-grid" style={{ alignItems: 'center', gap: '1.2rem' }}>
        {/* Editable 2x2 joint count table */}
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
                <th style={{ textAlign: 'left', padding: '0.35rem' }}>Counts (N={calc.N})</th>
                <th style={{ textAlign: 'center', padding: '0.35rem' }} className="gn-blue">Y = 0</th>
                <th style={{ textAlign: 'center', padding: '0.35rem' }} className="gn-blue">Y = 1</th>
                <th style={{ textAlign: 'right', padding: '0.35rem' }}>p(X=x)</th>
              </tr>
            </thead>
            <tbody>
              {([0, 1] as const).map((r) => (
                <tr key={r} style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                  <td style={{ padding: '0.35rem', fontWeight: 700 }} className="gn-blue">
                    X = {r}
                  </td>
                  {([0, 1] as const).map((c) => (
                    <td key={c} style={{ textAlign: 'center', padding: '0.3rem' }}>
                      <input
                        type="number"
                        min={0}
                        className="gn-num"
                        value={counts[r][c]}
                        aria-label={`Count X=${r}, Y=${c}`}
                        onChange={(e) => setCell(r, c, e.target.value)}
                      />
                    </td>
                  ))}
                  <td style={{ textAlign: 'right', padding: '0.35rem', color: 'var(--text-secondary)' }}>
                    {calc.px[r].toFixed(2)}
                  </td>
                </tr>
              ))}
              <tr>
                <td style={{ padding: '0.35rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  p(Y=y)
                </td>
                <td style={{ textAlign: 'center', padding: '0.35rem', color: 'var(--text-secondary)' }}>
                  {calc.py[0].toFixed(2)}
                </td>
                <td style={{ textAlign: 'center', padding: '0.35rem', color: 'var(--text-secondary)' }}>
                  {calc.py[1].toFixed(2)}
                </td>
                <td style={{ textAlign: 'right', padding: '0.35rem', color: 'var(--text-muted)' }}>
                  1.00
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Term-by-term sum */}
        <div className="gn-readout">
          <div style={{ fontSize: '0.77rem' }}>
            {calc.terms.map((t) => (
              <div key={`${t.x}-${t.y}`}>
                (x={t.x}, y={t.y}): {t.pxy.toFixed(2)} · log₂({t.pxy.toFixed(2)} / {t.denom.toFixed(2)}) ={' '}
                <strong>{t.val >= 0 ? '+' : ''}{t.val.toFixed(3)}</strong>
              </div>
            ))}
          </div>
          <div
            style={{
              borderTop: '1px solid var(--gn-rule)',
              marginTop: '0.35rem',
              paddingTop: '0.3rem',
              fontSize: '0.9rem',
            }}
          >
            <strong>I(X, Y) = </strong>
            <strong className={calc.mi < 0.02 ? 'gn-red' : 'gn-green'}>
              {Math.max(0, calc.mi).toFixed(3)} bits
            </strong>{' '}
            {calc.mi < 0.02
              ? '(Independent → drop feature!)'
              : calc.mi > 0.8
                ? '(Strong information → keep!)'
                : '(Informative feature → rank high!)'}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 3: Pearson Correlation vs. Mutual Information (Slide 6)
   Reproduces Slide 6's 4 scatter patterns — proving that
   corr(X, Y) = 0 does NOT mean independent (X-shape & U-shape!),
   whereas Mutual Information I(X, Y) catches non-linear structure!
   ══════════════════════════════════════════════════════════════════ */

type PatternKind = 'indep' | 'pos' | 'neg' | 'xshape' | 'parabola';

const PATTERNS: { id: PatternKind; label: string; desc: string }[] = [
  { id: 'indep', label: 'Independent noise', desc: 'Truly independent: BOTH corr ≈ 0 and I(X,Y) ≈ 0.' },
  { id: 'pos', label: 'Positive linear', desc: 'Strong upward line: corr ≈ +0.8, high I(X,Y).' },
  { id: 'neg', label: 'Negative linear', desc: 'Strong downward line: corr ≈ −0.8, high I(X,Y).' },
  { id: 'xshape', label: 'X-shape (Slide 6 trap!)', desc: 'Symmetric X: positive & negative branches cancel so corr ≈ 0.00, yet I(X,Y) is HIGH!' },
  { id: 'parabola', label: 'U-shape (y = x²)', desc: 'Strong non-linear curve: corr ≈ 0.00, yet Mutual Information catches it immediately!' },
];

function generatePattern(kind: PatternKind): { x: number; y: number }[] {
  const rng = mulberry32(881);
  const pts: { x: number; y: number }[] = [];
  const N = 180;
  for (let i = 0; i < N; i++) {
    const x = -1 + 2 * rng();
    let y = 0;
    if (kind === 'indep') {
      y = -1 + 2 * rng();
    } else if (kind === 'pos') {
      y = 0.78 * x + randn(rng) * 0.28;
    } else if (kind === 'neg') {
      y = -0.78 * x + randn(rng) * 0.28;
    } else if (kind === 'xshape') {
      const sign = i % 2 === 0 ? 1 : -1;
      y = sign * 0.82 * x + randn(rng) * 0.16;
    } else {
      y = 1.6 * x * x - 0.8 + randn(rng) * 0.14;
    }
    pts.push({ x, y: Math.max(-1.1, Math.min(1.1, y)) });
  }
  return pts;
}

function computeCorrAndBinnedMI(pts: { x: number; y: number }[], bins = 5) {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  let cov = 0;
  let vx = 0;
  let vy = 0;
  for (const p of pts) {
    const dx = p.x - mx;
    const dy = p.y - my;
    cov += dx * dy;
    vx += dx * dx;
    vy += dy * dy;
  }
  const corr = cov / Math.sqrt(Math.max(1e-12, vx * vy));

  // Discretise continuous [-1.1, 1.1] into bins×bins grid (Slide 5 computational rule!)
  const grid: number[][] = Array.from({ length: bins }, () => Array(bins).fill(0));
  const bx = Array(bins).fill(0);
  const by = Array(bins).fill(0);
  const toBin = (v: number) =>
    Math.max(0, Math.min(bins - 1, Math.floor(((v + 1.1) / 2.2) * bins)));

  for (const p of pts) {
    const ix = toBin(p.x);
    const iy = toBin(p.y);
    grid[ix][iy] += 1;
    bx[ix] += 1;
    by[iy] += 1;
  }

  let mi = 0;
  for (let i = 0; i < bins; i++) {
    for (let j = 0; j < bins; j++) {
      const c = grid[i][j];
      if (c > 0) {
        const pxy = c / n;
        const px = bx[i] / n;
        const py = by[j] / n;
        mi += pxy * Math.log2(pxy / (px * py));
      }
    }
  }
  return { cov: cov / n, corr, mi };
}

export function CorrVsMutualInfoLab() {
  const [pattern, setPattern] = useState<PatternKind>('xshape');
  const [showBins, setShowBins] = useState<boolean>(true);

  const pts = useMemo(() => generatePattern(pattern), [pattern]);
  const { cov, corr, mi } = useMemo(() => computeCorrAndBinnedMI(pts, 5), [pts]);
  const meta = PATTERNS.find((p) => p.id === pattern)!;

  const W = 340;
  const H = 230;
  const pad = 26;
  const sx = (v: number) => pad + ((v + 1.1) / 2.2) * (W - 2 * pad);
  const sy = (v: number) => pad + ((1.1 - v) / 2.2) * (H - 2 * pad);

  const isNonLinearTrap = pattern === 'xshape' || pattern === 'parabola';

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Pearson Correlation vs. Mutual Information (Slide 6)
        </span>
        <div className="gn-btn-row">
          {PATTERNS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`gn-link-btn ${pattern === p.id ? 'active' : ''}`}
              onClick={() => setPattern(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="gn-plots-grid" style={{ alignItems: 'center' }}>
        <div className="gn-plot-frame">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Scatter plot for ${meta.label}`}>
            {/* Optional 5x5 discretisation bins showing how continuous MI is computed */}
            {showBins &&
              [0, 1, 2, 3, 4, 5].map((b) => {
                const v = -1.1 + (2.2 * b) / 5;
                return (
                  <g key={b}>
                    <line
                      x1={sx(v)}
                      y1={pad}
                      x2={sx(v)}
                      y2={H - pad}
                      stroke="var(--gn-green)"
                      strokeOpacity="0.22"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1={pad}
                      y1={sy(v)}
                      x2={W - pad}
                      y2={sy(v)}
                      stroke="var(--gn-green)"
                      strokeOpacity="0.22"
                      strokeDasharray="3 3"
                    />
                  </g>
                );
              })}

            <line x1={pad} y1={sy(0)} x2={W - pad} y2={sy(0)} stroke="var(--gn-rule)" />
            <line x1={sx(0)} y1={pad} x2={sx(0)} y2={H - pad} stroke="var(--gn-rule)" />

            {pts.map((p, i) => (
              <circle
                key={i}
                cx={sx(p.x)}
                cy={sy(p.y)}
                r="2.9"
                fill="var(--gn-blue)"
                fillOpacity="0.82"
              />
            ))}
          </svg>
        </div>

        <div className="gn-body">
          <div className="gn-readout">
            <div>
              <strong>Covariance:</strong> cov(X, Y) = {cov.toFixed(3)}
            </div>
            <div>
              <strong>Pearson Correlation:</strong>{' '}
              <strong className={isNonLinearTrap ? 'gn-red' : 'gn-blue'}>
                corr(X, Y) = {corr.toFixed(2)}
              </strong>{' '}
              {isNonLinearTrap ? '(Fooled! Sees 0 linear trend)' : ''}
            </div>
            <div>
              <strong>Mutual Information (5×5 bins):</strong>{' '}
              <strong className={mi > 0.25 ? 'gn-green' : 'gn-red'}>
                I(X, Y) = {mi.toFixed(2)} bits
              </strong>{' '}
              {isNonLinearTrap ? '(Catches the pattern!)' : ''}
            </div>
          </div>

          <p className="gn-note">{meta.desc}</p>

          <div className="gn-btn-row">
            <button
              type="button"
              className={`gn-link-btn ${showBins ? 'active' : ''}`}
              onClick={() => setShowBins((b) => !b)}
            >
              {showBins ? 'Hide 5×5 discretisation bins' : 'Show 5×5 discretisation bins'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
