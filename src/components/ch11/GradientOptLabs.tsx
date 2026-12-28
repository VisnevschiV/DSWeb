import { useMemo, useState } from 'react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   LAB 1: Contours ⊥ Gradient & Step Size η (Batch GD on 2D Bowl)
   f(w1, w2) = 0.5 * (w1^2 + kappa * w2^2)
   ══════════════════════════════════════════════════════════════════ */
export function GradientContourAndStepSizeLab() {
  const [kappa, setKappa] = useState<number>(6);
  const [eta, setEta] = useState<number>(0.22);
  const [steps, setSteps] = useState<number>(18);
  const [start, setStart] = useState<[number, number]>([-3.0, 1.4]);

  const etaMax = 2 / kappa;
  const isDiverging = eta > etaMax + 1e-9;
  const isOscillating = eta > 1 / kappa && !isDiverging;

  const trajectory = useMemo(() => {
    const pts: { w1: number; w2: number; loss: number; gradNorm: number }[] = [];
    let w1 = start[0];
    let w2 = start[1];
    for (let t = 0; t <= steps; t++) {
      const loss = 0.5 * (w1 * w1 + kappa * w2 * w2);
      const g1 = w1;
      const g2 = kappa * w2;
      const gradNorm = Math.hypot(g1, g2);
      pts.push({ w1, w2, loss, gradNorm });
      if (Math.abs(w1) > 12 || Math.abs(w2) > 12) break;
      w1 = w1 - eta * g1;
      w2 = w2 - eta * g2;
    }
    return pts;
  }, [kappa, eta, steps, start]);

  // Contour plot geometry
  const W = 310;
  const H = 240;
  const XMAX = 3.8;
  const YMAX = 2.6;
  const sx = (x: number) => W / 2 + (x / XMAX) * (W / 2 - 22);
  const sy = (y: number) => H / 2 - (y / YMAX) * (H / 2 - 20);
  const rxPx = (r: number) => (r / XMAX) * (W / 2 - 22);
  const ryPx = (r: number) => (r / YMAX) * (H / 2 - 20);

  // Gradient at starting point (unit-scaled for clean visual arrow)
  const g0x = start[0];
  const g0y = kappa * start[1];
  const g0Norm = Math.hypot(g0x, g0y) || 1;
  const arrowLen = 0.72;
  const ux = (g0x / g0Norm) * arrowLen;
  const uy = (g0y / g0Norm) * arrowLen;

  // Loss curve plot geometry
  const LW = 260;
  const LH = 155;
  const LP = { l: 36, r: 12, t: 14, b: 26 };
  const maxLossPlot = Math.max(
    trajectory[0]?.loss ?? 1,
    Math.min(40, Math.max(...trajectory.map((p) => p.loss)))
  );
  const lsx = (i: number) => LP.l + (i / Math.max(1, steps)) * (LW - LP.l - LP.r);
  const lsy = (v: number) =>
    LH - LP.b - (Math.min(v, maxLossPlot) / Math.max(1e-6, maxLossPlot)) * (LH - LP.t - LP.b);

  const lossPath = trajectory
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${lsx(i).toFixed(1)} ${lsy(p.loss).toFixed(1)}`)
    .join(' ');

  const levels = [0.25, 1.0, 2.5, 5.0, 9.0, 14.0];
  const last = trajectory[trajectory.length - 1];

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const w1 = Math.max(-3.5, Math.min(3.5, ((px - W / 2) / (W / 2 - 22)) * XMAX));
    const w2 = Math.max(-2.2, Math.min(2.2, (-(py - H / 2) / (H / 2 - 20)) * YMAX));
    setStart([Number(w1.toFixed(2)), Number(w2.toFixed(2))]);
  };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Gradient <MathFormula tex="\perp" /> contours &amp; step-size <MathFormula tex="\eta" /> regimes
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => {
              setKappa(6);
              setEta(0.03);
              setStart([-3.0, 1.4]);
            }}
          >
            Too small (η=0.03)
          </button>
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => {
              setKappa(6);
              setEta(0.22);
              setStart([-3.0, 1.4]);
            }}
          >
            Good (η=0.22)
          </button>
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => {
              setKappa(6);
              setEta(0.35);
              setStart([-3.0, 1.4]);
            }}
          >
            Diverges! (η=0.35)
          </button>
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => {
              setKappa(1);
              setEta(0.5);
              setStart([-3.0, 1.4]);
            }}
          >
            Scaled bowl (κ=1)
          </button>
        </div>
      </div>

      <div className="gn-plots-grid" style={{ alignItems: 'start', gap: '1.25rem' }}>
        <div className="gn-plot-frame">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            onClick={handleSvgClick}
            style={{ cursor: 'crosshair' }}
            role="img"
            aria-label="2D contour plot with gradient descent path"
          >
            {/* Axes */}
            <line x1={18} y1={H / 2} x2={W - 14} y2={H / 2} stroke="var(--border-strong)" strokeWidth={1} />
            <line x1={W / 2} y1={14} x2={W / 2} y2={H - 14} stroke="var(--border-strong)" strokeWidth={1} />
            <text x={W - 14} y={H / 2 - 5} textAnchor="end" fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
              w₁
            </text>
            <text x={W / 2 + 5} y={22} fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
              w₂
            </text>

            {/* Level curves f(w1, w2) = c */}
            {levels.map((c) => {
              const rx = Math.sqrt(2 * c);
              const ry = Math.sqrt((2 * c) / kappa);
              return (
                <ellipse
                  key={c}
                  cx={W / 2}
                  cy={H / 2}
                  rx={rxPx(rx)}
                  ry={ryPx(ry)}
                  fill="none"
                  stroke="var(--gn-blue)"
                  strokeOpacity={0.28}
                  strokeWidth={1.1}
                />
              );
            })}

            {/* Optimum (0,0) */}
            <circle cx={W / 2} cy={H / 2} r={4.2} fill="var(--gn-green)" />
            <text x={W / 2 + 6} y={H / 2 + 12} fill="var(--gn-green)" fontSize="9.5" fontWeight={700} fontFamily="var(--font-mono)">
              w*
            </text>

            {/* GD trajectory */}
            <polyline
              points={trajectory
                .filter((p) => Math.abs(p.w1) <= XMAX + 1.5 && Math.abs(p.w2) <= YMAX + 1.5)
                .map((p) => `${sx(p.w1).toFixed(1)},${sy(p.w2).toFixed(1)}`)
                .join(' ')}
              fill="none"
              stroke={isDiverging ? 'var(--gn-red)' : 'var(--gn-blue)'}
              strokeWidth={2}
            />
            {trajectory.map((p, idx) =>
              Math.abs(p.w1) <= XMAX && Math.abs(p.w2) <= YMAX ? (
                <circle
                  key={idx}
                  cx={sx(p.w1)}
                  cy={sy(p.w2)}
                  r={idx === 0 ? 4.5 : 2.5}
                  fill={idx === 0 ? 'var(--gn-blue)' : isDiverging ? 'var(--gn-red)' : 'var(--gn-blue)'}
                />
              ) : null
            )}

            {/* +grad (uphill, red) and -grad (downhill, green) at start point */}
            <line
              x1={sx(start[0])}
              y1={sy(start[1])}
              x2={sx(start[0] + ux)}
              y2={sy(start[1] + uy)}
              stroke="var(--gn-red)"
              strokeWidth={2.2}
              strokeDasharray="3 2"
            />
            <line
              x1={sx(start[0])}
              y1={sy(start[1])}
              x2={sx(start[0] - ux)}
              y2={sy(start[1] - uy)}
              stroke="var(--gn-green)"
              strokeWidth={2.4}
            />
            <text
              x={sx(start[0] + ux) + 4}
              y={sy(start[1] + uy) - 2}
              fill="var(--gn-red)"
              fontSize="8.8"
              fontWeight={700}
              fontFamily="var(--font-mono)"
            >
              +∇f
            </text>
            <text
              x={sx(start[0] - ux) + 4}
              y={sy(start[1] - uy) + 9}
              fill="var(--gn-green)"
              fontSize="8.8"
              fontWeight={700}
              fontFamily="var(--font-mono)"
            >
              −∇f
            </text>

            {/* Legend */}
            <g transform="translate(8, 12)">
              <text x={0} y={0} fill="var(--text-muted)" fontSize="8.3" fontFamily="var(--font-mono)">
                Click plot to move w⁽⁰⁾
              </text>
            </g>
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div className="gn-controls-quiet">
            <label className="gn-slider-row">
              <span>Step size η</span>
              <input
                type="range"
                min={0.01}
                max={0.45}
                step={0.01}
                value={eta}
                onChange={(e) => setEta(Number(e.target.value))}
              />
              <span className="gn-slider-val">η = {eta.toFixed(2)}</span>
            </label>
            <label className="gn-slider-row">
              <span>Valley stretch κ</span>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={kappa}
                onChange={(e) => setKappa(Number(e.target.value))}
              />
              <span className="gn-slider-val">κ = {kappa}</span>
            </label>
            <label className="gn-slider-row">
              <span>Iterations T</span>
              <input
                type="range"
                min={4}
                max={35}
                step={1}
                value={steps}
                onChange={(e) => setSteps(Number(e.target.value))}
              />
              <span className="gn-slider-val">T = {steps}</span>
            </label>
          </div>

          {/* Mini Loss vs Iteration curve */}
          <div className="gn-plot-frame" style={{ padding: '0.35rem 0.45rem' }}>
            <svg viewBox={`0 0 ${LW} ${LH}`} style={{ cursor: 'default' }} role="img" aria-label="Loss vs iterations">
              <line x1={LP.l} y1={LP.t} x2={LP.l} y2={LH - LP.b} stroke="var(--border-strong)" />
              <line x1={LP.l} y1={LH - LP.b} x2={LW - LP.r} y2={LH - LP.b} stroke="var(--border-strong)" />
              <path
                d={lossPath}
                fill="none"
                stroke={isDiverging ? 'var(--gn-red)' : 'var(--gn-green)'}
                strokeWidth={2.2}
              />
              <text x={LP.l + 4} y={LP.t + 8} fill="var(--text-muted)" fontSize="8.8" fontFamily="var(--font-mono)">
                Loss f(w⁽ᵗ⁾)
              </text>
              <text x={LW - LP.r} y={LH - 6} textAnchor="end" fill="var(--text-muted)" fontSize="8.8" fontFamily="var(--font-mono)">
                iteration t (0 → {steps})
              </text>
              <text x={LP.l - 4} y={LH - LP.b + 3} textAnchor="end" fill="var(--text-muted)" fontSize="8.5" fontFamily="var(--font-mono)">
                0
              </text>
            </svg>
          </div>

          <div className="gn-readout" style={{ lineHeight: 1.55 }}>
            <div>
              <strong>Status:</strong>{' '}
              {isDiverging ? (
                <span className="gn-red">
                  <strong>Diverging!</strong> η &gt; 2/κ = {etaMax.toFixed(2)} overshoots the valley walls.
                </span>
              ) : isOscillating ? (
                <span style={{ color: '#d97706', fontWeight: 700 }}>
                  Zig-zagging (converges, since η &lt; {etaMax.toFixed(2)}, but bounces across the narrow axis).
                </span>
              ) : (
                <span className="gn-green">
                  <strong>Smooth monotone descent</strong> (η ≤ 1/κ = {(1 / kappa).toFixed(2)}).
                </span>
              )}
            </div>
            <div>
              Final loss = <strong>{last.loss > 999 ? '>999' : last.loss.toFixed(4)}</strong> &nbsp;·&nbsp; ‖∇f‖₂ ={' '}
              <strong>{last.gradNorm > 999 ? '>999' : last.gradNorm.toFixed(3)}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 2: Batch GD vs Stochastic Gradient Descent (SGD) on OLS
   ══════════════════════════════════════════════════════════════════ */
const SGD_DATA: [number, number][] = [
  [-1.5, -1.6],
  [-0.9, -0.5],
  [-0.3, -0.1],
  [0.4, 0.9],
  [1.0, 1.3],
  [1.6, 2.3],
];

function computeOlsExact(pts: [number, number][]): { w0: number; w1: number } {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p[0], 0) / n;
  const my = pts.reduce((s, p) => s + p[1], 0) / n;
  let num = 0;
  let den = 0;
  for (const [x, y] of pts) {
    num += (x - mx) * (y - my);
    den += (x - mx) * (x - mx);
  }
  const w1 = num / den;
  const w0 = my - w1 * mx;
  return { w0, w1 };
}

function olsLoss(w0: number, w1: number): number {
  let s = 0;
  for (const [x, y] of SGD_DATA) {
    const r = w0 + w1 * x - y;
    s += r * r;
  }
  return s / (2 * SGD_DATA.length);
}

export function BatchVsSgdLab() {
  const [diminishing, setDiminishing] = useState(false);
  const [eta0, setEta0] = useState(0.28);
  const [seed, setSeed] = useState(1);
  const [numSteps, setNumSteps] = useState(36);

  const exact = useMemo(() => computeOlsExact(SGD_DATA), []);

  const { batchPath, sgdPath } = useMemo(() => {
    const startW0 = -1.1;
    const startW1 = -0.4;

    // Batch GD
    const bPath: { w0: number; w1: number; loss: number }[] = [
      { w0: startW0, w1: startW1, loss: olsLoss(startW0, startW1) },
    ];
    let bw0 = startW0;
    let bw1 = startW1;
    for (let t = 1; t <= numSteps; t++) {
      let g0 = 0;
      let g1 = 0;
      for (const [x, y] of SGD_DATA) {
        const r = bw0 + bw1 * x - y;
        g0 += r;
        g1 += r * x;
      }
      g0 /= SGD_DATA.length;
      g1 /= SGD_DATA.length;
      const lr = diminishing ? eta0 / (1 + 0.08 * t) : eta0;
      bw0 -= lr * g0;
      bw1 -= lr * g1;
      bPath.push({ w0: bw0, w1: bw1, loss: olsLoss(bw0, bw1) });
    }

    // Deterministic LCG PRNG for reproducible SGD shuffling
    let rng = (seed * 1664525 + 1013904223) >>> 0;
    const nextIdx = () => {
      rng = (rng * 1664525 + 1013904223) >>> 0;
      return rng % SGD_DATA.length;
    };

    const sPath: { w0: number; w1: number; loss: number }[] = [
      { w0: startW0, w1: startW1, loss: olsLoss(startW0, startW1) },
    ];
    let sw0 = startW0;
    let sw1 = startW1;
    for (let t = 1; t <= numSteps; t++) {
      const [x, y] = SGD_DATA[nextIdx()];
      const r = sw0 + sw1 * x - y;
      const lr = diminishing ? eta0 / (1 + 0.12 * t) : eta0;
      sw0 -= lr * r;
      sw1 -= lr * r * x;
      sPath.push({ w0: sw0, w1: sw1, loss: olsLoss(sw0, sw1) });
    }

    return { batchPath: bPath, sgdPath: sPath };
  }, [diminishing, eta0, seed, numSteps]);

  // Contour grid in (w0, w1) space
  const W = 310;
  const H = 235;
  const w0Min = -1.4;
  const w0Max = 1.4;
  const w1Min = -0.6;
  const w1Max = 2.0;
  const sx = (w0: number) => 28 + ((w0 - w0Min) / (w0Max - w0Min)) * (W - 42);
  const sy = (w1: number) => H - 24 - ((w1 - w1Min) / (w1Max - w1Min)) * (H - 38);

  const lastBatch = batchPath[batchPath.length - 1];
  const lastSgd = sgdPath[sgdPath.length - 1];
  const minLoss = olsLoss(exact.w0, exact.w1);

  // Approximate contour ellipses around exact optimum
  const rings = [0.15, 0.4, 0.85, 1.5, 2.4];

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Batch GD (all N=6 points/step) vs. SGD (1 random point/step)
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => setDiminishing((d) => !d)}
          >
            {diminishing ? 'Switch to Constant η' : 'Try Diminishing ηₜ → 0'}
          </button>
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => setSeed((s) => s + 1)}
          >
            Reshuffle SGD samples
          </button>
        </div>
      </div>

      <div className="gn-plots-grid" style={{ alignItems: 'center', gap: '1.25rem' }}>
        <div className="gn-plot-frame">
          <svg viewBox={`0 0 ${W} ${H}`} style={{ cursor: 'default' }} role="img" aria-label="Batch GD vs SGD trajectory">
            {/* Axes */}
            <line x1={28} y1={H - 24} x2={W - 14} y2={H - 24} stroke="var(--border-strong)" />
            <line x1={28} y1={14} x2={28} y2={H - 24} stroke="var(--border-strong)" />
            <text x={W - 14} y={H - 7} textAnchor="end" fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
              intercept w₀
            </text>
            <text x={32} y={22} fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
              slope w₁
            </text>

            {/* Concentric loss contours around w* */}
            {rings.map((r) => (
              <ellipse
                key={r}
                cx={sx(exact.w0)}
                cy={sy(exact.w1)}
                rx={(r / (w0Max - w0Min)) * (W - 42)}
                ry={(r * 0.92 / (w1Max - w1Min)) * (H - 38)}
                fill="none"
                stroke="var(--border-strong)"
                strokeDasharray="3 3"
                strokeOpacity={0.65}
              />
            ))}

            {/* Exact OLS optimum */}
            <circle cx={sx(exact.w0)} cy={sy(exact.w1)} r={4.5} fill="var(--gn-green)" />
            <text x={sx(exact.w0) + 7} y={sy(exact.w1) - 5} fill="var(--gn-green)" fontSize="9.5" fontWeight={700} fontFamily="var(--font-mono)">
              w* (OLS)
            </text>

            {/* SGD noisy trajectory */}
            <polyline
              points={sgdPath.map((p) => `${sx(p.w0).toFixed(1)},${sy(p.w1).toFixed(1)}`).join(' ')}
              fill="none"
              stroke="#d97706"
              strokeWidth={1.8}
              strokeOpacity={0.9}
            />
            <circle cx={sx(lastSgd.w0)} cy={sy(lastSgd.w1)} r={4} fill="#d97706" />

            {/* Batch GD smooth trajectory */}
            <polyline
              points={batchPath.map((p) => `${sx(p.w0).toFixed(1)},${sy(p.w1).toFixed(1)}`).join(' ')}
              fill="none"
              stroke="var(--gn-blue)"
              strokeWidth={2.4}
            />
            <circle cx={sx(lastBatch.w0)} cy={sy(lastBatch.w1)} r={4} fill="var(--gn-blue)" />

            {/* Start marker */}
            <circle cx={sx(-1.1)} cy={sy(-0.4)} r={4} fill="var(--text-primary)" />
            <text x={sx(-1.1) + 6} y={sy(-0.4) + 12} fill="var(--text-secondary)" fontSize="8.8" fontFamily="var(--font-mono)">
              start w⁽⁰⁾
            </text>

            {/* Legend */}
            <g transform="translate(36, 36)">
              <line x1={0} y1={0} x2={14} y2={0} stroke="var(--gn-blue)" strokeWidth={2.4} />
              <text x={18} y={3} fill="var(--text-secondary)" fontSize="8.8" fontFamily="var(--font-mono)">
                Batch GD (smooth)
              </text>
              <line x1={0} y1={13} x2={14} y2={13} stroke="#d97706" strokeWidth={2} />
              <text x={18} y={16} fill="var(--text-secondary)" fontSize="8.8" fontFamily="var(--font-mono)">
                SGD (noisy, 6× cheaper/step)
              </text>
            </g>
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div className="gn-controls-quiet">
            <label className="gn-slider-row">
              <span>Initial η₀</span>
              <input
                type="range"
                min={0.08}
                max={0.42}
                step={0.02}
                value={eta0}
                onChange={(e) => setEta0(Number(e.target.value))}
              />
              <span className="gn-slider-val">η₀ = {eta0.toFixed(2)}</span>
            </label>
            <label className="gn-slider-row">
              <span>Updates T</span>
              <input
                type="range"
                min={6}
                max={60}
                step={2}
                value={numSteps}
                onChange={(e) => setNumSteps(Number(e.target.value))}
              />
              <span className="gn-slider-val">T = {numSteps}</span>
            </label>
          </div>

          <div className="gn-readout" style={{ lineHeight: 1.6 }}>
            <div>
              <strong>Schedule:</strong>{' '}
              <span className={diminishing ? 'gn-green' : 'gn-red'}>
                {diminishing
                  ? 'Diminishing ηₜ = η₀/(1 + 0.12t) → SGD settles down!'
                  : 'Constant η → SGD bounces in a noise ball around w*'}
              </span>
            </div>
            <div>
              <span className="gn-blue"><strong>Batch GD</strong></span>: loss = {lastBatch.loss.toFixed(4)} ({numSteps * SGD_DATA.length} single-point grads)
            </div>
            <div>
              <span style={{ color: '#d97706', fontWeight: 700 }}>SGD</span>: loss = {lastSgd.loss.toFixed(4)} ({numSteps} single-point grads —{' '}
              <strong>{SGD_DATA.length}× less compute!</strong>)
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Exact OLS floor: L(w*) = {minLoss.toFixed(4)}
            </div>
          </div>

          <p className="gn-note" style={{ margin: 0, fontSize: '0.84rem' }}>
            <strong>How to read this:</strong> Every Batch GD step averages all N points (smooth blue line, slow when N = 10⁶).
            Each SGD step uses 1 point (orange zig-zag) — unbiased on average, much faster per step, and needs diminishing{' '}
            <MathFormula tex="\eta_t \to 0" /> to stop bouncing at the bottom.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 3: Sub-Gradients (|w| Kink) & Projected Gradient Descent (PGD)
   ══════════════════════════════════════════════════════════════════ */
function projectL2Ball(w1: number, w2: number, r: number): [number, number] {
  const n = Math.hypot(w1, w2);
  return n <= r ? [w1, w2] : [(w1 / n) * r, (w2 / n) * r];
}

// Euclidean projection onto 2D L1 diamond |w1| + |w2| <= r
function projectL1Diamond(w1: number, w2: number, r: number): [number, number] {
  const a1 = Math.abs(w1);
  const a2 = Math.abs(w2);
  if (a1 + a2 <= r) return [w1, w2];
  // Project (a1, a2) onto simplex u1 + u2 = r, u >= 0
  let u1 = 0;
  let u2 = 0;
  if (a1 - a2 >= r) {
    u1 = r;
    u2 = 0;
  } else if (a2 - a1 >= r) {
    u1 = 0;
    u2 = r;
  } else {
    const tau = (a1 + a2 - r) / 2;
    u1 = Math.max(0, a1 - tau);
    u2 = Math.max(0, a2 - tau);
  }
  return [Math.sign(w1) * u1, Math.sign(w2) * u2];
}

export function SubgradientAndProjectedGdLab() {
  const [tab, setTab] = useState<'subgrad' | 'pgd'>('subgrad');
  const [subFn, setSubFn] = useState<'abs' | 'relu'>('abs');

  // Subgradient state
  const [slopeG, setSlopeG] = useState<number>(0.4);
  const [evalX, setEvalX] = useState<number>(0);

  // PGD state
  const [constraint, setConstraint] = useState<'l2' | 'l1'>('l1');
  const [pgdStep, setPgdStep] = useState<number>(4);

  const evalSubFn = (z: number) => (subFn === 'abs' ? Math.abs(z) : Math.max(0, z));
  const isValidSubgrad =
    subFn === 'abs'
      ? evalX > 0.05
        ? Math.abs(slopeG - 1) < 0.06
        : evalX < -0.05
          ? Math.abs(slopeG + 1) < 0.06
          : Math.abs(slopeG) <= 1.001
      : evalX > 0.05
        ? Math.abs(slopeG - 1) < 0.06
        : evalX < -0.05
          ? Math.abs(slopeG) < 0.06
          : slopeG >= -0.001 && slopeG <= 1.001;

  // PGD trajectory on f(w) = 0.5*((w1 - 2.3)^2 + 1.8*(w2 - 1.1)^2), constrained to ||w|| <= 1.3
  const R = 1.3;
  const target: [number, number] = [2.3, 1.1];
  const pgdHistory = useMemo(() => {
    const hist: { w: [number, number]; raw: [number, number]; proj: [number, number] }[] = [];
    let cur: [number, number] = [-0.6, -0.5];
    const eta = 0.42;
    for (let t = 0; t < 8; t++) {
      const g1 = cur[0] - target[0];
      const g2 = 1.8 * (cur[1] - target[1]);
      const raw: [number, number] = [cur[0] - eta * g1, cur[1] - eta * g2];
      const proj = constraint === 'l2' ? projectL2Ball(raw[0], raw[1], R) : projectL1Diamond(raw[0], raw[1], R);
      hist.push({ w: cur, raw, proj });
      cur = proj;
    }
    return hist;
  }, [constraint]);

  const W = 300;
  const H = 225;

  // Subgradient plot coords
  const sX = (x: number) => W / 2 + (x / 2.6) * (W / 2 - 22);
  const sY = (y: number) => H - 36 - (y / 2.6) * (H - 54);

  // PGD plot coords
  const pX = (x: number) => W / 2 - 25 + (x / 3.2) * (W / 2 - 12);
  const pY = (y: number) => H / 2 + 10 - (y / 2.4) * (H / 2 - 16);

  const curPgd = pgdHistory[Math.min(pgdStep, pgdHistory.length - 1)];

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Non-smooth kinks (Sub-gradients) &amp; Constrained Projected GD
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className="gn-link-btn"
            style={{ fontWeight: tab === 'subgrad' ? 700 : 400 }}
            onClick={() => setTab('subgrad')}
          >
            1. Sub-gradient at |w| kink
          </button>
          <button
            type="button"
            className="gn-link-btn"
            style={{ fontWeight: tab === 'pgd' ? 700 : 400 }}
            onClick={() => setTab('pgd')}
          >
            2. Projected GD (Constraints)
          </button>
        </div>
      </div>

      {tab === 'subgrad' ? (
        <div className="gn-plots-grid" style={{ alignItems: 'center', gap: '1.25rem' }}>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} style={{ cursor: 'default' }} role="img" aria-label="Subgradient supporting line for absolute value">
              {/* Axes */}
              <line x1={20} y1={sY(0)} x2={W - 18} y2={sY(0)} stroke="var(--border-strong)" />
              <line x1={sX(0)} y1={14} x2={sX(0)} y2={H - 18} stroke="var(--border-strong)" />
              <text x={W - 18} y={sY(0) - 5} textAnchor="end" fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
                w
              </text>
              <text x={sX(0) + 6} y={22} fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
                {subFn === 'abs' ? 'f(z) = |z| (Slide 19)' : 'f(z) = max(z, 0) (Slide 20)'}
              </text>

              {/* Valid subdifferential cone fan at z = 0 */}
              {Math.abs(evalX) < 0.05 && (
                <polygon
                  points={
                    subFn === 'abs'
                      ? `${sX(-2.4)},${sY(2.4)} ${sX(0)},${sY(0)} ${sX(2.4)},${sY(2.4)} ${sX(2.4)},${sY(-0.5)} ${sX(-2.4)},${sY(-0.5)}`
                      : `${sX(-2.4)},${sY(0)} ${sX(0)},${sY(0)} ${sX(2.4)},${sY(2.4)} ${sX(2.4)},${sY(-0.5)} ${sX(-2.4)},${sY(-0.5)}`
                  }
                  fill="var(--gn-green)"
                  fillOpacity={0.07}
                />
              )}

              {/* f(z) */}
              <polyline
                points={`${sX(-2.4)},${sY(evalSubFn(-2.4))} ${sX(0)},${sY(0)} ${sX(2.4)},${sY(evalSubFn(2.4))}`}
                fill="none"
                stroke="var(--gn-blue)"
                strokeWidth={2.5}
              />

              {/* Candidate linear under-estimator y = f(evalX) + g*(z - evalX) */}
              <line
                x1={sX(-2.4)}
                y1={sY(evalSubFn(evalX) + slopeG * (-2.4 - evalX))}
                x2={sX(2.4)}
                y2={sY(evalSubFn(evalX) + slopeG * (2.4 - evalX))}
                stroke={isValidSubgrad ? 'var(--gn-green)' : 'var(--gn-red)'}
                strokeWidth={2.2}
                strokeDasharray="5 3"
              />

              {/* Point (evalX, f(evalX)) */}
              <circle cx={sX(evalX)} cy={sY(evalSubFn(evalX))} r={4.5} fill={isValidSubgrad ? 'var(--gn-green)' : 'var(--gn-red)'} />
            </svg>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div className="gn-btn-row">
              <button
                type="button"
                className={`gn-link-btn ${subFn === 'abs' ? 'active' : ''}`}
                onClick={() => {
                  setSubFn('abs');
                  setEvalX(0);
                  setSlopeG(0.4);
                }}
              >
                Slide 19: |z|
              </button>
              <button
                type="button"
                className={`gn-link-btn ${subFn === 'relu' ? 'active' : ''}`}
                onClick={() => {
                  setSubFn('relu');
                  setEvalX(0);
                  setSlopeG(0.5);
                }}
              >
                Slide 20: max(z, 0)
              </button>
            </div>
            <div className="gn-controls-quiet">
              <label className="gn-slider-row">
                <span>Point z₀</span>
                <input
                  type="range"
                  min={-1.5}
                  max={1.5}
                  step={0.5}
                  value={evalX}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setEvalX(v);
                    if (v > 0) setSlopeG(1);
                    else if (v < 0) setSlopeG(subFn === 'abs' ? -1 : 0);
                  }}
                />
                <span className="gn-slider-val">z₀ = {evalX.toFixed(1)}</span>
              </label>
              <label className="gn-slider-row">
                <span>Slope g</span>
                <input
                  type="range"
                  min={-1.6}
                  max={1.6}
                  step={0.1}
                  value={slopeG}
                  onChange={(e) => setSlopeG(Number(e.target.value))}
                />
                <span className="gn-slider-val">g = {slopeG.toFixed(1)}</span>
              </label>
            </div>

            <div className="gn-readout" style={{ lineHeight: 1.55 }}>
              <div>
                <strong>Valid subgradient?</strong>{' '}
                {isValidSubgrad ? (
                  <span className="gn-green">
                    <strong>YES!</strong> Line stays ≤ f(z) everywhere globally.
                  </span>
                ) : (
                  <span className="gn-red">
                    <strong>NO!</strong> Line crosses ABOVE f(z) (violates global under-estimator).
                  </span>
                )}
              </div>
              <div>
                Subdifferential at z₀ = {evalX.toFixed(1)}:{' '}
                <strong>
                  {Math.abs(evalX) < 0.05
                    ? subFn === 'abs'
                      ? 'g(0) ∈ [−1, +1] (Slide 19)'
                      : 'g(0) ∈ [0, +1] (Slide 20)'
                    : evalX > 0
                      ? 'unique derivative g = +1'
                      : subFn === 'abs'
                        ? 'unique derivative g = −1'
                        : 'unique derivative g = 0'}
                </strong>
              </div>
            </div>

            <p className="gn-note" style={{ margin: 0, fontSize: '0.84rem' }}>
              <strong>Key exam rule:</strong> A point <MathFormula tex="\mathbf{w}^*" /> is a global minimum of convex{' '}
              <MathFormula tex="f" /> iff <MathFormula tex="\mathbf{0} \in \partial f(\mathbf{w}^*)" /> (here{' '}
              <MathFormula tex="0 \in [-1,1]" /> at <MathFormula tex="w^*=0" />!).
            </p>
          </div>
        </div>
      ) : (
        <div className="gn-plots-grid" style={{ alignItems: 'center', gap: '1.25rem' }}>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} style={{ cursor: 'default' }} role="img" aria-label="Projected Gradient Descent on convex set">
              {/* Axes */}
              <line x1={14} y1={pY(0)} x2={W - 14} y2={pY(0)} stroke="var(--border-strong)" />
              <line x1={pX(0)} y1={12} x2={pX(0)} y2={H - 12} stroke="var(--border-strong)" />
              <text x={W - 14} y={pY(0) - 5} textAnchor="end" fill="var(--text-muted)" fontSize="9" fontFamily="var(--font-mono)">
                w₁
              </text>
              <text x={pX(0) + 5} y={20} fill="var(--text-muted)" fontSize="9" fontFamily="var(--font-mono)">
                w₂
              </text>

              {/* Unconstrained objective contours around (2.3, 1.1) */}
              {[0.5, 1.0, 1.6, 2.3].map((rad) => (
                <ellipse
                  key={rad}
                  cx={pX(target[0])}
                  cy={pY(target[1])}
                  rx={(rad / 3.2) * (W / 2 - 12)}
                  ry={((rad / Math.sqrt(1.8)) / 2.4) * (H / 2 - 16)}
                  fill="none"
                  stroke="var(--gn-blue)"
                  strokeOpacity={0.25}
                />
              ))}
              <circle cx={pX(target[0])} cy={pY(target[1])} r={3.5} fill="var(--gn-blue)" />
              <text x={pX(target[0]) - 22} y={pY(target[1]) - 6} fill="var(--gn-blue)" fontSize="8.5" fontFamily="var(--font-mono)">
                w*_free
              </text>

              {/* Feasible set C */}
              {constraint === 'l2' ? (
                <ellipse
                  cx={pX(0)}
                  cy={pY(0)}
                  rx={(R / 3.2) * (W / 2 - 12)}
                  ry={(R / 2.4) * (H / 2 - 16)}
                  fill="var(--gn-green)"
                  fillOpacity={0.12}
                  stroke="var(--gn-green)"
                  strokeWidth={2}
                />
              ) : (
                <polygon
                  points={`${pX(R)},${pY(0)} ${pX(0)},${pY(R)} ${pX(-R)},${pY(0)} ${pX(0)},${pY(-R)}`}
                  fill="var(--gn-green)"
                  fillOpacity={0.12}
                  stroke="var(--gn-green)"
                  strokeWidth={2}
                />
              )}

              {/* Past PGD path */}
              <polyline
                points={pgdHistory
                  .slice(0, pgdStep + 1)
                  .map((h) => `${pX(h.w[0]).toFixed(1)},${pY(h.w[1]).toFixed(1)}`)
                  .concat(`${pX(curPgd.proj[0]).toFixed(1)},${pY(curPgd.proj[1]).toFixed(1)}`)
                  .join(' ')}
                fill="none"
                stroke="var(--text-muted)"
                strokeWidth={1.4}
              />

              {/* Active step: (1) Unconstrained GD step w -> raw (blue), (2) Projection raw -> proj (red dashed) */}
              <line
                x1={pX(curPgd.w[0])}
                y1={pY(curPgd.w[1])}
                x2={pX(curPgd.raw[0])}
                y2={pY(curPgd.raw[1])}
                stroke="var(--gn-blue)"
                strokeWidth={2.3}
              />
              <line
                x1={pX(curPgd.raw[0])}
                y1={pY(curPgd.raw[1])}
                x2={pX(curPgd.proj[0])}
                y2={pY(curPgd.proj[1])}
                stroke="var(--gn-red)"
                strokeWidth={2.2}
                strokeDasharray="4 2"
              />
              <circle cx={pX(curPgd.w[0])} cy={pY(curPgd.w[1])} r={3.5} fill="var(--text-primary)" />
              <circle cx={pX(curPgd.raw[0])} cy={pY(curPgd.raw[1])} r={3.8} fill="var(--gn-blue)" />
              <circle cx={pX(curPgd.proj[0])} cy={pY(curPgd.proj[1])} r={4.5} fill="var(--gn-green)" />

              {/* Compact legend */}
              <g transform="translate(8, 13)">
                <line x1={0} y1={0} x2={12} y2={0} stroke="var(--gn-blue)" strokeWidth={2.2} />
                <text x={16} y={3} fill="var(--text-secondary)" fontSize="8.3" fontFamily="var(--font-mono)">
                  1. GD step w̃
                </text>
                <line x1={0} y1={12} x2={12} y2={12} stroke="var(--gn-red)" strokeDasharray="3 2" strokeWidth={2} />
                <text x={16} y={15} fill="var(--text-secondary)" fontSize="8.3" fontFamily="var(--font-mono)">
                  2. Project Π_C(w̃)
                </text>
              </g>
            </svg>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div className="gn-btn-row">
              <button
                type="button"
                className="gn-link-btn"
                style={{ fontWeight: constraint === 'l1' ? 700 : 400 }}
                onClick={() => setConstraint('l1')}
              >
                ℓ₁ Diamond (LASSO)
              </button>
              <button
                type="button"
                className="gn-link-btn"
                style={{ fontWeight: constraint === 'l2' ? 700 : 400 }}
                onClick={() => setConstraint('l2')}
              >
                ℓ₂ Disk (Ridge)
              </button>
            </div>

            <div className="gn-controls-quiet">
              <label className="gn-slider-row">
                <span>PGD step t</span>
                <input
                  type="range"
                  min={0}
                  max={pgdHistory.length - 1}
                  step={1}
                  value={pgdStep}
                  onChange={(e) => setPgdStep(Number(e.target.value))}
                />
                <span className="gn-slider-val">t = {pgdStep}</span>
              </label>
            </div>

            <div className="gn-readout" style={{ lineHeight: 1.55 }}>
              <div>
                <span className="gn-blue">1. Raw GD step w̃</span> = ({curPgd.raw[0].toFixed(2)}, {curPgd.raw[1].toFixed(2)})
              </div>
              <div>
                <span className="gn-green">2. Projected Π_C(w̃)</span> = (<strong>{curPgd.proj[0].toFixed(2)}</strong>,{' '}
                <strong>{curPgd.proj[1].toFixed(2)}</strong>)
              </div>
            </div>

            <p className="gn-note" style={{ margin: 0, fontSize: '0.84rem' }}>
              <strong>Notice:</strong> On the <MathFormula tex="\ell_1" /> diamond, projecting snaps{' '}
              <MathFormula tex="w_2" /> straight to exact <strong>0</strong> (sparse corner!), whereas on the{' '}
              <MathFormula tex="\ell_2" /> disk both coordinates stay non-zero.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 4: Second-Order Method — Newton's Method vs. Gradient Descent
   Includes Slides 25–26 exact example: f(x) = x³ − 9x (tangent g(x) vs Taylor r(x))
   ══════════════════════════════════════════════════════════════════ */
type NewtonMode = 'cubic' | 'nonquad' | 'quad';

function evalF(x: number, mode: NewtonMode): { f: number; df: number; ddf: number } {
  if (mode === 'cubic') {
    // Official Slides 25–26 example: f(x) = x^3 - 9x (local min at +sqrt(3) ≈ 1.732, local max at -sqrt(3))
    return { f: x * x * x - 9 * x, df: 3 * x * x - 9, ddf: 6 * x };
  }
  if (mode === 'quad') {
    const u = x - 1.0;
    return { f: 0.45 * u * u + 0.3, df: 0.9 * u, ddf: 0.9 };
  }
  // Smooth convex non-quadratic: f(x) = 0.5*(e^{0.6x} + e^{-0.6x}) + 0.15*(x - 1.5)^2
  const ePos = Math.exp(0.6 * x);
  const eNeg = Math.exp(-0.6 * x);
  const f = 0.5 * (ePos + eNeg) + 0.15 * (x - 1.5) * (x - 1.5);
  const df = 0.3 * (ePos - eNeg) + 0.3 * (x - 1.5);
  const ddf = 0.18 * (ePos + eNeg) + 0.3;
  return { f, df, ddf };
}

export function NewtonVsGdLab() {
  const [mode, setMode] = useState<NewtonMode>('cubic');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const startX = mode === 'cubic' ? 3.2 : -2.2;

  const { newtonXs, gdXs, xStar } = useMemo(() => {
    const nXs: number[] = [startX];
    let xn = startX;
    for (let i = 0; i < 6; i++) {
      const { df, ddf } = evalF(xn, mode);
      xn = Math.abs(ddf) > 1e-6 ? xn - df / ddf : xn;
      nXs.push(xn);
    }
    const opt = mode === 'cubic' ? Math.sqrt(3) : (() => {
      let o = startX;
      for (let i = 0; i < 20; i++) {
        const { df, ddf } = evalF(o, mode);
        o = o - df / ddf;
      }
      return o;
    })();

    const gXs: number[] = [startX];
    let xg = startX;
    const gdEta = mode === 'cubic' ? 0.04 : mode === 'quad' ? 0.35 : 0.32;
    for (let i = 0; i < 6; i++) {
      const { df } = evalF(xg, mode);
      xg = xg - gdEta * df;
      gXs.push(xg);
    }
    return { newtonXs: nXs, gdXs: gXs, xStar: opt };
  }, [mode, startX]);

  const xCur = newtonXs[Math.min(stepIdx, newtonXs.length - 2)];
  const xNext = newtonXs[Math.min(stepIdx + 1, newtonXs.length - 1)];
  const { f: fCur, df: dfCur, ddf: ddfCur } = evalF(xCur, mode);

  const W = 310;
  const H = 225;
  const xMin = mode === 'cubic' ? -0.4 : -2.8;
  const xMax = mode === 'cubic' ? 3.8 : 2.8;
  const yMin = mode === 'cubic' ? -14 : 0;
  const yMax = mode === 'cubic' ? 14 : 5.0;
  const sx = (x: number) => 28 + ((x - xMin) / (xMax - xMin)) * (W - 42);
  const sy = (y: number) => H - 26 - ((y - yMin) / (yMax - yMin)) * (H - 40);

  const curvePts = Array.from({ length: 80 }, (_, i) => {
    const x = xMin + (i / 79) * (xMax - xMin);
    const y = evalF(x, mode).f;
    return `${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(Math.max(yMin, Math.min(yMax, y))).toFixed(1)}`;
  }).join(' ');

  // Local linear tangent g(x) (GD approximation, Slide 25)
  const tanPts = Array.from({ length: 60 }, (_, i) => {
    const x = xMin + (i / 59) * (xMax - xMin);
    const g = fCur + dfCur * (x - xCur);
    if (g > yMax + 0.5 || g < yMin - 0.5) return null;
    return `${sx(x).toFixed(1)},${sy(Math.max(yMin, Math.min(yMax, g))).toFixed(1)}`;
  })
    .filter(Boolean)
    .join(' ');

  // Local quadratic Taylor approximation r(x) at xCur (Slide 25)
  const quadPts = Array.from({ length: 80 }, (_, i) => {
    const x = xMin + (i / 79) * (xMax - xMin);
    const q = fCur + dfCur * (x - xCur) + 0.5 * ddfCur * (x - xCur) * (x - xCur);
    if (q > yMax + 0.5 || q < yMin - 0.5) return null;
    return `${sx(x).toFixed(1)},${sy(Math.max(yMin, Math.min(yMax, q))).toFixed(1)}`;
  })
    .filter(Boolean)
    .join(' ');

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Newton&apos;s Method (local parabola r(x)) vs. Gradient Descent (tangent g(x))
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${mode === 'cubic' ? 'active' : ''}`}
            onClick={() => {
              setMode('cubic');
              setStepIdx(0);
            }}
          >
            Slide 25: x³ − 9x
          </button>
          <button
            type="button"
            className={`gn-link-btn ${mode === 'nonquad' ? 'active' : ''}`}
            onClick={() => {
              setMode('nonquad');
              setStepIdx(0);
            }}
          >
            Convex non-quadratic
          </button>
          <button
            type="button"
            className={`gn-link-btn ${mode === 'quad' ? 'active' : ''}`}
            onClick={() => {
              setMode('quad');
              setStepIdx(0);
            }}
          >
            Pure quadratic (1-step!)
          </button>
        </div>
      </div>

      <div className="gn-plots-grid" style={{ alignItems: 'center', gap: '1.25rem' }}>
        <div className="gn-plot-frame">
          <svg viewBox={`0 0 ${W} ${H}`} style={{ cursor: 'default' }} role="img" aria-label="Newton quadratic approximation vs linear tangent">
            {/* Axes */}
            <line x1={28} y1={H - 26} x2={W - 14} y2={H - 26} stroke="var(--border-strong)" />
            <line x1={28} y1={14} x2={28} y2={H - 26} stroke="var(--border-strong)" />
            <text x={W - 14} y={H - 8} textAnchor="end" fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
              x
            </text>
            <text x={32} y={22} fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
              f(x)
            </text>

            {/* True function f(x) */}
            <path d={curvePts} fill="none" stroke="var(--gn-blue)" strokeWidth={2.5} />

            {/* Linear tangent line g(x) (GD) */}
            <polyline
              points={tanPts}
              fill="none"
              stroke="var(--amber)"
              strokeWidth={1.6}
              strokeDasharray="2 2"
            />

            {/* Local quadratic Taylor model r(x) (Newton) */}
            <polyline
              points={quadPts}
              fill="none"
              stroke="var(--gn-green)"
              strokeWidth={2.1}
              strokeDasharray="5 3"
            />

            {/* Vertical drop from parabola vertex xNext */}
            <line
              x1={sx(xNext)}
              y1={sy(Math.max(yMin, Math.min(yMax, evalF(xNext, mode).f)))}
              x2={sx(xNext)}
              y2={H - 26}
              stroke="var(--gn-green)"
              strokeDasharray="2 2"
              strokeWidth={1.3}
            />

            {/* Current xCur (red) and Newton jump xNext (green) */}
            <circle cx={sx(xCur)} cy={sy(Math.max(yMin, Math.min(yMax, fCur)))} r={4.8} fill="var(--gn-red)" />
            <text x={sx(xCur) - 8} y={sy(Math.max(yMin, Math.min(yMax, fCur))) - 8} fill="var(--gn-red)" fontSize="9" fontWeight={700} fontFamily="var(--font-mono)">
              x⁽{stepIdx}⁾
            </text>

            <circle cx={sx(xNext)} cy={sy(Math.max(yMin, Math.min(yMax, evalF(xNext, mode).f)))} r={4.8} fill="var(--gn-green)" />
            <text x={sx(xNext) + 6} y={sy(Math.max(yMin, Math.min(yMax, evalF(xNext, mode).f))) - 6} fill="var(--gn-green)" fontSize="9" fontWeight={700} fontFamily="var(--font-mono)">
              x⁽{stepIdx + 1}⁾
            </text>

            {/* True optimum x* */}
            <circle cx={sx(xStar)} cy={H - 26} r={3.5} fill="var(--gn-blue)" />
            <text x={sx(xStar) - 5} y={H - 12} fill="var(--gn-blue)" fontSize="8.8" fontFamily="var(--font-mono)">
              x*
            </text>

            {/* Legend */}
            <g transform="translate(36, 26)">
              <line x1={0} y1={0} x2={14} y2={0} stroke="var(--gn-blue)" strokeWidth={2.4} />
              <text x={18} y={3} fill="var(--text-secondary)" fontSize="8.3" fontFamily="var(--font-mono)">
                True f(x)
              </text>
              <line x1={0} y1={11} x2={14} y2={11} stroke="var(--amber)" strokeDasharray="2 2" strokeWidth={1.7} />
              <text x={18} y={14} fill="var(--text-secondary)" fontSize="8.3" fontFamily="var(--font-mono)">
                Linear tangent g(x) (GD)
              </text>
              <line x1={0} y1={22} x2={14} y2={22} stroke="var(--gn-green)" strokeDasharray="4 2" strokeWidth={2} />
              <text x={18} y={25} fill="var(--text-secondary)" fontSize="8.3" fontFamily="var(--font-mono)">
                Quadratic r(x) (Newton)
              </text>
            </g>
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div className="gn-controls-quiet">
            <label className="gn-slider-row">
              <span>Newton step t</span>
              <input
                type="range"
                min={0}
                max={4}
                step={1}
                value={stepIdx}
                onChange={(e) => setStepIdx(Number(e.target.value))}
              />
              <span className="gn-slider-val">t = {stepIdx} → {stepIdx + 1}</span>
            </label>
          </div>

          <div className="gn-readout" style={{ lineHeight: 1.6 }}>
            <div>
              <strong>Newton jump:</strong> x⁽{stepIdx + 1}⁾ = {xCur.toFixed(3)} − ({dfCur.toFixed(2)} / {ddfCur.toFixed(2)}) ={' '}
              <strong className="gn-green">{xNext.toFixed(4)}</strong>
            </div>
            <div style={{ marginTop: '0.25rem', paddingTop: '0.25rem', borderTop: '1px solid var(--gn-rule)' }}>
              <strong>Distance to exact optimum x* = {xStar.toFixed(4)} after {stepIdx + 1} step(s):</strong>
              <br />
              <span className="gn-green"><strong>Newton error |x − x*|</strong></span> ={' '}
              <strong>{Math.abs(xNext - xStar).toExponential(2)}</strong>
              <br />
              <span className="gn-blue"><strong>GD error |x − x*|</strong></span> ={' '}
              <strong>{Math.abs(gdXs[stepIdx + 1] - xStar).toExponential(2)}</strong>
            </div>
          </div>

          <p className="gn-note" style={{ margin: 0, fontSize: '0.84rem' }}>
            <strong>Why so fast?</strong> Newton has <strong>no step-size hyperparameter</strong> and uses curvature{' '}
            <MathFormula tex="f''(x)" /> to jump straight to the local parabola&apos;s vertex — giving{' '}
            <strong>quadratic convergence</strong> (digits of accuracy roughly double every step!).
          </p>
        </div>
      </div>
    </div>
  );
}
