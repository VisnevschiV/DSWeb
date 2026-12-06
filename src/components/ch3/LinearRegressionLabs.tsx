import { useMemo, useState, type MouseEvent } from 'react';
import { AlertTriangle, Plus, RotateCcw } from 'lucide-react';
import { MathFormula } from '../Math';

/* ── Shared Linear Algebra Helpers ── */
function solveLinearSystem(A: number[][], b: number[]): number[] | null {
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

function fitOLSNormalEq(X: number[][], y: number[]): number[] | null {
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

/* ══════════════════════════════════════════════════════════════════
   LAB 1: Commute Time Design Matrix & One-Hot Rank Trap (Slides 3–16)
   ══════════════════════════════════════════════════════════════════ */
interface CommuteRow {
  dist: number;
  isWeekday: 0 | 1;
  dayLabel: string;
  time: number;
}

const INIT_COMMUTE: CommuteRow[] = [
  { dist: 2.7, isWeekday: 1, dayLabel: 'fri', time: 25 },
  { dist: 4.1, isWeekday: 1, dayLabel: 'mon', time: 33 },
  { dist: 1.0, isWeekday: 0, dayLabel: 'sun', time: 15 },
  { dist: 5.2, isWeekday: 1, dayLabel: 'tue', time: 45 },
  { dist: 2.8, isWeekday: 0, dayLabel: 'sat', time: 22 },
];

export function CommuteModelLab() {
  const [rows, setRows] = useState<CommuteRow[]>(INIT_COMMUTE);
  const [encoding, setEncoding] = useState<'binary' | 'onehot-full' | 'onehot-drop'>('binary');
  const [testDist, setTestDist] = useState(3.5);
  const [testWeekday, setTestWeekday] = useState<0 | 1>(1);
  const [newDist, setNewDist] = useState(3.0);
  const [newTime, setNewTime] = useState(28);

  const { X, cols, rank, w, preds } = useMemo(() => {
    let colNames: string[];
    let mat: number[][];
    if (encoding === 'binary') {
      colNames = ['x₀ (bias)', 'x₁ (dist)', 'x₂ (wkdy)'];
      mat = rows.map((r) => [1, r.dist, r.isWeekday]);
    } else if (encoding === 'onehot-full') {
      colNames = ['x₀ (bias)', 'x₁ (dist)', 'x_wkdy', 'x_wknd'];
      mat = rows.map((r) => [1, r.dist, r.isWeekday, r.isWeekday === 1 ? 0 : 1]);
    } else {
      colNames = ['x₀ (bias)', 'x₁ (dist)', 'x_wkdy (dropped wknd)'];
      mat = rows.map((r) => [1, r.dist, r.isWeekday]);
    }
    const y = rows.map((r) => r.time);
    const rnk = matrixRank(mat);
    const weights = fitOLSNormalEq(mat, y);
    const yhat = weights
      ? mat.map((row) => row.reduce((acc, v, j) => acc + v * weights[j], 0))
      : null;
    return { X: mat, cols: colNames, rank: rnk, w: weights, preds: yhat };
  }, [rows, encoding]);

  const invertible = rank === cols.length;
  const predTest = w ? w[0] + w[1] * testDist + w[2] * testWeekday : null;

  return (
    <div className="plot-card">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">Interactive Lab · Commute Time Model &amp; One-Hot Rank Trap</h3>
          <p style={{ fontSize: '0.82rem', margin: '0.2rem 0 0' }}>
            Exact Slide 12 dataset! Switch encoding to see why keeping <em>all</em> one-hot columns alongside the bias{' '}
            <MathFormula tex="x_0 = 1" /> makes <MathFormula tex="x_{\text{wkdy}} + x_{\text{wknd}} = x_0" /> → rank drops and{' '}
            <MathFormula tex="(X^\top X)^{-1}" /> breaks!
          </p>
        </div>
        <span className={`badge ${invertible ? 'teal' : 'coral'}`}>
          {invertible
            ? `rank(X) = ${rank} = D+1 · Invertible`
            : `rank(X) = ${rank} < ${cols.length} · Singular!`}
        </span>
      </div>

      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
        <button className={`mini-btn ${encoding === 'binary' ? 'active' : ''}`} onClick={() => setEncoding('binary')}>
          Slide 12 Binary (D+1 = 3)
        </button>
        <button className={`mini-btn ${encoding === 'onehot-full' ? 'active' : ''}`} onClick={() => setEncoding('onehot-full')}>
          Full One-Hot + Bias (Breaks Rank!)
        </button>
        <button className={`mini-btn ${encoding === 'onehot-drop' ? 'active' : ''}`} onClick={() => setEncoding('onehot-drop')}>
          Drop 1 Category (Fixed!)
        </button>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Design Matrix X and y */}
        <div>
          <div className="table-wrap">
            <table className="data-table" style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)' }}>
              <thead>
                <tr>
                  {cols.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                  <th>y (min)</th>
                  <th>ŷ</th>
                </tr>
              </thead>
              <tbody>
                {X.map((row, i) => (
                  <tr key={i}>
                    {row.map((v, j) => (
                      <td key={j}>{j === 1 ? v.toFixed(1) : v}</td>
                    ))}
                    <td><strong>{rows[i].time}</strong></td>
                    <td style={{ color: 'var(--accent)' }}>
                      {preds ? preds[i].toFixed(2) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add new training row */}
          <div className="plot-controls" style={{ marginTop: '0.55rem' }}>
            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Add row:</span>
              <input
                type="number"
                className="num-input"
                style={{ width: 54 }}
                step={0.5}
                min={0.5}
                max={15}
                value={newDist}
                onChange={(e) => setNewDist(Number(e.target.value) || 1)}
                title="Distance (km)"
              />
              <span style={{ fontSize: '0.74rem' }}>km,</span>
              <input
                type="number"
                className="num-input"
                style={{ width: 54 }}
                step={1}
                min={1}
                max={120}
                value={newTime}
                onChange={(e) => setNewTime(Number(e.target.value) || 10)}
                title="Commute time (min)"
              />
              <span style={{ fontSize: '0.74rem' }}>min</span>
              <button
                className="mini-btn active"
                onClick={() =>
                  setRows((prev) => [
                    ...prev,
                    { dist: newDist, isWeekday: testWeekday, dayLabel: testWeekday ? 'wkdy' : 'wknd', time: newTime },
                  ])
                }
              >
                <Plus size={12} /> Add
              </button>
              <button className="mini-btn" onClick={() => setRows(INIT_COMMUTE)}>
                <RotateCcw size={12} /> Reset
              </button>
            </div>
          </div>
        </div>

        {/* Right: Closed-form w + Test prediction */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {w ? (
            <div className="algo-box" style={{ lineHeight: 1.8 }}>
              <div>
                <strong>w = (XᵀX)⁻¹ Xᵀy</strong>:
              </div>
              <div style={{ color: 'var(--accent)' }}>
                w₀ (intercept) = <strong>{w[0].toFixed(2)}</strong> min
              </div>
              <div style={{ color: 'var(--teal)' }}>
                w₁ (per km) = <strong>{w[1].toFixed(2)}</strong> min/km
              </div>
              <div style={{ color: 'var(--violet)' }}>
                w₂ (weekday shift) = <strong>{w[2].toFixed(2)}</strong> min
              </div>
            </div>
          ) : (
            <div className="callout exam" style={{ margin: 0 }}>
              <AlertTriangle size={18} color="var(--coral)" className="callout-icon" />
              <div>
                <div className="callout-title" style={{ color: 'var(--coral)' }}>
                  XᵀX is NOT invertible!
                </div>
                <div className="callout-body">
                  Because <code>x_wkdy + x_wknd = 1 = x₀</code>, the columns are linearly dependent (rank = {rank} &lt; {cols.length}), so{' '}
                  <code>det(XᵀX) = 0</code>. Drop one one-hot column to restore full rank!
                </div>
              </div>
            </div>
          )}

          <div className="query-bar">
            <div className="query-input-group">
              <span>Dist:</span>
              <input
                type="number"
                className="num-input"
                style={{ width: 58 }}
                min={0}
                max={20}
                step={0.5}
                value={testDist}
                onChange={(e) => setTestDist(Number(e.target.value) || 0)}
              />
              <span>km</span>
              <button
                className={`mini-btn ${testWeekday === 1 ? 'active' : ''}`}
                onClick={() => setTestWeekday(1)}
              >
                Weekday
              </button>
              <button
                className={`mini-btn ${testWeekday === 0 ? 'active' : ''}`}
                onClick={() => setTestWeekday(0)}
              >
                Weekend
              </button>
            </div>
            <span className="query-result">
              {predTest !== null ? `ŷ = ${predTest.toFixed(1)} min` : 'Singular!'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 2: 1D Least Squares, Convex Loss Bowl & Ex. 2.3 Degree Comparison
   ══════════════════════════════════════════════════════════════════ */
type Pt = { x: number; y: number };

const EX23_DATA: Pt[] = [
  { x: 2, y: 5 },
  { x: 3, y: 6 },
  { x: 4, y: 5 },
  { x: 5, y: 9 },
  { x: 6, y: 7 },
  { x: 7, y: 10 },
];

export function LeastSquaresBowlLab() {
  const [pts, setPts] = useState<Pt[]>(EX23_DATA);
  const [degree, setDegree] = useState(1);
  const [queryX, setQueryX] = useState(4.5);
  const [manualW, setManualW] = useState<[number, number] | null>(null);

  // Fit polynomial of chosen degree via normal equations (scaled u = (x - 4.5)/3 for stability)
  const { wPoly, wLin, mse, evalAt, xMean, yMean, covXY, varX } = useMemo(() => {
    const n = pts.length;
    const xm = pts.reduce((a, p) => a + p.x, 0) / n;
    const ym = pts.reduce((a, p) => a + p.y, 0) / n;
    const vx = pts.reduce((a, p) => a + p.x * p.x, 0) / n - xm * xm;
    const cxy = pts.reduce((a, p) => a + p.x * p.y, 0) / n - xm * ym;
    const linW1 = vx > 1e-9 ? cxy / vx : 0;
    const linW0 = ym - linW1 * xm;

    const effDeg = Math.min(degree, Math.max(1, n - 1));
    const X = pts.map((p) => {
      const u = (p.x - 4.5) / 3;
      const row: number[] = [];
      let pw = 1;
      for (let j = 0; j <= effDeg; j++) {
        row.push(pw);
        pw *= u;
      }
      return row;
    });
    const y = pts.map((p) => p.y);
    const wp = fitOLSNormalEq(X, y) ?? [ym, ...new Array(effDeg).fill(0)];

    const evalFn = (x: number) => {
      if (degree === 1 && manualW) {
        return manualW[0] + manualW[1] * x;
      }
      const u = (x - 4.5) / 3;
      let sum = 0;
      let pw = 1;
      for (let j = 0; j < wp.length; j++) {
        sum += wp[j] * pw;
        pw *= u;
      }
      return sum;
    };

    const loss = pts.reduce((a, p) => a + (evalFn(p.x) - p.y) ** 2, 0) / (2 * n);
    return {
      wPoly: wp,
      wLin: [linW0, linW1] as [number, number],
      mse: loss * 2, // standard MSE = 1/N sum (y - yhat)^2
      evalAt: evalFn,
      xMean: xm,
      yMean: ym,
      covXY: cxy,
      varX: vx,
    };
  }, [pts, degree, manualW]);

  const activeW0 = manualW && degree === 1 ? manualW[0] : wLin[0];
  const activeW1 = manualW && degree === 1 ? manualW[1] : wLin[1];
  const predY = evalAt(queryX);

  const W = 400;
  const H = 215;
  const PAD = { l: 34, r: 16, t: 14, b: 26 };
  const sx = (x: number) => PAD.l + (x / 9) * (W - PAD.l - PAD.r);
  const sy = (y: number) => H - PAD.b - (y / 12) * (H - PAD.t - PAD.b);
  const invX = (px: number) => ((px - PAD.l) / (W - PAD.l - PAD.r)) * 9;
  const invY = (py: number) => ((H - PAD.b - py) / (H - PAD.t - PAD.b)) * 12;

  const handlePlotClick = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    if (px < PAD.l || px > W - PAD.r || py < PAD.t || py > H - PAD.b) return;
    const hit = pts.findIndex((p) => Math.hypot(sx(p.x) - px, sy(p.y) - py) < 10);
    if (hit !== -1 && pts.length > 2) {
      setPts((prev) => prev.filter((_, i) => i !== hit));
      setManualW(null);
      return;
    }
    const nx = Number(Math.max(0.4, Math.min(8.6, invX(px))).toFixed(2));
    const ny = Number(Math.max(0.4, Math.min(11.6, invY(py))).toFixed(2));
    setPts((prev) => [...prev, { x: nx, y: ny }]);
    setManualW(null);
  };

  const curveD = useMemo(() => {
    const d: string[] = [];
    for (let i = 0; i <= 110; i++) {
      const x = 0.3 + (i / 110) * 8.4;
      const y = Math.max(-1, Math.min(13, evalAt(x)));
      d.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
    }
    return d.join(' ');
  }, [evalAt, wPoly]);

  // 2D Loss contour for (w0, w1) centered around OLS (wLin)
  const S2 = 200;
  const w0Span = 4.0;
  const w1Span = 1.4;
  const sw0 = (v: number) => S2 / 2 + ((v - wLin[0]) / w0Span) * (S2 / 2 - 14);
  const sw1 = (v: number) => S2 / 2 - ((v - wLin[1]) / w1Span) * (S2 / 2 - 14);
  const invW0 = (px: number) => wLin[0] + ((px - S2 / 2) / (S2 / 2 - 14)) * w0Span;
  const invW1 = (py: number) => wLin[1] + ((S2 / 2 - py) / (S2 / 2 - 14)) * w1Span;

  const handleBowlClick = (e: MouseEvent<SVGSVGElement>) => {
    if (degree !== 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * S2;
    const py = ((e.clientY - rect.top) / rect.height) * S2;
    setManualW([invW0(px), invW1(py)]);
  };

  return (
    <div className="plot-card">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">Interactive Lab · Least Squares, Ex. 2.3 Basis Expansion &amp; Loss Bowl</h3>
          <p style={{ fontSize: '0.82rem', margin: '0.2rem 0 0' }}>
            Preloaded with <strong>Exercise 2.3</strong>. Click left plot to add/remove points, compare degree{' '}
            <MathFormula tex="d=1, 2, 5" /> (interpolates all 6 points with MSE = 0!), or click the right{' '}
            <MathFormula tex="\mathcal{L}(w_0,w_1)" /> bowl to test non-optimal lines!
          </p>
        </div>
        <span className="badge blue">MSE = {mse.toFixed(3)}</span>
      </div>

      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {[1, 2, 3, 5].map((d) => (
          <button
            key={d}
            className={`mini-btn ${degree === d ? 'active' : ''}`}
            onClick={() => {
              setDegree(d);
              setManualW(null);
            }}
          >
            {d === 1 ? 'Linear (d=1)' : d === 2 ? 'Quadratic (Ex. 2.3b)' : d === 5 ? 'Degree 5 (MSE → 0!)' : `Degree ${d}`}
          </button>
        ))}
        {manualW && degree === 1 && (
          <button className="mini-btn active" onClick={() => setManualW(null)}>
            Snap to OLS Minimum
          </button>
        )}
        <button
          className="mini-btn"
          onClick={() => {
            setPts(EX23_DATA);
            setDegree(1);
            setManualW(null);
          }}
        >
          <RotateCcw size={12} /> Reset Ex. 2.3
        </button>
      </div>

      <div className="grid-2" style={{ alignItems: 'center' }}>
        {/* Left: Data + Residuals */}
        <div className="plot-svg-wrap interactive">
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" onClick={handlePlotClick} role="img" aria-label="Least squares data fit">
            <defs>
              <clipPath id="ls-clip">
                <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} />
              </clipPath>
            </defs>
            <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="var(--border-strong)" />
            <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="var(--border-strong)" />

            <g clipPath="url(#ls-clip)">
              {/* Residuals */}
              {pts.map((p, i) => (
                <line
                  key={`res-${i}`}
                  x1={sx(p.x)}
                  y1={sy(p.y)}
                  x2={sx(p.x)}
                  y2={sy(evalAt(p.x))}
                  stroke="var(--teal)"
                  strokeWidth={1.6}
                  strokeDasharray="3 2"
                />
              ))}

              {/* Fitted model */}
              <path d={curveD} fill="none" stroke="var(--accent)" strokeWidth={2.5} />

              {/* Query probe */}
              <line x1={sx(queryX)} y1={sy(0)} x2={sx(queryX)} y2={sy(Math.max(0, Math.min(12, predY)))} stroke="var(--amber)" strokeDasharray="4 3" strokeWidth={1.4} />
              <circle cx={sx(queryX)} cy={sy(Math.max(0, Math.min(12, predY)))} r={5.2} fill="var(--amber)" stroke="var(--surface)" strokeWidth={1.8} />

              {/* Data points */}
              {pts.map((p, i) => (
                <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={4.4} fill="var(--surface)" stroke="var(--text)" strokeWidth={2} />
              ))}
            </g>
          </svg>
        </div>

        {/* Right: Convex Loss Bowl + Normal Equation Formula Breakdown */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          {degree === 1 ? (
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <div className="plot-svg-wrap interactive" style={{ width: 175, flexShrink: 0 }}>
                <svg viewBox={`0 0 ${S2} ${S2}`} width="100%" onClick={handleBowlClick} role="img" aria-label="Convex MSE loss bowl">
                  {/* 12x12 heatmap of L(w0, w1) */}
                  {Array.from({ length: 12 }, (_, ix) =>
                    Array.from({ length: 12 }, (_, iy) => {
                      const w0c = wLin[0] - w0Span + ((ix + 0.5) / 12) * 2 * w0Span;
                      const w1c = wLin[1] + w1Span - ((iy + 0.5) / 12) * 2 * w1Span;
                      const loss =
                        pts.reduce((a, p) => a + (w0c + w1c * p.x - p.y) ** 2, 0) / (2 * pts.length);
                      const intensity = Math.min(0.45, Math.log1p(loss) * 0.14);
                      const cell = (S2 - 28) / 12;
                      return (
                        <rect
                          key={`${ix}-${iy}`}
                          x={14 + ix * cell}
                          y={14 + iy * cell}
                          width={cell + 0.5}
                          height={cell + 0.5}
                          fill="var(--accent)"
                          opacity={intensity}
                        />
                      );
                    })
                  )}
                  {/* OLS Global Minimum */}
                  <circle cx={sw0(wLin[0])} cy={sw1(wLin[1])} r={4.5} fill="var(--teal)" stroke="var(--surface)" strokeWidth={1.6} />
                  {/* Active (w0, w1) */}
                  <circle cx={sw0(activeW0)} cy={sw1(activeW1)} r={5.5} fill="none" stroke="var(--amber)" strokeWidth={2.2} />
                  <text x={S2 - 14} y={S2 - 4} textAnchor="end" fontSize="9" fill="var(--text-muted)" fontFamily="var(--font-mono)">
                    w₀ (click bowl!)
                  </text>
                  <text x={14} y={11} fontSize="9" fill="var(--text-muted)" fontFamily="var(--font-mono)">
                    w₁
                  </text>
                </svg>
              </div>
              <div className="algo-box" style={{ flex: 1, fontSize: '0.75rem', lineHeight: 1.7 }}>
                <div>x̄ = {xMean.toFixed(2)}, ȳ = {yMean.toFixed(2)}</div>
                <div>cov(x,y) = {covXY.toFixed(2)}</div>
                <div>var(x) = {varX.toFixed(2)}</div>
                <div style={{ color: 'var(--teal)' }}>
                  w₁* = cov/var = <strong>{wLin[1].toFixed(2)}</strong>
                </div>
                <div style={{ color: 'var(--teal)' }}>
                  w₀* = ȳ − w₁*x̄ = <strong>{wLin[0].toFixed(2)}</strong>
                </div>
              </div>
            </div>
          ) : (
            <div className="algo-box" style={{ lineHeight: 1.75 }}>
              <div>
                <strong>Degree {degree}</strong> fits {degree + 1} parameters to {pts.length} points.
              </div>
              <div>
                Train MSE = <strong>{mse.toFixed(4)}</strong>
              </div>
              <div style={{ color: degree >= pts.length - 1 ? 'var(--coral)' : 'var(--text-secondary)' }}>
                {degree >= pts.length - 1
                  ? 'Zero training error! With N points, a degree N−1 polynomial passes through every point—memorising noise (overfitting).'
                  : 'Lower training MSE than linear, but watch whether extra curvature generalises to unseen x.'}
              </div>
            </div>
          )}

          <div className="query-bar">
            <div className="query-input-group">
              <span>Test x =</span>
              <input
                type="number"
                className="num-input"
                min={0}
                max={9}
                step={0.2}
                value={queryX}
                onChange={(e) => setQueryX(Number(e.target.value) || 0)}
              />
              <input
                type="range"
                min={0.5}
                max={8.5}
                step={0.1}
                value={queryX}
                onChange={(e) => setQueryX(Number(e.target.value))}
                style={{ width: 85, accentColor: 'var(--amber)' }}
              />
            </div>
            <span className="query-result">ŷ = {predY.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 3: Outlier Robustness · Squared vs Absolute vs Huber Loss (Slide 17 & Ex. 2.6)
   ══════════════════════════════════════════════════════════════════ */
const OUTLIER_BASE: Pt[] = [
  { x: 0.05, y: 0.45 },
  { x: 0.14, y: 0.51 },
  { x: 0.22, y: 0.56 },
  { x: 0.31, y: 0.61 },
  { x: 0.37, y: 0.65 },
  { x: 0.43, y: 0.71 },
  { x: 0.55, y: 0.78 },
  { x: 0.72, y: 0.91 },
  { x: 0.40, y: 1.50 }, // Slide 17 outlier!
];

function fitWeighted1D(pts: Pt[], weights: number[]): [number, number] {
  let sw = 0;
  let swx = 0;
  let swy = 0;
  let swxx = 0;
  let swxy = 0;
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
  const w0 = (swxx * swy - swx * swxy) / det;
  const w1 = (sw * swxy - swx * swy) / det;
  return [w0, w1];
}

function fitRobustLines(pts: Pt[], deltaHuber: number) {
  const ols = fitWeighted1D(
    pts,
    pts.map(() => 1)
  );

  // IRLS for L1 (Absolute loss)
  let l1: [number, number] = [...ols];
  for (let iter = 0; iter < 30; iter++) {
    const wts = pts.map((p) => 1 / Math.max(0.015, Math.abs(p.y - (l1[0] + l1[1] * p.x))));
    l1 = fitWeighted1D(pts, wts);
  }

  // IRLS for Huber loss with threshold delta = lambda / (2 * mu)
  let huber: [number, number] = [...ols];
  for (let iter = 0; iter < 30; iter++) {
    const wts = pts.map((p) => {
      const r = Math.abs(p.y - (huber[0] + huber[1] * p.x));
      return r <= deltaHuber ? 1 : deltaHuber / r;
    });
    huber = fitWeighted1D(pts, wts);
  }

  return { ols, l1, huber };
}

export function OutlierHuberLab() {
  const [pts, setPts] = useState<Pt[]>(OUTLIER_BASE);
  const [lam, setLam] = useState(4.0);
  const [mu, setMu] = useState(1.0);
  const [probeZ, setProbeZ] = useState(2.0);

  const threshold = lam / (2 * mu);
  const huberVal = (z: number) =>
    Math.abs(z) >= threshold ? lam * (Math.abs(z) - lam / (4 * mu)) : mu * z * z;
  const huberGrad = (z: number) =>
    Math.abs(z) >= threshold ? lam * Math.sign(z) : 2 * mu * z;

  // For the normalized [0,1] data plot, scale Huber threshold sensibly (0.15 * threshold/2)
  const dataDelta = Math.max(0.04, 0.08 * threshold);
  const { ols, l1, huber } = useMemo(() => fitRobustLines(pts, dataDelta), [pts, dataDelta]);

  // Left plot (Data + 3 lines)
  const W = 380;
  const H = 205;
  const PAD = { l: 34, r: 14, t: 14, b: 24 };
  const sx = (x: number) => PAD.l + ((x + 0.1) / 1.1) * (W - PAD.l - PAD.r);
  const sy = (y: number) => H - PAD.b - ((y - 0.2) / 1.5) * (H - PAD.t - PAD.b);
  const invX = (px: number) => -0.1 + ((px - PAD.l) / (W - PAD.l - PAD.r)) * 1.1;
  const invY = (py: number) => 0.2 + ((H - PAD.b - py) / (H - PAD.t - PAD.b)) * 1.5;

  const handleDataClick = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    if (px < PAD.l || px > W - PAD.r || py < PAD.t || py > H - PAD.b) return;
    const hit = pts.findIndex((p) => Math.hypot(sx(p.x) - px, sy(p.y) - py) < 10);
    if (hit !== -1 && pts.length > 3) {
      setPts((prev) => prev.filter((_, i) => i !== hit));
      return;
    }
    setPts((prev) => [
      ...prev,
      {
        x: Number(Math.max(-0.05, Math.min(0.95, invX(px))).toFixed(2)),
        y: Number(Math.max(0.25, Math.min(1.65, invY(py))).toFixed(2)),
      },
    ]);
  };

  // Right plot (Loss shape comparison for z in [-4, 4])
  const sz = (z: number) => PAD.l + ((z + 4) / 8) * (W - PAD.l - PAD.r);
  const sl = (v: number) => H - PAD.b - (Math.min(16, v) / 16) * (H - PAD.t - PAD.b);

  const buildLossPath = (fn: (z: number) => number) => {
    const d: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const z = -4 + (i / 100) * 8;
      d.push(`${i === 0 ? 'M' : 'L'} ${sz(z).toFixed(1)} ${sl(fn(z)).toFixed(1)}`);
    }
    return d.join(' ');
  };

  return (
    <div className="plot-card">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">Interactive Lab · Outliers &amp; Huber vs. Absolute vs. Squared Loss</h3>
          <p style={{ fontSize: '0.82rem', margin: '0.2rem 0 0' }}>
            <strong>Left (Slide 17):</strong> Click to add/remove outliers and compare how Squared (blue), Absolute (coral),
            and Huber (teal) fits react. <strong>Right (Ex. 2.6):</strong> Compare <MathFormula tex="z^2, |z|, h_{\lambda,\mu}(z)" />.
          </p>
        </div>
        <span className="badge amber">Slide 17 · Ex. 2.6</span>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Data with Outlier */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div className="plot-svg-wrap interactive">
            <svg viewBox={`0 0 ${W} ${H}`} width="100%" onClick={handleDataClick} role="img" aria-label="Regression lines with outlier">
              <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="var(--border-strong)" />
              <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="var(--border-strong)" />

              {/* Squared (OLS) */}
              <line x1={sx(-0.08)} y1={sy(ols[0] + ols[1] * -0.08)} x2={sx(0.95)} y2={sy(ols[0] + ols[1] * 0.95)} stroke="var(--accent)" strokeWidth={2.3} />
              {/* Absolute (L1) */}
              <line x1={sx(-0.08)} y1={sy(l1[0] + l1[1] * -0.08)} x2={sx(0.95)} y2={sy(l1[0] + l1[1] * 0.95)} stroke="var(--coral)" strokeWidth={2.2} strokeDasharray="5 3" />
              {/* Huber */}
              <line x1={sx(-0.08)} y1={sy(huber[0] + huber[1] * -0.08)} x2={sx(0.95)} y2={sy(huber[0] + huber[1] * 0.95)} stroke="var(--teal)" strokeWidth={2.3} />

              {pts.map((p, i) => (
                <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={4.2} fill="var(--surface)" stroke="var(--text)" strokeWidth={2} />
              ))}
            </svg>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', flexWrap: 'wrap', gap: '0.4rem' }}>
            <div style={{ display: 'flex', gap: '0.65rem' }}>
              <span style={{ color: 'var(--accent)', fontWeight: 700 }}>— Squared (OLS)</span>
              <span style={{ color: 'var(--coral)', fontWeight: 700 }}>-- Absolute (L₁)</span>
              <span style={{ color: 'var(--teal)', fontWeight: 700 }}>— Huber</span>
            </div>
            <button className="mini-btn" onClick={() => setPts(OUTLIER_BASE)}>
              <RotateCcw size={12} /> Reset Outlier
            </button>
          </div>
        </div>

        {/* Right: Loss function curves (Ex. 2.6a) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div className="plot-svg-wrap">
            <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Loss functions comparison">
              <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="var(--border-strong)" />
              <line x1={sz(0)} y1={PAD.t} x2={sz(0)} y2={H - PAD.b} stroke="var(--border-strong)" />

              {/* Threshold markers ±λ/(2μ) */}
              {threshold <= 4 && (
                <>
                  <line x1={sz(threshold)} y1={PAD.t} x2={sz(threshold)} y2={H - PAD.b} stroke="var(--teal)" strokeDasharray="3 3" opacity={0.55} />
                  <line x1={sz(-threshold)} y1={PAD.t} x2={sz(-threshold)} y2={H - PAD.b} stroke="var(--teal)" strokeDasharray="3 3" opacity={0.55} />
                </>
              )}

              <path d={buildLossPath((z) => z * z)} fill="none" stroke="var(--accent)" strokeWidth={2} />
              <path d={buildLossPath((z) => Math.abs(z))} fill="none" stroke="var(--coral)" strokeWidth={2} strokeDasharray="5 3" />
              <path d={buildLossPath(huberVal)} fill="none" stroke="var(--teal)" strokeWidth={2.5} />

              {/* Probe residual z */}
              <circle cx={sz(probeZ)} cy={sl(huberVal(probeZ))} r={5} fill="var(--amber)" stroke="var(--surface)" strokeWidth={1.8} />
            </svg>
          </div>

          <div className="plot-controls">
            <label className="slider-label" style={{ minWidth: 110 }}>
              <span>λ</span>
              <input type="range" min={1} max={6} step={0.5} value={lam} onChange={(e) => setLam(Number(e.target.value))} />
              <span className="mono-val">{lam.toFixed(1)}</span>
            </label>
            <label className="slider-label" style={{ minWidth: 110 }}>
              <span>μ</span>
              <input type="range" min={0.5} max={2.5} step={0.25} value={mu} onChange={(e) => setMu(Number(e.target.value))} />
              <span className="mono-val">{mu.toFixed(2)}</span>
            </label>
          </div>

          <div className="query-bar">
            <label className="slider-label" style={{ minWidth: 130 }}>
              <span>Residual z</span>
              <input type="range" min={-3.8} max={3.8} step={0.2} value={probeZ} onChange={(e) => setProbeZ(Number(e.target.value))} />
              <span className="mono-val">{probeZ.toFixed(1)}</span>
            </label>
            <span className="query-result">
              h(z)={huberVal(probeZ).toFixed(2)} · h&apos;(z)={huberGrad(probeZ).toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
