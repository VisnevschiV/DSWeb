import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   LAB 1: Vector Norms (L1, L2, L∞) & Inner Product Playground
   ══════════════════════════════════════════════════════════════════ */
export function NormsAndDotLab() {
  const [vx, setVx] = useState<[number, number]>([2.0, 1.5]);
  const [vy, setVy] = useState<[number, number]>([2.2, -0.8]);
  const [activeTarget, setActiveTarget] = useState<'x' | 'y'>('x');
  const [showBall, setShowBall] = useState<'l1' | 'l2' | 'linf' | 'all'>('all');

  const S = 260;
  const RANGE = 3.2;
  const sx = (x: number) => S / 2 + (x / RANGE) * (S / 2 - 18);
  const sy = (y: number) => S / 2 - (y / RANGE) * (S / 2 - 18);
  const invX = (px: number) => ((px - S / 2) / (S / 2 - 18)) * RANGE;
  const invY = (py: number) => ((S / 2 - py) / (S / 2 - 18)) * RANGE;
  const unitPx = (1 / RANGE) * (S / 2 - 18);

  const l1 = Math.abs(vx[0]) + Math.abs(vx[1]);
  const l2 = Math.hypot(vx[0], vx[1]);
  const linf = Math.max(Math.abs(vx[0]), Math.abs(vx[1]));
  const ly2 = Math.hypot(vy[0], vy[1]);

  const dot = vx[0] * vy[0] + vx[1] * vy[1];
  const cosTheta = l2 > 1e-6 && ly2 > 1e-6 ? Math.max(-1, Math.min(1, dot / (l2 * ly2))) : 0;
  const angleDeg = (Math.acos(cosTheta) * 180) / Math.PI;
  const isOrthogonal = Math.abs(dot) < 0.08 && l2 > 0.1 && ly2 > 0.1;
  const isOrthonormal = isOrthogonal && Math.abs(l2 - 1) < 0.08 && Math.abs(ly2 - 1) < 0.08;

  // Projection of x onto y
  const projScale = ly2 > 1e-6 ? dot / (ly2 * ly2) : 0;
  const proj: [number, number] = [vy[0] * projScale, vy[1] * projScale];

  const handleClick = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * S;
    const py = ((e.clientY - rect.top) / rect.height) * S;
    const nx = Number(Math.max(-3, Math.min(3, invX(px))).toFixed(2));
    const ny = Number(Math.max(-3, Math.min(3, invY(py))).toFixed(2));
    if (activeTarget === 'x') setVx([nx, ny]);
    else setVy([nx, ny]);
  };

  const makeOrthogonal = () => {
    setVx([1, 0]);
    setVy([0, 1]);
  };

  return (
    <div className="plot-card">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">Interactive Lab · Norms &amp; Inner Product</h3>
          <p style={{ fontSize: '0.82rem', margin: '0.2rem 0 0' }}>
            Click the grid to move vector <strong style={{ color: 'var(--accent)' }}>x</strong> or{' '}
            <strong style={{ color: 'var(--teal)' }}>y</strong>. Watch unit norm balls (radius 1) and live dot product{' '}
            <MathFormula tex="\mathbf{x}\cdot\mathbf{y} = \|\mathbf{x}\|_2\|\mathbf{y}\|_2\cos\theta" />.
          </p>
        </div>
        <span className="badge blue">2.1.2 – 2.1.3</span>
      </div>

      <div className="grid-2" style={{ alignItems: 'center' }}>
        <div>
          <div className="plot-svg-wrap interactive" style={{ maxWidth: 320, margin: '0 auto' }}>
            <svg viewBox={`0 0 ${S} ${S}`} width="100%" onClick={handleClick} role="img" aria-label="Vector Norms and Inner Product">
              <defs>
                <marker id="arr-x" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
                </marker>
                <marker id="arr-y" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--teal)" />
                </marker>
              </defs>

              {/* Grid */}
              {[-2, -1, 1, 2].map((g) => (
                <g key={g} stroke="var(--border)" strokeDasharray="2 3" strokeWidth={0.9}>
                  <line x1={sx(g)} y1={12} x2={sx(g)} y2={S - 12} />
                  <line x1={12} y1={sy(g)} x2={S - 12} y2={sy(g)} />
                </g>
              ))}
              <line x1={12} y1={sy(0)} x2={S - 12} y2={sy(0)} stroke="var(--border-strong)" />
              <line x1={sx(0)} y1={12} x2={sx(0)} y2={S - 12} stroke="var(--border-strong)" />

              {/* Unit Norm Balls (radius = 1) */}
              {(showBall === 'linf' || showBall === 'all') && (
                <rect
                  x={S / 2 - unitPx}
                  y={S / 2 - unitPx}
                  width={unitPx * 2}
                  height={unitPx * 2}
                  fill="var(--violet)"
                  fillOpacity={0.05}
                  stroke="var(--violet)"
                  strokeDasharray="4 3"
                  strokeWidth={1.3}
                />
              )}
              {(showBall === 'l2' || showBall === 'all') && (
                <circle
                  cx={S / 2}
                  cy={S / 2}
                  r={unitPx}
                  fill="var(--accent)"
                  fillOpacity={0.05}
                  stroke="var(--accent)"
                  strokeWidth={1.3}
                />
              )}
              {(showBall === 'l1' || showBall === 'all') && (
                <polygon
                  points={`${sx(1)},${sy(0)} ${sx(0)},${sy(1)} ${sx(-1)},${sy(0)} ${sx(0)},${sy(-1)}`}
                  fill="var(--amber)"
                  fillOpacity={0.07}
                  stroke="var(--amber)"
                  strokeWidth={1.4}
                />
              )}

              {/* Projection dashed helper */}
              <line
                x1={sx(vx[0])}
                y1={sy(vx[1])}
                x2={sx(proj[0])}
                y2={sy(proj[1])}
                stroke="var(--text-muted)"
                strokeDasharray="3 2"
                strokeWidth={1.1}
              />

              {/* Vector y */}
              <line x1={sx(0)} y1={sy(0)} x2={sx(vy[0])} y2={sy(vy[1])} stroke="var(--teal)" strokeWidth={2.4} markerEnd="url(#arr-y)" />
              <text x={sx(vy[0]) + 6} y={sy(vy[1]) + 4} fill="var(--teal)" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
                y
              </text>

              {/* Vector x */}
              <line x1={sx(0)} y1={sy(0)} x2={sx(vx[0])} y2={sy(vx[1])} stroke="var(--accent)" strokeWidth={2.6} markerEnd="url(#arr-x)" />
              <text x={sx(vx[0]) + 6} y={sy(vx[1]) - 4} fill="var(--accent)" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
                x
              </text>
            </svg>
          </div>

          <div className="plot-controls" style={{ marginTop: '0.55rem' }}>
            <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Click moves:</span>
              <button className={`mini-btn ${activeTarget === 'x' ? 'active' : ''}`} onClick={() => setActiveTarget('x')}>
                x
              </button>
              <button className={`mini-btn ${activeTarget === 'y' ? 'active' : ''}`} onClick={() => setActiveTarget('y')}>
                y
              </button>
            </div>
            <button className="mini-btn" onClick={makeOrthogonal}>
              Make Orthonormal
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {(['all', 'l1', 'l2', 'linf'] as const).map((k) => (
              <button key={k} className={`mini-btn ${showBall === k ? 'active' : ''}`} onClick={() => setShowBall(k)}>
                {k === 'all' ? 'All Unit Balls' : k === 'l1' ? 'ℓ₁ Diamond' : k === 'l2' ? 'ℓ₂ Circle' : 'ℓ∞ Square'}
              </button>
            ))}
          </div>

          <div className="algo-box" style={{ lineHeight: 1.85 }}>
            <div>
              <strong>x</strong> = ({vx[0].toFixed(2)}, {vx[1].toFixed(2)}) &nbsp;·&nbsp; <strong>y</strong> = ({vy[0].toFixed(2)}, {vy[1].toFixed(2)})
            </div>
            <div>
              <span style={{ color: 'var(--amber)' }}>‖x‖₁</span> = |{vx[0].toFixed(1)}| + |{vx[1].toFixed(1)}| = <strong>{l1.toFixed(2)}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--accent)' }}>‖x‖₂</span> = √({(vx[0] ** 2).toFixed(2)} + {(vx[1] ** 2).toFixed(2)}) = <strong>{l2.toFixed(2)}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--violet)' }}>‖x‖∞</span> = max(|{vx[0].toFixed(1)}|, |{vx[1].toFixed(1)}|) = <strong>{linf.toFixed(2)}</strong>
            </div>
          </div>

          <div className="query-bar">
            <span>
              <strong>x · y</strong> = {dot.toFixed(2)} &nbsp;|&nbsp; θ = {angleDeg.toFixed(1)}°
            </span>
            {isOrthonormal ? (
              <span className="badge teal">Orthonormal (x⊥y, ‖·‖₂=1)</span>
            ) : isOrthogonal ? (
              <span className="badge teal">Orthogonal (x ⊥ y)</span>
            ) : (
              <span className="mono-val">cos θ = {cosTheta.toFixed(2)}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 2: 2×2 Matrix Transform & Animated Eigenvector Playground
   ══════════════════════════════════════════════════════════════════ */
interface EigenResult {
  det: number;
  trace: number;
  disc: number;
  real: boolean;
  l1?: number;
  l2?: number;
  v1?: [number, number];
  v2?: [number, number];
}

function solve2x2Eigen(a: number, b: number, c: number, d: number): EigenResult {
  const trace = a + d;
  const det = a * d - b * c;
  const disc = trace * trace - 4 * det;
  if (disc < -1e-9) {
    return { det, trace, disc, real: false };
  }
  const sq = Math.sqrt(Math.max(0, disc));
  const l1 = (trace + sq) / 2;
  const l2 = (trace - sq) / 2;

  const findVec = (lam: number, fallback: [number, number]): [number, number] => {
    const r1x = a - lam;
    const r1y = b;
    const r2x = c;
    const r2y = d - lam;
    let vx = 0;
    let vy = 0;
    if (Math.hypot(r1x, r1y) >= Math.hypot(r2x, r2y) && Math.hypot(r1x, r1y) > 1e-6) {
      vx = -r1y;
      vy = r1x;
    } else if (Math.hypot(r2x, r2y) > 1e-6) {
      vx = -r2y;
      vy = r2x;
    } else {
      return fallback;
    }
    const n = Math.hypot(vx, vy);
    return n > 1e-6 ? [vx / n, vy / n] : fallback;
  };

  const v1 = findVec(l1, [1, 0]);
  const v2: [number, number] =
    Math.abs(l1 - l2) < 1e-6 && Math.abs(b) < 1e-6 && Math.abs(c) < 1e-6
      ? [0, 1]
      : findVec(l2, [0, 1]);
  return { det, trace, disc, real: true, l1, l2, v1, v2 };
}

const EIGEN_PRESETS: { label: string; m: [number, number, number, number] }[] = [
  { label: 'Ex. 1.2 [[1,1],[0,2]]', m: [1, 1, 0, 2] },
  { label: 'Symmetric [[2,1],[1,2]]', m: [2, 1, 1, 2] },
  { label: 'Singular [[2,1],[2,1]]', m: [2, 1, 2, 1] },
  { label: 'Rotation (No real λ)', m: [0, -1, 1, 0] },
];

export function EigenTransformLab() {
  const [mat, setMat] = useState<[number, number, number, number]>([1, 1, 0, 2]);
  const [testV, setTestV] = useState<[number, number]>([1, 1]);
  const [t, setT] = useState(1); // 0 = identity, 1 = A
  const [powerK, setPowerK] = useState(3);
  const animRef = useRef<number | null>(null);

  const [a, b, c, d] = mat;
  const eig = solve2x2Eigen(a, b, c, d);

  const curA = 1 + t * (a - 1);
  const curB = t * b;
  const curC = t * c;
  const curD = 1 + t * (d - 1);

  const applyCur = (x: number, y: number): [number, number] => [
    curA * x + curB * y,
    curC * x + curD * y,
  ];

  const playAnimation = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    const start = performance.now();
    const duration = 1200;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      // easeInOutCubic
      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      setT(eased);
      if (p < 1) animRef.current = requestAnimationFrame(step);
    };
    setT(0);
    animRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const S = 260;
  const R = 3.6;
  const sx = (x: number) => S / 2 + (x / R) * (S / 2 - 14);
  const sy = (y: number) => S / 2 - (y / R) * (S / 2 - 14);

  const av: [number, number] = [a * testV[0] + b * testV[1], c * testV[0] + d * testV[1]];
  const curV = applyCur(testV[0], testV[1]);

  // Unit square corners transformed
  const sqPts = [
    applyCur(0, 0),
    applyCur(1, 0),
    applyCur(1, 1),
    applyCur(0, 1),
  ]
    .map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`)
    .join(' ');

  return (
    <div className="plot-card">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">Interactive Lab · Matrix Transform, Determinant &amp; Eigenvalues</h3>
          <p style={{ fontSize: '0.82rem', margin: '0.2rem 0 0' }}>
            Edit any entry of <MathFormula tex="A" /> and hit <strong>Animate</strong>. The shaded unit square&apos;s
            area equals <MathFormula tex="|\det(A)|" />, while eigenvectors stay locked on their dashed lines and only scale by <MathFormula tex="\lambda" />.
          </p>
        </div>
        <span className="badge violet">2.1.6 – 2.1.7</span>
      </div>

      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
        {EIGEN_PRESETS.map((p) => (
          <button
            key={p.label}
            className="mini-btn"
            onClick={() => {
              setMat(p.m);
              setT(1);
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div>
          <div className="plot-svg-wrap" style={{ maxWidth: 320, margin: '0 auto' }}>
            <svg viewBox={`0 0 ${S} ${S}`} width="100%" role="img" aria-label="2D Linear Transformation and Eigenvectors">
              <defs>
                <clipPath id="eig-clip">
                  <rect x="0" y="0" width={S} height={S} />
                </clipPath>
              </defs>
              <g clipPath="url(#eig-clip)">
                {/* Transformed grid lines */}
                {[-3, -2, -1, 0, 1, 2, 3].map((k) => {
                  const [x1, y1] = applyCur(k, -4);
                  const [x2, y2] = applyCur(k, 4);
                  const [x3, y3] = applyCur(-4, k);
                  const [x4, y4] = applyCur(4, k);
                  return (
                    <g key={k} stroke={k === 0 ? 'var(--border-strong)' : 'var(--border)'} strokeWidth={k === 0 ? 1.2 : 0.85}>
                      <line x1={sx(x1)} y1={sy(y1)} x2={sx(x2)} y2={sy(y2)} />
                      <line x1={sx(x3)} y1={sy(y3)} x2={sx(x4)} y2={sy(y4)} />
                    </g>
                  );
                })}

                {/* Transformed unit square (Area = |det(A)|) */}
                <polygon points={sqPts} fill="var(--accent)" fillOpacity={0.14} stroke="var(--accent)" strokeWidth={1.3} />

                {/* Eigenvector span lines & scaled vectors */}
                {eig.real && eig.v1 && eig.l1 !== undefined && (
                  <g>
                    <line
                      x1={sx(-eig.v1[0] * 5)}
                      y1={sy(-eig.v1[1] * 5)}
                      x2={sx(eig.v1[0] * 5)}
                      y2={sy(eig.v1[1] * 5)}
                      stroke="var(--teal)"
                      strokeDasharray="4 3"
                      strokeWidth={1.3}
                    />
                    {(() => {
                      const [ex, ey] = applyCur(eig.v1[0], eig.v1[1]);
                      return (
                        <line x1={sx(0)} y1={sy(0)} x2={sx(ex)} y2={sy(ey)} stroke="var(--teal)" strokeWidth={2.6} />
                      );
                    })()}
                  </g>
                )}
                {eig.real && eig.v2 && eig.l2 !== undefined && (
                  <g>
                    <line
                      x1={sx(-eig.v2[0] * 5)}
                      y1={sy(-eig.v2[1] * 5)}
                      x2={sx(eig.v2[0] * 5)}
                      y2={sy(eig.v2[1] * 5)}
                      stroke="var(--violet)"
                      strokeDasharray="4 3"
                      strokeWidth={1.3}
                    />
                    {(() => {
                      const [ex, ey] = applyCur(eig.v2[0], eig.v2[1]);
                      return (
                        <line x1={sx(0)} y1={sy(0)} x2={sx(ex)} y2={sy(ey)} stroke="var(--violet)" strokeWidth={2.6} />
                      );
                    })()}
                  </g>
                )}

                {/* User test vector (original ghost + transformed amber) */}
                <line
                  x1={sx(0)}
                  y1={sy(0)}
                  x2={sx(testV[0])}
                  y2={sy(testV[1])}
                  stroke="var(--amber)"
                  strokeDasharray="3 2"
                  strokeWidth={1.4}
                  opacity={0.6}
                />
                <line x1={sx(0)} y1={sy(0)} x2={sx(curV[0])} y2={sy(curV[1])} stroke="var(--amber)" strokeWidth={2.5} />
                <circle cx={sx(curV[0])} cy={sy(curV[1])} r={4.2} fill="var(--amber)" />
              </g>
            </svg>
          </div>

          <div className="plot-controls" style={{ marginTop: '0.55rem' }}>
            <button className="icon-btn primary" onClick={playAnimation}>
              <Play size={13} /> Animate I → A
            </button>
            <label className="slider-label" style={{ minWidth: 110 }}>
              <span>t</span>
              <input type="range" min={0} max={1} step={0.02} value={t} onChange={(e) => setT(Number(e.target.value))} />
              <span className="mono-val">{t.toFixed(2)}</span>
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {/* Matrix input */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>A =</span>
            <div className="matrix-grid-2">
              {mat.map((val, i) => (
                <input
                  key={i}
                  type="number"
                  className="num-input"
                  style={{ width: 54 }}
                  step={0.5}
                  value={val}
                  onChange={(e) => {
                    const next: [number, number, number, number] = [...mat];
                    next[i] = Number(e.target.value) || 0;
                    setMat(next);
                    setT(1);
                  }}
                />
              ))}
            </div>
            <span className={`badge ${Math.abs(eig.det) > 1e-6 ? 'teal' : 'coral'}`}>
              {Math.abs(eig.det) > 1e-6 ? `Invertible (det = ${eig.det.toFixed(2)})` : 'Singular (det = 0)'}
            </span>
          </div>

          {/* Step-by-step Eigen recipe */}
          <div className="algo-box" style={{ lineHeight: 1.75 }}>
            <div>
              <strong>Char. poly:</strong> det(A − λI) = λ² {eig.trace >= 0 ? '−' : '+'} {Math.abs(eig.trace).toFixed(1)}λ{' '}
              {eig.det >= 0 ? '+' : '−'} {Math.abs(eig.det).toFixed(1)} = 0
            </div>
            {eig.real && eig.l1 !== undefined && eig.l2 !== undefined && eig.v1 && eig.v2 ? (
              <>
                <div style={{ color: 'var(--teal)' }}>
                  λ₁ = <strong>{eig.l1.toFixed(2)}</strong>, &nbsp;v₁ = ({eig.v1[0].toFixed(2)}, {eig.v1[1].toFixed(2)})
                </div>
                <div style={{ color: 'var(--violet)' }}>
                  λ₂ = <strong>{eig.l2.toFixed(2)}</strong>, &nbsp;v₂ = ({eig.v2[0].toFixed(2)}, {eig.v2[1].toFixed(2)})
                </div>
                <div>
                  Check: λ₁·λ₂ = {(eig.l1 * eig.l2).toFixed(2)} = det(A)
                </div>
              </>
            ) : (
              <div style={{ color: 'var(--amber)' }}>
                Discriminant {eig.disc.toFixed(2)} &lt; 0 → no real eigenvalues (pure rotation/spiral).
              </div>
            )}
          </div>

          {/* Test vector & Matrix power */}
          <div className="query-bar">
            <div className="query-input-group">
              <span style={{ color: 'var(--amber)' }}>x = (</span>
              <input
                type="number"
                className="num-input"
                style={{ width: 50 }}
                step={0.5}
                value={testV[0]}
                onChange={(e) => setTestV([Number(e.target.value) || 0, testV[1]])}
              />
              <span>,</span>
              <input
                type="number"
                className="num-input"
                style={{ width: 50 }}
                step={0.5}
                value={testV[1]}
                onChange={(e) => setTestV([testV[0], Number(e.target.value) || 0])}
              />
              <span style={{ color: 'var(--amber)' }}>)</span>
            </div>
            <span className="query-result">
              Ax = ({av[0].toFixed(2)}, {av[1].toFixed(2)})
            </span>
          </div>

          {eig.real && eig.l1 !== undefined && (
            <div className="plot-controls">
              <label className="slider-label">
                <span>Power k (Aᵏv₁ = λ₁ᵏv₁)</span>
                <input type="range" min={1} max={10} step={1} value={powerK} onChange={(e) => setPowerK(Number(e.target.value))} />
                <span className="mono-val">k={powerK}</span>
              </label>
              <span className="mono-val">λ₁ᵏ = {Math.pow(eig.l1, powerK).toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 3: PSD / PD Quadratic Form & Ridge Perturbation (A + εI)
   ══════════════════════════════════════════════════════════════════ */
export function PsdCheckerLab() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [c, setC] = useState(1);
  const [eps, setEps] = useState(0);

  const aEff = a + eps;
  const cEff = c + eps;
  const eig = solve2x2Eigen(aEff, b, b, cEff);
  const l1 = eig.l1 ?? 0;
  const l2 = eig.l2 ?? 0;

  const status =
    l1 > 1e-6 && l2 > 1e-6
      ? { label: 'Positive Definite (PD · Invertible!)', cls: 'teal' }
      : l1 >= -1e-6 && l2 >= -1e-6
        ? { label: 'Positive Semi-Definite (PSD · λ=0)', cls: 'amber' }
        : { label: 'Not PSD (negative curvature)', cls: 'coral' };

  // Polar plot of quadratic form q(θ) = xᵀ (A + εI) x for unit vectors x = (cos θ, sin θ)
  const W = 380;
  const H = 165;
  const PAD = { l: 34, r: 14, t: 16, b: 24 };
  const samples = 120;
  const vals: { deg: number; q: number }[] = [];
  let minQ = -1;
  let maxQ = 3;
  for (let i = 0; i <= samples; i++) {
    const deg = (i / samples) * 360;
    const rad = (deg * Math.PI) / 180;
    const cx = Math.cos(rad);
    const cy = Math.sin(rad);
    const q = aEff * cx * cx + 2 * b * cx * cy + cEff * cy * cy;
    vals.push({ deg, q });
    minQ = Math.min(minQ, q - 0.3);
    maxQ = Math.max(maxQ, q + 0.3);
  }

  const sx = (deg: number) => PAD.l + (deg / 360) * (W - PAD.l - PAD.r);
  const sy = (q: number) => H - PAD.b - ((q - minQ) / (maxQ - minQ)) * (H - PAD.t - PAD.b);

  const curveD = vals
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.deg).toFixed(1)} ${sy(p.q).toFixed(1)}`)
    .join(' ');

  return (
    <div className="plot-card">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">Interactive Lab · Positive (Semi-)Definite &amp; Perturbation A + εI</h3>
          <p style={{ fontSize: '0.82rem', margin: '0.2rem 0 0' }}>
            Plots <MathFormula tex="\mathbf{x}^\top (A + \varepsilon I) \mathbf{x}" /> across all unit directions{' '}
            <MathFormula tex="\theta \in [0^\circ, 360^\circ]" />. Start with the PSD matrix{' '}
            <MathFormula tex="[[1,1],[1,1]]" /> (<MathFormula tex="\lambda_2 = 0" />), then nudge{' '}
            <MathFormula tex="\varepsilon > 0" /> to see Exercise 2.10 make it strictly PD &amp; invertible!
          </p>
        </div>
        <span className={`badge ${status.cls}`}>{status.label}</span>
      </div>

      <div className="grid-2" style={{ alignItems: 'center' }}>
        <div className="plot-svg-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Quadratic form across all directions">
            {/* Zero reference line */}
            <line
              x1={PAD.l}
              y1={sy(0)}
              x2={W - PAD.r}
              y2={sy(0)}
              stroke="var(--coral)"
              strokeDasharray="4 3"
              strokeWidth={1.3}
            />
            <text x={PAD.l - 5} y={sy(0) + 3} textAnchor="end" fill="var(--coral)" fontSize="9.5" fontFamily="var(--font-mono)">
              0
            </text>
            <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="var(--border-strong)" />
            <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="var(--border-strong)" />
            <path d={curveD} fill="none" stroke="var(--teal)" strokeWidth={2.4} />
            <text x={W - PAD.r} y={H - 6} textAnchor="end" fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
              direction θ (0° → 360°)
            </text>
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', flexWrap: 'wrap' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>A =</span>
            <div className="matrix-grid-2">
              <input type="number" className="num-input" style={{ width: 52 }} step={0.5} value={a} onChange={(e) => setA(Number(e.target.value) || 0)} />
              <input type="number" className="num-input" style={{ width: 52 }} step={0.5} value={b} onChange={(e) => setB(Number(e.target.value) || 0)} />
              <input type="number" className="num-input" style={{ width: 52 }} step={0.5} value={b} onChange={(e) => setB(Number(e.target.value) || 0)} />
              <input type="number" className="num-input" style={{ width: 52 }} step={0.5} value={c} onChange={(e) => setC(Number(e.target.value) || 0)} />
            </div>
            <button
              className="mini-btn"
              onClick={() => {
                setA(1);
                setB(1);
                setC(1);
                setEps(0);
              }}
            >
              <RotateCcw size={12} /> PSD Preset
            </button>
          </div>

          <div className="plot-controls">
            <label className="slider-label">
              <span>Perturbation ε</span>
              <input type="range" min={0} max={2.5} step={0.1} value={eps} onChange={(e) => setEps(Number(e.target.value))} />
              <span className="mono-val">ε = {eps.toFixed(1)}</span>
            </label>
          </div>

          <div className="algo-box">
            Eigenvalues of (A + εI): <strong>λ₁ = {l1.toFixed(2)}</strong>, <strong>λ₂ = {l2.toFixed(2)}</strong>
            <br />
            min(xᵀ(A+εI)x) on unit circle = <strong>{Math.min(l1, l2).toFixed(2)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
