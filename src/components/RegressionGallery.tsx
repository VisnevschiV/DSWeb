import { useMemo, useState, type MouseEvent } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { MathFormula } from './Math';

type Pt = { x: number; y: number };

/* ── Linear Algebra & Solvers ── */
function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivotRow][col])) pivotRow = r;
    }
    [M[col], M[pivotRow]] = [M[pivotRow], M[col]];
    const pivot = M[col][col];
    if (Math.abs(pivot) < 1e-12) continue;
    for (let j = col; j <= n; j++) M[col][j] /= pivot;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) M[r][j] -= factor * M[col][j];
    }
  }
  return M.map((row) => row[n]);
}

function fitOLS(pts: Pt[]) {
  if (pts.length === 0) return { w0: 0, w1: 0, mse: 0 };
  if (pts.length === 1) return { w0: pts[0].y, w1: 0, mse: 0 };
  const n = pts.length;
  const mx = pts.reduce((a, p) => a + p.x, 0) / n;
  const my = pts.reduce((a, p) => a + p.y, 0) / n;
  let num = 0;
  let den = 0;
  for (const p of pts) {
    num += (p.x - mx) * (p.y - my);
    den += (p.x - mx) ** 2;
  }
  const w1 = den > 1e-9 ? num / den : 0;
  const w0 = my - w1 * mx;
  const mse = pts.reduce((a, p) => a + (p.y - (w0 + w1 * p.x)) ** 2, 0) / n;
  return { w0, w1, mse };
}

function fitPolyRidge(
  pts: Pt[],
  degree: number,
  lambda: number,
  xCenter = 5,
  xScale = 5
): number[] {
  const p = degree + 1;
  if (pts.length === 0) return new Array<number>(p).fill(0);
  const Phi = pts.map((pt) => {
    const u = (pt.x - xCenter) / xScale;
    const row = new Array<number>(p);
    let pow = 1;
    for (let j = 0; j < p; j++) {
      row[j] = pow;
      pow *= u;
    }
    return row;
  });
  const XtX = Array.from({ length: p }, () => new Array<number>(p).fill(0));
  const Xty = new Array<number>(p).fill(0);
  for (let i = 0; i < pts.length; i++) {
    for (let j = 0; j < p; j++) {
      Xty[j] += Phi[i][j] * pts[i].y;
      for (let k = 0; k < p; k++) XtX[j][k] += Phi[i][j] * Phi[i][k];
    }
  }
  for (let j = 1; j < p; j++) XtX[j][j] += lambda;
  XtX[0][0] += 1e-8;
  return solveLinearSystem(XtX, Xty);
}

function evalPoly(w: number[], x: number, xCenter = 5, xScale = 5): number {
  const u = (x - xCenter) / xScale;
  let sum = 0;
  let pow = 1;
  for (let j = 0; j < w.length; j++) {
    sum += w[j] * pow;
    pow *= u;
  }
  return sum;
}

function fitLogistic1D(pts: { x: number; y: 0 | 1 }[]) {
  if (pts.length === 0) return { w0: 0, w1: 1 };
  let w0 = -4;
  let w1 = 0.8;
  const lr = 0.08;
  const reg = 0.015;
  for (let iter = 0; iter < 400; iter++) {
    let g0 = 0;
    let g1 = 0;
    for (const p of pts) {
      const z = Math.max(-20, Math.min(20, w0 + w1 * p.x));
      const prob = 1 / (1 + Math.exp(-z));
      const err = prob - p.y;
      g0 += err;
      g1 += err * p.x;
    }
    w0 -= (lr * g0) / pts.length;
    w1 -= (lr * (g1 / pts.length + reg * w1));
  }
  return { w0, w1 };
}

/* ── SVG Coordinate System ── */
const W = 420;
const H = 230;
const PAD = { l: 38, r: 16, t: 16, b: 28 };

function makeScales(xMin: number, xMax: number, yMin: number, yMax: number) {
  const sx = (x: number) =>
    PAD.l + ((x - xMin) / (xMax - xMin)) * (W - PAD.l - PAD.r);
  const sy = (y: number) =>
    H - PAD.b - ((y - yMin) / (yMax - yMin)) * (H - PAD.t - PAD.b);
  const invX = (px: number) =>
    xMin + ((px - PAD.l) / (W - PAD.l - PAD.r)) * (xMax - xMin);
  const invY = (py: number) =>
    yMin + ((H - PAD.b - py) / (H - PAD.t - PAD.b)) * (yMax - yMin);
  return { sx, sy, invX, invY };
}

function getSvgCoords(e: MouseEvent<SVGSVGElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  return {
    px: ((e.clientX - rect.left) / rect.width) * W,
    py: ((e.clientY - rect.top) / rect.height) * H,
  };
}

function Axes({
  xMin,
  xMax,
  yMin,
  yMax,
  xLabel = 'x',
  yLabel = 'y',
}: {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  xLabel?: string;
  yLabel?: string;
}) {
  const { sx, sy } = makeScales(xMin, xMax, yMin, yMax);
  const xTicks = [xMin, (xMin + xMax) / 2, xMax];
  const yTicks = [yMin, (yMin + yMax) / 2, yMax];

  return (
    <g style={{ pointerEvents: 'none' }}>
      {yTicks.map((t) => (
        <g key={`y-${t}`}>
          <line
            x1={PAD.l}
            y1={sy(t)}
            x2={W - PAD.r}
            y2={sy(t)}
            stroke="var(--border)"
            strokeDasharray="3 3"
          />
          <text
            x={PAD.l - 6}
            y={sy(t) + 3}
            textAnchor="end"
            fill="var(--text-muted)"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
          >
            {Number.isInteger(t) ? t : t.toFixed(1)}
          </text>
        </g>
      ))}
      {xTicks.map((t) => (
        <text
          key={`x-${t}`}
          x={sx(t)}
          y={H - 8}
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
        >
          {Number.isInteger(t) ? t : t.toFixed(1)}
        </text>
      ))}
      <line
        x1={PAD.l}
        y1={H - PAD.b}
        x2={W - PAD.r}
        y2={H - PAD.b}
        stroke="var(--border-strong)"
        strokeWidth={1.2}
      />
      <line
        x1={PAD.l}
        y1={PAD.t}
        x2={PAD.l}
        y2={H - PAD.b}
        stroke="var(--border-strong)"
        strokeWidth={1.2}
      />
      <text
        x={W - PAD.r}
        y={H - 8}
        textAnchor="end"
        fill="var(--text-muted)"
        fontSize="10"
        fontFamily="var(--font-mono)"
      >
        {xLabel}
      </text>
      <text
        x={PAD.l + 6}
        y={PAD.t + 8}
        textAnchor="start"
        fill="var(--text-muted)"
        fontSize="10"
        fontFamily="var(--font-mono)"
      >
        {yLabel}
      </text>
    </g>
  );
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

/* ── 1. Linear Regression ── */
const INIT_LINEAR: Pt[] = [
  { x: 1.0, y: 2.0 },
  { x: 2.2, y: 2.9 },
  { x: 3.4, y: 3.3 },
  { x: 4.5, y: 4.4 },
  { x: 5.8, y: 4.8 },
  { x: 7.0, y: 5.9 },
  { x: 8.3, y: 6.5 },
];

function LinearRegressionCard() {
  const [pts, setPts] = useState<Pt[]>(INIT_LINEAR);
  const [queryX, setQueryX] = useState(5.0);
  const { sx, sy, invX, invY } = makeScales(0, 10, 0, 8);

  const fit = useMemo(() => fitOLS(pts), [pts]);
  const predY = fit.w0 + fit.w1 * queryX;

  const handleSvgClick = (e: MouseEvent<SVGSVGElement>) => {
    const { px, py } = getSvgCoords(e);
    if (px < PAD.l || px > W - PAD.r || py < PAD.t || py > H - PAD.b) return;
    // Remove point if clicked close to an existing one
    const hitIdx = pts.findIndex(
      (p) => Math.hypot(sx(p.x) - px, sy(p.y) - py) < 10
    );
    if (hitIdx !== -1 && pts.length > 2) {
      setPts((prev) => prev.filter((_, i) => i !== hitIdx));
      return;
    }
    const nx = Number(clamp(invX(px), 0.2, 9.8).toFixed(2));
    const ny = Number(clamp(invY(py), 0.2, 7.8).toFixed(2));
    setPts((prev) => [...prev, { x: nx, y: ny }]);
  };

  return (
    <article className="plot-card">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">1. Linear Regression</h3>
          <p style={{ fontSize: '0.83rem', margin: '0.2rem 0 0' }}>
            Fits a straight line to predict a continuous value <MathFormula tex="y" /> from <MathFormula tex="x" />.
            Click on the plot to add points (try adding an outlier!) or click a dot to remove it.
          </p>
        </div>
        <span className="badge blue">Regression</span>
      </div>

      <div className="plot-svg-wrap interactive">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          onClick={handleSvgClick}
          role="img"
          aria-label="Interactive Linear Regression Plot"
        >
          <Axes xMin={0} xMax={10} yMin={0} yMax={8} />

          {/* Residual segments */}
          {pts.map((p, i) => (
            <line
              key={`r-${i}`}
              x1={sx(p.x)}
              y1={sy(p.y)}
              x2={sx(p.x)}
              y2={sy(fit.w0 + fit.w1 * p.x)}
              stroke="var(--accent)"
              strokeDasharray="3 2"
              strokeWidth={1.1}
              opacity={0.55}
            />
          ))}

          {/* Fitted line */}
          <line
            x1={sx(0)}
            y1={sy(fit.w0)}
            x2={sx(10)}
            y2={sy(fit.w0 + fit.w1 * 10)}
            stroke="var(--accent)"
            strokeWidth={2.5}
          />

          {/* Query crosshair & predicted point */}
          <line
            x1={sx(queryX)}
            y1={sy(0)}
            x2={sx(queryX)}
            y2={sy(clamp(predY, 0, 8))}
            stroke="var(--amber)"
            strokeDasharray="4 3"
            strokeWidth={1.6}
          />
          <line
            x1={sx(0)}
            y1={sy(clamp(predY, 0, 8))}
            x2={sx(queryX)}
            y2={sy(clamp(predY, 0, 8))}
            stroke="var(--amber)"
            strokeDasharray="4 3"
            strokeWidth={1.6}
          />
          <circle
            cx={sx(queryX)}
            cy={sy(clamp(predY, 0, 8))}
            r={5.5}
            fill="var(--amber)"
            stroke="var(--surface)"
            strokeWidth={2}
          />

          {/* Training points */}
          {pts.map((p, i) => (
            <circle
              key={i}
              cx={sx(p.x)}
              cy={sy(p.y)}
              r={4.5}
              fill="var(--surface)"
              stroke="var(--text)"
              strokeWidth={2}
            />
          ))}
        </svg>
      </div>

      {/* Query X -> Get Y */}
      <div className="query-bar">
        <div className="query-input-group">
          <span>Test x =</span>
          <input
            type="number"
            className="num-input"
            min={0}
            max={10}
            step={0.2}
            value={queryX}
            onChange={(e) => setQueryX(clamp(Number(e.target.value) || 0, 0, 10))}
          />
          <input
            type="range"
            min={0}
            max={10}
            step={0.1}
            value={queryX}
            onChange={(e) => setQueryX(Number(e.target.value))}
            style={{ width: 90, accentColor: 'var(--amber)' }}
          />
        </div>
        <span className="query-result">ŷ = {predY.toFixed(2)}</span>
      </div>

      <div className="plot-controls">
        <span className="mono-val">
          ŷ = {fit.w0.toFixed(2)} {fit.w1 >= 0 ? '+' : '−'} {Math.abs(fit.w1).toFixed(2)}x
        </span>
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          <span className="mono-val">n = {pts.length}</span>
          <button
            className="mini-btn"
            onClick={() => setPts(INIT_LINEAR)}
            title="Reset points"
          >
            <RotateCcw size={12} /> Reset
          </button>
        </div>
      </div>
    </article>
  );
}

/* ── 2. Ridge Regression ── */
const INIT_RIDGE: Pt[] = [
  { x: 0.7, y: 1.4 },
  { x: 1.8, y: 3.1 },
  { x: 3.0, y: 4.5 },
  { x: 4.2, y: 3.6 },
  { x: 5.5, y: 2.9 },
  { x: 6.8, y: 4.4 },
  { x: 8.1, y: 6.0 },
  { x: 9.1, y: 6.4 },
];

function RidgeRegressionCard() {
  const [pts, setPts] = useState<Pt[]>(INIT_RIDGE);
  const [lambda, setLambda] = useState(0.5);
  const [queryX, setQueryX] = useState(4.8);
  const { sx, sy, invX, invY } = makeScales(0, 10, 0, 8);

  const { wRidge, wUnreg, ridgePath, unregPath } = useMemo(() => {
    const deg = 6;
    const wU = fitPolyRidge(pts, deg, 1e-6);
    const wR = fitPolyRidge(pts, deg, Math.max(lambda, 1e-6));

    const buildPath = (w: number[]) => {
      const steps = 110;
      const d: string[] = [];
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * 10;
        const y = clamp(evalPoly(w, x), -0.3, 8.3);
        d.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
      }
      return d.join(' ');
    };
    return {
      wRidge: wR,
      wUnreg: wU,
      ridgePath: buildPath(wR),
      unregPath: buildPath(wU),
    };
  }, [pts, lambda, sx, sy]);

  const predY = evalPoly(wRidge, queryX);
  const unregY = evalPoly(wUnreg, queryX);

  const handleSvgClick = (e: MouseEvent<SVGSVGElement>) => {
    const { px, py } = getSvgCoords(e);
    if (px < PAD.l || px > W - PAD.r || py < PAD.t || py > H - PAD.b) return;
    const hitIdx = pts.findIndex(
      (p) => Math.hypot(sx(p.x) - px, sy(p.y) - py) < 10
    );
    if (hitIdx !== -1 && pts.length > 2) {
      setPts((prev) => prev.filter((_, i) => i !== hitIdx));
      return;
    }
    const nx = Number(clamp(invX(px), 0.2, 9.8).toFixed(2));
    const ny = Number(clamp(invY(py), 0.2, 7.8).toFixed(2));
    setPts((prev) => [...prev, { x: nx, y: ny }]);
  };

  return (
    <article className="plot-card">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">2. Ridge Regression</h3>
          <p style={{ fontSize: '0.83rem', margin: '0.2rem 0 0' }}>
            Adds a penalty <MathFormula tex="\lambda" /> on large weights to keep the curve smooth instead of chasing every noisy point.
            Click to add points and drag <MathFormula tex="\lambda" /> to compare against the dashed unpenalised curve.
          </p>
        </div>
        <span className="badge teal">Regularised</span>
      </div>

      <div className="plot-svg-wrap interactive">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          onClick={handleSvgClick}
          role="img"
          aria-label="Interactive Ridge Regression Plot"
        >
          <Axes xMin={0} xMax={10} yMin={0} yMax={8} />

          {/* Unregularised reference */}
          <path
            d={unregPath}
            fill="none"
            stroke="var(--text-muted)"
            strokeDasharray="4 4"
            strokeWidth={1.4}
            opacity={0.6}
          />
          {/* Ridge curve */}
          <path d={ridgePath} fill="none" stroke="var(--teal)" strokeWidth={2.5} />

          {/* Query probe */}
          <line
            x1={sx(queryX)}
            y1={sy(0)}
            x2={sx(queryX)}
            y2={sy(clamp(predY, 0, 8))}
            stroke="var(--amber)"
            strokeDasharray="4 3"
            strokeWidth={1.6}
          />
          <circle
            cx={sx(queryX)}
            cy={sy(clamp(predY, 0, 8))}
            r={5.5}
            fill="var(--amber)"
            stroke="var(--surface)"
            strokeWidth={2}
          />

          {pts.map((p, i) => (
            <circle
              key={i}
              cx={sx(p.x)}
              cy={sy(p.y)}
              r={4.5}
              fill="var(--surface)"
              stroke="var(--text)"
              strokeWidth={2}
            />
          ))}
        </svg>
      </div>

      <div className="query-bar">
        <div className="query-input-group">
          <span>Test x =</span>
          <input
            type="number"
            className="num-input"
            min={0}
            max={10}
            step={0.2}
            value={queryX}
            onChange={(e) => setQueryX(clamp(Number(e.target.value) || 0, 0, 10))}
          />
          <input
            type="range"
            min={0}
            max={10}
            step={0.1}
            value={queryX}
            onChange={(e) => setQueryX(Number(e.target.value))}
            style={{ width: 90, accentColor: 'var(--amber)' }}
          />
        </div>
        <span className="query-result">
          ŷ = {predY.toFixed(2)}{' '}
          <span style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.74rem' }}>
            (no pen: {unregY.toFixed(2)})
          </span>
        </span>
      </div>

      <div className="plot-controls">
        <label className="slider-label">
          <span>Penalty λ</span>
          <input
            type="range"
            min={0}
            max={12}
            step={0.2}
            value={lambda}
            onChange={(e) => setLambda(Number(e.target.value))}
          />
          <span className="mono-val">λ = {lambda.toFixed(1)}</span>
        </label>
        <button className="mini-btn" onClick={() => setPts(INIT_RIDGE)}>
          <RotateCcw size={12} /> Reset
        </button>
      </div>
    </article>
  );
}

/* ── 3. Kernel Regression (Kernel Methods) ── */
const INIT_KERNEL: Pt[] = [
  { x: 0.9, y: 1.8 },
  { x: 2.3, y: 5.4 },
  { x: 3.7, y: 3.9 },
  { x: 5.0, y: 1.6 },
  { x: 6.4, y: 4.5 },
  { x: 7.7, y: 6.4 },
  { x: 9.0, y: 3.2 },
];

function KernelRegressionCard() {
  const [pts, setPts] = useState<Pt[]>(INIT_KERNEL);
  const [sigma, setSigma] = useState(1.1);
  const [queryX, setQueryX] = useState(5.5);
  const { sx, sy, invX, invY } = makeScales(0, 10, 0, 8);

  const { coeffs, curveD } = useMemo(() => {
    const n = pts.length;
    if (n === 0) return { coeffs: [] as number[], curveD: '' };
    const k = (a: number, b: number) =>
      Math.exp(-((a - b) ** 2) / (2 * sigma * sigma));
    const K = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => k(pts[i].x, pts[j].x) + (i === j ? 0.06 : 0))
    );
    const y = pts.map((p) => p.y);
    const alpha = solveLinearSystem(K, y);

    const steps = 120;
    const d: string[] = [];
    for (let s = 0; s <= steps; s++) {
      const x = (s / steps) * 10;
      let val = 0;
      for (let i = 0; i < n; i++) val += alpha[i] * k(x, pts[i].x);
      d.push(`${s === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(clamp(val, -0.3, 8.3)).toFixed(1)}`);
    }
    return { coeffs: alpha, curveD: d.join(' ') };
  }, [pts, sigma, sx, sy]);

  const predY = useMemo(() => {
    let val = 0;
    for (let i = 0; i < pts.length; i++) {
      val += coeffs[i] * Math.exp(-((queryX - pts[i].x) ** 2) / (2 * sigma * sigma));
    }
    return val;
  }, [coeffs, pts, queryX, sigma]);

  const handleSvgClick = (e: MouseEvent<SVGSVGElement>) => {
    const { px, py } = getSvgCoords(e);
    if (px < PAD.l || px > W - PAD.r || py < PAD.t || py > H - PAD.b) return;
    const hitIdx = pts.findIndex(
      (p) => Math.hypot(sx(p.x) - px, sy(p.y) - py) < 10
    );
    if (hitIdx !== -1 && pts.length > 2) {
      setPts((prev) => prev.filter((_, i) => i !== hitIdx));
      return;
    }
    const nx = Number(clamp(invX(px), 0.2, 9.8).toFixed(2));
    const ny = Number(clamp(invY(py), 0.2, 7.8).toFixed(2));
    setPts((prev) => [...prev, { x: nx, y: ny }]);
  };

  return (
    <article className="plot-card">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">3. Kernel Regression</h3>
          <p style={{ fontSize: '0.83rem', margin: '0.2rem 0 0' }}>
            Fits non-linear patterns by blending local bell-shaped kernels around each data point.
            Click to add points and adjust width <MathFormula tex="\sigma" /> to see local vs. global smoothing.
          </p>
        </div>
        <span className="badge violet">Kernel Methods</span>
      </div>

      <div className="plot-svg-wrap interactive">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          onClick={handleSvgClick}
          role="img"
          aria-label="Interactive Kernel Regression Plot"
        >
          <Axes xMin={0} xMax={10} yMin={0} yMax={8} />
          <path d={curveD} fill="none" stroke="var(--violet)" strokeWidth={2.5} />

          {/* Query probe */}
          <line
            x1={sx(queryX)}
            y1={sy(0)}
            x2={sx(queryX)}
            y2={sy(clamp(predY, 0, 8))}
            stroke="var(--amber)"
            strokeDasharray="4 3"
            strokeWidth={1.6}
          />
          <circle
            cx={sx(queryX)}
            cy={sy(clamp(predY, 0, 8))}
            r={5.5}
            fill="var(--amber)"
            stroke="var(--surface)"
            strokeWidth={2}
          />

          {pts.map((p, i) => (
            <circle
              key={i}
              cx={sx(p.x)}
              cy={sy(p.y)}
              r={4.5}
              fill="var(--surface)"
              stroke="var(--text)"
              strokeWidth={2}
            />
          ))}
        </svg>
      </div>

      <div className="query-bar">
        <div className="query-input-group">
          <span>Test x =</span>
          <input
            type="number"
            className="num-input"
            min={0}
            max={10}
            step={0.2}
            value={queryX}
            onChange={(e) => setQueryX(clamp(Number(e.target.value) || 0, 0, 10))}
          />
          <input
            type="range"
            min={0}
            max={10}
            step={0.1}
            value={queryX}
            onChange={(e) => setQueryX(Number(e.target.value))}
            style={{ width: 90, accentColor: 'var(--amber)' }}
          />
        </div>
        <span className="query-result">ŷ = {predY.toFixed(2)}</span>
      </div>

      <div className="plot-controls">
        <label className="slider-label">
          <span>Width σ</span>
          <input
            type="range"
            min={0.3}
            max={3.0}
            step={0.1}
            value={sigma}
            onChange={(e) => setSigma(Number(e.target.value))}
          />
          <span className="mono-val">σ = {sigma.toFixed(1)}</span>
        </label>
        <button className="mini-btn" onClick={() => setPts(INIT_KERNEL)}>
          <RotateCcw size={12} /> Reset
        </button>
      </div>
    </article>
  );
}

/* ── 4. Logistic Regression (Classification) ── */
const INIT_LOGISTIC: { x: number; y: 0 | 1 }[] = [
  { x: 1.0, y: 0 },
  { x: 2.0, y: 0 },
  { x: 3.1, y: 0 },
  { x: 4.0, y: 0 },
  { x: 4.8, y: 0 },
  { x: 5.4, y: 1 },
  { x: 6.3, y: 1 },
  { x: 7.4, y: 1 },
  { x: 8.5, y: 1 },
];

function LogisticRegressionCard() {
  const [pts, setPts] = useState<{ x: number; y: 0 | 1 }[]>(INIT_LOGISTIC);
  const [addClass, setAddClass] = useState<0 | 1>(1);
  const [queryX, setQueryX] = useState(5.0);
  const { sx, sy, invX } = makeScales(0, 10, -0.1, 1.15);

  const { w0, w1 } = useMemo(() => fitLogistic1D(pts), [pts]);
  const sigmoid = (x: number) => 1 / (1 + Math.exp(-(w0 + w1 * x)));
  const boundaryX = Math.abs(w1) > 1e-4 ? -w0 / w1 : 5;
  const predProb = sigmoid(queryX);
  const predClass = predProb >= 0.5 ? 1 : 0;

  const curveD = useMemo(() => {
    const d: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const x = (i / 100) * 10;
      d.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(sigmoid(x)).toFixed(1)}`);
    }
    return d.join(' ');
  }, [w0, w1, sx, sy]);

  const handleSvgClick = (e: MouseEvent<SVGSVGElement>) => {
    const { px, py } = getSvgCoords(e);
    if (px < PAD.l || px > W - PAD.r || py < PAD.t || py > H - PAD.b) return;
    const hitIdx = pts.findIndex(
      (p) => Math.hypot(sx(p.x) - px, sy(p.y) - py) < 11
    );
    if (hitIdx !== -1 && pts.length > 2) {
      setPts((prev) => prev.filter((_, i) => i !== hitIdx));
      return;
    }
    const nx = Number(clamp(invX(px), 0.2, 9.8).toFixed(2));
    setPts((prev) => [...prev, { x: nx, y: addClass }]);
  };

  return (
    <article className="plot-card trap">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">4. Logistic Regression</h3>
          <p style={{ fontSize: '0.83rem', margin: '0.2rem 0 0' }}>
            Despite the name, this is <strong>binary classification</strong>: it outputs a probability{' '}
            <MathFormula tex="P(y=1\mid x) \in (0,1)" />. Pick Class 0 or 1 below and click to add points!
          </p>
        </div>
        <span className="badge amber">Classification!</span>
      </div>

      <div className="plot-svg-wrap interactive">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          onClick={handleSvgClick}
          role="img"
          aria-label="Interactive Logistic Regression Plot"
        >
          {/* Decision boundary at P = 0.5 */}
          {boundaryX >= 0 && boundaryX <= 10 && (
            <line
              x1={sx(boundaryX)}
              y1={PAD.t}
              x2={sx(boundaryX)}
              y2={H - PAD.b}
              stroke="var(--text-muted)"
              strokeDasharray="4 4"
              strokeWidth={1.3}
            />
          )}

          <Axes xMin={0} xMax={10} yMin={0} yMax={1} yLabel="P(y=1)" />

          {/* Sigmoid curve */}
          <path d={curveD} fill="none" stroke="var(--teal)" strokeWidth={2.5} />

          {/* Query probe */}
          <line
            x1={sx(queryX)}
            y1={sy(0)}
            x2={sx(queryX)}
            y2={sy(predProb)}
            stroke="var(--amber)"
            strokeDasharray="4 3"
            strokeWidth={1.6}
          />
          <circle
            cx={sx(queryX)}
            cy={sy(predProb)}
            r={5.5}
            fill="var(--amber)"
            stroke="var(--surface)"
            strokeWidth={2}
          />

          {/* Binary points */}
          {pts.map((p, i) => (
            <circle
              key={i}
              cx={sx(p.x)}
              cy={sy(p.y)}
              r={4.8}
              fill={p.y === 1 ? 'var(--teal)' : 'var(--coral)'}
              stroke="var(--surface)"
              strokeWidth={1.8}
            />
          ))}
        </svg>
      </div>

      <div className="query-bar">
        <div className="query-input-group">
          <span>Test x =</span>
          <input
            type="number"
            className="num-input"
            min={0}
            max={10}
            step={0.2}
            value={queryX}
            onChange={(e) => setQueryX(clamp(Number(e.target.value) || 0, 0, 10))}
          />
          <input
            type="range"
            min={0}
            max={10}
            step={0.1}
            value={queryX}
            onChange={(e) => setQueryX(Number(e.target.value))}
            style={{ width: 90, accentColor: 'var(--amber)' }}
          />
        </div>
        <span className="query-result">
          P = {(predProb * 100).toFixed(0)}% → Class {predClass}
        </span>
      </div>

      <div className="plot-controls">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>Click adds:</span>
          <button
            className={`mini-btn ${addClass === 1 ? 'active' : ''}`}
            onClick={() => setAddClass(1)}
          >
            Class 1 (y=1)
          </button>
          <button
            className={`mini-btn ${addClass === 0 ? 'active' : ''}`}
            onClick={() => setAddClass(0)}
          >
            Class 0 (y=0)
          </button>
        </div>
        <button className="mini-btn" onClick={() => setPts(INIT_LOGISTIC)}>
          <RotateCcw size={12} /> Reset
        </button>
      </div>
    </article>
  );
}

/* ── Exported Gallery ── */
export function RegressionGallery() {
  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          marginBottom: '1rem',
          fontSize: '0.83rem',
          color: 'var(--text-muted)',
        }}
      >
        <Trash2 size={14} />
        <span>
          <strong>Tip:</strong> Click empty space on any plot to add a data point, click an existing point to remove it, and use <strong>Test x</strong> to read the model&apos;s prediction <MathFormula tex="\hat{y}" />.
        </span>
      </div>
      <div className="grid-2">
        <LinearRegressionCard />
        <RidgeRegressionCard />
        <KernelRegressionCard />
        <LogisticRegressionCard />
      </div>
    </div>
  );
}
