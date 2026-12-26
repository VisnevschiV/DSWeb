import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   LAB 1: Vector Norms (ℓ₁, ℓ₂, ℓ∞) & Inner Product Playground
   Color convention:
     Blue  = input vector x & ℓ₂ unit circle
     Green = second vector y & orthogonal/orthonormal state
     Red   = ℓ₁ diamond / angle & mismatch warnings
   ══════════════════════════════════════════════════════════════════ */
export function NormsAndDotLab() {
  const [vx, setVx] = useState<[number, number]>([2.0, 1.5]);
  const [vy, setVy] = useState<[number, number]>([2.2, -0.8]);
  const [activeTarget, setActiveTarget] = useState<'x' | 'y'>('x');
  const [showBall, setShowBall] = useState<'all' | 'l1' | 'l2' | 'linf'>('all');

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
  const cosTheta =
    l2 > 1e-6 && ly2 > 1e-6 ? Math.max(-1, Math.min(1, dot / (l2 * ly2))) : 0;
  const angleDeg = (Math.acos(cosTheta) * 180) / Math.PI;
  const isOrthogonal = Math.abs(dot) < 0.08 && l2 > 0.1 && ly2 > 0.1;
  const isOrthonormal =
    isOrthogonal && Math.abs(l2 - 1) < 0.08 && Math.abs(ly2 - 1) < 0.08;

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

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">Interactive · Norms &amp; dot product</span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${activeTarget === 'x' ? 'active' : ''}`}
            onClick={() => setActiveTarget('x')}
          >
            Click moves x
          </button>
          <button
            type="button"
            className={`gn-link-btn ${activeTarget === 'y' ? 'active' : ''}`}
            onClick={() => setActiveTarget('y')}
          >
            Click moves y
          </button>
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => {
              setVx([1, 0]);
              setVy([0, 1]);
            }}
          >
            Make orthonormal
          </button>
        </div>
      </div>

      <div className="gn-plots-grid" style={{ alignItems: 'center', gap: '1.4rem' }}>
        <div className="gn-plot-frame" style={{ maxWidth: 290, width: '100%', margin: '0 auto' }}>
          <svg
            viewBox={`0 0 ${S} ${S}`}
            onClick={handleClick}
            role="img"
            aria-label="Vector norms and inner product"
          >
            <defs>
              <marker id="gn-arr-x" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--gn-blue)" />
              </marker>
              <marker id="gn-arr-y" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--gn-green)" />
              </marker>
            </defs>

            {[-2, -1, 1, 2].map((g) => (
              <g key={g} stroke="var(--gn-rule)" strokeWidth={0.9}>
                <line x1={sx(g)} y1={12} x2={sx(g)} y2={S - 12} />
                <line x1={12} y1={sy(g)} x2={S - 12} y2={sy(g)} />
              </g>
            ))}
            <line x1={12} y1={sy(0)} x2={S - 12} y2={sy(0)} stroke="var(--border-strong)" />
            <line x1={sx(0)} y1={12} x2={sx(0)} y2={S - 12} stroke="var(--border-strong)" />

            {/* Unit balls (radius 1) */}
            {(showBall === 'linf' || showBall === 'all') && (
              <rect
                x={S / 2 - unitPx}
                y={S / 2 - unitPx}
                width={unitPx * 2}
                height={unitPx * 2}
                fill="none"
                stroke="var(--text-muted)"
                strokeDasharray="3 3"
                strokeWidth={1.2}
              />
            )}
            {(showBall === 'l2' || showBall === 'all') && (
              <circle
                cx={S / 2}
                cy={S / 2}
                r={unitPx}
                fill="var(--gn-blue-soft)"
                stroke="var(--gn-blue)"
                strokeWidth={1.3}
              />
            )}
            {(showBall === 'l1' || showBall === 'all') && (
              <polygon
                points={`${sx(1)},${sy(0)} ${sx(0)},${sy(1)} ${sx(-1)},${sy(0)} ${sx(0)},${sy(-1)}`}
                fill="var(--gn-red-soft)"
                stroke="var(--gn-red)"
                strokeWidth={1.4}
              />
            )}

            {/* Projection drop */}
            <line
              x1={sx(vx[0])}
              y1={sy(vx[1])}
              x2={sx(proj[0])}
              y2={sy(proj[1])}
              stroke="var(--text-muted)"
              strokeDasharray="3 2"
              strokeWidth={1.1}
            />

            {/* Vector y (green) */}
            <line
              x1={sx(0)}
              y1={sy(0)}
              x2={sx(vy[0])}
              y2={sy(vy[1])}
              stroke="var(--gn-green)"
              strokeWidth={2.4}
              markerEnd="url(#gn-arr-y)"
            />
            <text x={sx(vy[0]) + 6} y={sy(vy[1]) + 4} fill="var(--gn-green)" fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono)">
              y
            </text>

            {/* Vector x (blue) */}
            <line
              x1={sx(0)}
              y1={sy(0)}
              x2={sx(vx[0])}
              y2={sy(vx[1])}
              stroke="var(--gn-blue)"
              strokeWidth={2.6}
              markerEnd="url(#gn-arr-x)"
            />
            <text x={sx(vx[0]) + 6} y={sy(vx[1]) - 4} fill="var(--gn-blue)" fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono)">
              x
            </text>
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div className="gn-btn-row">
            {(['all', 'l1', 'l2', 'linf'] as const).map((k) => (
              <button
                key={k}
                type="button"
                className={`gn-link-btn ${showBall === k ? 'active' : ''}`}
                onClick={() => setShowBall(k)}
              >
                {k === 'all' ? 'All balls' : k === 'l1' ? 'ℓ₁ diamond' : k === 'l2' ? 'ℓ₂ circle' : 'ℓ∞ square'}
              </button>
            ))}
          </div>

          <div className="gn-readout">
            <div>
              <span className="gn-blue"><strong>x</strong> = ({vx[0].toFixed(2)}, {vx[1].toFixed(2)})</span>
              {' · '}
              <span className="gn-green"><strong>y</strong> = ({vy[0].toFixed(2)}, {vy[1].toFixed(2)})</span>
            </div>
            <div>
              <span className="gn-red">‖x‖₁</span> = |{vx[0].toFixed(1)}| + |{vx[1].toFixed(1)}| = <strong>{l1.toFixed(2)}</strong>
            </div>
            <div>
              <span className="gn-blue">‖x‖₂</span> = √({(vx[0] ** 2).toFixed(2)} + {(vx[1] ** 2).toFixed(2)}) = <strong>{l2.toFixed(2)}</strong>
            </div>
            <div>
              ‖x‖∞ = max(|{vx[0].toFixed(1)}|, |{vx[1].toFixed(1)}|) = <strong>{linf.toFixed(2)}</strong>
            </div>
            <div style={{ marginTop: '0.25rem', paddingTop: '0.25rem', borderTop: '1px solid var(--gn-rule)' }}>
              <strong>x · y</strong> = {dot.toFixed(2)} &nbsp;|&nbsp; θ = {angleDeg.toFixed(1)}° &nbsp;|&nbsp; cos θ = {cosTheta.toFixed(2)}
              {isOrthonormal && <span className="gn-green"> · Orthonormal!</span>}
              {!isOrthonormal && isOrthogonal && <span className="gn-green"> · Orthogonal (x ⊥ y)</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 2: 2×2 Matrix Transform, Determinant & Animated Eigenvectors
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
  if (disc < -1e-9) return { det, trace, disc, real: false };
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
  { label: 'Rotation (no real λ)', m: [0, -1, 1, 0] },
];

export function EigenTransformLab() {
  const [mat, setMat] = useState<[number, number, number, number]>([1, 1, 0, 2]);
  const [testV, setTestV] = useState<[number, number]>([1, 1]);
  const [t, setT] = useState(1);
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
    const duration = 1100;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      setT(eased);
      if (p < 1) animRef.current = requestAnimationFrame(step);
    };
    setT(0);
    animRef.current = requestAnimationFrame(step);
  };

  useEffect(() => () => { if (animRef.current) cancelAnimationFrame(animRef.current); }, []);

  const S = 260;
  const R = 3.6;
  const sx = (x: number) => S / 2 + (x / R) * (S / 2 - 14);
  const sy = (y: number) => S / 2 - (y / R) * (S / 2 - 14);

  const av: [number, number] = [a * testV[0] + b * testV[1], c * testV[0] + d * testV[1]];
  const curV = applyCur(testV[0], testV[1]);
  const sqPts = [applyCur(0, 0), applyCur(1, 0), applyCur(1, 1), applyCur(0, 1)]
    .map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`)
    .join(' ');
  const isInvertible = Math.abs(eig.det) > 1e-6;

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Matrix transform, <MathFormula tex="\det(A)" /> &amp; eigenvectors
        </span>
        <div className="gn-btn-row">
          {EIGEN_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              className="gn-link-btn"
              onClick={() => {
                setMat(p.m);
                setT(1);
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="gn-plots-grid" style={{ alignItems: 'start', gap: '1.4rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          <div className="gn-plot-frame" style={{ maxWidth: 290, width: '100%', margin: '0 auto' }}>
            <svg viewBox={`0 0 ${S} ${S}`} style={{ cursor: 'default' }} role="img" aria-label="2D linear transformation and eigenvectors">
              <defs>
                <clipPath id="gn-eig-clip">
                  <rect x="0" y="0" width={S} height={S} />
                </clipPath>
              </defs>
              <g clipPath="url(#gn-eig-clip)">
                {[-3, -2, -1, 0, 1, 2, 3].map((k) => {
                  const [x1, y1] = applyCur(k, -4);
                  const [x2, y2] = applyCur(k, 4);
                  const [x3, y3] = applyCur(-4, k);
                  const [x4, y4] = applyCur(4, k);
                  return (
                    <g key={k} stroke={k === 0 ? 'var(--border-strong)' : 'var(--gn-rule)'} strokeWidth={k === 0 ? 1.2 : 0.85}>
                      <line x1={sx(x1)} y1={sy(y1)} x2={sx(x2)} y2={sy(y2)} />
                      <line x1={sx(x3)} y1={sy(y3)} x2={sx(x4)} y2={sy(y4)} />
                    </g>
                  );
                })}

                {/* Transformed unit square (area = |det(A)|) */}
                <polygon
                  points={sqPts}
                  fill={isInvertible ? 'var(--gn-blue-soft)' : 'var(--gn-red-soft)'}
                  stroke={isInvertible ? 'var(--gn-blue)' : 'var(--gn-red)'}
                  strokeWidth={1.3}
                />

                {/* Eigenvectors locked on green dashed span lines */}
                {eig.real && eig.v1 && (
                  <g>
                    <line
                      x1={sx(-eig.v1[0] * 5)}
                      y1={sy(-eig.v1[1] * 5)}
                      x2={sx(eig.v1[0] * 5)}
                      y2={sy(eig.v1[1] * 5)}
                      stroke="var(--gn-green)"
                      strokeDasharray="4 3"
                      strokeWidth={1.2}
                    />
                    {(() => {
                      const [ex, ey] = applyCur(eig.v1[0], eig.v1[1]);
                      return <line x1={sx(0)} y1={sy(0)} x2={sx(ex)} y2={sy(ey)} stroke="var(--gn-green)" strokeWidth={2.5} />;
                    })()}
                  </g>
                )}
                {eig.real && eig.v2 && (
                  <g>
                    <line
                      x1={sx(-eig.v2[0] * 5)}
                      y1={sy(-eig.v2[1] * 5)}
                      x2={sx(eig.v2[0] * 5)}
                      y2={sy(eig.v2[1] * 5)}
                      stroke="var(--gn-green)"
                      strokeDasharray="2 3"
                      strokeWidth={1.2}
                      opacity={0.75}
                    />
                    {(() => {
                      const [ex, ey] = applyCur(eig.v2[0], eig.v2[1]);
                      return <line x1={sx(0)} y1={sy(0)} x2={sx(ex)} y2={sy(ey)} stroke="var(--gn-green)" strokeWidth={2.2} opacity={0.8} />;
                    })()}
                  </g>
                )}

                {/* Input x (blue dashed) -> output Ax (blue solid dot) */}
                <line
                  x1={sx(0)}
                  y1={sy(0)}
                  x2={sx(testV[0])}
                  y2={sy(testV[1])}
                  stroke="var(--gn-blue)"
                  strokeDasharray="3 2"
                  strokeWidth={1.4}
                  opacity={0.65}
                />
                <line x1={sx(0)} y1={sy(0)} x2={sx(curV[0])} y2={sy(curV[1])} stroke="var(--gn-blue)" strokeWidth={2.4} />
                <circle cx={sx(curV[0])} cy={sy(curV[1])} r={4.2} fill="var(--gn-blue)" />
              </g>
            </svg>
          </div>

          <div className="gn-controls-quiet">
            <div className="gn-action-row">
              <button type="button" className="gn-link-btn active" onClick={playAnimation}>
                Animate I → A
              </button>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flex: 1, fontSize: '0.8rem' }}>
                <span>t</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={t}
                  onChange={(e) => setT(Number(e.target.value))}
                  style={{ flex: 1, accentColor: 'var(--gn-green)' }}
                />
                <span className="gn-slider-val">{t.toFixed(2)}</span>
              </label>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div className="gn-inline-inputs">
            <strong>A =</strong>
            <div className="gn-mat-2">
              {mat.map((val, i) => (
                <input
                  key={i}
                  type="number"
                  className="gn-num"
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
            <span className={isInvertible ? 'gn-green' : 'gn-red'} style={{ fontWeight: 700 }}>
              {isInvertible ? `det = ${eig.det.toFixed(2)} (invertible)` : 'det = 0 (singular)'}
            </span>
          </div>

          <div className="gn-readout">
            <div>
              det(A − λI) = λ² {eig.trace >= 0 ? '−' : '+'} {Math.abs(eig.trace).toFixed(1)}λ{' '}
              {eig.det >= 0 ? '+' : '−'} {Math.abs(eig.det).toFixed(1)} = 0
            </div>
            {eig.real && eig.l1 !== undefined && eig.l2 !== undefined && eig.v1 && eig.v2 ? (
              <>
                <div className="gn-green">
                  λ₁ = <strong>{eig.l1.toFixed(2)}</strong>, v₁ = ({eig.v1[0].toFixed(2)}, {eig.v1[1].toFixed(2)})
                </div>
                <div className="gn-green">
                  λ₂ = <strong>{eig.l2.toFixed(2)}</strong>, v₂ = ({eig.v2[0].toFixed(2)}, {eig.v2[1].toFixed(2)})
                </div>
                <div>
                  Check: λ₁ · λ₂ = {(eig.l1 * eig.l2).toFixed(2)} = det(A)
                </div>
              </>
            ) : (
              <div className="gn-red">
                Discriminant {eig.disc.toFixed(2)} &lt; 0 → no real eigenvalues.
              </div>
            )}
          </div>

          <div className="gn-inline-inputs">
            <span className="gn-blue">x = (</span>
            <input
              type="number"
              className="gn-num"
              style={{ width: 50 }}
              step={0.5}
              value={testV[0]}
              onChange={(e) => setTestV([Number(e.target.value) || 0, testV[1]])}
            />
            <span>,</span>
            <input
              type="number"
              className="gn-num"
              style={{ width: 50 }}
              step={0.5}
              value={testV[1]}
              onChange={(e) => setTestV([testV[0], Number(e.target.value) || 0])}
            />
            <span className="gn-blue">)</span>
            <span>→</span>
            <strong className="gn-green">
              Ax = ({av[0].toFixed(2)}, {av[1].toFixed(2)})
            </strong>
          </div>

          {eig.real && eig.l1 !== undefined && (
            <div className="gn-controls-quiet">
              <label className="gn-slider-row" style={{ gridTemplateColumns: '115px 1fr 78px' }}>
                <span>Power Aᵏv₁ = λ₁ᵏv₁</span>
                <input type="range" min={1} max={10} step={1} value={powerK} onChange={(e) => setPowerK(Number(e.target.value))} />
                <span className="gn-slider-val gn-green">
                  k={powerK} → {Math.pow(eig.l1, powerK).toFixed(0)}
                </span>
              </label>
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

  const isPD = l1 > 1e-6 && l2 > 1e-6;
  const isPSD = !isPD && l1 >= -1e-6 && l2 >= -1e-6;

  const W = 380;
  const H = 165;
  const PAD = { l: 34, r: 14, t: 16, b: 24 };
  const vals: { deg: number; q: number }[] = [];
  let minQ = -0.8;
  let maxQ = 3.2;
  for (let i = 0; i <= 120; i++) {
    const deg = (i / 120) * 360;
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
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Quadratic form <MathFormula tex="\mathbf{x}^\top (A + \varepsilon I)\mathbf{x}" /> on unit circle
        </span>
        <span className={isPD ? 'gn-green' : 'gn-red'} style={{ fontSize: '0.84rem', fontWeight: 700 }}>
          {isPD
            ? 'Positive Definite (PD · invertible)'
            : isPSD
              ? 'PSD only (λ = 0 · singular)'
              : 'Not PSD (negative values)'}
        </span>
      </div>

      <div className="gn-plots-grid" style={{ alignItems: 'center', gap: '1.4rem' }}>
        <div className="gn-plot-frame">
          <svg viewBox={`0 0 ${W} ${H}`} style={{ cursor: 'default' }} role="img" aria-label="Quadratic form across all directions">
            <line x1={PAD.l} y1={sy(0)} x2={W - PAD.r} y2={sy(0)} stroke="var(--gn-red)" strokeDasharray="4 3" strokeWidth={1.4} />
            <text x={PAD.l - 5} y={sy(0) + 3} textAnchor="end" fill="var(--gn-red)" fontSize="9.5" fontFamily="var(--font-mono)">
              0
            </text>
            <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="var(--border-strong)" />
            <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="var(--border-strong)" />
            <path d={curveD} fill="none" stroke={isPD ? 'var(--gn-green)' : 'var(--gn-red)'} strokeWidth={2.5} />
            <text x={W - PAD.r} y={H - 6} textAnchor="end" fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
              direction θ (0° → 360°)
            </text>
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div className="gn-inline-inputs">
            <strong>A =</strong>
            <div className="gn-mat-2">
              <input type="number" className="gn-num" step={0.5} value={a} onChange={(e) => setA(Number(e.target.value) || 0)} />
              <input type="number" className="gn-num" step={0.5} value={b} onChange={(e) => setB(Number(e.target.value) || 0)} />
              <input type="number" className="gn-num" step={0.5} value={b} onChange={(e) => setB(Number(e.target.value) || 0)} />
              <input type="number" className="gn-num" step={0.5} value={c} onChange={(e) => setC(Number(e.target.value) || 0)} />
            </div>
            <button
              type="button"
              className="gn-link-btn"
              onClick={() => {
                setA(1);
                setB(1);
                setC(1);
                setEps(0);
              }}
            >
              Reset PSD
            </button>
          </div>

          <div className="gn-controls-quiet">
            <label className="gn-slider-row">
              <span>Shift ε</span>
              <input type="range" min={0} max={2.5} step={0.1} value={eps} onChange={(e) => setEps(Number(e.target.value))} />
              <span className="gn-slider-val">ε = {eps.toFixed(1)}</span>
            </label>
          </div>

          <div className="gn-readout">
            Eigenvalues of (A + εI): <strong className={isPD ? 'gn-green' : 'gn-red'}>λ₁ = {l1.toFixed(2)}, λ₂ = {l2.toFixed(2)}</strong>
            <br />
            min xᵀ(A+εI)x on unit circle = <strong>{Math.min(l1, l2).toFixed(2)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 4: Distance Metrics & Unit-Normalised L2² = 2 · Cosine Lab
   ══════════════════════════════════════════════════════════════════ */
const DIST_PRESETS: { label: string; x: [number, number]; y: [number, number]; note: string }[] = [
  {
    label: 'General',
    x: [1, 2.5],
    y: [3, 1],
    note: 'Different angles and lengths: all metrics disagree on magnitude, and only unit-normalising links L2² with cosine.',
  },
  {
    label: 'Same direction (×3)',
    x: [1, 1],
    y: [3, 3],
    note: 'Cosine distance is 0.00 because θ = 0° (ignores length!), while L2 and L1 see a large gap.',
  },
  {
    label: '1 Outlier coord',
    x: [0.5, 0.5],
    y: [0.7, 3.8],
    note: 'One large coordinate difference makes L2² explode quadratically (10.93) while L1 (3.50) and L∞ (3.30) stay linear.',
  },
  {
    label: 'Opposite vectors',
    x: [2, 1],
    y: [-2, -1],
    note: 'Pointing 180° apart gives maximum Cosine distance = 2.00 (cos θ = −1).',
  },
];

export function DistanceMetricsLab() {
  const [rawX, setRawX] = useState<[number, number]>([1, 2.5]);
  const [rawY, setRawY] = useState<[number, number]>([3, 1]);
  const [normalise, setNormalise] = useState(false);

  const normX = Math.hypot(rawX[0], rawX[1]);
  const normY = Math.hypot(rawY[0], rawY[1]);

  const vx: [number, number] =
    normalise && normX > 1e-6 ? [rawX[0] / normX, rawX[1] / normX] : rawX;
  const vy: [number, number] =
    normalise && normY > 1e-6 ? [rawY[0] / normY, rawY[1] / normY] : rawY;

  const dx = vx[0] - vy[0];
  const dy = vx[1] - vy[1];

  const l2Sq = dx * dx + dy * dy;
  const l2 = Math.sqrt(l2Sq);
  const l1 = Math.abs(dx) + Math.abs(dy);
  const lInf = Math.max(Math.abs(dx), Math.abs(dy));

  const zeroVec = normX < 1e-6 || normY < 1e-6;
  const cosSim = zeroVec ? NaN : Math.max(-1, Math.min(1, (rawX[0] * rawY[0] + rawX[1] * rawY[1]) / (normX * normY)));
  const cosDist = zeroVec ? NaN : 1 - cosSim;
  const angleDeg = zeroVec ? NaN : (Math.acos(cosSim) * 180) / Math.PI;

  // Unit-normalised L2² for always-visible identity check
  const ux: [number, number] = normX > 1e-6 ? [rawX[0] / normX, rawX[1] / normX] : [0, 0];
  const uy: [number, number] = normY > 1e-6 ? [rawY[0] / normY, rawY[1] / normY] : [0, 0];
  const unitL2Sq = (ux[0] - uy[0]) ** 2 + (ux[1] - uy[1]) ** 2;

  const S = 260;
  const R = normalise ? 1.5 : 4.2;
  const sx = (x: number) => S / 2 + (x / R) * (S / 2 - 18);
  const sy = (y: number) => S / 2 - (y / R) * (S / 2 - 18);
  const unitRadiusPx = (1 / R) * (S / 2 - 18);

  // Angle arc between vx and vy
  const a1 = Math.atan2(vx[1], vx[0]);
  const a2 = Math.atan2(vy[1], vy[0]);
  let dAngle = a2 - a1;
  while (dAngle > Math.PI) dAngle -= 2 * Math.PI;
  while (dAngle < -Math.PI) dAngle += 2 * Math.PI;
  const arcR = 26;
  const arcStart = { x: S / 2 + arcR * Math.cos(a1), y: S / 2 - arcR * Math.sin(a1) };
  const arcEnd = { x: S / 2 + arcR * Math.cos(a1 + dAngle), y: S / 2 - arcR * Math.sin(a1 + dAngle) };
  const sweep = dAngle >= 0 ? 0 : 1;

  const activePreset = DIST_PRESETS.find(
    (p) => p.x[0] === rawX[0] && p.x[1] === rawX[1] && p.y[0] === rawY[0] && p.y[1] === rawY[1]
  );

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Compare all distances &amp; test <MathFormula tex="\|\hat{\mathbf{x}}-\hat{\mathbf{y}}\|_2^2 = 2\,d_{\cos}" />
        </span>
        <div className="gn-btn-row">
          {DIST_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              className="gn-link-btn"
              onClick={() => {
                setRawX(p.x);
                setRawY(p.y);
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="gn-plots-grid" style={{ alignItems: 'center', gap: '1.35rem' }}>
        <div className="gn-plot-frame">
          <svg viewBox={`0 0 ${S} ${S}`} style={{ cursor: 'default' }} role="img" aria-label="2D distance metrics comparison">
            {/* Axes */}
            <line x1={12} y1={S / 2} x2={S - 12} y2={S / 2} stroke="var(--border-strong)" strokeWidth={1} />
            <line x1={S / 2} y1={12} x2={S / 2} y2={S - 12} stroke="var(--border-strong)" strokeWidth={1} />
            <text x={S - 12} y={S / 2 - 5} textAnchor="end" fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
              x₁
            </text>
            <text x={S / 2 + 5} y={20} fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
              x₂
            </text>

            {/* Unit circle */}
            <circle
              cx={S / 2}
              cy={S / 2}
              r={unitRadiusPx}
              fill="none"
              stroke={normalise ? 'var(--gn-green)' : 'var(--border-strong)'}
              strokeDasharray="4 3"
              strokeWidth={normalise ? 1.6 : 1}
              opacity={normalise ? 0.9 : 0.65}
            />
            <text
              x={S / 2 + unitRadiusPx * 0.72}
              y={S / 2 + unitRadiusPx * 0.78}
              fill={normalise ? 'var(--gn-green)' : 'var(--text-muted)'}
              fontSize="8.5"
              fontFamily="var(--font-mono)"
            >
              ‖v‖₂=1
            </text>

            {/* Angle arc */}
            {!zeroVec && Math.abs(dAngle) > 0.03 && (
              <path
                d={`M ${arcStart.x.toFixed(1)} ${arcStart.y.toFixed(1)} A ${arcR} ${arcR} 0 ${Math.abs(dAngle) > Math.PI ? 1 : 0} ${sweep} ${arcEnd.x.toFixed(1)} ${arcEnd.y.toFixed(1)}`}
                fill="none"
                stroke="#d97706"
                strokeWidth={1.8}
              />
            )}

            {/* Manhattan (L1) path */}
            <polyline
              points={`${sx(vx[0])},${sy(vx[1])} ${sx(vy[0])},${sy(vx[1])} ${sx(vy[0])},${sy(vy[1])}`}
              fill="none"
              stroke="var(--gn-red)"
              strokeDasharray="3 3"
              strokeWidth={1.8}
              opacity={0.85}
            />

            {/* Euclidean (L2) straight segment */}
            <line
              x1={sx(vx[0])}
              y1={sy(vx[1])}
              x2={sx(vy[0])}
              y2={sy(vy[1])}
              stroke="var(--gn-blue)"
              strokeDasharray="5 3"
              strokeWidth={2}
            />

            {/* Vector x */}
            <line x1={S / 2} y1={S / 2} x2={sx(vx[0])} y2={sy(vx[1])} stroke="var(--gn-blue)" strokeWidth={2.4} />
            <circle cx={sx(vx[0])} cy={sy(vx[1])} r={4.5} fill="var(--gn-blue)" />
            <text
              x={sx(vx[0]) + (vx[0] >= 0 ? 7 : -14)}
              y={sy(vx[1]) - 6}
              fill="var(--gn-blue)"
              fontSize="11"
              fontWeight={700}
              fontFamily="var(--font-mono)"
            >
              {normalise ? 'x̂' : 'x'}
            </text>

            {/* Vector y */}
            <line x1={S / 2} y1={S / 2} x2={sx(vy[0])} y2={sy(vy[1])} stroke="var(--gn-green)" strokeWidth={2.4} />
            <circle cx={sx(vy[0])} cy={sy(vy[1])} r={4.5} fill="var(--gn-green)" />
            <text
              x={sx(vy[0]) + (vy[0] >= 0 ? 7 : -14)}
              y={sy(vy[1]) + 13}
              fill="var(--gn-green)"
              fontSize="11"
              fontWeight={700}
              fontFamily="var(--font-mono)"
            >
              {normalise ? 'ŷ' : 'y'}
            </text>

            {/* Compact legend */}
            <g transform="translate(8, 12)">
              <line x1={0} y1={0} x2={14} y2={0} stroke="var(--gn-blue)" strokeDasharray="4 2" strokeWidth={2} />
              <text x={18} y={3} fill="var(--text-secondary)" fontSize="8.5" fontFamily="var(--font-mono)">
                ℓ₂ chord
              </text>
              <line x1={0} y1={12} x2={14} y2={12} stroke="var(--gn-red)" strokeDasharray="2 2" strokeWidth={1.8} />
              <text x={18} y={15} fill="var(--text-secondary)" fontSize="8.5" fontFamily="var(--font-mono)">
                ℓ₁ grid
              </text>
              <line x1={0} y1={24} x2={14} y2={24} stroke="#d97706" strokeWidth={2} />
              <text x={18} y={27} fill="var(--text-secondary)" fontSize="8.5" fontFamily="var(--font-mono)">
                θ ({zeroVec ? 'undef' : `${angleDeg.toFixed(0)}°`})
              </text>
            </g>
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {/* Coordinate inputs */}
          <div className="gn-inline-inputs" style={{ flexWrap: 'wrap', gap: '0.45rem' }}>
            <span className="gn-blue"><strong>x</strong> = (</span>
            <input
              type="number"
              className="gn-num"
              style={{ width: 52 }}
              step={0.5}
              min={-3.8}
              max={3.8}
              value={rawX[0]}
              onChange={(e) => setRawX([Number(e.target.value) || 0, rawX[1]])}
            />
            <span>,</span>
            <input
              type="number"
              className="gn-num"
              style={{ width: 52 }}
              step={0.5}
              min={-3.8}
              max={3.8}
              value={rawX[1]}
              onChange={(e) => setRawX([rawX[0], Number(e.target.value) || 0])}
            />
            <span className="gn-blue">)</span>

            <span className="gn-green" style={{ marginLeft: '0.35rem' }}><strong>y</strong> = (</span>
            <input
              type="number"
              className="gn-num"
              style={{ width: 52 }}
              step={0.5}
              min={-3.8}
              max={3.8}
              value={rawY[0]}
              onChange={(e) => setRawY([Number(e.target.value) || 0, rawY[1]])}
            />
            <span>,</span>
            <input
              type="number"
              className="gn-num"
              style={{ width: 52 }}
              step={0.5}
              min={-3.8}
              max={3.8}
              value={rawY[1]}
              onChange={(e) => setRawY([rawY[0], Number(e.target.value) || 0])}
            />
            <span className="gn-green">)</span>
          </div>

          {/* Unit-normalisation toggle */}
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.88rem',
              cursor: 'pointer',
              padding: '0.35rem 0.6rem',
              borderRadius: 8,
              background: normalise ? 'rgba(22, 163, 74, 0.1)' : 'var(--bg-subtle)',
              border: `1px solid ${normalise ? 'var(--gn-green)' : 'var(--gn-rule)'}`,
              width: 'fit-content',
            }}
          >
            <input
              type="checkbox"
              checked={normalise}
              onChange={(e) => setNormalise(e.target.checked)}
            />
            <span>
              <strong>Normalise to unit length</strong> (project <MathFormula tex="\mathbf{x},\mathbf{y}" /> onto{' '}
              <MathFormula tex="\|\cdot\|_2 = 1" />)
            </span>
          </label>

          {/* Live numbers for all 5 metrics */}
          <div className="gn-readout" style={{ lineHeight: 1.65 }}>
            <div>
              <span className="gn-blue"><strong>Euclidean (ℓ₂)</strong></span> = {l2.toFixed(3)} &nbsp;·&nbsp;{' '}
              <span className="gn-blue"><strong>Squared ℓ₂²</strong></span> = <strong>{l2Sq.toFixed(3)}</strong>
            </div>
            <div>
              <span style={{ color: '#d97706', fontWeight: 700 }}>Cosine dist (1 − cos θ)</span> ={' '}
              <strong>{zeroVec ? 'undefined (0 vector!)' : cosDist.toFixed(3)}</strong>
              {!zeroVec && <span> &nbsp;(cos θ = {cosSim.toFixed(3)}, θ = {angleDeg.toFixed(1)}°)</span>}
            </div>
            <div>
              <span className="gn-red"><strong>Manhattan (ℓ₁)</strong></span> = {l1.toFixed(3)} &nbsp;·&nbsp;{' '}
              <strong>Chebyshev (ℓ∞)</strong> = {lInf.toFixed(3)}
            </div>
            <div style={{ marginTop: '0.3rem', paddingTop: '0.3rem', borderTop: '1px solid var(--gn-rule)' }}>
              {zeroVec ? (
                <span className="gn-red">Zero vector has no angle → cosine distance is undefined!</span>
              ) : (
                <>
                  <span className="gn-green"><strong>Unit-length check:</strong></span>{' '}
                  ‖x̂ − ŷ‖₂² = <strong>{unitL2Sq.toFixed(3)}</strong> &nbsp;=&nbsp; 2 · d_cos ={' '}
                  <strong>{(2 * cosDist).toFixed(3)}</strong>
                </>
              )}
            </div>
          </div>

          {activePreset && (
            <p className="gn-note" style={{ margin: 0, fontSize: '0.84rem' }}>
              <strong>Takeaway:</strong> {activePreset.note}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
