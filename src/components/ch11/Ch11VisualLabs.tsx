import { useEffect, useMemo, useRef, useState } from 'react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   LAB 1 (Section 3): Synchronised 3D Surface + 2D Contour Plot
   Official Slide 6 example: f(w1, w2) = w1² / 4 + w2²  (a = 2, b = 1)
   ══════════════════════════════════════════════════════════════════ */
export function SurfaceAndContour3DLab() {
  const [w1, setW1] = useState<number>(2.0);
  const [w2, setW2] = useState<number>(1.2);

  const f = (x: number, y: number) => (x * x) / 4 + y * y;
  const fVal = f(w1, w2);
  const g1 = w1 / 2;
  const g2 = 2 * w2;
  const gNorm = Math.hypot(g1, g2) || 1;
  const stepUnit1 = g1 / gNorm;
  const stepUnit2 = g2 / gNorm;

  // Isometric projection for 3D wireframe bowl: (x, y, z) -> (px, py)
  const W3 = 300;
  const H3 = 230;
  const proj3D = (x: number, y: number, z: number): [number, number] => {
    const px = W3 / 2 + (x - y) * 32;
    const py = H3 - 52 + (x + y) * 14 - z * 24;
    return [px, py];
  };

  const gridLines = useMemo(() => {
    const lines: string[] = [];
    const vals = [-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4];
    const fine = Array.from({ length: 25 }, (_, i) => -2.4 + (4.8 * i) / 24);
    for (const y of vals) {
      lines.push(
        fine
          .map((x, idx) => {
            const [px, py] = proj3D(x, y, Math.min(5.5, f(x, y)));
            return `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
          })
          .join(' ')
      );
    }
    for (const x of vals) {
      lines.push(
        fine
          .map((y, idx) => {
            const [px, py] = proj3D(x, y, Math.min(5.5, f(x, y)));
            return `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
          })
          .join(' ')
      );
    }
    return lines;
  }, []);

  const [p3x, p3y] = proj3D(w1, w2, Math.min(5.5, fVal));
  const [up3x, up3y] = proj3D(w1 + 0.65 * stepUnit1, w2 + 0.65 * stepUnit2, Math.min(5.5, f(w1 + 0.65 * stepUnit1, w2 + 0.65 * stepUnit2)));
  const [dn3x, dn3y] = proj3D(w1 - 0.65 * stepUnit1, w2 - 0.65 * stepUnit2, Math.min(5.5, f(w1 - 0.65 * stepUnit1, w2 - 0.65 * stepUnit2)));
  const [o3x, o3y] = proj3D(0, 0, 0);

  // 2D Contour geometry
  const W2 = 290;
  const H2 = 230;
  const XMAX = 3.0;
  const YMAX = 2.4;
  const sx = (x: number) => W2 / 2 + (x / XMAX) * (W2 / 2 - 20);
  const sy = (y: number) => H2 / 2 - (y / YMAX) * (H2 / 2 - 20);
  const rxPx = (r: number) => (r / XMAX) * (W2 / 2 - 20);
  const ryPx = (r: number) => (r / YMAX) * (H2 / 2 - 20);

  const handleContourClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W2;
    const py = ((e.clientY - rect.top) / rect.height) * H2;
    const nx = Math.max(-2.4, Math.min(2.4, ((px - W2 / 2) / (W2 / 2 - 20)) * XMAX));
    const ny = Math.max(-2.0, Math.min(2.0, (-(py - H2 / 2) / (H2 / 2 - 20)) * YMAX));
    setW1(Number(nx.toFixed(2)));
    setW2(Number(ny.toFixed(2)));
  };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Synchronised 3D Surface &amp; 2D Contour Plot (<MathFormula tex="f(w_1,w_2)=\frac{w_1^2}{4}+w_2^2" />, Slide 6)
        </span>
        <button
          type="button"
          className="gn-link-btn"
          onClick={() => {
            setW1(2.0);
            setW2(1.2);
          }}
        >
          Reset
        </button>
      </div>

      <div className="gn-plots-grid" style={{ gap: '1rem', alignItems: 'center' }}>
        {/* Left: 3D Surface */}
        <div className="gn-plot-frame">
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>
            3D Loss Surface z = f(w₁, w₂)
          </div>
          <svg viewBox={`0 0 ${W3} ${H3}`} role="img" aria-label="3D quadratic surface with current point and steepest descent arrow">
            {gridLines.map((d, i) => (
              <path key={i} d={d} fill="none" stroke="var(--gn-blue)" strokeOpacity={0.25} strokeWidth={1} />
            ))}
            <circle cx={o3x} cy={o3y} r={4} fill="var(--gn-green)" />
            <text x={o3x + 6} y={o3y + 12} fontSize="8.8" fontWeight={700} fill="var(--gn-green)" fontFamily="var(--font-mono)">
              min (0,0,0)
            </text>
            {/* +grad uphill (red) & -grad downhill (green) on 3D surface */}
            <line x1={p3x} y1={p3y} x2={up3x} y2={up3y} stroke="var(--gn-red)" strokeWidth={2.2} strokeDasharray="3 2" />
            <line x1={p3x} y1={p3y} x2={dn3x} y2={dn3y} stroke="var(--gn-green)" strokeWidth={2.6} />
            <circle cx={p3x} cy={p3y} r={5} fill="var(--violet)" stroke="var(--surface)" strokeWidth={1.6} />
          </svg>
        </div>

        {/* Right: 2D Contour Plot (click/drag to move point) */}
        <div className="gn-plot-frame">
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>
            2D Contours (click anywhere to move point!)
          </div>
          <svg viewBox={`0 0 ${W2} ${H2}`} onClick={handleContourClick} style={{ cursor: 'crosshair' }} role="img" aria-label="2D contour curves perpendicular to gradient vector">
            <line x1={16} y1={H2 / 2} x2={W2 - 16} y2={H2 / 2} stroke="var(--border-strong)" />
            <line x1={W2 / 2} y1={16} x2={W2 / 2} y2={H2 - 16} stroke="var(--border-strong)" />
            <text x={W2 - 14} y={H2 / 2 - 5} textAnchor="end" fontSize="9" fill="var(--text-muted)" fontFamily="var(--font-mono)">w₁</text>
            <text x={W2 / 2 + 5} y={24} fontSize="9" fill="var(--text-muted)" fontFamily="var(--font-mono)">w₂</text>

            {[0.3, 1.0, 2.0, 3.5].map((c) => (
              <ellipse
                key={c}
                cx={W2 / 2}
                cy={H2 / 2}
                rx={rxPx(2 * Math.sqrt(c))}
                ry={ryPx(Math.sqrt(c))}
                fill="none"
                stroke="var(--gn-blue)"
                strokeOpacity={0.26}
              />
            ))}

            {/* Highlighted active contour curve passing through (w1, w2) */}
            {fVal > 0.01 && (
              <ellipse
                cx={W2 / 2}
                cy={H2 / 2}
                rx={rxPx(2 * Math.sqrt(fVal))}
                ry={ryPx(Math.sqrt(fVal))}
                fill="none"
                stroke="var(--gn-blue)"
                strokeWidth={2}
              />
            )}

            <circle cx={W2 / 2} cy={H2 / 2} r={3.8} fill="var(--gn-green)" />

            {/* +grad (red, uphill) & -grad (green, downhill) perpendicular to active contour */}
            <line x1={sx(w1)} y1={sy(w2)} x2={sx(w1 + 0.72 * stepUnit1)} y2={sy(w2 + 0.72 * stepUnit2)} stroke="var(--gn-red)" strokeWidth={2.2} strokeDasharray="3 2" />
            <line x1={sx(w1)} y1={sy(w2)} x2={sx(w1 - 0.72 * stepUnit1)} y2={sy(w2 - 0.72 * stepUnit2)} stroke="var(--gn-green)" strokeWidth={2.6} />
            <text x={sx(w1 + 0.75 * stepUnit1) + 3} y={sy(w2 + 0.75 * stepUnit2)} fontSize="8.8" fontWeight={700} fill="var(--gn-red)" fontFamily="var(--font-mono)">+∇f</text>
            <text x={sx(w1 - 0.75 * stepUnit1) + 3} y={sy(w2 - 0.75 * stepUnit2) + 8} fontSize="8.8" fontWeight={700} fill="var(--gn-green)" fontFamily="var(--font-mono)">−∇f</text>
            <circle cx={sx(w1)} cy={sy(w2)} r={5} fill="var(--violet)" stroke="var(--surface)" strokeWidth={1.6} />
          </svg>
        </div>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>w₁</span>
          <input type="range" min={-2.4} max={2.4} step={0.1} value={w1} onChange={(e) => setW1(Number(e.target.value))} />
          <span className="gn-slider-val">{w1.toFixed(1)}</span>
        </label>
        <label className="gn-slider-row">
          <span>w₂</span>
          <input type="range" min={-2.0} max={2.0} step={0.1} value={w2} onChange={(e) => setW2(Number(e.target.value))} />
          <span className="gn-slider-val">{w2.toFixed(1)}</span>
        </label>
      </div>

      <div className="gn-readout" style={{ lineHeight: 1.65 }}>
        <div>
          <strong style={{ color: 'var(--violet)' }}>Point (w₁, w₂)</strong> = ({w1.toFixed(2)}, {w2.toFixed(2)}) ·{' '}
          <strong className="gn-blue">Height f(w)</strong> = <strong>{fVal.toFixed(3)}</strong> (bold blue contour ring)
        </div>
        <div>
          <strong className="gn-red">Gradient +∇f</strong> = ({g1.toFixed(2)}, {g2.toFixed(2)}) (steepest UPHILL, ⊥ contour) ·{' '}
          <strong className="gn-green">Descent −∇f</strong> = ({(-g1).toFixed(2)}, {(-g2).toFixed(2)}) (steepest DOWNHILL!)
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 2 (Section 4): 1D Gradient Descent Stepper on f(x) = (4x - 3)²
   Exact worked example: x₀ = 2, η = 0.01 -> f'(2)=40 -> x₁=1.6 -> f(1.6)=11.56
   ══════════════════════════════════════════════════════════════════ */
export function GradientDescent1DStepperLab() {
  const [x0, setX0] = useState<number>(2.0);
  const [eta, setEta] = useState<number>(0.01);
  const [curStep, setCurStep] = useState<number>(1);
  const [playing, setPlaying] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);

  const f = (x: number) => (4 * x - 3) ** 2;
  const df = (x: number) => 32 * x - 24;
  const maxSteps = 14;

  const history = useMemo(() => {
    const arr: { t: number; x: number; grad: number; loss: number }[] = [];
    let x = x0;
    for (let t = 0; t <= maxSteps; t++) {
      const grad = df(x);
      arr.push({ t, x, grad, loss: f(x) });
      if (Math.abs(x) > 50) break;
      x = x - eta * grad;
    }
    return arr;
  }, [x0, eta]);

  useEffect(() => {
    if (!playing) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      return;
    }
    timerRef.current = window.setInterval(() => {
      setCurStep((s) => {
        if (s >= history.length - 1) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 650);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [playing, history.length]);

  const idx = Math.min(curStep, history.length - 1);
  const cur = history[idx];
  const prev = idx > 0 ? history[idx - 1] : null;
  const isDiverging = eta > 2 / 32 + 1e-9;

  // Plot geometry
  const W = 500;
  const H = 220;
  const padL = 44;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const xMin = -0.5;
  const xMax = 2.6;
  const yMax = 36;
  const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const sy = (y: number) => padT + ((yMax - Math.min(yMax, Math.max(0, y))) / yMax) * (H - padT - padB);

  const curveD = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const x = xMin + ((xMax - xMin) * i) / 100;
      const y = f(x);
      if (y <= yMax + 2) pts.push(`${pts.length === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  // Tangent line at cur.x
  const tanSpan = 0.45;
  const tx1 = cur.x - tanSpan;
  const ty1 = cur.loss + cur.grad * -tanSpan;
  const tx2 = cur.x + tanSpan;
  const ty2 = cur.loss + cur.grad * tanSpan;

  const visibleRows = history.slice(0, Math.min(idx + 1, 8));

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Step-by-Step Gradient Descent on <MathFormula tex="f(x) = (4x - 3)^2" /> (exact min x* = 0.75)
        </span>
        <div className="gn-btn-row">
          <button type="button" className="gn-link-btn" disabled={idx === 0} onClick={() => { setPlaying(false); setCurStep((s) => Math.max(0, s - 1)); }}>
            ← Prev
          </button>
          <button type="button" className="gn-link-btn active" disabled={idx >= history.length - 1} onClick={() => { setPlaying(false); setCurStep((s) => Math.min(history.length - 1, s + 1)); }}>
            Next step →
          </button>
          <button type="button" className="gn-link-btn" onClick={() => { if (idx >= history.length - 1) setCurStep(0); setPlaying((p) => !p); }}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => {
              setPlaying(false);
              setX0(2.0);
              setEta(0.01);
              setCurStep(1);
            }}
          >
            Reset (x₀=2, η=0.01)
          </button>
        </div>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Start x₀</span>
          <input type="range" min={-0.3} max={2.3} step={0.1} value={x0} onChange={(e) => { setPlaying(false); setX0(Number(e.target.value)); setCurStep(0); }} />
          <span className="gn-slider-val">x₀ = {x0.toFixed(1)}</span>
        </label>
        <label className="gn-slider-row">
          <span>Learning rate η</span>
          <input type="range" min={0.002} max={0.072} step={0.002} value={eta} onChange={(e) => { setPlaying(false); setEta(Number(e.target.value)); }} />
          <span className="gn-slider-val">η = {eta.toFixed(3)}</span>
        </label>
      </div>

      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="1D Gradient descent steps on (4x-3)^2">
          <defs>
            <clipPath id="ch11-gd1d-clip">
              <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
            </clipPath>
          </defs>
          {[0, 0.75, 1.5, 2.0, 2.5].map((gx) => (
            <g key={gx}>
              <line x1={sx(gx)} y1={padT} x2={sx(gx)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
              <text x={sx(gx)} y={H - 10} fontSize="9.5" fill={gx === 0.75 ? 'var(--gn-green)' : 'var(--text-muted)'} fontWeight={gx === 0.75 ? 700 : 400} textAnchor="middle">
                {gx === 0.75 ? 'x*=0.75' : gx}
              </text>
            </g>
          ))}
          <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--text-muted)" />
          <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--text-muted)" />
          <text x={padL - 6} y={padT + 8} fontSize="9" fill="var(--text-muted)" textAnchor="end">f(x)</text>

          <g clipPath="url(#ch11-gd1d-clip)">
            <path d={curveD} fill="none" stroke="var(--gn-blue)" strokeWidth={2.5} />
            {/* Exact minimum marker */}
            <circle cx={sx(0.75)} cy={sy(0)} r={5} fill="var(--gn-green)" />

            {/* Previous iteration trail */}
            {history.slice(0, idx + 1).map((pt, i) => (
              <g key={pt.t}>
                {i > 0 && (
                  <line
                    x1={sx(history[i - 1].x)}
                    y1={sy(history[i - 1].loss)}
                    x2={sx(pt.x)}
                    y2={sy(pt.loss)}
                    stroke={isDiverging ? 'var(--gn-red)' : 'var(--gn-green)'}
                    strokeWidth={1.7}
                    strokeDasharray="3 2"
                  />
                )}
                <circle
                  cx={sx(pt.x)}
                  cy={sy(pt.loss)}
                  r={i === idx ? 5.5 : 3.2}
                  fill={i === idx ? 'var(--violet)' : 'var(--gn-blue)'}
                  stroke={i === idx ? 'var(--surface)' : undefined}
                  strokeWidth={i === idx ? 1.8 : undefined}
                />
              </g>
            ))}

            {/* Tangent line at current point */}
            <line x1={sx(tx1)} y1={sy(ty1)} x2={sx(tx2)} y2={sy(ty2)} stroke="var(--gn-red)" strokeWidth={1.8} strokeDasharray="5 3" />
          </g>
        </svg>
      </div>

      {/* Live formula substitution */}
      <div className="gn-readout" style={{ lineHeight: 1.65 }}>
        {prev ? (
          <div>
            <strong>Live substitution (Step {prev.t} → {cur.t}):</strong>{' '}
            <span style={{ color: 'var(--violet)', fontWeight: 700 }}>x_{cur.t}</span> = {prev.x.toFixed(3)} − ({eta.toFixed(3)} × {prev.grad.toFixed(2)}) ={' '}
            <strong className="gn-green">{cur.x.toFixed(3)}</strong> · Loss dropped from{' '}
            <strong>{prev.loss.toFixed(2)}</strong> → <strong className={cur.loss <= prev.loss ? 'gn-green' : 'gn-red'}>{cur.loss.toFixed(2)}</strong>
          </div>
        ) : (
          <div>
            <strong>Initial state (t = 0):</strong> x₀ = <strong>{cur.x.toFixed(3)}</strong>, slope f′(x₀) ={' '}
            <strong className="gn-red">{cur.grad.toFixed(2)}</strong>, loss f(x₀) = <strong>{cur.loss.toFixed(2)}</strong>. Click <strong>Next step →</strong>!
          </div>
        )}
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          Remember: we update the <strong>parameter x</strong> (horizontal axis), NOT the loss f(x)! Stability limit here is η &lt; 2/f″ = 2/32 = <strong>0.0625</strong>.
        </div>
      </div>

      {/* Synchronised Iteration Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-strong)', textAlign: 'left', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.26rem 0.45rem' }}>Iter t</th>
              <th style={{ padding: '0.26rem 0.45rem' }}>Position x_t</th>
              <th style={{ padding: '0.26rem 0.45rem' }}>Gradient f′(x_t)</th>
              <th style={{ padding: '0.26rem 0.45rem' }}>Signed update −ηf′</th>
              <th style={{ padding: '0.26rem 0.45rem' }}>Loss f(x_t)</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr
                key={row.t}
                onClick={() => setCurStep(row.t)}
                style={{
                  borderBottom: '1px solid var(--gn-rule)',
                  cursor: 'pointer',
                  background: row.t === idx ? 'var(--violet-soft)' : undefined,
                  fontWeight: row.t === idx ? 700 : 400,
                }}
              >
                <td style={{ padding: '0.26rem 0.45rem' }}>{row.t}</td>
                <td style={{ padding: '0.26rem 0.45rem', color: 'var(--violet)' }}>{row.x.toFixed(4)}</td>
                <td style={{ padding: '0.26rem 0.45rem' }} className="gn-red">{row.grad.toFixed(2)}</td>
                <td style={{ padding: '0.26rem 0.45rem' }} className="gn-green">{(-eta * row.grad).toFixed(4)}</td>
                <td style={{ padding: '0.26rem 0.45rem' }}>{row.loss > 9999 ? '>9999' : row.loss.toFixed(3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 3 (Section 5): Synchronised Least Squares Fit + Loss Landscape L(w)
   Exact worked example: X = [1, 2, 3]ᵀ, y = [2, 4, 6]ᵀ, w₀ = 1, η = 0.01
   ══════════════════════════════════════════════════════════════════ */
const LS_X = [1, 2, 3];
const LS_Y = [2, 4, 6];

export function LeastSquaresGdLab() {
  const [step, setStep] = useState<number>(1);
  const [eta, setEta] = useState<number>(0.01);

  // L(w) = sum (x_i w - y_i)^2 = 14*(w - 2)^2; L'(w) = 28*(w - 2)
  const history = useMemo(() => {
    const arr: { t: number; w: number; grad: number; sse: number }[] = [];
    let w = 1.0;
    for (let t = 0; t <= 12; t++) {
      const grad = 28 * (w - 2);
      const sse = 14 * (w - 2) * (w - 2);
      arr.push({ t, w, grad, sse });
      w = w - eta * grad;
    }
    return arr;
  }, [eta]);

  const cur = history[Math.min(step, history.length - 1)];
  const preds = LS_X.map((x) => x * cur.w);
  const errs = preds.map((p, i) => p - LS_Y[i]);

  // Left: Data + fitted line + residuals
  const W = 280;
  const H = 205;
  const padL = 34;
  const padR = 14;
  const padT = 16;
  const padB = 28;
  const sxD = (x: number) => padL + (x / 3.5) * (W - padL - padR);
  const syD = (y: number) => padT + ((7.2 - y) / 7.2) * (H - padT - padB);

  // Right: Loss landscape L(w) = 14(w - 2)^2
  const wMin = 0.4;
  const wMax = 3.4;
  const lMax = 36;
  const sxL = (w: number) => padL + ((w - wMin) / (wMax - wMin)) * (W - padL - padR);
  const syL = (l: number) => padT + ((lMax - Math.min(lMax, l)) / lMax) * (H - padT - padB);

  const lossCurveD = Array.from({ length: 80 }, (_, i) => {
    const w = wMin + ((wMax - wMin) * i) / 79;
    return `${i === 0 ? 'M' : 'L'} ${sxL(w).toFixed(1)} ${syL(14 * (w - 2) ** 2).toFixed(1)}`;
  }).join(' ');

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Synchronised Regression Line &amp; Loss Landscape (X=[1,2,3]ᵀ, y=[2,4,6]ᵀ, w₀=1)
        </span>
        <div className="gn-btn-row">
          <button type="button" className="gn-link-btn" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>← Prev</button>
          <button type="button" className="gn-link-btn active" disabled={step >= history.length - 1} onClick={() => setStep((s) => Math.min(history.length - 1, s + 1))}>Next GD step ({step}/12) →</button>
          <button type="button" className="gn-link-btn" onClick={() => { setStep(0); setEta(0.01); }}>Reset (t=0)</button>
        </div>
      </div>

      <div className="gn-plots-grid" style={{ gap: '1rem' }}>
        {/* Left: Data & Fitted Line */}
        <div className="gn-plot-frame">
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>
            1. Data space: ŷ = {cur.w.toFixed(2)}x vs. optimal ŷ = 2x
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Linear regression line approaching optimal y=2x">
            <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--text-muted)" />
            <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--text-muted)" />
            {/* Optimal line y = 2x (dashed green) */}
            <line x1={sxD(0)} y1={syD(0)} x2={sxD(3.3)} y2={syD(6.6)} stroke="var(--gn-green)" strokeDasharray="4 3" strokeWidth={1.6} />
            {/* Current line y = w*x (purple) */}
            <line x1={sxD(0)} y1={syD(0)} x2={sxD(3.3)} y2={syD(3.3 * cur.w)} stroke="var(--violet)" strokeWidth={2.5} />
            {/* Residuals & observed points */}
            {LS_X.map((x, i) => (
              <g key={x}>
                <line x1={sxD(x)} y1={syD(LS_Y[i])} x2={sxD(x)} y2={syD(preds[i])} stroke="var(--gn-red)" strokeWidth={2.2} />
                <circle cx={sxD(x)} cy={syD(LS_Y[i])} r={4.5} fill="var(--gn-blue)" />
              </g>
            ))}
            <text x={W - padR} y={H - 8} textAnchor="end" fontSize="9" fill="var(--text-muted)">x</text>
          </svg>
        </div>

        {/* Right: Loss Landscape L(w) */}
        <div className="gn-plot-frame">
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>
            2. Parameter space: SSE L(w) = ‖Xw − y‖²
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Loss parabola as function of weight w">
            <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--text-muted)" />
            <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--text-muted)" />
            <path d={lossCurveD} fill="none" stroke="var(--gn-blue)" strokeWidth={2.4} />
            <circle cx={sxL(2)} cy={syL(0)} r={4.5} fill="var(--gn-green)" />
            <text x={sxL(2)} y={H - 8} textAnchor="middle" fontSize="9" fontWeight={700} fill="var(--gn-green)">w*=2</text>
            {history.slice(0, step + 1).map((h, i) => (
              <circle
                key={h.t}
                cx={sxL(Math.max(wMin, Math.min(wMax, h.w)))}
                cy={syL(h.sse)}
                r={i === step ? 5.2 : 2.8}
                fill={i === step ? 'var(--violet)' : 'var(--gn-blue)'}
              />
            ))}
          </svg>
        </div>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Step size η</span>
          <input type="range" min={0.005} max={0.06} step={0.005} value={eta} onChange={(e) => setEta(Number(e.target.value))} />
          <span className="gn-slider-val">η = {eta.toFixed(3)}</span>
        </label>
      </div>

      <div className="gn-readout" style={{ lineHeight: 1.65 }}>
        <div>
          <strong>t = {cur.t}:</strong> <strong style={{ color: 'var(--violet)' }}>w = {cur.w.toFixed(4)}</strong> ·{' '}
          Predictions Xw = [{preds.map((v) => v.toFixed(2)).join(', ')}]ᵀ ·{' '}
          Errors (Xw−y) = [{errs.map((v) => v.toFixed(2)).join(', ')}]ᵀ
        </div>
        <div>
          <strong className="gn-red">Gradient 2Xᵀ(Xw−y) = {cur.grad.toFixed(2)}</strong> ·{' '}
          <strong>SSE = {cur.sse.toFixed(3)}</strong> (MSE = {(cur.sse / 3).toFixed(3)})
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 4 (Section 6): Side-by-Side 3 Learning Rates + Backtracking Visual
   ══════════════════════════════════════════════════════════════════ */
export function LearningRateAndBacktrackingLab() {
  const [tab, setTab] = useState<'three' | 'backtrack'>('three');
  const [btTrial, setBtTrial] = useState<number>(0);

  // 3 fixed learning rates on f(x) = (4x - 3)^2 starting at x0 = 2 (stability bound = 2/32 = 0.0625)
  const regimes = [
    { label: 'Too small (η = 0.003)', eta: 0.003, color: 'var(--gn-blue)', note: 'Moves smoothly, but crawls — still far from 0.75 after 8 steps.' },
    { label: 'Appropriate (η = 0.020)', eta: 0.020, color: 'var(--gn-green)', note: 'Converges cleanly and rapidly to x* = 0.75!' },
    { label: 'Too large (η = 0.066)', eta: 0.066, color: 'var(--gn-red)', note: 'Exceeds 2/32 = 0.0625 → overshoots further each step (diverges!).' },
  ];

  const simulate = (eta: number) => {
    const pts: { x: number; y: number }[] = [];
    let x = 2.0;
    for (let t = 0; t <= 8; t++) {
      pts.push({ x, y: (4 * x - 3) ** 2 });
      x = x - eta * (32 * x - 24);
    }
    return pts;
  };

  // Backtracking Line Search demo on f(x) = (4x-3)^2 from x = 2 (f(2)=25, f'(2)=40):
  // Initial eta = 0.16 -> halves: 0.16 (x=-4.4, f=424 REJECT) -> 0.08 (x=-1.2, f=60.84 REJECT) -> 0.04 (x=0.4, f=1.96 ACCEPT!)
  const btSteps = [
    { trial: 1, eta: 0.16, xNew: 2 - 0.16 * 40, accepted: false },
    { trial: 2, eta: 0.08, xNew: 2 - 0.08 * 40, accepted: false },
    { trial: 3, eta: 0.04, xNew: 2 - 0.04 * 40, accepted: true },
  ];
  const activeBt = btSteps[Math.min(btTrial, btSteps.length - 1)];
  const activeBtLoss = (4 * activeBt.xNew - 3) ** 2;

  const W = 195;
  const H = 135;
  const sx = (x: number) => 22 + ((x + 1.5) / 4.5) * (W - 34);
  const sy = (y: number) => 12 + ((45 - Math.min(45, y)) / 45) * (H - 30);
  const paraD = Array.from({ length: 60 }, (_, i) => {
    const x = -1.5 + (4.5 * i) / 59;
    return `${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy((4 * x - 3) ** 2).toFixed(1)}`;
  }).join(' ');

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · {tab === 'three' ? 'Three Learning Rates Side-by-Side (Slide 10)' : 'Backtracking Line Search: Red Rejected vs. Green Accepted (Slide 11)'}
        </span>
        <div className="gn-btn-row">
          <button type="button" className={`gn-link-btn ${tab === 'three' ? 'active' : ''}`} onClick={() => setTab('three')}>
            1. Three Learning Rates
          </button>
          <button type="button" className={`gn-link-btn ${tab === 'backtrack' ? 'active' : ''}`} onClick={() => setTab('backtrack')}>
            2. Backtracking Line Search
          </button>
        </div>
      </div>

      {tab === 'three' ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '0.75rem' }}>
            {regimes.map((reg) => {
              const pts = simulate(reg.eta);
              return (
                <div key={reg.label} className="gn-plot-frame" style={{ padding: '0.5rem' }}>
                  <div style={{ fontSize: '0.79rem', fontWeight: 700, color: reg.color, marginBottom: '0.2rem' }}>
                    {reg.label}
                  </div>
                  <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={reg.label}>
                    <path d={paraD} fill="none" stroke="var(--border-strong)" strokeWidth={1.6} />
                    <circle cx={sx(0.75)} cy={sy(0)} r={3.5} fill="var(--gn-green)" />
                    <polyline
                      points={pts.map((p) => `${sx(Math.max(-1.4, Math.min(2.9, p.x))).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ')}
                      fill="none"
                      stroke={reg.color}
                      strokeWidth={2}
                    />
                    {pts.map((p, i) => (
                      <circle key={i} cx={sx(Math.max(-1.4, Math.min(2.9, p.x)))} cy={sy(p.y)} r={2.6} fill={reg.color} />
                    ))}
                  </svg>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                    {reg.note}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem' }}>
            <strong>Key nuance (Overshooting ≠ Divergence!):</strong> For <MathFormula tex="f(x)=(4x-3)^2" /> (<MathFormula tex="f''=32" />),
            any <MathFormula tex="\eta \in (0.03125,\, 0.0625)" /> (e.g. <MathFormula tex="\eta=0.05" />) <strong>overshoots</strong> past{' '}
            <MathFormula tex="0.75" /> and bounces left-right, yet each bounce is smaller — so it <strong>still converges</strong>! Divergence only happens for <MathFormula tex="\eta > 0.0625" />.
          </div>
        </>
      ) : (
        <>
          <div className="gn-btn-row">
            {btSteps.map((s, i) => (
              <button
                key={s.trial}
                type="button"
                className={`gn-link-btn ${btTrial === i ? 'active' : ''}`}
                onClick={() => setBtTrial(i)}
              >
                Trial {s.trial}: η = {s.eta} ({s.accepted ? 'ACCEPT ✓' : 'REJECT ✗'})
              </button>
            ))}
            <button type="button" className="gn-link-btn" onClick={() => setBtTrial(0)}>Reset</button>
          </div>

          <div className="gn-readout" style={{ lineHeight: 1.7 }}>
            <div>
              <strong>Original position:</strong> x_t = <strong>2.00</strong>, current loss f(2) = <strong>25.00</strong>, gradient f′(2) = 40.
            </div>
            <div>
              <strong>Trial {activeBt.trial} (η = {activeBt.eta}):</strong> Proposed x_new = 2 − {activeBt.eta}×40 ={' '}
              <strong>{activeBt.xNew.toFixed(2)}</strong> → f(x_new) ={' '}
              <strong className={activeBt.accepted ? 'gn-green' : 'gn-red'}>{activeBtLoss.toFixed(2)}</strong>
            </div>
            <div>
              {activeBt.accepted ? (
                <span className="gn-green">
                  <strong>✓ ACCEPTED!</strong> {activeBtLoss.toFixed(2)} &lt; 25.00 (loss strictly decreased) — update x_{'{t+1}'} = {activeBt.xNew.toFixed(2)}!
                </span>
              ) : (
                <span className="gn-red">
                  <strong>✗ REJECTED!</strong> {activeBtLoss.toFixed(2)} ≥ 25.00 (loss got WORSE!) — stay at x_t = 2.00, halve η ← 0.5·η = {(activeBt.eta / 2).toFixed(2)}, and retry!
                </span>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 5 (Section 7): Batch GD vs. Mini-Batch GD vs. SGD (Real Trajectories!)
   Mathematically computed on synthetic 2-feature linear regression (Slide 15)
   ══════════════════════════════════════════════════════════════════ */
export function BatchSgdMiniBatchLab() {
  const [nSamples, setNSamples] = useState<number>(200);
  const [batchSize, setBatchSize] = useState<number>(20);
  const [eta, setEta] = useState<number>(0.08);
  const [seed, setSeed] = useState<number>(1);

  const { batchTraj, miniTraj, sgdTraj } = useMemo(() => {
    // Generate N deterministic synthetic samples: y = 1*x1 + 1*x2 + noise
    let rng = (seed * 1664525 + 1013904223) >>> 0;
    const rand = () => {
      rng = (rng * 1664525 + 1013904223) >>> 0;
      return rng / 4294967296;
    };
    const data: [number, number, number][] = [];
    for (let i = 0; i < nSamples; i++) {
      const x1 = (rand() - 0.5) * 3.2;
      const x2 = (rand() - 0.5) * 2.2;
      const noise = (rand() - 0.5) * 1.4;
      data.push([x1, x2, 1.0 * x1 + 1.0 * x2 + noise]);
    }

    const gradOn = (w1: number, w2: number, slice: [number, number, number][]): [number, number] => {
      let g1 = 0;
      let g2 = 0;
      for (const [x1, x2, y] of slice) {
        const err = w1 * x1 + w2 * x2 - y;
        g1 += err * x1;
        g2 += err * x2;
      }
      return [g1 / slice.length, g2 / slice.length];
    };

    const run = (bSize: number, updates: number) => {
      const pts: [number, number][] = [[-2.0, -2.2]];
      let w1 = -2.0;
      let w2 = -2.2;
      for (let t = 0; t < updates; t++) {
        let slice: [number, number, number][];
        if (bSize >= nSamples) {
          slice = data;
        } else {
          const start = (t * bSize) % nSamples;
          slice = [];
          for (let j = 0; j < bSize; j++) slice.push(data[(start + j) % nSamples]);
        }
        const [g1, g2] = gradOn(w1, w2, slice);
        w1 = Math.max(-3.5, Math.min(3.5, w1 - eta * g1));
        w2 = Math.max(-3.5, Math.min(3.5, w2 - eta * g2));
        pts.push([w1, w2]);
      }
      return pts;
    };

    return {
      batchTraj: run(nSamples, 36),
      miniTraj: run(Math.min(batchSize, nSamples), 36),
      sgdTraj: run(1, 36),
    };
  }, [nSamples, batchSize, eta, seed]);

  const W = 480;
  const H = 225;
  const sx = (w1: number) => 36 + ((w1 + 2.5) / 4.5) * (W - 56);
  const sy = (w2: number) => 16 + ((2.2 - w2) / 5.0) * (H - 40);

  const updatesPerEpochMini = Math.max(1, Math.ceil(nSamples / batchSize));

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Batch GD vs. Mini-Batch GD vs. SGD on Real Linear Regression (true w* = (1, 1))
        </span>
        <div className="gn-btn-row">
          <button type="button" className="gn-link-btn" onClick={() => setSeed((s) => s + 1)}>Reshuffle data</button>
          <button type="button" className="gn-link-btn" onClick={() => { setNSamples(200); setBatchSize(20); setEta(0.08); }}>Reset</button>
        </div>
      </div>

      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Three optimisation trajectories: Batch GD, Mini-batch GD, and SGD">
          <line x1={36} y1={H - 24} x2={W - 20} y2={H - 24} stroke="var(--border-strong)" />
          <line x1={36} y1={16} x2={36} y2={H - 24} stroke="var(--border-strong)" />
          <text x={W - 20} y={H - 8} textAnchor="end" fontSize="9.5" fill="var(--text-muted)">w₁</text>
          <text x={40} y={24} fontSize="9.5" fill="var(--text-muted)">w₂</text>

          {[0.4, 1.0, 1.8, 2.8, 3.8].map((r) => (
            <ellipse
              key={r}
              cx={sx(1)}
              cy={sy(1)}
              rx={(r / 4.5) * (W - 56)}
              ry={((r * 1.25) / 5.0) * (H - 40)}
              fill="none"
              stroke="var(--gn-rule)"
              strokeDasharray="3 3"
            />
          ))}

          {/* SGD noisy red */}
          <polyline points={sgdTraj.map(([a, b]) => `${sx(a).toFixed(1)},${sy(b).toFixed(1)}`).join(' ')} fill="none" stroke="var(--gn-red)" strokeWidth={1.6} strokeOpacity={0.85} />
          {/* Mini-batch green */}
          <polyline points={miniTraj.map(([a, b]) => `${sx(a).toFixed(1)},${sy(b).toFixed(1)}`).join(' ')} fill="none" stroke="var(--gn-green)" strokeWidth={2.2} />
          {/* Batch smooth blue */}
          <polyline points={batchTraj.map(([a, b]) => `${sx(a).toFixed(1)},${sy(b).toFixed(1)}`).join(' ')} fill="none" stroke="var(--gn-blue)" strokeWidth={2.5} />

          <circle cx={sx(-2)} cy={sy(-2.2)} r={4.5} fill="var(--violet)" />
          <text x={sx(-2) + 6} y={sy(-2.2) + 4} fontSize="9" fontWeight={700} fill="var(--violet)">start (−2, −2.2)</text>
          <circle cx={sx(1)} cy={sy(1)} r={5} fill="var(--gn-green)" />
          <text x={sx(1) + 7} y={sy(1) - 4} fontSize="9.5" fontWeight={700} fill="var(--gn-green)">w* ≈ (1, 1)</text>

          <g transform="translate(46, 26)">
            <line x1={0} y1={0} x2={14} y2={0} stroke="var(--gn-blue)" strokeWidth={2.4} />
            <text x={18} y={3} fontSize="8.6" fill="var(--text-secondary)">Batch GD (all N={nSamples}, smooth)</text>
            <line x1={0} y1={13} x2={14} y2={13} stroke="var(--gn-green)" strokeWidth={2.2} />
            <text x={18} y={16} fontSize="8.6" fill="var(--text-secondary)">Mini-batch (B={batchSize}, balanced)</text>
            <line x1={0} y1={26} x2={14} y2={26} stroke="var(--gn-red)" strokeWidth={1.8} />
            <text x={18} y={29} fontSize="8.6" fill="var(--text-secondary)">SGD (B=1, noisy)</text>
          </g>
        </svg>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Batch size B</span>
          <input type="range" min={2} max={100} step={2} value={batchSize} onChange={(e) => setBatchSize(Number(e.target.value))} />
          <span className="gn-slider-val">B = {batchSize}</span>
        </label>
        <label className="gn-slider-row">
          <span>Dataset N</span>
          <input type="range" min={50} max={1000} step={50} value={nSamples} onChange={(e) => setNSamples(Number(e.target.value))} />
          <span className="gn-slider-val">N = {nSamples}</span>
        </label>
        <label className="gn-slider-row">
          <span>Learning rate η</span>
          <input type="range" min={0.02} max={0.18} step={0.01} value={eta} onChange={(e) => setEta(Number(e.target.value))} />
          <span className="gn-slider-val">η = {eta.toFixed(2)}</span>
        </label>
      </div>

      <div className="gn-readout">
        <strong>Updates per 1 epoch (for N = {nSamples}, B = {batchSize}):</strong>{' '}
        <span className="gn-blue">Batch = <strong>1</strong></span> ·{' '}
        <span className="gn-green">Mini-batch = <strong>{updatesPerEpochMini}</strong></span> ·{' '}
        <span className="gn-red">SGD = <strong>{nSamples}</strong></span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 6A (Section 8): Subgradient Supporting Lines at a Sharp Corner
   Covers |x| (Slide 19), (x-3)² + |x| (kink ≠ minimum!), max(x, 0) (Slide 20)
   ══════════════════════════════════════════════════════════════════ */
export function SubgradientKinkLab() {
  const [fnType, setFnType] = useState<'abs' | 'shifted' | 'relu'>('abs');
  const [slopeG, setSlopeG] = useState<number>(0.4);

  const fVal = (x: number) =>
    fnType === 'abs' ? Math.abs(x) : fnType === 'relu' ? Math.max(0, x) : (x - 3) ** 2 + Math.abs(x);

  // Valid subgradient range at x0 = 0
  const [gMin, gMax] = fnType === 'abs' ? [-1, 1] : fnType === 'relu' ? [0, 1] : [-7, -5];
  const isValid = slopeG >= gMin - 1e-4 && slopeG <= gMax + 1e-4;

  const W = 460;
  const H = 205;
  const xMin = -2.2;
  const xMax = fnType === 'shifted' ? 4.2 : 2.2;
  const yMin = fnType === 'shifted' ? -1 : -0.6;
  const yMax = fnType === 'shifted' ? 16 : 2.6;
  const sx = (x: number) => 38 + ((x - xMin) / (xMax - xMin)) * (W - 56);
  const sy = (y: number) => 16 + ((yMax - Math.max(yMin, Math.min(yMax, y))) / (yMax - yMin)) * (H - 42);

  const curveD = Array.from({ length: 120 }, (_, i) => {
    const x = xMin + ((xMax - xMin) * i) / 119;
    return `${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(fVal(x)).toFixed(1)}`;
  }).join(' ');

  const f0 = fVal(0);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Valid Supporting Lines (Subgradients) at the Sharp Corner x₀ = 0
        </span>
        <div className="gn-btn-row">
          <button type="button" className={`gn-link-btn ${fnType === 'abs' ? 'active' : ''}`} onClick={() => { setFnType('abs'); setSlopeG(0.4); }}>
            |x| (Slide 19)
          </button>
          <button type="button" className={`gn-link-btn ${fnType === 'shifted' ? 'active' : ''}`} onClick={() => { setFnType('shifted'); setSlopeG(-6.0); }}>
            (x − 3)² + |x| (kink ≠ min!)
          </button>
          <button type="button" className={`gn-link-btn ${fnType === 'relu' ? 'active' : ''}`} onClick={() => { setFnType('relu'); setSlopeG(0.5); }}>
            max(x, 0) (Slide 20)
          </button>
        </div>
      </div>

      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Supporting line test for subgradient at x=0">
          <line x1={38} y1={sy(0)} x2={W - 18} y2={sy(0)} stroke="var(--border-strong)" />
          <line x1={sx(0)} y1={16} x2={sx(0)} y2={H - 26} stroke="var(--border-strong)" />
          <path d={curveD} fill="none" stroke="var(--gn-blue)" strokeWidth={2.5} />
          {/* Supporting line y = f(0) + g * x */}
          <line
            x1={sx(xMin)}
            y1={sy(f0 + slopeG * xMin)}
            x2={sx(xMax)}
            y2={sy(f0 + slopeG * xMax)}
            stroke={isValid ? 'var(--gn-green)' : 'var(--gn-red)'}
            strokeWidth={2.2}
            strokeDasharray="5 3"
          />
          <circle cx={sx(0)} cy={sy(f0)} r={5} fill={isValid ? 'var(--gn-green)' : 'var(--gn-red)'} />
          {fnType === 'shifted' && (
            <>
              <circle cx={sx(2.5)} cy={sy(fVal(2.5))} r={5} fill="var(--gn-green)" />
              <text x={sx(2.5)} y={sy(fVal(2.5)) + 15} textAnchor="middle" fontSize="9.2" fontWeight={700} fill="var(--gn-green)">
                True min x* = 2.5
              </text>
            </>
          )}
        </svg>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Test slope g</span>
          <input
            type="range"
            min={fnType === 'shifted' ? -9 : -1.8}
            max={fnType === 'shifted' ? -3 : 1.8}
            step={0.1}
            value={slopeG}
            onChange={(e) => setSlopeG(Number(e.target.value))}
          />
          <span className="gn-slider-val">g = {slopeG.toFixed(1)}</span>
        </label>
      </div>

      <div className="gn-readout" style={{ lineHeight: 1.6 }}>
        <div>
          <strong>Valid subgradient at x₀ = 0?</strong>{' '}
          {isValid ? (
            <span className="gn-green"><strong>YES!</strong> Line stays globally ≤ f(x) everywhere.</span>
          ) : (
            <span className="gn-red"><strong>NO!</strong> Line pokes ABOVE the blue curve!</span>
          )}
        </div>
        <div>
          Exact subdifferential: <strong>∂f(0) = [{gMin}, {gMax}]</strong>.{' '}
          {fnType === 'shifted'
            ? 'Notice 0 ∉ [−7, −5], so x = 0 is NOT the minimum — any g ∈ [−7, −5] still pushes us right toward x* = 2.5!'
            : 'Notice 0 ∈ ∂f(0), confirming x = 0 is a global minimum!'}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 6B (Section 9): Projected Gradient Descent in 1D (Mathf.Clamp) & 2D
   ══════════════════════════════════════════════════════════════════ */
function projectL2(x: number, y: number, r: number): [number, number] {
  const n = Math.hypot(x, y);
  return n <= r ? [x, y] : [(x / n) * r, (y / n) * r];
}

function projectL1(x: number, y: number, r: number): [number, number] {
  const ax = Math.abs(x);
  const ay = Math.abs(y);
  if (ax + ay <= r) return [x, y];
  if (ax - ay >= r) return [Math.sign(x) * r, 0];
  if (ay - ax >= r) return [0, Math.sign(y) * r];
  const tau = (ax + ay - r) / 2;
  return [Math.sign(x) * Math.max(0, ax - tau), Math.sign(y) * Math.max(0, ay - tau)];
}

export function ProjectedGd1D2DLab() {
  const [dim, setDim] = useState<'1d' | '2d'>('1d');
  const [x1d, setX1d] = useState<number>(2.2);
  const [eta1d, setEta1d] = useState<number>(0.3);
  const [set2d, setSet2d] = useState<'l2' | 'l1'>('l2');

  // 1D: f(x) = (x - 5)^2 on [0, 3]
  const grad1d = 2 * (x1d - 5);
  const z1d = x1d - eta1d * grad1d;
  const proj1d = Math.max(0, Math.min(3, z1d));
  const clamped2dDemo: [number, number] = [1.8, 1.8];
  const R = 1.4;
  const proj2dL2 = projectL2(clamped2dDemo[0], clamped2dDemo[1], R);
  const proj2dL1 = projectL1(clamped2dDemo[0], clamped2dDemo[1], R);
  const activeProj2d = set2d === 'l2' ? proj2dL2 : proj2dL1;

  const W = 460;
  const H = 190;
  const sx1 = (x: number) => 36 + (x / 6) * (W - 56);
  const sy1 = (y: number) => 16 + ((26 - Math.min(26, y)) / 26) * (H - 42);
  const para1D = Array.from({ length: 80 }, (_, i) => {
    const x = (6 * i) / 79;
    return `${i === 0 ? 'M' : 'L'} ${sx1(x).toFixed(1)} ${sy1((x - 5) ** 2).toFixed(1)}`;
  }).join(' ');

  // 2D geometry
  const sx2 = (x: number) => W / 2 - 40 + (x / 3.0) * 140;
  const sy2 = (y: number) => H / 2 + 24 - (y / 2.6) * 90;

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Projected Gradient Descent ({dim === '1d' ? '1D Clamp on [0, 3]' : '2D Disk vs. Diamond — NOT coordinate clamping!'})
        </span>
        <div className="gn-btn-row">
          <button type="button" className={`gn-link-btn ${dim === '1d' ? 'active' : ''}`} onClick={() => setDim('1d')}>
            1D Interval [0, 3]
          </button>
          <button type="button" className={`gn-link-btn ${dim === '2d' ? 'active' : ''}`} onClick={() => setDim('2d')}>
            2D Ridge Ball / LASSO Diamond
          </button>
          <button type="button" className="gn-link-btn" onClick={() => { setX1d(2.2); setEta1d(0.3); }}>Reset</button>
        </div>
      </div>

      {dim === '1d' ? (
        <>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="1D Projected Gradient Descent clamping onto [0, 3]">
              {/* Shaded feasible interval [0, 3] */}
              <rect x={sx1(0)} y={16} width={sx1(3) - sx1(0)} height={H - 42} fill="var(--gn-green)" fillOpacity={0.11} />
              <line x1={sx1(3)} y1={16} x2={sx1(3)} y2={H - 26} stroke="var(--gn-green)" strokeDasharray="4 3" strokeWidth={1.8} />
              <line x1={36} y1={H - 26} x2={W - 20} y2={H - 26} stroke="var(--text-muted)" />
              {[0, 1, 2, 3, 4, 5].map((gx) => (
                <text key={gx} x={sx1(gx)} y={H - 10} textAnchor="middle" fontSize="9.5" fill={gx === 3 ? 'var(--gn-green)' : 'var(--text-muted)'} fontWeight={gx === 3 ? 700 : 400}>
                  {gx === 5 ? '5 (unconstrained)' : gx === 3 ? '3 (max feasible)' : gx}
                </text>
              ))}
              <path d={para1D} fill="none" stroke="var(--gn-blue)" strokeWidth={2.3} />

              {/* Step 1: x -> z (unconstrained step) */}
              <line x1={sx1(x1d)} y1={H - 36} x2={sx1(Math.min(5.8, z1d))} y2={H - 36} stroke="var(--gn-blue)" strokeWidth={2.5} />
              <circle cx={sx1(x1d)} cy={H - 36} r={4.5} fill="var(--violet)" />
              <circle cx={sx1(Math.min(5.8, z1d))} cy={H - 36} r={4.8} fill={z1d > 3 ? 'var(--gn-red)' : 'var(--gn-green)'} />

              {/* Step 2: Project invalid z -> 3 */}
              {z1d > 3 && (
                <>
                  <line x1={sx1(Math.min(5.8, z1d))} y1={H - 52} x2={sx1(proj1d)} y2={H - 52} stroke="var(--gn-red)" strokeWidth={2.2} strokeDasharray="4 2" />
                  <circle cx={sx1(proj1d)} cy={H - 52} r={5} fill="var(--gn-green)" />
                  <text x={sx1(3) + 6} y={H - 56} fontSize="8.8" fontWeight={700} fill="var(--gn-red)">
                    Invalid z={z1d.toFixed(2)} → Clamp to 3.0!
                  </text>
                </>
              )}
            </svg>
          </div>

          <div className="gn-controls-quiet">
            <label className="gn-slider-row">
              <span>Current x_t</span>
              <input type="range" min={0} max={3} step={0.1} value={x1d} onChange={(e) => setX1d(Number(e.target.value))} />
              <span className="gn-slider-val">x_t = {x1d.toFixed(1)}</span>
            </label>
            <label className="gn-slider-row">
              <span>Step η</span>
              <input type="range" min={0.05} max={0.5} step={0.05} value={eta1d} onChange={(e) => setEta1d(Number(e.target.value))} />
              <span className="gn-slider-val">η = {eta1d.toFixed(2)}</span>
            </label>
          </div>

          <div className="gn-readout">
            1. Raw GD step: z = {x1d.toFixed(2)} − {eta1d.toFixed(2)}·({grad1d.toFixed(1)}) ={' '}
            <strong className={z1d > 3 ? 'gn-red' : 'gn-blue'}>{z1d.toFixed(2)}</strong> {z1d > 3 ? '(OUTSIDE [0,3]!)' : '(feasible)'} →{' '}
            2. <code>Mathf.Clamp(z, 0, 3)</code> = <strong className="gn-green">{proj1d.toFixed(2)}</strong>
          </div>
        </>
      ) : (
        <>
          <div className="gn-btn-row">
            <button type="button" className={`gn-link-btn ${set2d === 'l2' ? 'active' : ''}`} onClick={() => setSet2d('l2')}>
              ℓ₂ Disk ‖w‖₂ ≤ 1.4 (Ridge)
            </button>
            <button type="button" className={`gn-link-btn ${set2d === 'l1' ? 'active' : ''}`} onClick={() => setSet2d('l1')}>
              ℓ₁ Diamond ‖w‖₁ ≤ 1.4 (LASSO)
            </button>
          </div>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="2D Euclidean projection onto disk or diamond">
              <line x1={30} y1={sy2(0)} x2={W - 20} y2={sy2(0)} stroke="var(--gn-rule)" />
              <line x1={sx2(0)} y1={14} x2={sx2(0)} y2={H - 14} stroke="var(--gn-rule)" />
              {set2d === 'l2' ? (
                <ellipse cx={sx2(0)} cy={sy2(0)} rx={(R / 3.0) * 140} ry={(R / 2.6) * 90} fill="var(--gn-green)" fillOpacity={0.13} stroke="var(--gn-green)" strokeWidth={2} />
              ) : (
                <polygon
                  points={`${sx2(R)},${sy2(0)} ${sx2(0)},${sy2(R)} ${sx2(-R)},${sy2(0)} ${sx2(0)},${sy2(-R)}`}
                  fill="var(--gn-green)"
                  fillOpacity={0.13}
                  stroke="var(--gn-green)"
                  strokeWidth={2}
                />
              )}
              {/* Naive coordinate clamp box [1.4, 1.4] is OUTSIDE the circle/diamond! */}
              <circle cx={sx2(1.4)} cy={sy2(1.4)} r={3.5} fill="none" stroke="var(--amber)" strokeWidth={1.8} />
              <text x={sx2(1.4) + 6} y={sy2(1.4) + 3} fontSize="8.3" fill="var(--amber)">Coord clamp (1.4, 1.4) STILL OUTSIDE!</text>

              {/* Raw invalid z = (1.8, 1.8) -> true Euclidean projection */}
              <line x1={sx2(0.7)} y1={sy2(0.6)} x2={sx2(clamped2dDemo[0])} y2={sy2(clamped2dDemo[1])} stroke="var(--gn-blue)" strokeWidth={2.2} />
              <line x1={sx2(clamped2dDemo[0])} y1={sy2(clamped2dDemo[1])} x2={sx2(activeProj2d[0])} y2={sy2(activeProj2d[1])} stroke="var(--gn-red)" strokeWidth={2.2} strokeDasharray="4 2" />
              <circle cx={sx2(0.7)} cy={sy2(0.6)} r={4} fill="var(--violet)" />
              <circle cx={sx2(clamped2dDemo[0])} cy={sy2(clamped2dDemo[1])} r={4.8} fill="var(--gn-red)" />
              <circle cx={sx2(activeProj2d[0])} cy={sy2(activeProj2d[1])} r={5.2} fill="var(--gn-green)" />
            </svg>
          </div>
          <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem' }}>
            <strong>Why 2D projection ≠ per-coordinate <code>Mathf.Clamp</code>:</strong> Clamping (1.8, 1.8) per-axis to
            (1.4, 1.4) has ‖w‖₂ = 1.98 &gt; 1.4 (still illegal!). True Euclidean projection rescales radially to{' '}
            <strong className="gn-green">({activeProj2d[0].toFixed(2)}, {activeProj2d[1].toFixed(2)})</strong>!
          </div>
        </>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 7 (Section 10): Synchronised GD vs. Newton Comparison + Edge Cases!
   Presets: (x-5)² (1-step exact!), x³-9x (Slides 25-26), Negative f'' (Max trap!), f''≈0 (Explosion!)
   ══════════════════════════════════════════════════════════════════ */
type NewtonDemoKey = 'quad' | 'cubic_min' | 'cubic_max' | 'cubic_zero';

export function NewtonVsGdComparisonLab() {
  const [preset, setPreset] = useState<NewtonDemoKey>('quad');
  const [step, setStep] = useState<number>(1);

  const cfg = {
    quad: { label: '(x − 5)² · x₀ = 2 (1-step exact!)', start: 2.0, gdEta: 0.2 },
    cubic_min: { label: 'x³ − 9x · x₀ = 3.0 (Slides 25–26)', start: 3.0, gdEta: 0.04 },
    cubic_max: { label: 'x³ − 9x · x₀ = −2.5 (f″<0 MAX trap!)', start: -2.5, gdEta: 0.04 },
    cubic_zero: { label: 'x³ − 9x · x₀ = 0.05 (f″≈0 explodes!)', start: 0.05, gdEta: 0.04 },
  }[preset];

  const evalFn = (x: number) =>
    preset === 'quad'
      ? { f: (x - 5) ** 2, df: 2 * (x - 5), ddf: 2 }
      : { f: x ** 3 - 9 * x, df: 3 * x ** 2 - 9, ddf: 6 * x };

  const { newtonHist, gdHist } = useMemo(() => {
    const nH: { t: number; x: number; f: number; df: number; ddf: number; stepMag: number }[] = [];
    let xn = cfg.start;
    for (let t = 0; t <= 5; t++) {
      const { f, df, ddf } = evalFn(xn);
      const delta = Math.abs(ddf) > 1e-6 ? -df / ddf : NaN;
      nH.push({ t, x: xn, f, df, ddf, stepMag: Math.abs(delta) });
      if (Number.isNaN(delta) || Math.abs(xn + delta) > 200) break;
      xn = xn + delta;
    }

    const gH: { t: number; x: number; f: number; df: number }[] = [];
    let xg = cfg.start;
    for (let t = 0; t <= 5; t++) {
      const { f, df } = evalFn(xg);
      gH.push({ t, x: xg, f, df });
      xg = xg - cfg.gdEta * df;
    }
    return { newtonHist: nH, gdHist: gH };
  }, [preset, cfg.start, cfg.gdEta]);

  const idx = Math.min(step, newtonHist.length - 1);
  const curN = newtonHist[idx];
  const curG = gdHist[Math.min(step, gdHist.length - 1)];

  const W = 480;
  const H = 205;
  const xMin = preset === 'quad' ? 0.5 : -3.6;
  const xMax = preset === 'quad' ? 7.5 : 3.6;
  const yMin = preset === 'quad' ? -1 : -14;
  const yMax = preset === 'quad' ? 16 : 14;
  const sx = (x: number) => 38 + ((x - xMin) / (xMax - xMin)) * (W - 56);
  const sy = (y: number) => 16 + ((yMax - Math.max(yMin, Math.min(yMax, y))) / (yMax - yMin)) * (H - 42);

  const fPath = Array.from({ length: 100 }, (_, i) => {
    const x = xMin + ((xMax - xMin) * i) / 99;
    return `${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(evalFn(x).f).toFixed(1)}`;
  }).join(' ');

  const prevN = idx > 0 ? newtonHist[idx - 1] : curN;
  const quadPath = Array.from({ length: 80 }, (_, i) => {
    const x = xMin + ((xMax - xMin) * i) / 79;
    const q = prevN.f + prevN.df * (x - prevN.x) + 0.5 * prevN.ddf * (x - prevN.x) ** 2;
    if (q < yMin - 1 || q > yMax + 1) return null;
    return `${sx(x).toFixed(1)},${sy(q).toFixed(1)}`;
  }).filter(Boolean).join(' ');

  const tanPath = Array.from({ length: 60 }, (_, i) => {
    const x = xMin + ((xMax - xMin) * i) / 59;
    const g = prevN.f + prevN.df * (x - prevN.x);
    if (g < yMin - 1 || g > yMax + 1) return null;
    return `${sx(x).toFixed(1)},${sy(g).toFixed(1)}`;
  }).filter(Boolean).join(' ');

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Gradient Descent vs. Newton&apos;s Method (plus Edge Cases!)
        </span>
        <div className="gn-btn-row">
          {(['quad', 'cubic_min', 'cubic_max', 'cubic_zero'] as const).map((k) => (
            <button
              key={k}
              type="button"
              className={`gn-link-btn ${preset === k ? 'active' : ''}`}
              onClick={() => { setPreset(k); setStep(1); }}
            >
              {k === 'quad' ? '(x−5)² (1-step!)' : k === 'cubic_min' ? 'x³−9x (min)' : k === 'cubic_max' ? 'f″<0 (MAX trap!)' : 'f″≈0 (explodes!)'}
            </button>
          ))}
        </div>
      </div>

      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Comparison of Gradient Descent and Newton's method">
          <line x1={38} y1={sy(0)} x2={W - 18} y2={sy(0)} stroke="var(--gn-rule)" />
          <line x1={38} y1={16} x2={38} y2={H - 26} stroke="var(--text-muted)" />
          <path d={fPath} fill="none" stroke="var(--gn-blue)" strokeWidth={2.5} />
          <polyline points={tanPath} fill="none" stroke="var(--amber)" strokeWidth={1.6} strokeDasharray="2 2" />
          <polyline points={quadPath} fill="none" stroke="var(--gn-green)" strokeWidth={2} strokeDasharray="5 3" />

          {/* Current Newton dot (green) & GD dot (violet) */}
          {curN.x >= xMin && curN.x <= xMax && (
            <circle cx={sx(curN.x)} cy={sy(curN.f)} r={5.5} fill="var(--gn-green)" stroke="var(--surface)" strokeWidth={1.8} />
          )}
          {curG.x >= xMin && curG.x <= xMax && (
            <circle cx={sx(curG.x)} cy={sy(curG.f)} r={4.8} fill="var(--violet)" stroke="var(--surface)" strokeWidth={1.5} />
          )}
          <g transform="translate(46, 24)">
            <text x={0} y={0} fontSize="8.5" fontWeight={700} fill="var(--gn-green)">● Newton (r(x) parabola)</text>
            <text x={0} y={12} fontSize="8.5" fontWeight={700} fill="var(--violet)">● GD (g(x) tangent, η={cfg.gdEta})</text>
          </g>
        </svg>
      </div>

      <div className="gn-btn-row">
        <button type="button" className="gn-link-btn" disabled={idx === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>← Prev</button>
        <button type="button" className="gn-link-btn active" disabled={idx >= newtonHist.length - 1} onClick={() => setStep((s) => Math.min(newtonHist.length - 1, s + 1))}>
          Next step (t = {idx}/{newtonHist.length - 1}) →
        </button>
        <button type="button" className="gn-link-btn" onClick={() => setStep(0)}>Reset to t = 0</button>
      </div>

      <div className="gn-readout" style={{ lineHeight: 1.65 }}>
        <div>
          <strong className="gn-green">Newton at t = {idx}:</strong> x = <strong>{curN.x.toFixed(4)}</strong> · f(x) = {curN.f.toFixed(3)} · f′ = {curN.df.toFixed(2)} · f″ ={' '}
          <strong className={curN.ddf <= 0.4 ? 'gn-red' : 'gn-green'}>{curN.ddf.toFixed(2)}</strong> · |step| = {Number.isNaN(curN.stepMag) ? '∞' : curN.stepMag.toFixed(3)}
        </div>
        <div>
          <strong style={{ color: 'var(--violet)' }}>GD at t = {idx}:</strong> x = <strong>{curG.x.toFixed(4)}</strong> · f(x) = {curG.f.toFixed(3)}
        </div>
        {preset === 'cubic_max' && (
          <div className="gn-red">
            <strong>Warning (f″ &lt; 0!):</strong> Because the local parabola opens DOWNWARD, Newton climbs UPHILL straight to the <strong>local MAXIMUM</strong> x = −√3 ≈ −1.732!
          </div>
        )}
        {preset === 'cubic_zero' && (
          <div className="gn-red">
            <strong>Warning (f″ ≈ 0!):</strong> Dividing f′(0.05) = −8.99 by tiny f″(0.05) = 0.30 shoots x₁ = <strong>+30.0</strong> (wild explosion!). At exact x = 0, f″(0) = 0 divides by zero!
          </div>
        )}
      </div>
    </div>
  );
}
