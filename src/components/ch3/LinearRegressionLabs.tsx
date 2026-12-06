import { useMemo, useState, type MouseEvent } from 'react';
import { MathFormula } from '../Math';

export type DataPt = { x: number; y: number };

export const DEFAULT_EX23_PTS: DataPt[] = [
  { x: 2, y: 5 },
  { x: 3, y: 6 },
  { x: 4, y: 5 },
  { x: 5, y: 9 },
  { x: 6, y: 7 },
  { x: 7, y: 10 },
];

/* ── Shared Linear Algebra Helpers ── */
export function solveLinearSystem(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivotRow][col])) pivotRow = r;
    }
    [M[col], M[pivotRow]] = [M[pivotRow], M[col]];
    const pivot = M[col][col];
    if (Math.abs(pivot) < 1e-10) return null;
    for (let j = col; j <= n; j++) M[col][j] /= pivot;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) M[r][j] -= factor * M[col][j];
    }
  }
  return M.map((row) => row[n]);
}

function matrixRank(mat: number[][]): number {
  const m = mat.length;
  const n = mat[0]?.length ?? 0;
  const A = mat.map((r) => [...r]);
  let rank = 0;
  for (let col = 0; col < n && rank < m; col++) {
    let pivot = rank;
    for (let r = rank + 1; r < m; r++) {
      if (Math.abs(A[r][col]) > Math.abs(A[pivot][col])) pivot = r;
    }
    if (Math.abs(A[pivot][col]) < 1e-9) continue;
    [A[rank], A[pivot]] = [A[pivot], A[rank]];
    const pv = A[rank][col];
    for (let j = col; j < n; j++) A[rank][j] /= pv;
    for (let r = 0; r < m; r++) {
      if (r === rank) continue;
      const factor = A[r][col];
      for (let j = col; j < n; j++) A[r][j] -= factor * A[rank][j];
    }
    rank++;
  }
  return rank;
}

export function fitOLSNormalEq(X: number[][], y: number[]): number[] | null {
  const n = X.length;
  const p = X[0]?.length ?? 0;
  const XtX = Array.from({ length: p }, () => new Array<number>(p).fill(0));
  const Xty = new Array<number>(p).fill(0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < p; j++) {
      Xty[j] += X[i][j] * y[i];
      for (let k = 0; k < p; k++) XtX[j][k] += X[i][j] * X[i][k];
    }
  }
  return solveLinearSystem(XtX, Xty);
}

export function compute1DStats(pts: DataPt[]) {
  const n = pts.length;
  if (n === 0) {
    return { xMean: 0, yMean: 0, varX: 0, covXY: 0, w0: 0, w1: 0 };
  }
  const xMean = pts.reduce((a, p) => a + p.x, 0) / n;
  const yMean = pts.reduce((a, p) => a + p.y, 0) / n;
  const varX = pts.reduce((a, p) => a + p.x * p.x, 0) / n - xMean * xMean;
  const covXY = pts.reduce((a, p) => a + p.x * p.y, 0) / n - xMean * yMean;
  const w1 = varX > 1e-9 ? covXY / varX : 0;
  const w0 = yMean - w1 * xMean;
  return { xMean, yMean, varX, covXY, w0, w1 };
}

export function computeHalfMSE(pts: DataPt[], predFn: (x: number) => number): number {
  if (pts.length === 0) return 0;
  const sumSq = pts.reduce((acc, p) => acc + (predFn(p.x) - p.y) ** 2, 0);
  return sumSq / (2 * pts.length);
}

function fmtSigned(v: number, digits = 2): string {
  const abs = Math.abs(v).toFixed(digits);
  return v >= 0 ? `+ ${abs}` : `- ${abs}`;
}

/* ══════════════════════════════════════════════════════════════════
   TOP SECTION: Side-by-Side Straight-Line & Basis Expansion Plots
   Color convention:
     Blue  = observed points (x_i, y_i)
     Green = fitted model & predictions ŷ_i
     Red   = vertical residual segments (ŷ_i - y_i) & loss L
   ══════════════════════════════════════════════════════════════════ */
interface SideBySidePlotsProps {
  pts: DataPt[];
  onChangePts: (next: DataPt[]) => void;
}

const PW = 420;
const PH = 248;
const PPAD = { l: 38, r: 18, t: 18, b: 30 };

export function SideBySideRegressionPlots({
  pts,
  onChangePts,
}: SideBySidePlotsProps) {
  const stats = useMemo(() => compute1DStats(pts), [pts]);

  // Exact quadratic OLS in unscaled [1, x, x^2] coordinates
  const optQuad = useMemo<[number, number, number]>(() => {
    const X = pts.map((p) => [1, p.x, p.x * p.x]);
    const y = pts.map((p) => p.y);
    const w = fitOLSNormalEq(X, y);
    if (!w) return [stats.w0, stats.w1, 0];
    return [w[0], w[1], w[2]];
  }, [pts, stats.w0, stats.w1]);

  // Manual weight overrides (null = locked to optimal OLS)
  const [linOverride, setLinOverride] = useState<[number, number] | null>(null);
  const [quadOverride, setQuadOverride] = useState<[number, number, number] | null>(null);

  const linW: [number, number] = linOverride ?? [stats.w0, stats.w1];
  const quadW: [number, number, number] = quadOverride ?? optQuad;

  const evalLin = (x: number) => linW[0] + linW[1] * x;
  const evalQuad = (x: number) => quadW[0] + quadW[1] * x + quadW[2] * x * x;

  const linLoss = computeHalfMSE(pts, evalLin);
  const optLinLoss = computeHalfMSE(pts, (x) => stats.w0 + stats.w1 * x);
  const quadLoss = computeHalfMSE(pts, evalQuad);
  const optQuadLoss = computeHalfMSE(
    pts,
    (x) => optQuad[0] + optQuad[1] * x + optQuad[2] * x * x
  );

  // Coordinate scales: x in [0, 9], y in [0, 12]
  const sx = (x: number) => PPAD.l + (x / 9) * (PW - PPAD.l - PPAD.r);
  const sy = (y: number) => PH - PPAD.b - (y / 12) * (PH - PPAD.t - PPAD.b);
  const invX = (px: number) => ((px - PPAD.l) / (PW - PPAD.l - PPAD.r)) * 9;
  const invY = (py: number) => ((PH - PPAD.b - py) / (PH - PPAD.t - PPAD.b)) * 12;

  const handleSvgClick = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * PW;
    const py = ((e.clientY - rect.top) / rect.height) * PH;
    if (px < PPAD.l || px > PW - PPAD.r || py < PPAD.t || py > PH - PPAD.b) return;
    const hit = pts.findIndex((p) => Math.hypot(sx(p.x) - px, sy(p.y) - py) < 11);
    if (hit !== -1 && pts.length > 3) {
      onChangePts(pts.filter((_, i) => i !== hit));
      setLinOverride(null);
      setQuadOverride(null);
      return;
    }
    const nx = Number(Math.max(0.4, Math.min(8.6, invX(px))).toFixed(2));
    const ny = Number(Math.max(0.4, Math.min(11.6, invY(py))).toFixed(2));
    onChangePts([...pts, { x: nx, y: ny }]);
    setLinOverride(null);
    setQuadOverride(null);
  };

  const quadPath = useMemo(() => {
    const segs: string[] = [];
    for (let i = 0; i <= 110; i++) {
      const x = 0.2 + (i / 110) * 8.6;
      const y = Math.max(-2, Math.min(14, evalQuad(x)));
      segs.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
    }
    return segs.join(' ');
  }, [quadW[0], quadW[1], quadW[2]]);

  const isEdited =
    pts.length !== DEFAULT_EX23_PTS.length ||
    pts.some((p, i) => p.x !== DEFAULT_EX23_PTS[i]?.x || p.y !== DEFAULT_EX23_PTS[i]?.y);

  const renderAxes = () => (
    <g style={{ pointerEvents: 'none' }}>
      {[2, 4, 6, 8, 10].map((yv) => (
        <g key={`yg-${yv}`}>
          <line
            x1={PPAD.l}
            y1={sy(yv)}
            x2={PW - PPAD.r}
            y2={sy(yv)}
            stroke="var(--gn-rule)"
            strokeWidth={0.9}
          />
          <text
            x={PPAD.l - 7}
            y={sy(yv) + 3.5}
            textAnchor="end"
            fill="var(--text-muted)"
            fontSize="10"
            fontFamily="var(--font-mono)"
          >
            {yv}
          </text>
        </g>
      ))}
      {[2, 4, 6, 8].map((xv) => (
        <text
          key={`xg-${xv}`}
          x={sx(xv)}
          y={PH - 10}
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          {xv}
        </text>
      ))}
      <line x1={PPAD.l} y1={PH - PPAD.b} x2={PW - PPAD.r} y2={PH - PPAD.b} stroke="var(--border-strong)" strokeWidth={1.2} />
      <line x1={PPAD.l} y1={PPAD.t} x2={PPAD.l} y2={PH - PPAD.b} stroke="var(--border-strong)" strokeWidth={1.2} />
      <text x={PW - PPAD.r} y={PH - 10} textAnchor="end" fill="var(--text-muted)" fontSize="10.5" fontFamily="var(--font-mono)">
        x
      </text>
      <text x={PPAD.l + 8} y={PPAD.t + 8} textAnchor="start" fill="var(--gn-blue)" fontSize="10.5" fontWeight="600" fontFamily="var(--font-mono)">
        y
      </text>
    </g>
  );

  return (
    <div className="gn-plots-grid">
      {/* ── LEFT: Straight-Line Fit ── */}
      <div className="gn-plot-col">
        <div className="gn-plot-heading">
          <h2>Straight-line fit</h2>
          {isEdited && (
            <button
              type="button"
              className="gn-link-btn"
              onClick={() => {
                onChangePts(DEFAULT_EX23_PTS);
                setLinOverride(null);
                setQuadOverride(null);
              }}
            >
              Reset points
            </button>
          )}
        </div>
        <p className="gn-plot-sub">
          Click the plot to add or remove <span className="gn-blue">observed points</span>. Move{' '}
          <MathFormula tex="w_0, w_1" /> below to see the <span className="gn-red">red gaps</span> and loss change.
        </p>

        <div className="gn-plot-frame">
          <svg
            viewBox={`0 0 ${PW} ${PH}`}
            onClick={handleSvgClick}
            role="img"
            aria-label="Straight-line linear regression plot with vertical red residuals"
          >
            <defs>
              <clipPath id="gn-clip-lin">
                <rect x={PPAD.l} y={PPAD.t} width={PW - PPAD.l - PPAD.r} height={PH - PPAD.t - PPAD.b} />
              </clipPath>
            </defs>
            {renderAxes()}
            <g clipPath="url(#gn-clip-lin)">
              {/* Vertical red residuals from observed (x_i, y_i) to prediction (x_i, ŷ_i) */}
              {pts.map((p, i) => {
                const yhat = evalLin(p.x);
                return (
                  <line
                    key={`lr-${i}`}
                    x1={sx(p.x)}
                    y1={sy(p.y)}
                    x2={sx(p.x)}
                    y2={sy(yhat)}
                    stroke="var(--gn-red)"
                    strokeWidth={2}
                  />
                );
              })}

              {/* Fitted green line */}
              <line
                x1={sx(0.2)}
                y1={sy(evalLin(0.2))}
                x2={sx(8.8)}
                y2={sy(evalLin(8.8))}
                stroke="var(--gn-green)"
                strokeWidth={2.6}
              />

              {/* Green prediction markers on the line */}
              {pts.map((p, i) => (
                <circle
                  key={`lp-${i}`}
                  cx={sx(p.x)}
                  cy={sy(evalLin(p.x))}
                  r={3}
                  fill="var(--gn-green)"
                />
              ))}

              {/* Blue observed data points */}
              {pts.map((p, i) => (
                <circle
                  key={`lo-${i}`}
                  cx={sx(p.x)}
                  cy={sy(p.y)}
                  r={4.8}
                  fill="var(--gn-blue)"
                  stroke="var(--surface)"
                  strokeWidth={1.6}
                />
              ))}
            </g>
          </svg>
        </div>

        {/* Equation directly under plot */}
        <div className="gn-plot-eq">
          <div className="gn-plot-eq-main">
            <MathFormula tex="\hat{y} = w_0 + w_1 x" />
          </div>
          <div className="gn-plot-eq-live">
            <span className="gn-green">
              ŷ = {linW[0].toFixed(2)} {fmtSigned(linW[1])}x
            </span>
            <span className="gn-red">
              <strong>L = {linLoss.toFixed(3)}</strong>
              {linOverride && (
                <span style={{ opacity: 0.72, fontWeight: 500 }}>
                  {' '}(opt {optLinLoss.toFixed(3)})
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Controls next to the straight-line plot */}
        <div className="gn-controls-quiet">
          <label className="gn-slider-row">
            <span>Intercept w₀</span>
            <input
              type="range"
              min={-2}
              max={8}
              step={0.05}
              value={Number(linW[0].toFixed(2))}
              onChange={(e) => setLinOverride([Number(e.target.value), linW[1]])}
              aria-label="Straight-line intercept w0"
            />
            <span className="gn-slider-val">{linW[0].toFixed(2)}</span>
          </label>
          <label className="gn-slider-row">
            <span>Slope w₁</span>
            <input
              type="range"
              min={-0.5}
              max={2.4}
              step={0.02}
              value={Number(linW[1].toFixed(2))}
              onChange={(e) => setLinOverride([linW[0], Number(e.target.value)])}
              aria-label="Straight-line slope w1"
            />
            <span className="gn-slider-val">{linW[1].toFixed(2)}</span>
          </label>
          <div className="gn-action-row">
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {linOverride ? 'Manual weights' : 'At OLS minimum'}
            </span>
            <button
              type="button"
              className={`gn-link-btn ${!linOverride ? 'active' : ''}`}
              onClick={() => setLinOverride(null)}
            >
              Optimal OLS fit
            </button>
          </div>
        </div>
      </div>

      {/* ── RIGHT: Basis Expansion (Quadratic Fit) ── */}
      <div className="gn-plot-col">
        <div className="gn-plot-heading">
          <h2>Basis expansion</h2>
        </div>
        <p className="gn-plot-sub">
          Treating <MathFormula tex="x^2" /> as another feature lets the same linear-in-weights model fit a curve.
        </p>

        <div className="gn-plot-frame">
          <svg
            viewBox={`0 0 ${PW} ${PH}`}
            onClick={handleSvgClick}
            role="img"
            aria-label="Basis expansion quadratic regression plot with vertical red residuals"
          >
            <defs>
              <clipPath id="gn-clip-quad">
                <rect x={PPAD.l} y={PPAD.t} width={PW - PPAD.l - PPAD.r} height={PH - PPAD.t - PPAD.b} />
              </clipPath>
            </defs>
            {renderAxes()}
            <g clipPath="url(#gn-clip-quad)">
              {/* Vertical red residuals */}
              {pts.map((p, i) => {
                const yhat = evalQuad(p.x);
                return (
                  <line
                    key={`qr-${i}`}
                    x1={sx(p.x)}
                    y1={sy(p.y)}
                    x2={sx(p.x)}
                    y2={sy(yhat)}
                    stroke="var(--gn-red)"
                    strokeWidth={2}
                  />
                );
              })}

              {/* Fitted green quadratic curve */}
              <path d={quadPath} fill="none" stroke="var(--gn-green)" strokeWidth={2.6} />

              {/* Green prediction markers on curve */}
              {pts.map((p, i) => (
                <circle
                  key={`qp-${i}`}
                  cx={sx(p.x)}
                  cy={sy(evalQuad(p.x))}
                  r={3}
                  fill="var(--gn-green)"
                />
              ))}

              {/* Blue observed data points */}
              {pts.map((p, i) => (
                <circle
                  key={`qo-${i}`}
                  cx={sx(p.x)}
                  cy={sy(p.y)}
                  r={4.8}
                  fill="var(--gn-blue)"
                  stroke="var(--surface)"
                  strokeWidth={1.6}
                />
              ))}
            </g>
          </svg>
        </div>

        {/* Equation directly under plot */}
        <div className="gn-plot-eq">
          <div className="gn-plot-eq-main">
            <MathFormula tex="\hat{y} = w_0 + w_1 x + w_2 x^2" />
          </div>
          <div className="gn-plot-eq-live">
            <span className="gn-green">
              ŷ = {quadW[0].toFixed(2)} {fmtSigned(quadW[1])}x {fmtSigned(quadW[2])}x²
            </span>
            <span className="gn-red">
              <strong>L = {quadLoss.toFixed(3)}</strong>
              {quadOverride && (
                <span style={{ opacity: 0.72, fontWeight: 500 }}>
                  {' '}(opt {optQuadLoss.toFixed(3)})
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Controls next to the quadratic plot */}
        <div className="gn-controls-quiet">
          <label className="gn-slider-row">
            <span>Curve w₂</span>
            <input
              type="range"
              min={-0.2}
              max={0.25}
              step={0.01}
              value={Number(quadW[2].toFixed(2))}
              onChange={(e) => {
                const nextW2 = Number(e.target.value);
                const cur = quadOverride ?? optQuad;
                setQuadOverride([cur[0], cur[1], nextW2]);
              }}
              aria-label="Quadratic curvature weight w2"
            />
            <span className="gn-slider-val">{quadW[2].toFixed(2)}</span>
          </label>
          <label className="gn-slider-row">
            <span>Slope w₁</span>
            <input
              type="range"
              min={-1.5}
              max={2.5}
              step={0.05}
              value={Number(quadW[1].toFixed(2))}
              onChange={(e) => {
                const cur = quadOverride ?? optQuad;
                setQuadOverride([cur[0], Number(e.target.value), cur[2]]);
              }}
              aria-label="Quadratic linear slope w1"
            />
            <span className="gn-slider-val">{quadW[1].toFixed(2)}</span>
          </label>
          <label className="gn-slider-row">
            <span>Intercept w₀</span>
            <input
              type="range"
              min={-2}
              max={9}
              step={0.1}
              value={Number(quadW[0].toFixed(2))}
              onChange={(e) => {
                const cur = quadOverride ?? optQuad;
                setQuadOverride([Number(e.target.value), cur[1], cur[2]]);
              }}
              aria-label="Quadratic intercept w0"
            />
            <span className="gn-slider-val">{quadW[0].toFixed(2)}</span>
          </label>
          <div className="gn-action-row">
            <button
              type="button"
              className="gn-link-btn"
              onClick={() => setQuadOverride([stats.w0, stats.w1, 0])}
            >
              Set w₂ = 0 (line)
            </button>
            <button
              type="button"
              className={`gn-link-btn ${!quadOverride ? 'active' : ''}`}
              onClick={() => setQuadOverride(null)}
            >
              Optimal OLS fit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   EXPANDABLE EXTRA 1: Categorical Encoding & Rank Trap (Commute Example)
   ══════════════════════════════════════════════════════════════════ */
const COMMUTE_ROWS = [
  { dist: 2.7, isWeekday: 1 as const, time: 25 },
  { dist: 4.1, isWeekday: 1 as const, time: 33 },
  { dist: 1.0, isWeekday: 0 as const, time: 15 },
  { dist: 5.2, isWeekday: 1 as const, time: 45 },
  { dist: 2.8, isWeekday: 0 as const, time: 22 },
];

export function CompactOneHotDemo() {
  const [mode, setMode] = useState<'drop' | 'full'>('drop');

  const { cols, X, rank, w, yhat } = useMemo(() => {
    const c =
      mode === 'drop'
        ? ['x₀ (1)', 'x₁ (dist)', 'x₂ (weekday)']
        : ['x₀ (1)', 'x₁ (dist)', 'x_wkdy', 'x_wknd'];
    const mat =
      mode === 'drop'
        ? COMMUTE_ROWS.map((r) => [1, r.dist, r.isWeekday])
        : COMMUTE_ROWS.map((r) => [1, r.dist, r.isWeekday, r.isWeekday === 1 ? 0 : 1]);
    const y = COMMUTE_ROWS.map((r) => r.time);
    const rnk = matrixRank(mat);
    const weights = fitOLSNormalEq(mat, y);
    const preds = weights
      ? mat.map((row) => row.reduce((a, v, j) => a + v * weights[j], 0))
      : null;
    return { cols: c, X: mat, rank: rnk, w: weights, yhat: preds };
  }, [mode]);

  return (
    <div className="gn-extra-stack">
      <p className="gn-note">
        Do not code categories as integers (Mon = 0, …, Sun = 6)—that invents fake spacing.
        Use one-hot columns instead, and <strong>drop one baseline category</strong> so the columns do not sum to the bias column{' '}
        <MathFormula tex="x_0 = 1" />.
      </p>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          type="button"
          className={`gn-link-btn ${mode === 'drop' ? 'active' : ''}`}
          onClick={() => setMode('drop')}
        >
          Drop 1 category (rank = 3, invertible)
        </button>
        <button
          type="button"
          className={`gn-link-btn ${mode === 'full' ? 'active' : ''}`}
          onClick={() => setMode('full')}
        >
          Keep all one-hot + bias (rank = 3 &lt; 4, singular!)
        </button>
      </div>

      <div className="table-wrap">
        <table className="data-table" style={{ fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }}>
          <thead>
            <tr>
              {cols.map((c) => (
                <th key={c}>{c}</th>
              ))}
              <th className="gn-blue">y (min)</th>
              <th className="gn-green">ŷ</th>
            </tr>
          </thead>
          <tbody>
            {X.map((row, i) => (
              <tr key={i}>
                {row.map((v, j) => (
                  <td key={j}>{j === 1 ? v.toFixed(1) : v}</td>
                ))}
                <td className="gn-blue"><strong>{COMMUTE_ROWS[i].time}</strong></td>
                <td className="gn-green">{yhat ? yhat[i].toFixed(2) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {w ? (
        <p className="gn-note" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.84rem' }}>
          <span className="gn-green">
            <strong>w = (XᵀX)⁻¹Xᵀy</strong> = [{w[0].toFixed(2)}, {w[1].toFixed(2)}, {w[2].toFixed(2)}]ᵀ
          </span>{' '}
          (rank = {rank} = D + 1)
        </p>
      ) : (
        <p className="gn-note gn-red">
          <strong>Not invertible:</strong>{' '}
          <MathFormula tex="x_{\text{wkdy}} + x_{\text{wknd}} = 1 = x_0" />, so{' '}
          <MathFormula tex="\operatorname{rank}(X) = 3 < 4" /> and <MathFormula tex="\det(X^\top X) = 0" />.
        </p>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   EXPANDABLE EXTRA 2: Outliers & Robust Losses (Squared vs L1 vs Huber)
   ══════════════════════════════════════════════════════════════════ */
const OUTLIER_CLEAN: DataPt[] = [
  { x: 0.05, y: 0.45 },
  { x: 0.14, y: 0.51 },
  { x: 0.22, y: 0.56 },
  { x: 0.31, y: 0.61 },
  { x: 0.37, y: 0.65 },
  { x: 0.43, y: 0.71 },
  { x: 0.55, y: 0.78 },
  { x: 0.72, y: 0.91 },
];
const OUTLIER_PT: DataPt = { x: 0.4, y: 1.5 };

function fitWeighted1D(pts: DataPt[], weights: number[]): [number, number] {
  let sw = 0, swx = 0, swy = 0, swxx = 0, swxy = 0;
  for (let i = 0; i < pts.length; i++) {
    const wt = weights[i];
    sw += wt;
    swx += wt * pts[i].x;
    swy += wt * pts[i].y;
    swxx += wt * pts[i].x * pts[i].x;
    swxy += wt * pts[i].x * pts[i].y;
  }
  const det = sw * swxx - swx * swx;
  if (Math.abs(det) < 1e-12) return [swy / Math.max(sw, 1e-9), 0];
  return [(swxx * swy - swx * swxy) / det, (sw * swxy - swx * swy) / det];
}

export function CompactOutlierDemo() {
  const [withOutlier, setWithOutlier] = useState(true);
  const [lam, setLam] = useState(4.0);
  const [mu, setMu] = useState(1.0);

  const pts = withOutlier ? [...OUTLIER_CLEAN, OUTLIER_PT] : OUTLIER_CLEAN;
  const threshold = lam / (2 * mu);

  const { ols, huber } = useMemo(() => {
    const o = fitWeighted1D(pts, pts.map(() => 1));
    let h: [number, number] = [...o];
    const delta = Math.max(0.04, 0.08 * threshold);
    for (let iter = 0; iter < 30; iter++) {
      const wts = pts.map((p) => {
        const r = Math.abs(p.y - (h[0] + h[1] * p.x));
        return r <= delta ? 1 : delta / r;
      });
      h = fitWeighted1D(pts, wts);
    }
    return { ols: o, huber: h };
  }, [pts, threshold]);

  const W = 380, H = 195, PAD = { l: 34, r: 14, t: 14, b: 24 };
  const sx = (x: number) => PAD.l + ((x + 0.05) / 0.95) * (W - PAD.l - PAD.r);
  const sy = (y: number) => H - PAD.b - ((y - 0.25) / 1.45) * (H - PAD.t - PAD.b);

  const sz = (z: number) => PAD.l + ((z + 4) / 8) * (W - PAD.l - PAD.r);
  const sl = (v: number) => H - PAD.b - (Math.min(16, v) / 16) * (H - PAD.t - PAD.b);
  const huberVal = (z: number) =>
    Math.abs(z) >= threshold ? lam * (Math.abs(z) - lam / (4 * mu)) : mu * z * z;
  const buildPath = (fn: (z: number) => number) =>
    Array.from({ length: 81 }, (_, i) => {
      const z = -4 + (i / 80) * 8;
      return `${i === 0 ? 'M' : 'L'} ${sz(z).toFixed(1)} ${sl(fn(z)).toFixed(1)}`;
    }).join(' ');

  return (
    <div className="gn-extra-stack">
      <p className="gn-note">
        Squared loss <MathFormula tex="z^2" /> amplifies large residuals quadratically. Absolute loss{' '}
        <MathFormula tex="|z|" /> resists outliers but is not differentiable at <MathFormula tex="0" />.{' '}
        <strong>Huber loss</strong> is quadratic near <MathFormula tex="0" /> and linear for{' '}
        <MathFormula tex="|z| \ge \frac{\lambda}{2\mu}" />, staying smooth everywhere while capping outlier gradients at{' '}
        <MathFormula tex="\pm\lambda" />.
      </p>

      <div className="gn-plots-grid">
        <div className="gn-plot-col">
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="OLS vs Huber fit with outlier">
              <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="var(--border-strong)" />
              <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="var(--border-strong)" />
              {/* OLS (red dashed — pulled by outlier) */}
              <line
                x1={sx(0)}
                y1={sy(ols[0])}
                x2={sx(0.85)}
                y2={sy(ols[0] + ols[1] * 0.85)}
                stroke="var(--gn-red)"
                strokeWidth={2.2}
                strokeDasharray="5 3"
              />
              {/* Huber (green solid — robust fit) */}
              <line
                x1={sx(0)}
                y1={sy(huber[0])}
                x2={sx(0.85)}
                y2={sy(huber[0] + huber[1] * 0.85)}
                stroke="var(--gn-green)"
                strokeWidth={2.5}
              />
              {pts.map((p, i) => (
                <circle
                  key={i}
                  cx={sx(p.x)}
                  cy={sy(p.y)}
                  r={withOutlier && i === pts.length - 1 ? 5.2 : 4}
                  fill={withOutlier && i === pts.length - 1 ? 'var(--gn-red)' : 'var(--gn-blue)'}
                />
              ))}
            </svg>
          </div>
          <div className="gn-action-row" style={{ fontSize: '0.8rem' }}>
            <span>
              <strong className="gn-red">-- Squared (OLS)</strong> &nbsp;·&nbsp;{' '}
              <strong className="gn-green">— Huber</strong>
            </span>
            <button
              type="button"
              className={`gn-link-btn ${withOutlier ? 'active' : ''}`}
              onClick={() => setWithOutlier((v) => !v)}
            >
              {withOutlier ? 'Remove outlier' : 'Add outlier'}
            </button>
          </div>
        </div>

        <div className="gn-plot-col">
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Squared vs Absolute vs Huber loss curves">
              <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="var(--border-strong)" />
              <line x1={sz(0)} y1={PAD.t} x2={sz(0)} y2={H - PAD.b} stroke="var(--border-strong)" />
              <path d={buildPath((z) => z * z)} fill="none" stroke="var(--gn-red)" strokeWidth={2} strokeDasharray="5 3" />
              <path d={buildPath((z) => Math.abs(z))} fill="none" stroke="var(--text-muted)" strokeWidth={1.8} strokeDasharray="2 3" />
              <path d={buildPath(huberVal)} fill="none" stroke="var(--gn-green)" strokeWidth={2.5} />
            </svg>
          </div>
          <div className="gn-controls-quiet">
            <label className="gn-slider-row">
              <span>Slope λ</span>
              <input type="range" min={1} max={6} step={0.5} value={lam} onChange={(e) => setLam(Number(e.target.value))} />
              <span className="gn-slider-val">{lam.toFixed(1)}</span>
            </label>
            <label className="gn-slider-row">
              <span>Curv. μ</span>
              <input type="range" min={0.5} max={2.5} step={0.25} value={mu} onChange={(e) => setMu(Number(e.target.value))} />
              <span className="gn-slider-val">{mu.toFixed(2)}</span>
            </label>
          </div>
        </div>
      </div>

      <div className="gn-math-lg">
        <MathFormula
          tex="h_{\lambda,\mu}(z) = \begin{cases} \mu z^2 & |z| < \tfrac{\lambda}{2\mu} \\ \lambda\!\left(|z| - \tfrac{\lambda}{4\mu}\right) & |z| \ge \tfrac{\lambda}{2\mu} \end{cases}, \qquad \nabla_{\mathbf{w}} L = -\frac{1}{N}\sum_{i=1}^N h'_{\lambda,\mu}(y_i - \mathbf{w}^\top \mathbf{x}_i)\,\mathbf{x}_i"
          display
        />
      </div>
    </div>
  );
}
