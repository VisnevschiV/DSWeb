import { useEffect, useMemo, useRef, useState } from 'react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   Shared mathematical helpers
   ══════════════════════════════════════════════════════════════════ */

function normalPdf(x: number, mu: number, sigma: number): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (Math.sqrt(2 * Math.PI) * sigma);
}

function laplacePdf(x: number, mu: number, b: number): number {
  return Math.exp(-Math.abs(x - mu) / b) / (2 * b);
}

function medianOf(nums: number[]): number {
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function fitOls1D(pts: { x: number; y: number }[]) {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  let vx = 0;
  let cov = 0;
  for (const p of pts) {
    vx += (p.x - mx) ** 2;
    cov += (p.x - mx) * (p.y - my);
  }
  const w1 = vx > 1e-12 ? cov / vx : 0;
  const w0 = my - w1 * mx;
  const sse = pts.reduce((s, p) => s + (w0 + w1 * p.x - p.y) ** 2, 0);
  const sigma2 = sse / n;
  return { w0, w1, sse, sigma2, sigma: Math.sqrt(sigma2), mx, vx };
}

/** Exact 1D L1 line fit (an optimal L1 line always passes through a pair of data points) */
function fitL1Line1D(pts: { x: number; y: number }[]) {
  let best = { w0: 0, w1: 0, loss: Infinity };
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[j].x - pts[i].x;
      if (Math.abs(dx) < 1e-9) continue;
      const w1 = (pts[j].y - pts[i].y) / dx;
      const w0 = pts[i].y - w1 * pts[i].x;
      const loss = pts.reduce((s, p) => s + Math.abs(w0 + w1 * p.x - p.y), 0);
      if (loss < best.loss) best = { w0, w1, loss };
    }
  }
  return { w0: best.w0, w1: best.w1, sae: best.loss, b: best.loss / pts.length };
}

/* ══════════════════════════════════════════════════════════════════
   SECTION 2 LAB: What is Likelihood? (Fixed observations: 4, 5, 7)
   - One movable Gaussian bell curve (σ = 1 fixed initially)
   - Residuals, densities, product, likelihood, log-likelihood, SSE
   - Candidate buttons (5, 6, 5.33) + Animated "Find MLE" + Reset
   - Separate Likelihood vs Proposed Mean graph clearly distinguishing
     x-axis (possible observations) vs μ-axis (possible parameter values)
   ══════════════════════════════════════════════════════════════════ */

const RUNNING_OBS = [4, 5, 7];
const EXACT_MEAN = 16 / 3; // 5.3333...

export function LikelihoodExplorerLab() {
  const [mu, setMu] = useState<number>(5.0);
  const [sigma, setSigma] = useState<number>(1.0);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [showSigmaControl, setShowSigmaControl] = useState<boolean>(false);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const animateToMle = () => {
    if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    const startMu = mu;
    const targetMu = EXACT_MEAN;
    const duration = 900;
    const t0 = performance.now();
    setIsAnimating(true);

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setMu(startMu + (targetMu - startMu) * eased);
      if (p < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        setMu(targetMu);
        setIsAnimating(false);
        animRef.current = null;
      }
    };
    animRef.current = requestAnimationFrame(tick);
  };

  const reset = () => {
    if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    setIsAnimating(false);
    setMu(5.0);
    setSigma(1.0);
  };

  const residuals = RUNNING_OBS.map((x) => x - mu);
  const densities = RUNNING_OBS.map((x) => normalPdf(x, mu, sigma));
  const likelihood = densities.reduce((acc, d) => acc * d, 1);
  const logLik = densities.reduce((acc, d) => acc + Math.log(Math.max(1e-300, d)), 0);
  const sse = residuals.reduce((acc, r) => acc + r * r, 0);

  // Graph 1 (Data space: horizontal axis = possible observations x)
  const W = 540;
  const H = 225;
  const padL = 44;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const xMin = 1.0;
  const xMax = 10.0;
  const yMax = Math.max(0.46, normalPdf(0, 0, sigma) * 1.15);

  const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const sy = (y: number) => padT + ((yMax - Math.min(yMax, y)) / yMax) * (H - padT - padB);

  const bellPath = useMemo(() => {
    const segs: string[] = [];
    for (let i = 0; i <= 150; i++) {
      const x = xMin + ((xMax - xMin) * i) / 150;
      segs.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(normalPdf(x, mu, sigma)).toFixed(1)}`);
    }
    return segs.join(' ');
  }, [mu, sigma, yMax]);

  // Graph 2 (Parameter space: horizontal axis = possible parameter values μ)
  const muMin = 2.5;
  const muMax = 8.2;
  const likCurve = useMemo(() => {
    const pts: { m: number; L: number }[] = [];
    for (let i = 0; i <= 120; i++) {
      const m = muMin + ((muMax - muMin) * i) / 120;
      const L = RUNNING_OBS.reduce((acc, x) => acc * normalPdf(x, m, sigma), 1);
      pts.push({ m, L });
    }
    return pts;
  }, [sigma]);

  const maxL = Math.max(...likCurve.map((p) => p.L), 1e-6);
  const sxM = (m: number) => padL + ((m - muMin) / (muMax - muMin)) * (W - padL - padR);
  const syL = (v: number) => padT + ((maxL * 1.12 - v) / (maxL * 1.12)) * (H - padT - padB);

  const likPath = likCurve
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${sxM(p.m).toFixed(1)} ${syL(p.L).toFixed(1)}`)
    .join(' ');

  const candidateRows = [5, 6, EXACT_MEAN].map((m) => {
    const ds = RUNNING_OBS.map((x) => normalPdf(x, m, sigma));
    const L = ds.reduce((a, b) => a * b, 1);
    const s = RUNNING_OBS.reduce((a, x) => a + (x - m) ** 2, 0);
    return { m, L, ll: Math.log(Math.max(1e-300, L)), sse: s };
  });

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Testing candidate means <MathFormula tex="\mu" /> on fixed weights 4, 5, 7 (σ = {sigma.toFixed(1)})
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${Math.abs(mu - 5) < 0.03 ? 'active' : ''}`}
            onClick={() => setMu(5)}
          >
            Try μ = 5
          </button>
          <button
            type="button"
            className={`gn-link-btn ${Math.abs(mu - 6) < 0.03 ? 'active' : ''}`}
            onClick={() => setMu(6)}
          >
            Try μ = 6
          </button>
          <button
            type="button"
            className={`gn-link-btn ${Math.abs(mu - EXACT_MEAN) < 0.03 ? 'active' : ''}`}
            onClick={() => setMu(EXACT_MEAN)}
          >
            Try μ = 5.33
          </button>
          <button
            type="button"
            className="gn-link-btn active"
            onClick={animateToMle}
            disabled={isAnimating}
          >
            {isAnimating ? 'Moving to MLE…' : 'Find maximum likelihood estimate'}
          </button>
          <button type="button" className="gn-link-btn" onClick={reset}>
            Reset
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Proposed μ</span>
          <input
            type="range"
            min={3.0}
            max={7.5}
            step={0.01}
            value={mu}
            onChange={(e) => setMu(Number(e.target.value))}
          />
          <span className="gn-slider-val">μ = {mu.toFixed(2)}</span>
        </label>
        {showSigmaControl ? (
          <label className="gn-slider-row">
            <span>Assumed σ</span>
            <input
              type="range"
              min={0.6}
              max={2.0}
              step={0.05}
              value={sigma}
              onChange={(e) => setSigma(Number(e.target.value))}
            />
            <span className="gn-slider-val">σ = {sigma.toFixed(2)}</span>
          </label>
        ) : (
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Noise spread fixed at <strong>σ = 1</strong> for simplicity.{' '}
            <button
              type="button"
              className="gn-link-btn"
              style={{ padding: '0.12rem 0.45rem', fontSize: '0.76rem' }}
              onClick={() => setShowSigmaControl(true)}
            >
              Unlock σ slider
            </button>
          </div>
        )}
      </div>

      {/* GRAPH 1: Data space (x-axis = possible observations) */}
      <div>
        <div className="gn-plot-heading" style={{ marginBottom: '0.25rem' }}>
          <h2>Graph 1 — Data space: Density curve p(x | μ = {mu.toFixed(2)}, σ = {sigma.toFixed(1)})</h2>
        </div>
        <p className="gn-note" style={{ fontSize: '0.84rem', marginBottom: '0.45rem' }}>
          <strong>Horizontal axis = possible observations x.</strong> The three blue dots (4, 5, 7) are{' '}
          <strong>locked in place</strong>. Moving μ slides the bell curve; the{' '}
          <strong className="gn-red">red vertical bars</strong> are the density height at each observation.
        </p>
        <div className="gn-plot-frame">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Gaussian density curve with fixed observations 4, 5, and 7">
            {[2, 3, 4, 5, 6, 7, 8, 9].map((gx) => (
              <g key={gx}>
                <line x1={sx(gx)} y1={padT} x2={sx(gx)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                <text x={sx(gx)} y={H - 12} fontSize="10" fill="var(--text-muted)" textAnchor="middle">
                  {gx}
                </text>
              </g>
            ))}
            <line x1={padL} y1={sy(0)} x2={W - padR} y2={sy(0)} stroke="var(--text-muted)" />
            <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--text-muted)" />
            <text x={padL - 8} y={padT + 8} fontSize="9.5" fill="var(--text-muted)" textAnchor="end">
              p(x|μ)
            </text>
            <text x={W - padR} y={H - 12} fontSize="9.5" fill="var(--text-muted)" textAnchor="end">
              observation x
            </text>

            {/* Proposed mean vertical line */}
            <line
              x1={sx(mu)}
              y1={padT}
              x2={sx(mu)}
              y2={sy(0)}
              stroke="var(--gn-green)"
              strokeDasharray="4 3"
              strokeWidth="1.8"
            />
            <text x={sx(mu)} y={padT - 4} fontSize="10" fontWeight="700" fill="var(--gn-green)" textAnchor="middle">
              μ = {mu.toFixed(2)}
            </text>

            {/* Bell curve */}
            <path d={bellPath} fill="var(--gn-green)" fillOpacity="0.08" stroke="var(--gn-green)" strokeWidth="2.5" />

            {/* Fixed observations + density height bars + horizontal residual lines */}
            {RUNNING_OBS.map((x, i) => {
              const d = densities[i];
              const res = residuals[i];
              const yResBar = sy(0) - 8 - i * 10;
              return (
                <g key={x}>
                  {/* Residual indicator from mu to x */}
                  <line
                    x1={sx(mu)}
                    y1={yResBar}
                    x2={sx(x)}
                    y2={yResBar}
                    stroke="var(--gn-blue)"
                    strokeWidth="1.3"
                    strokeOpacity="0.5"
                    strokeDasharray="2 2"
                  />
                  {/* Vertical density height bar */}
                  <line
                    x1={sx(x)}
                    y1={sy(0)}
                    x2={sx(x)}
                    y2={sy(d)}
                    stroke="var(--gn-red)"
                    strokeWidth="2.8"
                  />
                  <circle cx={sx(x)} cy={sy(0)} r="4.5" fill="var(--gn-blue)" />
                  <circle cx={sx(x)} cy={sy(d)} r="3.6" fill="var(--gn-red)" />
                  <text
                    x={sx(x)}
                    y={sy(d) - 7}
                    fontSize="9.5"
                    fontWeight="700"
                    fill="var(--gn-red)"
                    textAnchor="middle"
                  >
                    {d.toFixed(3)}
                  </text>
                  <text
                    x={sx(x)}
                    y={sy(0) + 12}
                    fontSize="8.8"
                    fill="var(--gn-blue)"
                    textAnchor="middle"
                    fontFamily="var(--font-mono)"
                  >
                    r={res >= 0 ? `+${res.toFixed(2)}` : res.toFixed(2)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Live calculation breakdown */}
      <div className="gn-readout" style={{ lineHeight: 1.7 }}>
        <div>
          <strong>1. Residuals</strong> <MathFormula tex="r_i = x_i - \mu" />:{' '}
          {residuals.map((r, i) => (
            <span key={i}>
              ({RUNNING_OBS[i]} − {mu.toFixed(2)}) = <strong className="gn-blue">{r >= 0 ? `+${r.toFixed(2)}` : r.toFixed(2)}</strong>
              {i < 2 ? ',  ' : ''}
            </span>
          ))}
        </div>
        <div>
          <strong>2. Probability densities</strong> <MathFormula tex="p(x_i \mid \mu, \sigma)" />:{' '}
          <span className="gn-red">
            p(4) = {densities[0].toFixed(4)} · p(5) = {densities[1].toFixed(4)} · p(7) = {densities[2].toFixed(4)}
          </span>
        </div>
        <div>
          <strong>3. Multiply densities → Likelihood</strong>{' '}
          <MathFormula tex="L(\mu) = p(4|\mu)\cdot p(5|\mu)\cdot p(7|\mu)" /> ={' '}
          {densities.map((d) => d.toFixed(4)).join(' × ')} ={' '}
          <strong className="gn-green">{likelihood.toFixed(6)}</strong>
        </div>
        <div>
          <strong>4. Log-likelihood</strong> <MathFormula tex="\text{LL}(\mu) = \ln L(\mu)" /> ={' '}
          <strong className="gn-blue">{logLik.toFixed(4)}</strong> &nbsp;|&nbsp;{' '}
          <strong>Sum of squared errors</strong> <MathFormula tex="\text{SSE} = \sum(x_i-\mu)^2" /> ={' '}
          <strong className="gn-red">{sse.toFixed(4)}</strong>
          {Math.abs(mu - EXACT_MEAN) < 0.02 && (
            <span className="gn-green"> &nbsp;✓ Minimum SSE = 4.6667 &amp; Maximum Likelihood!</span>
          )}
        </div>
      </div>

      {/* Candidate comparison mini-table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)', color: 'var(--text-muted)', textAlign: 'left' }}>
              <th style={{ padding: '0.32rem 0.5rem' }}>Candidate μ</th>
              <th style={{ padding: '0.32rem 0.5rem' }}>SSE = Σ(xᵢ − μ)²</th>
              <th style={{ padding: '0.32rem 0.5rem' }}>Likelihood L(μ)</th>
              <th style={{ padding: '0.32rem 0.5rem' }}>Log-likelihood LL(μ)</th>
              <th style={{ padding: '0.32rem 0.5rem' }}>Verdict</th>
            </tr>
          </thead>
          <tbody>
            {candidateRows.map((row) => {
              const isBest = Math.abs(row.m - EXACT_MEAN) < 0.01;
              return (
                <tr
                  key={row.m}
                  onClick={() => setMu(row.m)}
                  style={{
                    borderBottom: '1px solid var(--gn-rule)',
                    cursor: 'pointer',
                    background: Math.abs(mu - row.m) < 0.04 ? 'var(--gn-green-soft)' : undefined,
                  }}
                >
                  <td style={{ padding: '0.32rem 0.5rem', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                    μ = {isBest ? '5.33 (16/3)' : row.m.toFixed(0)}
                  </td>
                  <td style={{ padding: '0.32rem 0.5rem', fontFamily: 'var(--font-mono)' }}>{row.sse.toFixed(3)}</td>
                  <td style={{ padding: '0.32rem 0.5rem', fontFamily: 'var(--font-mono)' }}>{row.L.toFixed(6)}</td>
                  <td style={{ padding: '0.32rem 0.5rem', fontFamily: 'var(--font-mono)' }}>{row.ll.toFixed(4)}</td>
                  <td style={{ padding: '0.32rem 0.5rem' }}>
                    {isBest ? (
                      <strong className="gn-green">Winner (MLE — smallest SSE, highest L)</strong>
                    ) : row.m === 5 ? (
                      <span>Good, but shifted slightly left of 7</span>
                    ) : (
                      <span className="gn-red">Worse — pulls too far from 4</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* GRAPH 2: Parameter space (horizontal axis = possible parameter values μ) */}
      <div style={{ marginTop: '0.25rem' }}>
        <div className="gn-plot-heading" style={{ marginBottom: '0.25rem' }}>
          <h2>Graph 2 — Parameter space: Likelihood L(μ) vs. proposed parameter μ</h2>
        </div>
        <p className="gn-note" style={{ fontSize: '0.84rem', marginBottom: '0.45rem' }}>
          <strong>Horizontal axis = possible parameter values μ (NOT observations!).</strong> Each point on
          this curve takes the entire Graph 1 at that μ, multiplies its three red bars, and plots that
          single number. <em>Notice:</em> this curve does <strong>not</strong> integrate to 1 — it is a{' '}
          <strong>score function</strong> over candidate parameters, not a probability distribution over μ!
        </p>
        <div className="gn-plot-frame">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Likelihood curve L(mu) plotted against parameter mu">
            {[3, 4, 5, 6, 7, 8].map((gm) => (
              <g key={gm}>
                <line x1={sxM(gm)} y1={padT} x2={sxM(gm)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                <text x={sxM(gm)} y={H - 12} fontSize="10" fill="var(--text-muted)" textAnchor="middle">
                  μ={gm}
                </text>
              </g>
            ))}
            <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--text-muted)" />
            <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--text-muted)" />
            <text x={padL - 8} y={padT + 8} fontSize="9.5" fill="var(--text-muted)" textAnchor="end">
              L(μ)
            </text>
            <text x={W - padR} y={H - 12} fontSize="9.5" fill="var(--text-muted)" textAnchor="end">
              proposed parameter μ
            </text>

            {/* Peak line at 5.33 */}
            <line
              x1={sxM(EXACT_MEAN)}
              y1={padT}
              x2={sxM(EXACT_MEAN)}
              y2={H - padB}
              stroke="var(--gn-green)"
              strokeDasharray="4 3"
              strokeWidth="1.6"
            />
            <text
              x={sxM(EXACT_MEAN) + 6}
              y={padT + 12}
              fontSize="10"
              fontWeight="700"
              fill="var(--gn-green)"
            >
              Peak = MLE μ̂ = 5.33
            </text>

            <path d={likPath} fill="none" stroke="var(--gn-blue)" strokeWidth="2.6" />

            {/* Current slider position dot */}
            <circle
              cx={sxM(Math.max(muMin, Math.min(muMax, mu)))}
              cy={syL(likelihood)}
              r="5.5"
              fill="var(--gn-red)"
              stroke="var(--surface)"
              strokeWidth="2"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   SECTION 4 LAB: Why Logarithms? (Coin: H, H, T -> p* = 2/3)
   Synchronised graphs of L(p), LL(p), and NLL(p)
   ══════════════════════════════════════════════════════════════════ */

export function LogarithmTransformLab() {
  const [p, setP] = useState<number>(0.5);
  const pOpt = 2 / 3;

  const L = (v: number) => v * v * (1 - v);
  const LL = (v: number) => 2 * Math.log(v) + Math.log(1 - v);
  const NLL = (v: number) => -LL(v);

  const W = 210;
  const H = 150;
  const padL = 32;
  const padR = 12;
  const padT = 16;
  const padB = 26;

  const sx = (v: number) => padL + v * (W - padL - padR);

  const curves = useMemo(() => {
    const xs: number[] = [];
    for (let i = 1; i <= 99; i++) xs.push(i / 100);
    const lPts = xs.map((v) => ({ v, y: L(v) }));
    const llPts = xs.map((v) => ({ v, y: LL(v) }));
    const nllPts = xs.map((v) => ({ v, y: NLL(v) }));
    return { lPts, llPts, nllPts };
  }, []);

  const makePath = (pts: { v: number; y: number }[], yMin: number, yMax: number) =>
    pts
      .map((pt, i) => {
        const clamped = Math.max(yMin, Math.min(yMax, pt.y));
        const py = padT + ((yMax - clamped) / (yMax - yMin)) * (H - padT - padB);
        return `${i === 0 ? 'M' : 'L'} ${sx(pt.v).toFixed(1)} ${py.toFixed(1)}`;
      })
      .join(' ');

  const syOf = (val: number, yMin: number, yMax: number) =>
    padT + ((yMax - Math.max(yMin, Math.min(yMax, val))) / (yMax - yMin)) * (H - padT - padB);

  const lPath = makePath(curves.lPts, 0, 0.17);
  const llPath = makePath(curves.llPts, -5.5, -1.5);
  const nllPath = makePath(curves.nllPts, 1.5, 5.5);

  const charts = [
    {
      title: '1. Maximise L(p)',
      formula: 'p²(1−p)',
      path: lPath,
      color: 'var(--gn-blue)',
      curY: syOf(L(p), 0, 0.17),
      optY: syOf(L(pOpt), 0, 0.17),
      valStr: L(p).toFixed(4),
      tag: 'Peak at 2/3',
    },
    {
      title: '2. Maximise LL(p)',
      formula: '2 ln p + ln(1−p)',
      path: llPath,
      color: 'var(--gn-green)',
      curY: syOf(LL(p), -5.5, -1.5),
      optY: syOf(LL(pOpt), -5.5, -1.5),
      valStr: LL(p).toFixed(3),
      tag: 'Peak at 2/3',
    },
    {
      title: '3. Minimise NLL(p)',
      formula: '−2 ln p − ln(1−p)',
      path: nllPath,
      color: 'var(--gn-red)',
      curY: syOf(NLL(p), 1.5, 5.5),
      optY: syOf(NLL(pOpt), 1.5, 5.5),
      valStr: NLL(p).toFixed(3),
      tag: 'Valley at 2/3',
    },
  ];

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Synchronised optima for Coin Flips (H, H, T) — all three hit p* = 2/3 ≈ 0.67
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className="gn-link-btn active"
            onClick={() => setP(Number(pOpt.toFixed(2)))}
          >
            Jump to p* = 2/3
          </button>
          <button type="button" className="gn-link-btn" onClick={() => setP(0.5)}>
            Reset (p = 0.5)
          </button>
        </div>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Coin bias p</span>
          <input
            type="range"
            min={0.08}
            max={0.94}
            step={0.01}
            value={p}
            onChange={(e) => setP(Number(e.target.value))}
          />
          <span className="gn-slider-val">p = {p.toFixed(2)}</span>
        </label>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: '0.85rem',
        }}
      >
        {charts.map((c) => (
          <div key={c.title} className="gn-plot-frame" style={{ padding: '0.5rem 0.55rem' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: c.color, marginBottom: '0.2rem' }}>
              {c.title}{' '}
              <span style={{ fontWeight: 500, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.74rem' }}>
                ({c.valStr})
              </span>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={c.title}>
              <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--border-strong)" />
              <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--border-strong)" />
              {/* Vertical optimum line at p = 2/3 */}
              <line
                x1={sx(pOpt)}
                y1={padT}
                x2={sx(pOpt)}
                y2={H - padB}
                stroke="var(--gn-green)"
                strokeDasharray="3 3"
                strokeWidth="1.4"
              />
              <path d={c.path} fill="none" stroke={c.color} strokeWidth="2.3" />
              <circle cx={sx(pOpt)} cy={c.optY} r="3.6" fill="var(--gn-green)" />
              <circle cx={sx(p)} cy={c.curY} r="4.8" fill="var(--gn-red)" stroke="var(--surface)" strokeWidth="1.6" />
              <text x={sx(0)} y={H - 8} fontSize="8.5" fill="var(--text-muted)" textAnchor="middle">0</text>
              <text x={sx(pOpt)} y={H - 8} fontSize="8.8" fontWeight="700" fill="var(--gn-green)" textAnchor="middle">2/3</text>
              <text x={sx(1)} y={H - 8} fontSize="8.5" fill="var(--text-muted)" textAnchor="middle">1</text>
              <text x={padL + 4} y={padT + 8} fontSize="8.3" fill="var(--text-muted)" fontFamily="var(--font-mono)">
                {c.tag}
              </text>
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   SECTION 5 LAB: Gaussian vs Laplace vs Least Squares + Outlier (7 -> 50)
   Simultaneously shows:
   1. 1D Editable observations (default 4, 5, 7) + draggable outlier (7 -> 50):
      - Mean (Gaussian MLE) vs Median (Laplace MLE)
      - Gaussian vs Laplace densities & Squared vs Absolute loss curves
   2. 2D Regression lines when multiple x values are used (same outlier drag!)
   ══════════════════════════════════════════════════════════════════ */

const BASE_REG_POINTS = [
  { x: 1, y: 4 },
  { x: 2, y: 5 },
  { x: 3, y: 6 },
  { x: 4, y: 7 },
];

export function GaussianVsLaplaceComparisonLab() {
  const [obs, setObs] = useState<[number, number, number]>([4, 5, 7]);
  const [viewMode, setViewMode] = useState<'1d' | 'regression'>('1d');

  const meanVal = (obs[0] + obs[1] + obs[2]) / 3;
  const medVal = medianOf(obs);

  // For 2D regression mode, point 4's y is tied to obs[2] (draggable 7 -> 50!)
  const regPts = useMemo(
    () => [
      BASE_REG_POINTS[0],
      BASE_REG_POINTS[1],
      BASE_REG_POINTS[2],
      { x: 4, y: obs[2] },
    ],
    [obs]
  );

  const olsFit = useMemo(() => fitOls1D(regPts), [regPts]);
  const lapFit = useMemo(() => fitL1Line1D(regPts), [regPts]);

  // Density & Loss SVG geometry (1D)
  const W = 310;
  const H = 195;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 28;

  // Noise density comparison (same variance = 1 -> σ = 1, b = 1/√2)
  const sxZ = (z: number) => padL + ((z + 4) / 8) * (W - padL - padR);
  const syD = (d: number) => padT + ((0.76 - d) / 0.76) * (H - padT - padB);
  const gaussDensPath = useMemo(() => {
    const s: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const z = -4 + (8 * i) / 120;
      s.push(`${i === 0 ? 'M' : 'L'} ${sxZ(z).toFixed(1)} ${syD(normalPdf(z, 0, 1)).toFixed(1)}`);
    }
    return s.join(' ');
  }, []);
  const lapDensPath = useMemo(() => {
    const b = 1 / Math.SQRT2;
    const s: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const z = -4 + (8 * i) / 120;
      s.push(`${i === 0 ? 'M' : 'L'} ${sxZ(z).toFixed(1)} ${syD(laplacePdf(z, 0, b)).toFixed(1)}`);
    }
    return s.join(' ');
  }, []);

  // Loss curves r^2 vs |r|
  const syLoss = (v: number) => padT + ((16 - Math.min(16, v)) / 16) * (H - padT - padB);
  const sqLossPath = useMemo(() => {
    const s: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const r = -4 + (8 * i) / 100;
      s.push(`${i === 0 ? 'M' : 'L'} ${sxZ(r).toFixed(1)} ${syLoss(r * r).toFixed(1)}`);
    }
    return s.join(' ');
  }, []);
  const absLossPath = useMemo(() => {
    const s: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const r = -4 + (8 * i) / 100;
      s.push(`${i === 0 ? 'M' : 'L'} ${sxZ(r).toFixed(1)} ${syLoss(Math.abs(r)).toFixed(1)}`);
    }
    return s.join(' ');
  }, []);

  // 2D regression plot coords
  const RW = 520;
  const RH = 220;
  const rYMax = Math.max(12, obs[2] + 4);
  const sxR = (x: number) => 42 + ((x - 0.5) / 4.0) * (RW - 60);
  const syR = (y: number) => 16 + ((rYMax - y) / rYMax) * (RH - 44);

  // Number-line visual for 1D Mean vs Median pull
  const NLW = 520;
  const NLH = 74;
  const nlMax = Math.max(10, ...obs) + 2;
  const sxNL = (v: number) => 28 + (Math.max(0, v) / nlMax) * (NLW - 56);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Drag the 3rd observation from 7 → 50 and watch Gaussian vs. Laplace react
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${viewMode === '1d' ? 'active' : ''}`}
            onClick={() => setViewMode('1d')}
          >
            1D Location (Mean vs Median)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${viewMode === 'regression' ? 'active' : ''}`}
            onClick={() => setViewMode('regression')}
          >
            Regression Lines (Multiple x)
          </button>
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => setObs([4, 5, 50])}
          >
            Set outlier = 50
          </button>
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => setObs([4, 5, 7])}
          >
            Reset (4, 5, 7)
          </button>
        </div>
      </div>

      {/* Editable observations + outlier slider */}
      <div className="gn-controls-quiet">
        <div className="gn-inline-inputs" style={{ marginBottom: '0.35rem' }}>
          <span>Observations:</span>
          {([0, 1, 2] as const).map((idx) => (
            <label key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              <span className={idx === 2 ? 'gn-red' : 'gn-blue'}>x{idx + 1}=</span>
              <input
                type="number"
                className="gn-num"
                value={obs[idx]}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (!Number.isNaN(v)) {
                    setObs((prev) => {
                      const next = [...prev] as [number, number, number];
                      next[idx] = Math.max(0, Math.min(80, v));
                      return next;
                    });
                  }
                }}
              />
            </label>
          ))}
        </div>
        <label className="gn-slider-row">
          <span className="gn-red">Drag x₃</span>
          <input
            type="range"
            min={7}
            max={50}
            step={1}
            value={obs[2]}
            onChange={(e) => setObs([obs[0], obs[1], Number(e.target.value)])}
          />
          <span className="gn-slider-val gn-red">x₃ = {obs[2]}</span>
        </label>
      </div>

      {viewMode === '1d' ? (
        <>
          {/* Number line showing Mean pulled toward 50 while Median stays put */}
          <div className="gn-plot-frame" style={{ padding: '0.45rem 0.65rem' }}>
            <svg viewBox={`0 0 ${NLW} ${NLH}`} role="img" aria-label="Number line comparing Mean (Gaussian MLE) and Median (Laplace MLE)">
              <line x1={28} y1={42} x2={NLW - 28} y2={42} stroke="var(--border-strong)" strokeWidth="2" />
              {obs.map((x, i) => (
                <g key={i}>
                  <circle cx={sxNL(x)} cy={42} r={i === 2 && x > 10 ? 5.5 : 4.5} fill={i === 2 && x > 10 ? 'var(--gn-red)' : 'var(--gn-blue)'} />
                  <text x={sxNL(x)} y={60} fontSize="10" fill="var(--text-secondary)" textAnchor="middle" fontFamily="var(--font-mono)">
                    {x}
                  </text>
                </g>
              ))}
              {/* Median marker (green) */}
              <line x1={sxNL(medVal)} y1={14} x2={sxNL(medVal)} y2={42} stroke="var(--gn-green)" strokeWidth="2.4" />
              <text x={sxNL(medVal)} y={11} fontSize="9.8" fontWeight="700" fill="var(--gn-green)" textAnchor="middle">
                Median (Laplace) = {medVal.toFixed(1)}
              </text>
              {/* Mean marker (red) */}
              <line x1={sxNL(meanVal)} y1={24} x2={sxNL(meanVal)} y2={42} stroke="var(--gn-red)" strokeWidth="2.4" strokeDasharray="3 2" />
              <text
                x={Math.min(NLW - 75, Math.max(75, sxNL(meanVal) + 28))}
                y={22}
                fontSize="9.8"
                fontWeight="700"
                fill="var(--gn-red)"
                textAnchor="middle"
              >
                Mean (Gaussian) = {meanVal.toFixed(2)}
              </text>
            </svg>
          </div>

          {/* Side-by-side: Noise Densities & Loss Functions */}
          <div className="gn-plots-grid">
            <div className="gn-plot-col">
              <div className="gn-plot-heading">
                <h2>Noise densities: Gaussian vs. Laplace</h2>
              </div>
              <div className="gn-plot-frame">
                <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Gaussian vs Laplace probability density functions">
                  {[-3, 0, 3].map((z) => (
                    <g key={z}>
                      <line x1={sxZ(z)} y1={padT} x2={sxZ(z)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                      <text x={sxZ(z)} y={H - 10} fontSize="9.5" fill="var(--text-muted)" textAnchor="middle">{z}</text>
                    </g>
                  ))}
                  <line x1={padL} y1={syD(0)} x2={W - padR} y2={syD(0)} stroke="var(--text-muted)" />
                  <path d={gaussDensPath} fill="none" stroke="var(--gn-red)" strokeWidth="2.3" strokeDasharray="5 3" />
                  <path d={lapDensPath} fill="none" stroke="var(--gn-green)" strokeWidth="2.4" />
                  <text x={W - 18} y={padT + 10} fontSize="9" fill="var(--gn-green)" textAnchor="end" fontWeight="700">
                    Laplace (heavier tails)
                  </text>
                  <text x={W - 18} y={padT + 22} fontSize="9" fill="var(--gn-red)" textAnchor="end" fontWeight="700">
                    Gaussian (thin tails)
                  </text>
                </svg>
              </div>
            </div>

            <div className="gn-plot-col">
              <div className="gn-plot-heading">
                <h2>Residual penalty: r² vs. |r|</h2>
              </div>
              <div className="gn-plot-frame">
                <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Squared error loss vs absolute error loss">
                  {[-3, 0, 3].map((r) => (
                    <g key={r}>
                      <line x1={sxZ(r)} y1={padT} x2={sxZ(r)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                      <text x={sxZ(r)} y={H - 10} fontSize="9.5" fill="var(--text-muted)" textAnchor="middle">r={r}</text>
                    </g>
                  ))}
                  <line x1={padL} y1={syLoss(0)} x2={W - padR} y2={syLoss(0)} stroke="var(--text-muted)" />
                  <path d={sqLossPath} fill="none" stroke="var(--gn-red)" strokeWidth="2.3" strokeDasharray="5 3" />
                  <path d={absLossPath} fill="none" stroke="var(--gn-green)" strokeWidth="2.4" />
                  <text x={W - 18} y={padT + 10} fontSize="9" fill="var(--gn-red)" textAnchor="end" fontWeight="700">
                    r² explodes for outliers!
                  </text>
                  <text x={W - 18} y={padT + 22} fontSize="9" fill="var(--gn-green)" textAnchor="end" fontWeight="700">
                    |r| grows linearly
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* 2D Regression Lines view with multiple x values */
        <div className="gn-plot-frame">
          <svg viewBox={`0 0 ${RW} ${RH}`} role="img" aria-label="Gaussian MLE (OLS) vs Laplace MLE (L1) regression lines with outlier">
            {[1, 2, 3, 4].map((gx) => (
              <g key={gx}>
                <line x1={sxR(gx)} y1={16} x2={sxR(gx)} y2={RH - 28} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                <text x={sxR(gx)} y={RH - 10} fontSize="10" fill="var(--text-muted)" textAnchor="middle">x={gx}</text>
              </g>
            ))}
            <line x1={42} y1={RH - 28} x2={RW - 18} y2={RH - 28} stroke="var(--text-muted)" />
            <line x1={42} y1={16} x2={42} y2={RH - 28} stroke="var(--text-muted)" />

            {/* Gaussian MLE (OLS) */}
            <line
              x1={sxR(0.6)}
              y1={syR(olsFit.w0 + olsFit.w1 * 0.6)}
              x2={sxR(4.3)}
              y2={syR(olsFit.w0 + olsFit.w1 * 4.3)}
              stroke="var(--gn-red)"
              strokeWidth="2.5"
              strokeDasharray="6 3"
            />
            {/* Laplace MLE (L1) */}
            <line
              x1={sxR(0.6)}
              y1={syR(lapFit.w0 + lapFit.w1 * 0.6)}
              x2={sxR(4.3)}
              y2={syR(lapFit.w0 + lapFit.w1 * 4.3)}
              stroke="var(--gn-green)"
              strokeWidth="2.6"
            />

            {regPts.map((pt, i) => (
              <g key={i}>
                <circle
                  cx={sxR(pt.x)}
                  cy={syR(pt.y)}
                  r={i === 3 ? 5.5 : 4.2}
                  fill={i === 3 && pt.y > 10 ? 'var(--gn-red)' : 'var(--gn-blue)'}
                />
                <text x={sxR(pt.x) + 7} y={syR(pt.y) - 4} fontSize="9.5" fill="var(--text-secondary)" fontFamily="var(--font-mono)">
                  ({pt.x}, {pt.y})
                </text>
              </g>
            ))}

            <g transform="translate(52, 22)">
              <rect x="0" y="0" width="186" height="36" rx="6" fill="var(--surface)" stroke="var(--gn-rule)" />
              <line x1="8" y1="12" x2="24" y2="12" stroke="var(--gn-red)" strokeWidth="2.3" strokeDasharray="5 2" />
              <text x="30" y="15" fontSize="9.5" fill="var(--text)">
                Gaussian MLE (OLS): ŷ={olsFit.w0.toFixed(1)}+{olsFit.w1.toFixed(1)}x
              </text>
              <line x1="8" y1="26" x2="24" y2="26" stroke="var(--gn-green)" strokeWidth="2.5" />
              <text x="30" y="29" fontSize="9.5" fill="var(--text)">
                Laplace MLE (L1): ŷ={lapFit.w0.toFixed(1)}+{lapFit.w1.toFixed(1)}x
              </text>
            </g>
          </svg>
        </div>
      )}

      <div className="gn-readout">
        {viewMode === '1d' ? (
          <>
            On [{obs.join(', ')}]: <strong className="gn-red">Gaussian MLE (Mean) = {meanVal.toFixed(2)}</strong>{' '}
            &nbsp;|&nbsp; <strong className="gn-green">Laplace MLE (Median) = {medVal.toFixed(2)}</strong>.{' '}
            {obs[2] >= 25
              ? 'Notice how the outlier yanked the mean massively upward while the median did not budge by a single unit!'
              : 'Try dragging x₃ all the way to 50 to see the difference immediately.'}
          </>
        ) : (
          <>
            At x = 4 (outlier y = {obs[2]}): <strong className="gn-red">Gaussian/OLS slope = {olsFit.w1.toFixed(2)}</strong>{' '}
            vs. <strong className="gn-green">Laplace/L1 slope = {lapFit.w1.toFixed(2)}</strong> (true clean slope = 1.00!).
          </>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   SECTION 6 LAB: The Universal 12-Step MLE Exam Procedure
   Interactive stepper pairing the 12 reusable steps with a complete
   worked example (Exponential distribution p(x|λ) = λ exp(-λx) on 2, 4, 6)
   ══════════════════════════════════════════════════════════════════ */

interface ProcedureStep {
  num: number;
  title: string;
  rule: string;
  workTex: string;
  workNote: string;
}

const UNIVERSAL_STEPS: ProcedureStep[] = [
  {
    num: 1,
    title: 'Identify the observed data',
    rule: 'Write down the given sample values x₁, …, x_N and sample size N.',
    workTex: 'x_1 = 2,\\; x_2 = 4,\\; x_3 = 6 \\qquad (N = 3)',
    workNote: 'Suppose we measure 3 independent waiting times (in minutes): 2, 4, and 6.',
  },
  {
    num: 2,
    title: 'Identify the unknown parameter(s) & domain',
    rule: 'Name the parameter(s) to estimate and note allowed values (e.g. λ > 0, θ ∈ (0, 1)).',
    workTex: '\\text{Unknown: } \\lambda > 0 \\quad (\\text{rate parameter})',
    workNote: 'We are NOT solving for x; x is known. We are solving for λ.',
  },
  {
    num: 3,
    title: 'Write the probability or density for ONE observation',
    rule: 'Copy the single-point PMF or PDF given in the problem statement.',
    workTex: 'p(x_i \\mid \\lambda) = \\lambda \\exp(-\\lambda x_i) = \\lambda e^{-\\lambda x_i}',
    workNote: 'Even if you have never seen the Exponential density before, just treat it as a formula in λ.',
  },
  {
    num: 4,
    title: 'Multiply contributions of independent observations',
    rule: 'By i.i.d. independence, joint likelihood = product over i = 1 to N.',
    workTex: 'L(\\lambda) = \\prod_{i=1}^{N} p(x_i \\mid \\lambda) = \\prod_{i=1}^{N} \\lambda e^{-\\lambda x_i}',
    workNote: 'Independence is what lets us turn p(x₁,…,x_N | λ) into a product.',
  },
  {
    num: 5,
    title: 'Simplify the likelihood',
    rule: 'Combine repeated factors into powers and products of exponentials into one sum.',
    workTex: 'L(\\lambda) = \\lambda^N \\exp\\!\\left(-\\lambda \\sum_{i=1}^{N} x_i\\right)',
    workNote: 'Algebra rules used: λ·λ···λ = λᴺ and eᵃ·eᵇ = eᵃ⁺ᵇ.',
  },
  {
    num: 6,
    title: 'Take the natural logarithm',
    rule: 'Use ln(ab) = ln a + ln b, ln(aᵏ) = k ln a, and ln(eᵘ) = u.',
    workTex: '\\text{LL}(\\lambda) = \\ln L(\\lambda) = N\\ln(\\lambda) - \\lambda \\sum_{i=1}^{N} x_i',
    workNote: 'The messy product just became a simple two-term sum!',
  },
  {
    num: 7,
    title: 'Drop terms independent of the parameter',
    rule: 'Any additive constant without λ has derivative 0 and cannot affect the argmax.',
    workTex: '\\text{Here both terms contain } \\lambda,\\text{ so keep both!}',
    workNote: 'If you had + Σ ln(xᵢ) or − (N/2)ln(2π), you could safely ignore them when differentiating.',
  },
  {
    num: 8,
    title: 'Differentiate with respect to each unknown parameter',
    rule: 'Apply standard derivative rules: d/dλ [ln λ] = 1/λ and d/dλ [cλ] = c.',
    workTex: '\\frac{d\\,\\text{LL}(\\lambda)}{d\\lambda} = \\frac{N}{\\lambda} - \\sum_{i=1}^{N} x_i',
    workNote: 'Remember: Σ xᵢ is just a constant number while differentiating with respect to λ.',
  },
  {
    num: 9,
    title: 'Set the derivative(s) equal to zero',
    rule: 'At an interior peak, the slope of LL must be flat (zero).',
    workTex: '\\frac{N}{\\lambda} - \\sum_{i=1}^{N} x_i = 0',
    workNote: 'For multiple parameters (θ₁, θ₂, …), set every partial derivative ∂LL/∂θⱼ = 0.',
  },
  {
    num: 10,
    title: 'Solve for the parameter(s)',
    rule: 'Isolate the unknown parameter cleanly in closed form.',
    workTex: '\\frac{N}{\\lambda} = \\sum_{i=1}^{N} x_i \\;\\implies\\; \\hat{\\lambda}_{\\text{ML}} = \\frac{N}{\\sum_{i=1}^{N} x_i} = \\frac{1}{\\bar{x}}',
    workNote: 'This general formula is the Maximum Likelihood ESTIMATOR (a recipe in terms of data).',
  },
  {
    num: 11,
    title: 'Check maximum, constraints & boundaries',
    rule: 'Verify second derivative < 0 (concave peak) and check parameter domain.',
    workTex: '\\frac{d^2\\,\\text{LL}}{d\\lambda^2} = -\\frac{N}{\\lambda^2} < 0 \\quad (\\text{strict max!}), \\quad \\hat{\\lambda}_{\\text{ML}} > 0 \\;\\checkmark',
    workNote: 'Always sanity-check: if θ must be in [0,1] or σ > 0, does your answer obey it?',
  },
  {
    num: 12,
    title: 'Substitute the observed numerical values',
    rule: 'Plug in your numbers and state the final numerical estimate with units.',
    workTex: '\\hat{\\lambda}_{\\text{ML}} = \\frac{3}{2 + 4 + 6} = \\frac{3}{12} = 0.25\\text{ per min}',
    workNote: 'This specific number (0.25) is the Maximum Likelihood ESTIMATE.',
  },
];

export function UniversalMleProcedureLab() {
  const [activeStep, setActiveStep] = useState<number>(0);
  const cur = UNIVERSAL_STEPS[activeStep];

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Reusable 12-Step Exam Algorithm + Live Worked Example (Exponential: x = 2, 4, 6)
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className="gn-link-btn"
            disabled={activeStep === 0}
            onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
          >
            ← Prev
          </button>
          <button
            type="button"
            className="gn-link-btn active"
            disabled={activeStep === UNIVERSAL_STEPS.length - 1}
            onClick={() => setActiveStep((s) => Math.min(UNIVERSAL_STEPS.length - 1, s + 1))}
          >
            Next step →
          </button>
          <button type="button" className="gn-link-btn" onClick={() => setActiveStep(0)}>
            Reset
          </button>
        </div>
      </div>

      <div className="gn-plots-grid" style={{ alignItems: 'start', gap: '1.15rem' }}>
        {/* Left: Clickable 12-step algorithm checklist */}
        <ol
          style={{
            margin: 0,
            padding: 0,
            listStyle: 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.28rem',
            fontSize: '0.84rem',
          }}
        >
          {UNIVERSAL_STEPS.map((st, idx) => {
            const isActive = idx === activeStep;
            const isPast = idx < activeStep;
            return (
              <li key={st.num}>
                <button
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.35rem 0.55rem',
                    borderRadius: 7,
                    border: `1px solid ${isActive ? 'var(--gn-blue)' : 'var(--gn-rule)'}`,
                    background: isActive
                      ? 'var(--gn-blue-soft)'
                      : isPast
                        ? 'color-mix(in srgb, var(--gn-green) 7%, transparent)'
                        : 'transparent',
                    color: isActive ? 'var(--gn-blue)' : 'var(--text)',
                    fontWeight: isActive ? 700 : 500,
                    cursor: 'pointer',
                    fontSize: '0.83rem',
                  }}
                >
                  <span style={{ fontFamily: 'var(--font-mono)', marginRight: '0.45rem', opacity: 0.8 }}>
                    {st.num < 10 ? `0${st.num}` : st.num}.
                  </span>
                  {st.title}
                </button>
              </li>
            );
          })}
        </ol>

        {/* Right: Active step detail + worked example algebra */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.7rem',
            padding: '0.95rem 1.05rem',
            borderRadius: 10,
            border: '1px solid var(--gn-blue)',
            background: 'color-mix(in srgb, var(--bg-subtle) 55%, transparent)',
          }}
        >
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--gn-blue)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Step {cur.num} of 12 — {cur.title}
          </div>
          <p className="gn-note" style={{ margin: 0 }}>
            <strong>Rule:</strong> {cur.rule}
          </p>
          <div
            style={{
              padding: '0.7rem 0.85rem',
              background: 'var(--surface)',
              borderRadius: 8,
              border: '1px solid var(--gn-rule)',
              overflowX: 'auto',
            }}
            className="gn-green"
          >
            <MathFormula tex={cur.workTex} display />
          </div>
          <p className="gn-note" style={{ margin: 0, fontSize: '0.86rem' }}>
            <strong>Why:</strong> {cur.workNote}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   SECTION 9 LAB: Gaussian MLE for Regression (OLS = Gaussian MLE)
   + Explicit distinction between Confidence Interval (mean) and
     Prediction Interval (new observation)
   ══════════════════════════════════════════════════════════════════ */

const REG_DEMO_PTS = [
  { x: 1, y: 3.8 },
  { x: 2, y: 5.4 },
  { x: 3, y: 6.1 },
  { x: 4, y: 8.7 },
];

export function GaussianRegressionMleLab() {
  const [queryX, setQueryX] = useState<number>(2.5);
  const [showMeanCi, setShowMeanCi] = useState<boolean>(true);
  const [showPredPi, setShowPredPi] = useState<boolean>(true);

  const fit = useMemo(() => fitOls1D(REG_DEMO_PTS), []);
  const n = REG_DEMO_PTS.length;

  // Prediction at queryX
  const yHat = fit.w0 + fit.w1 * queryX;

  // Standard error of the estimated mean line at x_new:
  // SE_mean(x) = sigma * sqrt(1/n + (x - xbar)^2 / S_xx)
  const seMean = fit.sigma * Math.sqrt(1 / n + (queryX - fit.mx) ** 2 / fit.vx);
  // Prediction interval spread for a single new observation y_new = w^T x + eps:
  // Lecture Slide 18 simplified plug-in uses sigma_ML; full predictive SE is sigma * sqrt(1 + 1/n + (x-xbar)^2/S_xx).
  const piHalf = 1.96 * fit.sigma;
  const ciHalf = 1.96 * seMean;

  const W = 520;
  const H = 235;
  const padL = 44;
  const padR = 18;
  const padT = 16;
  const padB = 30;
  const xMin = 0.5;
  const xMax = 4.6;
  const yMin = 1.0;
  const yMax = 11.5;

  const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const sy = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * (H - padT - padB);

  // Build CI and PI band polygons
  const bandPolys = useMemo(() => {
    const xs = Array.from({ length: 40 }, (_, i) => xMin + ((xMax - xMin) * i) / 39);
    const piUpper = xs.map((x) => `${sx(x).toFixed(1)},${sy(fit.w0 + fit.w1 * x + 1.96 * fit.sigma).toFixed(1)}`);
    const piLower = [...xs].reverse().map((x) => `${sx(x).toFixed(1)},${sy(fit.w0 + fit.w1 * x - 1.96 * fit.sigma).toFixed(1)}`);

    const ciUpper = xs.map((x) => {
      const sem = fit.sigma * Math.sqrt(1 / n + (x - fit.mx) ** 2 / fit.vx);
      return `${sx(x).toFixed(1)},${sy(fit.w0 + fit.w1 * x + 1.96 * sem).toFixed(1)}`;
    });
    const ciLower = [...xs].reverse().map((x) => {
      const sem = fit.sigma * Math.sqrt(1 / n + (x - fit.mx) ** 2 / fit.vx);
      return `${sx(x).toFixed(1)},${sy(fit.w0 + fit.w1 * x - 1.96 * sem).toFixed(1)}`;
    });

    return {
      pi: [...piUpper, ...piLower].join(' '),
      ci: [...ciUpper, ...ciLower].join(' '),
    };
  }, [fit, n]);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Gaussian MLE Regression: Confidence Interval (mean) vs. Prediction Interval (new y)
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${showPredPi ? 'active' : ''}`}
            onClick={() => setShowPredPi((v) => !v)}
          >
            {showPredPi ? 'Hide' : 'Show'} Prediction Interval
          </button>
          <button
            type="button"
            className={`gn-link-btn ${showMeanCi ? 'active' : ''}`}
            onClick={() => setShowMeanCi((v) => !v)}
          >
            {showMeanCi ? 'Hide' : 'Show'} Mean Confidence Interval
          </button>
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => {
              setQueryX(2.5);
              setShowMeanCi(true);
              setShowPredPi(true);
            }}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Confidence interval for mean vs prediction interval for new observation">
          <defs>
            <clipPath id="ch9-ci-pi-clip">
              <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
            </clipPath>
          </defs>
          {[1, 2, 3, 4].map((gx) => (
            <g key={gx}>
              <line x1={sx(gx)} y1={padT} x2={sx(gx)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
              <text x={sx(gx)} y={H - 10} fontSize="10" fill="var(--text-muted)" textAnchor="middle">x={gx}</text>
            </g>
          ))}
          {[2, 4, 6, 8, 10].map((gy) => (
            <g key={gy}>
              <line x1={padL} y1={sy(gy)} x2={W - padR} y2={sy(gy)} stroke="var(--gn-rule)" strokeDasharray="3 4" />
              <text x={padL - 7} y={sy(gy) + 3.5} fontSize="9.5" fill="var(--text-muted)" textAnchor="end">{gy}</text>
            </g>
          ))}
          <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--text-muted)" />
          <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--text-muted)" />

          <g clipPath="url(#ch9-ci-pi-clip)">
            {/* Wider band: Prediction interval for a new noisy observation y_new */}
            {showPredPi && (
              <polygon points={bandPolys.pi} fill="var(--gn-red)" fillOpacity="0.11" stroke="var(--gn-red)" strokeOpacity="0.35" strokeDasharray="4 3" />
            )}
            {/* Narrower band: Confidence interval for the estimated mean line */}
            {showMeanCi && (
              <polygon points={bandPolys.ci} fill="var(--gn-blue)" fillOpacity="0.18" stroke="var(--gn-blue)" strokeOpacity="0.5" />
            )}

            {/* Fitted line */}
            <line
              x1={sx(xMin)}
              y1={sy(fit.w0 + fit.w1 * xMin)}
              x2={sx(xMax)}
              y2={sy(fit.w0 + fit.w1 * xMax)}
              stroke="var(--gn-green)"
              strokeWidth="2.6"
            />

            {/* Query vertical bar */}
            <line x1={sx(queryX)} y1={padT} x2={sx(queryX)} y2={H - padB} stroke="var(--gn-green)" strokeDasharray="3 3" strokeOpacity="0.55" />
            {showPredPi && (
              <line x1={sx(queryX)} y1={sy(yHat + piHalf)} x2={sx(queryX)} y2={sy(yHat - piHalf)} stroke="var(--gn-red)" strokeWidth="2.4" />
            )}
            {showMeanCi && (
              <line x1={sx(queryX)} y1={sy(yHat + ciHalf)} x2={sx(queryX)} y2={sy(yHat - ciHalf)} stroke="var(--gn-blue)" strokeWidth="4.2" />
            )}
            <circle cx={sx(queryX)} cy={sy(yHat)} r="5.5" fill="var(--gn-green)" stroke="var(--surface)" strokeWidth="1.8" />

            {/* Training observations */}
            {REG_DEMO_PTS.map((pt, i) => (
              <circle key={i} cx={sx(pt.x)} cy={sy(pt.y)} r="4.5" fill="var(--gn-blue)" />
            ))}
          </g>
        </svg>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>New input x_new</span>
          <input
            type="range"
            min={0.8}
            max={4.3}
            step={0.1}
            value={queryX}
            onChange={(e) => setQueryX(Number(e.target.value))}
          />
          <span className="gn-slider-val">x_new = {queryX.toFixed(1)}</span>
        </label>
      </div>

      <div className="gn-readout" style={{ lineHeight: 1.65 }}>
        <div>
          <strong>Fitted line (OLS = Gaussian MLE):</strong>{' '}
          <span className="gn-green">ŷ = {fit.w0.toFixed(2)} + {fit.w1.toFixed(2)}x</span> · Noise MLE (÷ N = {n}):{' '}
          <strong>σ̂²_ML = {fit.sigma2.toFixed(3)}</strong> (σ̂_ML = {fit.sigma.toFixed(3)})
        </div>
        <div>
          At x_new = {queryX.toFixed(1)}: Point prediction <strong className="gn-green">ŷ = {yHat.toFixed(2)}</strong>
        </div>
        <div>
          <span className="gn-blue"><strong>Narrower blue bar (Confidence Interval for mean):</strong></span>{' '}
          {yHat.toFixed(2)} ± {ciHalf.toFixed(2)} — uncertainty in where the <em>average line</em> sits (shrinks to 0 as N → ∞).
        </div>
        <div>
          <span className="gn-red"><strong>Wider red bar (Prediction Interval for new y_new):</strong></span>{' '}
          {yHat.toFixed(2)} ± {piHalf.toFixed(2)} (via <MathFormula tex="\hat{y} \pm 1.96\,\hat{\sigma}_{\text{ML}}" />) — where an individual noisy new observation falls (<strong>never</strong> shrinks below noise σ!).
        </div>
      </div>
    </div>
  );
}
