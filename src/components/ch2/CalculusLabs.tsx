import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   LAB 4: Differentiability, Extrema & Concavity Explorer (2.2.2–2.2.4)
   ══════════════════════════════════════════════════════════════════ */
interface FnSpec {
  id: string;
  label: string;
  tex: string;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  fn: (x: number) => number;
  df: (x: number) => number | null; // null at non-differentiable kink
  d2f: (x: number) => number | null;
  kinkInfo?: { x: number; leftSlope: number; rightSlope: number };
  presets: { label: string; x: number }[];
}

const CALC_FUNCTIONS: FnSpec[] = [
  {
    id: 'cubic215',
    label: 'Ex. 2.15 Cubic',
    tex: 'f(x) = x^3 - 6x^2 + 9x - 1',
    xMin: -0.5,
    xMax: 4.5,
    yMin: -3,
    yMax: 5.5,
    fn: (x) => x ** 3 - 6 * x ** 2 + 9 * x - 1,
    df: (x) => 3 * x ** 2 - 12 * x + 9,
    d2f: (x) => 6 * x - 12,
    presets: [
      { label: 'Max (x=1)', x: 1 },
      { label: 'Inflection (x=2)', x: 2 },
      { label: 'Min (x=3)', x: 3 },
    ],
  },
  {
    id: 'relu',
    label: 'ReLU (Ex. 2.13)',
    tex: 'f(x) = \\max(0, x)',
    xMin: -2.5,
    xMax: 2.5,
    yMin: -0.5,
    yMax: 2.6,
    fn: (x) => Math.max(0, x),
    df: (x) => (Math.abs(x) < 0.04 ? null : x > 0 ? 1 : 0),
    d2f: (x) => (Math.abs(x) < 0.04 ? null : 0),
    kinkInfo: { x: 0, leftSlope: 0, rightSlope: 1 },
    presets: [
      { label: 'x = −1', x: -1 },
      { label: 'Kink (x=0)', x: 0 },
      { label: 'x = 1', x: 1 },
    ],
  },
  {
    id: 'abs',
    label: '|x| (Ex. 2.12)',
    tex: 'f(x) = |x|',
    xMin: -2.5,
    xMax: 2.5,
    yMin: -0.4,
    yMax: 2.8,
    fn: (x) => Math.abs(x),
    df: (x) => (Math.abs(x) < 0.04 ? null : x > 0 ? 1 : -1),
    d2f: (x) => (Math.abs(x) < 0.04 ? null : 0),
    kinkInfo: { x: 0, leftSlope: -1, rightSlope: 1 },
    presets: [
      { label: 'x = −1', x: -1 },
      { label: 'Kink (x=0)', x: 0 },
      { label: 'x = 1', x: 1 },
    ],
  },
  {
    id: 'smoothrelu',
    label: 'Smooth ReLU (Ex. 2.14)',
    tex: 'f(x) = (\\max(0, 1-x))^2',
    xMin: -1.2,
    xMax: 2.5,
    yMin: -0.4,
    yMax: 4.8,
    fn: (x) => Math.max(0, 1 - x) ** 2,
    df: (x) => (x < 1 ? -2 * (1 - x) : 0),
    d2f: (x) => (Math.abs(x - 1) < 0.04 ? null : x < 1 ? 2 : 0),
    presets: [
      { label: 'x = 0', x: 0 },
      { label: 'Join (x=1, smooth!)', x: 1 },
      { label: 'x = 1.8', x: 1.8 },
    ],
  },
  {
    id: 'sigmoid',
    label: 'Sigmoid (Ex. 1.3c)',
    tex: '\\sigma(x) = \\frac{1}{1 + e^{-x}}',
    xMin: -5,
    xMax: 5,
    yMin: -0.15,
    yMax: 1.15,
    fn: (x) => 1 / (1 + Math.exp(-x)),
    df: (x) => {
      const s = 1 / (1 + Math.exp(-x));
      return s * (1 - s);
    },
    d2f: (x) => {
      const s = 1 / (1 + Math.exp(-x));
      return s * (1 - s) * (1 - 2 * s);
    },
    presets: [
      { label: 'x = −2', x: -2 },
      { label: 'Inflection (x=0)', x: 0 },
      { label: 'x = 2', x: 2 },
    ],
  },
];

export function DerivativeConcavityLab() {
  const [fnId, setFnId] = useState('cubic215');
  const [x0, setX0] = useState(1.0);

  const spec = CALC_FUNCTIONS.find((f) => f.id === fnId) ?? CALC_FUNCTIONS[0];
  const y0 = spec.fn(x0);
  const slope = spec.df(x0);
  const curv = spec.d2f(x0);

  const W = 420;
  const H = 205;
  const PAD = { l: 34, r: 16, t: 14, b: 24 };
  const sx = (x: number) => PAD.l + ((x - spec.xMin) / (spec.xMax - spec.xMin)) * (W - PAD.l - PAD.r);
  const sy = (y: number) => H - PAD.b - ((y - spec.yMin) / (spec.yMax - spec.yMin)) * (H - PAD.t - PAD.b);

  const curvePts: string[] = [];
  for (let i = 0; i <= 140; i++) {
    const x = spec.xMin + (i / 140) * (spec.xMax - spec.xMin);
    const y = Math.max(spec.yMin - 0.5, Math.min(spec.yMax + 0.5, spec.fn(x)));
    curvePts.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
  }

  let verdict = { label: 'Smooth', cls: 'blue' };
  if (slope === null) {
    verdict = { label: 'Not Differentiable (left ≠ right limit)', cls: 'coral' };
  } else if (Math.abs(slope) < 0.08 && curv !== null) {
    if (curv > 0.08) verdict = { label: "Local Minimum (f'=0, f''>0)", cls: 'teal' };
    else if (curv < -0.08) verdict = { label: "Local Maximum (f'=0, f''<0)", cls: 'amber' };
    else verdict = { label: "Stationary / Flat (f'=0)", cls: 'blue' };
  } else if (curv !== null && Math.abs(curv) < 0.08 && spec.id !== 'relu' && spec.id !== 'abs') {
    verdict = { label: "Inflection Point (f''=0)", cls: 'violet' };
  } else if (curv !== null && curv > 0) {
    verdict = { label: "Convex / Concave Up (f'' > 0)", cls: 'teal' };
  } else if (curv !== null && curv < 0) {
    verdict = { label: "Concave Down (f'' < 0)", cls: 'amber' };
  }

  const tangentSpan = (spec.xMax - spec.xMin) * 0.18;

  return (
    <div className="plot-card">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">Interactive Lab · Differentiability, Extrema &amp; Concavity</h3>
          <p style={{ fontSize: '0.82rem', margin: '0.2rem 0 0' }}>
            Pick a function from Chapter 2 &amp; slide <MathFormula tex="x_0" /> to inspect its tangent slope{' '}
            <MathFormula tex="f'(x_0)" /> and curvature <MathFormula tex="f''(x_0)" />. Compare sharp kinks (ReLU, <MathFormula tex="|x|" />) against smooth curves!
          </p>
        </div>
        <span className={`badge ${verdict.cls}`}>{verdict.label}</span>
      </div>

      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
        {CALC_FUNCTIONS.map((f) => (
          <button
            key={f.id}
            className={`mini-btn ${f.id === fnId ? 'active' : ''}`}
            onClick={() => {
              setFnId(f.id);
              setX0(f.presets[1]?.x ?? 0);
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid-2" style={{ alignItems: 'center' }}>
        <div className="plot-svg-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Function, tangent line, and concavity">
            <defs>
              <clipPath id="calc-clip">
                <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} />
              </clipPath>
            </defs>
            {/* Axes */}
            {spec.yMin <= 0 && spec.yMax >= 0 && (
              <line x1={PAD.l} y1={sy(0)} x2={W - PAD.r} y2={sy(0)} stroke="var(--border-strong)" strokeWidth={1.1} />
            )}
            {spec.xMin <= 0 && spec.xMax >= 0 && (
              <line x1={sx(0)} y1={PAD.t} x2={sx(0)} y2={H - PAD.b} stroke="var(--border-strong)" strokeWidth={1.1} />
            )}

            <g clipPath="url(#calc-clip)">
              {/* Curve */}
              <path d={curvePts.join(' ')} fill="none" stroke="var(--accent)" strokeWidth={2.5} />

              {/* Tangent line OR two conflicting one-sided slopes */}
              {slope !== null ? (
                <line
                  x1={sx(x0 - tangentSpan)}
                  y1={sy(y0 - slope * tangentSpan)}
                  x2={sx(x0 + tangentSpan)}
                  y2={sy(y0 + slope * tangentSpan)}
                  stroke="var(--amber)"
                  strokeWidth={2.1}
                />
              ) : spec.kinkInfo ? (
                <g>
                  <line
                    x1={sx(x0 - tangentSpan)}
                    y1={sy(y0 - spec.kinkInfo.leftSlope * tangentSpan)}
                    x2={sx(x0)}
                    y2={sy(y0)}
                    stroke="var(--coral)"
                    strokeWidth={2.2}
                    strokeDasharray="4 2"
                  />
                  <line
                    x1={sx(x0)}
                    y1={sy(y0)}
                    x2={sx(x0 + tangentSpan)}
                    y2={sy(y0 + spec.kinkInfo.rightSlope * tangentSpan)}
                    stroke="var(--teal)"
                    strokeWidth={2.2}
                    strokeDasharray="4 2"
                  />
                </g>
              ) : null}

              {/* Point cursor */}
              <line x1={sx(x0)} y1={PAD.t} x2={sx(x0)} y2={H - PAD.b} stroke="var(--border-strong)" strokeDasharray="3 3" />
              <circle cx={sx(x0)} cy={sy(y0)} r={5.2} fill="var(--amber)" stroke="var(--surface)" strokeWidth={2} />
            </g>
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div className="plot-formula">
            <MathFormula tex={spec.tex} />
          </div>

          <div className="query-bar">
            <label className="slider-label" style={{ minWidth: 150 }}>
              <span>x₀</span>
              <input
                type="range"
                min={spec.xMin + 0.1}
                max={spec.xMax - 0.1}
                step={0.05}
                value={x0}
                onChange={(e) => setX0(Number(e.target.value))}
              />
              <span className="mono-val">{x0.toFixed(2)}</span>
            </label>
          </div>

          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {spec.presets.map((p) => (
              <button key={p.label} className="mini-btn" onClick={() => setX0(p.x)}>
                {p.label}
              </button>
            ))}
          </div>

          <div className="algo-box" style={{ lineHeight: 1.75 }}>
            <div>
              f({x0.toFixed(2)}) = <strong>{y0.toFixed(3)}</strong>
            </div>
            <div>
              f&apos;({x0.toFixed(2)}) ={' '}
              {slope !== null ? (
                <strong>{slope.toFixed(3)}</strong>
              ) : (
                <strong style={{ color: 'var(--coral)' }}>
                  undefined (left={spec.kinkInfo?.leftSlope}, right={spec.kinkInfo?.rightSlope})
                </strong>
              )}
            </div>
            <div>
              f&apos;&apos;({x0.toFixed(2)}) ={' '}
              <strong>{curv !== null ? curv.toFixed(3) : 'undefined'}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 5: 2D Gradient, Steepest Descent Animation & Hessian (2.2.5)
   ══════════════════════════════════════════════════════════════════ */
interface SurfSpec {
  id: string;
  label: string;
  tex: string;
  f: (x: number, y: number) => number;
  grad: (x: number, y: number) => [number, number];
  hess: (x: number, y: number) => [[number, number], [number, number]];
  initPt: [number, number];
  lr: number;
}

const SURFACES: SurfSpec[] = [
  {
    id: 'bowl',
    label: 'Bowl: x² + 2y²',
    tex: 'f(x,y) = x^2 + 2y^2',
    f: (x, y) => x * x + 2 * y * y,
    grad: (x, y) => [2 * x, 4 * y],
    hess: () => [
      [2, 0],
      [0, 4],
    ],
    initPt: [2.1, 1.8],
    lr: 0.14,
  },
  {
    id: 'saddle',
    label: 'Saddle: x² − y²',
    tex: 'f(x,y) = x^2 - y^2',
    f: (x, y) => x * x - y * y,
    grad: (x, y) => [2 * x, -2 * y],
    hess: () => [
      [2, 0],
      [0, -2],
    ],
    initPt: [1.8, 0.45],
    lr: 0.12,
  },
  {
    id: 'ex15',
    label: 'Ex. 1.5: 3x³ + 2y² + xy',
    tex: 'f(x,y) = 3x^3 + 2y^2 + xy',
    f: (x, y) => 3 * x ** 3 + 2 * y * y + x * y,
    grad: (x, y) => [9 * x * x + y, 4 * y + x],
    hess: (x) => [
      [18 * x, 1],
      [1, 4],
    ],
    initPt: [0.8, 1.5],
    lr: 0.04,
  },
];

export function GradientDescent2DLab() {
  const [surfId, setSurfId] = useState('bowl');
  const surf = SURFACES.find((s) => s.id === surfId) ?? SURFACES[0];
  const [pt, setPt] = useState<[number, number]>(surf.initPt);
  const [trail, setTrail] = useState<[number, number][]>([surf.initPt]);
  const [running, setRunning] = useState(false);
  const timerRef = useRef<number | null>(null);

  const stopTimer = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRunning(false);
  };

  useEffect(() => () => stopTimer(), []);

  const switchSurface = (id: string) => {
    stopTimer();
    const next = SURFACES.find((s) => s.id === id) ?? SURFACES[0];
    setSurfId(id);
    setPt(next.initPt);
    setTrail([next.initPt]);
  };

  const runDescent = () => {
    stopTimer();
    setRunning(true);
    let cur: [number, number] = [...pt];
    let steps = 0;
    timerRef.current = window.setInterval(() => {
      const [gx, gy] = surf.grad(cur[0], cur[1]);
      const gnorm = Math.hypot(gx, gy);
      if (gnorm < 0.03 || steps >= 28) {
        stopTimer();
        return;
      }
      const nx = Math.max(-2.7, Math.min(2.7, cur[0] - surf.lr * gx));
      const ny = Math.max(-2.7, Math.min(2.7, cur[1] - surf.lr * gy));
      cur = [nx, ny];
      steps++;
      setPt(cur);
      setTrail((prev) => [...prev, cur]);
    }, 95);
  };

  const S = 250;
  const R = 2.8;
  const sx = (x: number) => S / 2 + (x / R) * (S / 2 - 14);
  const sy = (y: number) => S / 2 - (y / R) * (S / 2 - 14);
  const invX = (px: number) => ((px - S / 2) / (S / 2 - 14)) * R;
  const invY = (py: number) => ((S / 2 - py) / (S / 2 - 14)) * R;

  const handleClick = (e: MouseEvent<SVGSVGElement>) => {
    stopTimer();
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * S;
    const py = ((e.clientY - rect.top) / rect.height) * S;
    const nx = Number(Math.max(-2.6, Math.min(2.6, invX(px))).toFixed(2));
    const ny = Number(Math.max(-2.6, Math.min(2.6, invY(py))).toFixed(2));
    setPt([nx, ny]);
    setTrail([[nx, ny]]);
  };

  const [gx, gy] = surf.grad(pt[0], pt[1]);
  const gNorm = Math.hypot(gx, gy);
  const scaleArrow = gNorm > 1e-6 ? Math.min(0.95, 0.35 + gNorm * 0.1) / gNorm : 0;
  const Hmat = surf.hess(pt[0], pt[1]);

  // Background heatmap tiles (16x16 lightweight SVG grid)
  const cells = 15;
  const tileStep = (2 * R) / cells;
  const tileW = (S - 28) / cells;

  return (
    <div className="plot-card">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">Interactive Lab · Gradient (Steepest Ascent/Descent) &amp; Hessian</h3>
          <p style={{ fontSize: '0.82rem', margin: '0.2rem 0 0' }}>
            Click anywhere to evaluate <MathFormula tex="\nabla f" /> (coral = steepest ascent) and{' '}
            <MathFormula tex="-\nabla f" /> (teal = steepest descent), then hit <strong>Roll Downhill</strong> to animate gradient descent!
          </p>
        </div>
        <span className="badge teal">2.2.5</span>
      </div>

      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
        {SURFACES.map((s) => (
          <button key={s.id} className={`mini-btn ${s.id === surfId ? 'active' : ''}`} onClick={() => switchSurface(s.id)}>
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid-2" style={{ alignItems: 'center' }}>
        <div>
          <div className="plot-svg-wrap interactive" style={{ maxWidth: 300, margin: '0 auto' }}>
            <svg viewBox={`0 0 ${S} ${S}`} width="100%" onClick={handleClick} role="img" aria-label="2D Gradient and Descent Contours">
              <defs>
                <marker id="g-up" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--coral)" />
                </marker>
                <marker id="g-dn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--teal)" />
                </marker>
              </defs>

              {/* Soft contour heatmap */}
              {Array.from({ length: cells }, (_, ix) =>
                Array.from({ length: cells }, (_, iy) => {
                  const cx = -R + (ix + 0.5) * tileStep;
                  const cy = R - (iy + 0.5) * tileStep;
                  const val = surf.f(cx, cy);
                  const norm = Math.tanh(val / 8); // -1 .. 1
                  const fill = norm >= 0 ? 'var(--accent)' : 'var(--teal)';
                  return (
                    <rect
                      key={`${ix}-${iy}`}
                      x={14 + ix * tileW}
                      y={14 + iy * tileW}
                      width={tileW + 0.5}
                      height={tileW + 0.5}
                      fill={fill}
                      opacity={0.04 + Math.abs(norm) * 0.22}
                    />
                  );
                })
              )}

              {/* Axes */}
              <line x1={14} y1={sy(0)} x2={S - 14} y2={sy(0)} stroke="var(--border-strong)" strokeDasharray="3 3" />
              <line x1={sx(0)} y1={14} x2={sx(0)} y2={S - 14} stroke="var(--border-strong)" strokeDasharray="3 3" />

              {/* Descent trail */}
              {trail.length > 1 && (
                <polyline
                  fill="none"
                  stroke="var(--amber)"
                  strokeWidth={2}
                  points={trail.map(([tx, ty]) => `${sx(tx).toFixed(1)},${sy(ty).toFixed(1)}`).join(' ')}
                />
              )}

              {/* +Gradient (steepest ascent, coral) & -Gradient (steepest descent, teal) */}
              {gNorm > 1e-4 && (
                <>
                  <line
                    x1={sx(pt[0])}
                    y1={sy(pt[1])}
                    x2={sx(pt[0] + gx * scaleArrow)}
                    y2={sy(pt[1] + gy * scaleArrow)}
                    stroke="var(--coral)"
                    strokeWidth={2.2}
                    markerEnd="url(#g-up)"
                  />
                  <line
                    x1={sx(pt[0])}
                    y1={sy(pt[1])}
                    x2={sx(pt[0] - gx * scaleArrow)}
                    y2={sy(pt[1] - gy * scaleArrow)}
                    stroke="var(--teal)"
                    strokeWidth={2.4}
                    markerEnd="url(#g-dn)"
                  />
                </>
              )}

              <circle cx={sx(pt[0])} cy={sy(pt[1])} r={5.2} fill="var(--amber)" stroke="var(--surface)" strokeWidth={2} />
            </svg>
          </div>

          <div className="plot-controls" style={{ marginTop: '0.55rem' }}>
            <button className="icon-btn primary" onClick={runDescent} disabled={running}>
              <Play size={13} /> Roll Downhill (−∇f)
            </button>
            <button
              className="mini-btn"
              onClick={() => {
                stopTimer();
                setPt(surf.initPt);
                setTrail([surf.initPt]);
              }}
            >
              <RotateCcw size={12} /> Reset
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div className="plot-formula">
            <MathFormula tex={surf.tex} />
          </div>

          <div className="query-bar">
            <div className="query-input-group">
              <span>a = (</span>
              <input
                type="number"
                className="num-input"
                style={{ width: 52 }}
                step={0.2}
                value={pt[0]}
                onChange={(e) => {
                  const nx = Number(e.target.value) || 0;
                  setPt([nx, pt[1]]);
                  setTrail([[nx, pt[1]]]);
                }}
              />
              <span>,</span>
              <input
                type="number"
                className="num-input"
                style={{ width: 52 }}
                step={0.2}
                value={pt[1]}
                onChange={(e) => {
                  const ny = Number(e.target.value) || 0;
                  setPt([pt[0], ny]);
                  setTrail([[pt[0], ny]]);
                }}
              />
              <span>)</span>
            </div>
            <span className="query-result">f(a) = {surf.f(pt[0], pt[1]).toFixed(2)}</span>
          </div>

          <div className="algo-box" style={{ lineHeight: 1.8 }}>
            <div style={{ color: 'var(--coral)' }}>
              ∇f(a) = [{gx.toFixed(2)}, {gy.toFixed(2)}]ᵀ &nbsp;(steepest ascent)
            </div>
            <div style={{ color: 'var(--teal)' }}>
              −∇f(a) = [{(-gx).toFixed(2)}, {(-gy).toFixed(2)}]ᵀ &nbsp;(steepest descent)
            </div>
            <div>
              Hessian ∇²f(a) = [[{Hmat[0][0].toFixed(1)}, {Hmat[0][1].toFixed(1)}], [{Hmat[1][0].toFixed(1)}, {Hmat[1][1].toFixed(1)}]]
            </div>
          </div>

          {surfId === 'ex15' && (
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <button className="mini-btn" onClick={() => { setPt([2, 3]); setTrail([[2, 3]]); }}>
                Ex. 1.5a: (2, 3)
              </button>
              <button className="mini-btn" onClick={() => { setPt([0, 0]); setTrail([[0, 0]]); }}>
                Ex. 1.5b: (0, 0)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 6: Lagrange Multipliers Tangency Explorer (Ex. 2.21 / Fig 2.6)
   ══════════════════════════════════════════════════════════════════ */
export function LagrangeMultiplierLab() {
  // maximise f(x, y) = x^2 * y  subject to  g(x, y) = x^2 + y^2 - 1 = 0
  // Optima at x = ±sqrt(2/3), y = sqrt(1/3) => theta ≈ 35.26° and 144.74°
  const [deg, setDeg] = useState(35.3);
  const rad = (deg * Math.PI) / 180;
  const x = Math.cos(rad);
  const y = Math.sin(rad);
  const fVal = x * x * y;

  // Gradients: ∇f = (2xy, x^2), ∇g = (2x, 2y)
  const gradF: [number, number] = [2 * x * y, x * x];
  const gradG: [number, number] = [2 * x, 2 * y];

  const nf = Math.hypot(gradF[0], gradF[1]);
  const ng = Math.hypot(gradG[0], gradG[1]);
  const cosAng = nf > 1e-6 && ng > 1e-6 ? Math.max(-1, Math.min(1, (gradF[0] * gradG[0] + gradF[1] * gradG[1]) / (nf * ng))) : 0;
  const angBetween = (Math.acos(cosAng) * 180) / Math.PI;
  const isTangent = nf > 1e-4 && (angBetween < 3 || Math.abs(angBetween - 180) < 3);
  const lam = ng > 1e-6 ? (gradF[0] * gradG[0] + gradF[1] * gradG[1]) / (ng * ng) : 0;

  const S = 250;
  const R = 1.9;
  const sx = (u: number) => S / 2 + (u / R) * (S / 2 - 16);
  const sy = (v: number) => S / 2 - (v / R) * (S / 2 - 16);
  const unitR = (1 / R) * (S / 2 - 16);

  // Contour curve x^2 * y = fVal => y = fVal / x^2
  const buildContour = (signX: 1 | -1) => {
    if (Math.abs(fVal) < 0.015) return '';
    const d: string[] = [];
    for (let i = 0; i <= 70; i++) {
      const xv = signX * (0.28 + (i / 70) * 1.55);
      const yv = fVal / (xv * xv);
      if (Math.abs(yv) <= R + 0.2) {
        d.push(`${d.length === 0 ? 'M' : 'L'} ${sx(xv).toFixed(1)} ${sy(yv).toFixed(1)}`);
      }
    }
    return d.join(' ');
  };

  return (
    <div className="plot-card">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">Interactive Lab · Lagrange Multipliers (∇f = λ∇g)</h3>
          <p style={{ fontSize: '0.82rem', margin: '0.2rem 0 0' }}>
            Example 2.21: maximise <MathFormula tex="f(x,y) = x^2 y" /> on the unit circle{' '}
            <MathFormula tex="g(x,y)=x^2+y^2-1=0" />. Slide around the circle until{' '}
            <strong style={{ color: 'var(--accent)' }}>∇f</strong> and <strong style={{ color: 'var(--coral)' }}>∇g</strong> align!
          </p>
        </div>
        <span className={`badge ${isTangent ? 'teal' : 'blue'}`}>
          {isTangent ? 'Parallel! (∇f = λ∇g)' : `Angle: ${angBetween.toFixed(1)}°`}
        </span>
      </div>

      <div className="grid-2" style={{ alignItems: 'center' }}>
        <div className="plot-svg-wrap" style={{ maxWidth: 290, margin: '0 auto' }}>
          <svg viewBox={`0 0 ${S} ${S}`} width="100%" role="img" aria-label="Lagrange multiplier contour tangency">
            <defs>
              <clipPath id="lag-clip">
                <rect x="0" y="0" width={S} height={S} />
              </clipPath>
              <marker id="lf-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
              </marker>
              <marker id="lg-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--coral)" />
              </marker>
            </defs>
            <g clipPath="url(#lag-clip)">
              <line x1={0} y1={sy(0)} x2={S} y2={sy(0)} stroke="var(--border)" strokeDasharray="3 3" />
              <line x1={sx(0)} y1={0} x2={sx(0)} y2={S} stroke="var(--border)" strokeDasharray="3 3" />

              {/* Contour of f(x,y) = current value */}
              <path d={buildContour(1)} fill="none" stroke="var(--accent)" strokeWidth={1.7} strokeDasharray={isTangent ? undefined : '4 3'} />
              <path d={buildContour(-1)} fill="none" stroke="var(--accent)" strokeWidth={1.7} strokeDasharray={isTangent ? undefined : '4 3'} />

              {/* Constraint circle g(x,y) = 0 */}
              <circle cx={S / 2} cy={S / 2} r={unitR} fill="none" stroke="var(--coral)" strokeWidth={2} />

              {/* ∇g vector (coral) */}
              <line
                x1={sx(x)}
                y1={sy(y)}
                x2={sx(x + gradG[0] * 0.35)}
                y2={sy(y + gradG[1] * 0.35)}
                stroke="var(--coral)"
                strokeWidth={2.2}
                markerEnd="url(#lg-arr)"
              />

              {/* ∇f vector (blue) */}
              {nf > 1e-4 && (
                <line
                  x1={sx(x)}
                  y1={sy(y)}
                  x2={sx(x + gradF[0] * 0.55)}
                  y2={sy(y + gradF[1] * 0.55)}
                  stroke="var(--accent)"
                  strokeWidth={2.4}
                  markerEnd="url(#lf-arr)"
                />
              )}

              {/* Current point on circle */}
              <circle cx={sx(x)} cy={sy(y)} r={5} fill="var(--amber)" stroke="var(--surface)" strokeWidth={2} />
            </g>
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div className="query-bar">
            <label className="slider-label" style={{ minWidth: 160 }}>
              <span>Angle θ on circle</span>
              <input type="range" min={0} max={360} step={0.5} value={deg} onChange={(e) => setDeg(Number(e.target.value))} />
              <span className="mono-val">{deg.toFixed(1)}°</span>
            </label>
          </div>

          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            <button className="mini-btn" onClick={() => setDeg(35.3)}>
              Snap to Max (+√2/3, √1/3)
            </button>
            <button className="mini-btn" onClick={() => setDeg(144.7)}>
              Snap to Max (−√2/3, √1/3)
            </button>
            <button className="mini-btn" onClick={() => setDeg(215.3)}>
              Snap to Min
            </button>
          </div>

          <div className="algo-box" style={{ lineHeight: 1.78 }}>
            <div>
              Point (x, y) = ({x.toFixed(2)}, {y.toFixed(2)}) &nbsp;→&nbsp; <strong>f(x,y) = {fVal.toFixed(3)}</strong>
            </div>
            <div style={{ color: 'var(--accent)' }}>
              ∇f = ({gradF[0].toFixed(2)}, {gradF[1].toFixed(2)})
            </div>
            <div style={{ color: 'var(--coral)' }}>
              ∇g = ({gradG[0].toFixed(2)}, {gradG[1].toFixed(2)})
            </div>
            <div>
              {isTangent ? (
                <strong style={{ color: 'var(--teal)' }}>Tangent! λ ≈ {lam.toFixed(3)} (exact: ±1/√3 ≈ ±0.577)</strong>
              ) : (
                <span>Gradients not parallel yet — you can still increase f along the circle!</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
