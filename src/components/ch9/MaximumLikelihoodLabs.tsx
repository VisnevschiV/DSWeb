import { useMemo, useState } from 'react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   Shared probability & fitting helpers
   ══════════════════════════════════════════════════════════════════ */

function normalPdf(x: number, mu: number, sigma: number): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (Math.sqrt(2 * Math.PI) * sigma);
}

function laplacePdf(x: number, mu: number, b: number): number {
  return Math.exp(-Math.abs(x - mu) / b) / (2 * b);
}

/* ══════════════════════════════════════════════════════════════════
   LAB 1: Gaussian Maximum Likelihood (Slides 7 & 10)
   Slide 7's exact 3 samples: x₁ = 0.3, x₂ = 1.4, x₃ = 1.7.
   Compare N(0, 1), N(2, 1), and the exact continuous MLE (μ*, σ*)!
   ══════════════════════════════════════════════════════════════════ */

const EX1_SAMPLES = [0.3, 1.4, 1.7];

export function MleGaussianSliderLab() {
  const [mu, setMu] = useState<number>(1.13);
  const [sigma, setSigma] = useState<number>(1.0);

  const exactMu = EX1_SAMPLES.reduce((a, b) => a + b, 0) / EX1_SAMPLES.length;
  const exactSigma = Math.sqrt(
    EX1_SAMPLES.reduce((s, x) => s + (x - exactMu) ** 2, 0) / EX1_SAMPLES.length
  );

  const densities = EX1_SAMPLES.map((x) => normalPdf(x, mu, sigma));
  const likelihood = densities.reduce((acc, p) => acc * p, 1);
  const logLik = Math.log(Math.max(1e-30, likelihood));
  const nll = -logLik;

  // Left SVG: Gaussian density p(x | μ, σ) + magenta likelihood bars at x₁, x₂, x₃
  const W = 330;
  const H = 215;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 30;
  const xMin = -2.5;
  const xMax = 4.5;
  const yMax = 0.85;

  const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const sy = (y: number) => padT + ((yMax - Math.min(yMax, y)) / yMax) * (H - padT - padB);

  const bellPath = useMemo(() => {
    const segs: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const x = xMin + ((xMax - xMin) * i) / 140;
      const y = normalPdf(x, mu, sigma);
      segs.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
    }
    return segs.join(' ');
  }, [mu, sigma]);

  // Right SVG: Log-Likelihood LL(μ) vs μ (holding current σ fixed)
  const llCurve = useMemo(() => {
    const pts: { m: number; ll: number }[] = [];
    for (let i = 0; i <= 100; i++) {
      const m = -1.2 + (4.4 * i) / 100;
      const ll = EX1_SAMPLES.reduce(
        (s, x) => s + Math.log(Math.max(1e-30, normalPdf(x, m, sigma))),
        0
      );
      pts.push({ m, ll });
    }
    return pts;
  }, [sigma]);

  const maxLL = Math.max(...llCurve.map((p) => p.ll));
  const minLL = Math.max(maxLL - 12, Math.min(...llCurve.map((p) => p.ll)));
  const sxM = (m: number) => padL + ((m - -1.2) / 4.4) * (W - padL - padR);
  const syL = (v: number) =>
    padT + ((maxLL - Math.max(minLL, Math.min(maxLL, v))) / Math.max(1, maxLL - minLL)) * (H - padT - padB);

  const llPath = llCurve
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${sxM(p.m).toFixed(1)} ${syL(p.ll).toFixed(1)}`)
    .join(' ');

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Example 1 (Slide 7): Samples <MathFormula tex="x = (0.3,\, 1.4,\, 1.7)" />
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${Math.abs(mu - 0) < 0.03 && Math.abs(sigma - 1) < 0.03 ? 'active' : ''}`}
            onClick={() => {
              setMu(0);
              setSigma(1);
            }}
          >
            N(0, 1)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${Math.abs(mu - 2) < 0.03 && Math.abs(sigma - 1) < 0.03 ? 'active' : ''}`}
            onClick={() => {
              setMu(2);
              setSigma(1);
            }}
          >
            N(2, 1)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${Math.abs(mu - exactMu) < 0.04 && Math.abs(sigma - exactSigma) < 0.04 ? 'active' : ''}`}
            onClick={() => {
              setMu(Number(exactMu.toFixed(2)));
              setSigma(Number(exactSigma.toFixed(2)));
            }}
          >
            Exact MLE (μ*={exactMu.toFixed(2)}, σ*={exactSigma.toFixed(2)})
          </button>
        </div>
      </div>

      <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem', lineHeight: 1.5 }}>
        <strong>How to read this:</strong> On the left, the <strong className="gn-red">red vertical bars</strong>{' '}
        show each point&rsquo;s density height <MathFormula tex="p(x_i \mid \mu, \sigma)" />. The{' '}
        <strong>likelihood</strong> multiplies all three bar heights together. On the right, sliding{' '}
        <MathFormula tex="\mu" /> moves along the log-likelihood curve — it peaks right at the sample mean{' '}
        <strong className="gn-green">μ* = 1.13</strong>!
      </div>

      <div className="gn-plots-grid">
        {/* Left: Density curve + likelihood height bars */}
        <div className="gn-plot-col">
          <div className="gn-plot-heading">
            <h2>Density p(x | μ, σ) &amp; Bar Heights</h2>
          </div>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Gaussian likelihood bars for 3 samples">
              {[-2, 0, 1, 2, 4].map((gx) => (
                <g key={gx}>
                  <line x1={sx(gx)} y1={padT} x2={sx(gx)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                  <text x={sx(gx)} y={H - 10} fontSize="10" fill="var(--text-muted)" textAnchor="middle">
                    {gx}
                  </text>
                </g>
              ))}
              <line x1={padL} y1={sy(0)} x2={W - padR} y2={sy(0)} stroke="var(--text-muted)" />
              <line x1={sx(mu)} y1={padT} x2={sx(mu)} y2={sy(0)} stroke="var(--gn-green)" strokeDasharray="3 3" strokeOpacity="0.6" />
              <path d={bellPath} fill="none" stroke="var(--gn-green)" strokeWidth="2.5" />

              {EX1_SAMPLES.map((x, i) => (
                <g key={x}>
                  <line
                    x1={sx(x)}
                    y1={sy(0)}
                    x2={sx(x)}
                    y2={sy(densities[i])}
                    stroke="var(--gn-red)"
                    strokeWidth="2.6"
                  />
                  <circle cx={sx(x)} cy={sy(0)} r="4" fill="var(--gn-blue)" />
                  <circle cx={sx(x)} cy={sy(densities[i])} r="3.5" fill="var(--gn-red)" />
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Right: Log-Likelihood LL(μ) curve */}
        <div className="gn-plot-col">
          <div className="gn-plot-heading">
            <h2>Log-Likelihood LL(μ) (Peak = MLE)</h2>
          </div>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Log-likelihood curve as a function of mean mu">
              {[-1, 0, 1, 2, 3].map((gm) => (
                <g key={gm}>
                  <line x1={sxM(gm)} y1={padT} x2={sxM(gm)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                  <text x={sxM(gm)} y={H - 10} fontSize="10" fill="var(--text-muted)" textAnchor="middle">
                    μ={gm}
                  </text>
                </g>
              ))}
              <line
                x1={sxM(exactMu)}
                y1={padT}
                x2={sxM(exactMu)}
                y2={H - padB}
                stroke="var(--gn-green)"
                strokeDasharray="3 3"
              />
              <path d={llPath} fill="none" stroke="var(--gn-blue)" strokeWidth="2.4" />
              <circle
                cx={sxM(Math.max(-1.2, Math.min(3.2, mu)))}
                cy={syL(logLik)}
                r="5.5"
                fill="var(--gn-red)"
                stroke="var(--surface)"
                strokeWidth="1.8"
              />
              <text
                x={sxM(exactMu)}
                y={padT + 11}
                fontSize="9.5"
                fontWeight="700"
                fill="var(--gn-green)"
                textAnchor="middle"
              >
                Peak μ* = {exactMu.toFixed(2)}
              </text>
            </svg>
          </div>
        </div>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Mean μ</span>
          <input type="range" min={-1} max={3} step={0.05} value={mu} onChange={(e) => setMu(Number(e.target.value))} />
          <span className="gn-slider-val">{mu.toFixed(2)}</span>
        </label>
        <label className="gn-slider-row">
          <span>Std σ</span>
          <input type="range" min={0.4} max={2.0} step={0.05} value={sigma} onChange={(e) => setSigma(Number(e.target.value))} />
          <span className="gn-slider-val">{sigma.toFixed(2)}</span>
        </label>
      </div>

      <div className="gn-readout">
        <div>
          p(0.3)·p(1.4)·p(1.7) = ({densities.map((d) => d.toFixed(3)).join(') · (')}) ={' '}
          <strong className="gn-green">{likelihood.toFixed(5)}</strong>
        </div>
        <div>
          Log-Likelihood <span className="gn-blue">LL = {logLik.toFixed(3)}</span> · Negative
          Log-Likelihood <span className="gn-red">NLL = {nll.toFixed(3)}</span> (comparing Slide 7:
          N(2, 1) gives 0.0119 vs. N(0, 1) giving 0.0053 → <strong>N(2, 1) wins</strong>, and μ* = 1.13
          beats both!).
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 2: Discrete MLE Interactive Solver (Slide 8, Example 2)
   p(0)=2θ/3, p(1)=θ/3, p(2)=2(1-θ)/3, p(3)=(1-θ)/3
   Observations: (3,0,2,1,3,2,1,0,2,1) -> counts [2, 3, 3, 2] -> θ* = 0.5
   ══════════════════════════════════════════════════════════════════ */

export function DiscreteMleLab() {
  const [counts, setCounts] = useState<[number, number, number, number]>([2, 3, 3, 2]);
  const [theta, setTheta] = useState<number>(0.5);

  const nTheta = counts[0] + counts[1];
  const nOneMinus = counts[2] + counts[3];
  const N = nTheta + nOneMinus;
  const bestTheta = N > 0 ? nTheta / N : 0.5;

  const logLikAt = (t: number) => {
    const p = [(2 * t) / 3, t / 3, (2 * (1 - t)) / 3, (1 - t) / 3];
    return counts.reduce((s, c, i) => s + (c > 0 ? c * Math.log(Math.max(1e-12, p[i])) : 0), 0);
  };

  const curLL = logLikAt(theta);
  const maxLL = logLikAt(Math.max(0.01, Math.min(0.99, bestTheta)));

  const setCount = (idx: 0 | 1 | 2 | 3, val: string) => {
    const v = Math.max(0, Math.round(Number(val) || 0));
    setCounts((prev) => {
      const next = [...prev] as [number, number, number, number];
      next[idx] = v;
      return next;
    });
  };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Example 2 (Slide 8): Discrete MLE for <MathFormula tex="\theta \in (0, 1)" />
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => {
              setCounts([2, 3, 3, 2]);
              setTheta(0.5);
            }}
          >
            Reset Slide 8 observations
          </button>
          <button
            type="button"
            className="gn-link-btn active"
            onClick={() => setTheta(Number(Math.max(0.05, Math.min(0.95, bestTheta)).toFixed(2)))}
          >
            Jump to θ* = {bestTheta.toFixed(2)}
          </button>
        </div>
      </div>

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
              <th style={{ textAlign: 'left', padding: '0.3rem' }}>X</th>
              <th style={{ textAlign: 'center', padding: '0.3rem' }}>0</th>
              <th style={{ textAlign: 'center', padding: '0.3rem' }}>1</th>
              <th style={{ textAlign: 'center', padding: '0.3rem' }}>2</th>
              <th style={{ textAlign: 'center', padding: '0.3rem' }}>3</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.3rem', fontWeight: 700 }}>p(X)</td>
              <td style={{ textAlign: 'center', padding: '0.3rem' }} className="gn-blue">2θ / 3</td>
              <td style={{ textAlign: 'center', padding: '0.3rem' }} className="gn-blue">θ / 3</td>
              <td style={{ textAlign: 'center', padding: '0.3rem' }} className="gn-green">2(1−θ) / 3</td>
              <td style={{ textAlign: 'center', padding: '0.3rem' }} className="gn-green">(1−θ) / 3</td>
            </tr>
            <tr>
              <td style={{ padding: '0.3rem', fontWeight: 700 }}>Count</td>
              {([0, 1, 2, 3] as const).map((i) => (
                <td key={i} style={{ textAlign: 'center', padding: '0.3rem' }}>
                  <input
                    type="number"
                    min={0}
                    className="gn-num"
                    value={counts[i]}
                    aria-label={`Count of X=${i}`}
                    onChange={(e) => setCount(i, e.target.value)}
                  />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Try θ</span>
          <input
            type="range"
            min={0.05}
            max={0.95}
            step={0.01}
            value={theta}
            onChange={(e) => setTheta(Number(e.target.value))}
          />
          <span className="gn-slider-val">{theta.toFixed(2)}</span>
        </label>
      </div>

      <div className="gn-readout">
        <div>
          Likelihood <MathFormula tex={`L(\\theta) \\propto \\theta^{${nTheta}}(1-\\theta)^{${nOneMinus}}`} /> →{' '}
          <MathFormula tex={`\\frac{d}{d\\theta}\\log L(\\theta) = \\frac{${nTheta}}{\\theta} - \\frac{${nOneMinus}}{1-\\theta} = 0 \\implies \\theta_{\\text{ML}} = \\frac{${nTheta}}{${N}} = ${bestTheta.toFixed(3)}`} />
        </div>
        <div>
          At θ = {theta.toFixed(2)}: <span className="gn-blue">LL = {curLL.toFixed(3)}</span> (peak at
          θ* = {bestTheta.toFixed(2)}: <strong className="gn-green">{maxLL.toFixed(3)}</strong>).
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 3: Gaussian MLE (= OLS) vs Laplace MLE (= L1 Absolute Loss)
   Slides 13, 18, 20–21: shows confidence band y_new ~ ŷ + N(0, σ²_ML)
   AND outlier robustness of heavy-tailed Laplace noise!
   ══════════════════════════════════════════════════════════════════ */

const BASE_REG_PTS = [
  { x: 0.0, y: 0.43 },
  { x: 0.1, y: 0.49 },
  { x: 0.2, y: 0.56 },
  { x: 0.3, y: 0.61 },
  { x: 0.4, y: 0.68 },
  { x: 0.55, y: 0.78 },
  { x: 0.72, y: 0.91 },
];
const OUTLIER_PT = { x: 0.4, y: 1.52 };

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
  const w1 = cov / vx;
  const w0 = my - w1 * mx;
  const sigma2 = pts.reduce((s, p) => s + (w0 + w1 * p.x - p.y) ** 2, 0) / n;
  return { w0, w1, sigma: Math.sqrt(sigma2) };
}

/** Exact L1 line fit by checking every pair of points (optimal L1 line passes through 2 points!) */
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
  return { w0: best.w0, w1: best.w1, b: best.loss / pts.length };
}

export function GaussianVsLaplaceMleLab() {
  const [withOutlier, setWithOutlier] = useState<boolean>(true);
  const pts = useMemo(
    () => (withOutlier ? [...BASE_REG_PTS, OUTLIER_PT] : BASE_REG_PTS),
    [withOutlier]
  );

  const gauss = useMemo(() => fitOls1D(pts), [pts]);
  const lap = useMemo(() => fitL1Line1D(pts), [pts]);

  // Left SVG: Gaussian vs Laplace noise tails (same variance = 1 -> σ=1, b=1/√2)
  const W = 330;
  const H = 220;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 30;

  const sxN = (z: number) => padL + ((z + 4) / 8) * (W - padL - padR);
  const syN = (v: number) => padT + ((0.76 - v) / 0.76) * (H - padT - padB);

  const gaussNoisePath = useMemo(() => {
    const s: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const z = -4 + (8 * i) / 140;
      s.push(`${i === 0 ? 'M' : 'L'} ${sxN(z).toFixed(1)} ${syN(normalPdf(z, 0, 1)).toFixed(1)}`);
    }
    return s.join(' ');
  }, []);

  const lapNoisePath = useMemo(() => {
    const b = 1 / Math.SQRT2;
    const s: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const z = -4 + (8 * i) / 140;
      s.push(`${i === 0 ? 'M' : 'L'} ${sxN(z).toFixed(1)} ${syN(laplacePdf(z, 0, b)).toFixed(1)}`);
    }
    return s.join(' ');
  }, []);

  // Right SVG: Regression lines + Gaussian ±1.5σ uncertainty band
  const sxR = (x: number) => padL + ((x + 0.1) / 1.0) * (W - padL - padR);
  const syR = (y: number) => padT + ((1.7 - y) / 1.45) * (H - padT - padB);

  const bandPoly = `${sxR(-0.08)},${syR(gauss.w0 + gauss.w1 * -0.08 + 1.5 * gauss.sigma)} ${sxR(0.85)},${syR(
    gauss.w0 + gauss.w1 * 0.85 + 1.5 * gauss.sigma
  )} ${sxR(0.85)},${syR(gauss.w0 + gauss.w1 * 0.85 - 1.5 * gauss.sigma)} ${sxR(-0.08)},${syR(
    gauss.w0 + gauss.w1 * -0.08 - 1.5 * gauss.sigma
  )}`;

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Gaussian MLE (OLS) vs. Laplace MLE (L1) &amp; Outliers (Slides 18, 20–21)
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${withOutlier ? 'active' : ''}`}
            onClick={() => setWithOutlier((o) => !o)}
          >
            {withOutlier ? 'Remove outlier (0.4, 1.52)' : 'Add outlier (0.4, 1.52)'}
          </button>
        </div>
      </div>

      <div className="gn-plots-grid">
        {/* Left: Gaussian vs Laplace noise shape */}
        <div className="gn-plot-col">
          <div className="gn-plot-heading">
            <h2>Noise Assumption: Gaussian vs. Laplace</h2>
          </div>
          <p className="gn-plot-sub">
            <span className="gn-green">Laplace</span> has <strong>heavier tails</strong> than{' '}
            <span className="gn-red">Gaussian</span>, so outliers are far less surprising.
          </p>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Gaussian vs Laplace noise distribution">
              {[-3, 0, 3].map((z) => (
                <g key={z}>
                  <line x1={sxN(z)} y1={padT} x2={sxN(z)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                  <text x={sxN(z)} y={H - 10} fontSize="10" fill="var(--text-muted)" textAnchor="middle">
                    {z}
                  </text>
                </g>
              ))}
              <line x1={padL} y1={syN(0)} x2={W - padR} y2={syN(0)} stroke="var(--text-muted)" />
              <path d={gaussNoisePath} fill="none" stroke="var(--gn-red)" strokeWidth="2.3" strokeDasharray="5 3" />
              <path d={lapNoisePath} fill="none" stroke="var(--gn-green)" strokeWidth="2.5" />
              <g transform={`translate(${W - 122}, ${padT + 6})`}>
                <rect x="0" y="0" width="102" height="34" rx="5" fill="var(--surface)" stroke="var(--gn-rule)" />
                <line x1="7" y1="12" x2="21" y2="12" stroke="var(--gn-red)" strokeWidth="2.2" strokeDasharray="4 2" />
                <text x="26" y="15" fontSize="9.5" fill="var(--text)">Gaussian (ℓ₂)</text>
                <line x1="7" y1="25" x2="21" y2="25" stroke="var(--gn-green)" strokeWidth="2.4" />
                <text x="26" y="28" fontSize="9.5" fill="var(--text)">Laplace (ℓ₁)</text>
              </g>
            </svg>
          </div>
        </div>

        {/* Right: Fitted lines + confidence band */}
        <div className="gn-plot-col">
          <div className="gn-plot-heading">
            <h2>MLE Fit + Predictive Uncertainty Band</h2>
          </div>
          <p className="gn-plot-sub">
            Toggle the outlier: <span className="gn-red">Gaussian MLE</span> gets pulled up (and its{' '}
            <MathFormula tex="\sigma_{\text{ML}}" /> band inflates!), while{' '}
            <span className="gn-green">Laplace MLE</span> stays anchored.
          </p>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Gaussian MLE vs Laplace MLE line fit with outlier">
              <defs>
                <clipPath id="ch9-reg-clip">
                  <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
                </clipPath>
              </defs>
              {[0, 0.4, 0.8].map((gx) => (
                <g key={gx}>
                  <line x1={sxR(gx)} y1={padT} x2={sxR(gx)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                  <text x={sxR(gx)} y={H - 10} fontSize="10" fill="var(--text-muted)" textAnchor="middle">
                    {gx}
                  </text>
                </g>
              ))}
              {[0.4, 0.8, 1.2, 1.6].map((gy) => (
                <g key={gy}>
                  <line x1={padL} y1={syR(gy)} x2={W - padR} y2={syR(gy)} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                  <text x={padL - 6} y={syR(gy) + 3.5} fontSize="10" fill="var(--text-muted)" textAnchor="end">
                    {gy.toFixed(1)}
                  </text>
                </g>
              ))}
              <g clipPath="url(#ch9-reg-clip)">
                {/* Gaussian predictive confidence band ±1.5 σ_ML */}
                <polygon points={bandPoly} fill="var(--gn-red)" fillOpacity="0.11" />
                {/* Gaussian MLE (= OLS) */}
                <line
                  x1={sxR(-0.08)}
                  y1={syR(gauss.w0 + gauss.w1 * -0.08)}
                  x2={sxR(0.85)}
                  y2={syR(gauss.w0 + gauss.w1 * 0.85)}
                  stroke="var(--gn-red)"
                  strokeWidth="2.3"
                  strokeDasharray="5 3"
                />
                {/* Laplace MLE (= L1 absolute loss) */}
                <line
                  x1={sxR(-0.08)}
                  y1={syR(lap.w0 + lap.w1 * -0.08)}
                  x2={sxR(0.85)}
                  y2={syR(lap.w0 + lap.w1 * 0.85)}
                  stroke="var(--gn-green)"
                  strokeWidth="2.5"
                />
                {BASE_REG_PTS.map((p, i) => (
                  <circle key={i} cx={sxR(p.x)} cy={syR(p.y)} r="3.8" fill="var(--gn-blue)" />
                ))}
                {withOutlier && (
                  <circle
                    cx={sxR(OUTLIER_PT.x)}
                    cy={syR(OUTLIER_PT.y)}
                    r="5"
                    fill="var(--gn-red)"
                    stroke="var(--surface)"
                    strokeWidth="1.5"
                  />
                )}
              </g>
            </svg>
          </div>
        </div>
      </div>

      <div className="gn-readout">
        <span className="gn-red">
          <strong>Gaussian MLE (OLS):</strong> ŷ = {gauss.w0.toFixed(2)} + {gauss.w1.toFixed(2)}x · σ_ML ={' '}
          <strong>{gauss.sigma.toFixed(3)}</strong>
        </span>
        {' · '}
        <span className="gn-green">
          <strong>Laplace MLE (L1):</strong> ŷ = {lap.w0.toFixed(2)} + {lap.w1.toFixed(2)}x · b_ML ={' '}
          <strong>{lap.b.toFixed(3)}</strong>
        </span>
      </div>
    </div>
  );
}
