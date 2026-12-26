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
   LAB 0: Big Picture — Problem (multiple y per x) → 3 Paths → Result (one ŷ per x)
   Ties together Lecture 9 Slides 1, 2, 12, 13, 16–22 on Commute Time!
   ══════════════════════════════════════════════════════════════════ */

const COMMUTE_BASE: { x: number; y: number }[] = [
  { x: 1, y: 11 }, { x: 1, y: 13 }, { x: 1, y: 14 }, { x: 1, y: 16 },
  { x: 2, y: 16 }, { x: 2, y: 18 }, { x: 2, y: 20 }, { x: 2, y: 22 },
  { x: 3, y: 22 }, { x: 3, y: 24 }, { x: 3, y: 26 }, { x: 3, y: 28 },
  { x: 4, y: 28 }, { x: 4, y: 30 }, { x: 4, y: 32 }, { x: 4, y: 35 },
  { x: 5, y: 34 }, { x: 5, y: 37 }, { x: 5, y: 38 }, { x: 5, y: 41 },
];
const COMMUTE_OUTLIER = { x: 3, y: 50 };

type JourneyStage = 'problem' | 'paths' | 'result';
type SolvePath = 'ols' | 'gauss' | 'laplace';

export function MleBigPictureJourney() {
  const [stage, setStage] = useState<JourneyStage>('problem');
  const [path, setPath] = useState<SolvePath>('gauss');
  const [withOutlier, setWithOutlier] = useState<boolean>(false);
  const [queryX, setQueryX] = useState<number>(3.0);

  const pts = useMemo(
    () => (withOutlier ? [...COMMUTE_BASE, COMMUTE_OUTLIER] : COMMUTE_BASE),
    [withOutlier]
  );

  const ols = useMemo(() => fitOls1D(pts), [pts]);
  const lap = useMemo(() => fitL1Line1D(pts), [pts]);

  const activeFit = path === 'laplace' ? lap : ols;
  const predAt = (x: number) => activeFit.w0 + activeFit.w1 * x;

  const W = 560;
  const H = 275;
  const padL = 46;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const xMin = 0.3;
  const xMax = 5.8;
  const yMin = 5;
  const yMax = withOutlier ? 56 : 48;

  const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const sy = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * (H - padT - padB);

  // Build sideways vertical density curves centred at (x, predAt(x)) for Path B (Gaussian) & Path C (Laplace)
  const sidewaysCurves = useMemo(() => {
    const xs = [1, 2, 3, 4, 5];
    const spread = path === 'laplace' ? Math.max(1.8, lap.b) : Math.max(1.8, ols.sigma);
    const peakWidthPx = 46;
    const peakDensity =
      path === 'laplace' ? laplacePdf(0, 0, spread) : normalPdf(0, 0, spread);

    return xs.map((x0) => {
      const meanY = predAt(x0);
      const segs: string[] = [];
      const span = Math.min(18, 3.2 * spread);
      for (let i = 0; i <= 50; i++) {
        const y = meanY - span + (2 * span * i) / 50;
        const dens =
          path === 'laplace' ? laplacePdf(y, meanY, spread) : normalPdf(y, meanY, spread);
        // Curve bulges to the left of x0 just like Slide 13 & Slide 18!
        const px = sx(x0) - (dens / peakDensity) * peakWidthPx;
        segs.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${sy(y).toFixed(1)}`);
      }
      return { x0, d: segs.join(' '), spread, peakDensity, peakWidthPx };
    });
  }, [path, ols, lap, yMax]);

  const qOls = ols.w0 + ols.w1 * queryX;
  const qLap = lap.w0 + lap.w1 * queryX;
  const qActive = predAt(queryX);
  const ciHalf = 1.96 * ols.sigma;

  const stackedAt3 = pts.filter((p) => p.x === 3).map((p) => p.y);

  return (
    <div className="gn-lab">
      {/* Stage navigation: 1. Problem -> 2. Paths -> 3. Result */}
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Big picture: Problem → 3 Paths to Solve It → Single Prediction (Slides 1, 2, 12–22)
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${stage === 'problem' ? 'active' : ''}`}
            onClick={() => setStage('problem')}
          >
            1. The Problem
          </button>
          <button
            type="button"
            className={`gn-link-btn ${stage === 'paths' ? 'active' : ''}`}
            onClick={() => setStage('paths')}
          >
            2. All 3 Paths
          </button>
          <button
            type="button"
            className={`gn-link-btn ${stage === 'result' ? 'active' : ''}`}
            onClick={() => setStage('result')}
          >
            3. Result (One ŷ per x)
          </button>
        </div>
      </div>

      {/* Controls bar: path switcher (in stages 2 & 3) + outlier toggle */}
      <div className="gn-action-row">
        <div className="gn-btn-row">
          {stage !== 'problem' && (
            <>
              <button
                type="button"
                className={`gn-link-btn ${path === 'ols' ? 'active' : ''}`}
                onClick={() => setPath('ols')}
              >
                Path 1: OLS (Optimisation)
              </button>
              <button
                type="button"
                className={`gn-link-btn ${path === 'gauss' ? 'active' : ''}`}
                onClick={() => setPath('gauss')}
              >
                Path 2: Gaussian MLE
              </button>
              <button
                type="button"
                className={`gn-link-btn ${path === 'laplace' ? 'active' : ''}`}
                onClick={() => setPath('laplace')}
              >
                Path 3: Laplace MLE
              </button>
            </>
          )}
        </div>
        <button
          type="button"
          className={`gn-link-btn ${withOutlier ? 'active' : ''}`}
          onClick={() => setWithOutlier((o) => !o)}
        >
          {withOutlier ? 'Remove outlier (3 km, 50 min)' : '+ Add traffic-jam outlier (3 km, 50 min)'}
        </button>
      </div>

      {/* Contextual stage banner */}
      <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.85rem', lineHeight: 1.55 }}>
        {stage === 'problem' ? (
          <>
            <strong className="gn-red">1. The Problem (Multiple y values for the SAME x!):</strong>{' '}
            Drive the exact same distance <strong>x = 3 km</strong> on different days and you get{' '}
            <strong className="gn-blue">[{stackedAt3.join(', ')}] minutes</strong> — NOT one fixed
            number! No single line can pass through stacked points at the same x, because{' '}
            <MathFormula tex="y = \mathbf{w}\cdot\mathbf{x} + \epsilon" /> has random scatter{' '}
            <MathFormula tex="\epsilon" />. Click <strong>2. All 3 Paths</strong> to see how we solve this!
          </>
        ) : stage === 'paths' ? (
          path === 'ols' ? (
            <>
              <strong className="gn-blue">Path 1 · Optimisation View (OLS · Slides 1–2):</strong> Ignore
              probability — just pick the line that minimises the sum of squared vertical{' '}
              <span className="gn-red">red residual gaps</span>{' '}
              <MathFormula tex="\frac{1}{2N}\sum(y_i-\hat{y}_i)^2" /> → closed form{' '}
              <MathFormula tex="\mathbf{w}=(X^\top X)^{-1}X^\top\mathbf{y}" />. Gives a line, but{' '}
              <em>no uncertainty range</em>.
            </>
          ) : path === 'gauss' ? (
            <>
              <strong className="gn-green">
                Path 2 · Probabilistic View · Gaussian MLE (Slides 12–19):
              </strong>{' '}
              Assume the vertical stack at each x comes from a{' '}
              <span className="gn-green">Gaussian bell curve</span>{' '}
              <MathFormula tex="y \sim \mathcal{N}(\mathbf{w}\cdot\mathbf{x}, \sigma^2)" />. Slide the
              line to maximise the product of the{' '}
              <span className="gn-red">horizontal likelihood density bars</span> → gives the{' '}
              <strong>EXACT SAME line as OLS</strong>, <em>plus</em> learns{' '}
              <MathFormula tex="\sigma_{\text{ML}}" /> for confidence intervals!
            </>
          ) : (
            <>
              <strong className="gn-green">
                Path 3 · Probabilistic View · Laplace MLE (Slides 20–22):
              </strong>{' '}
              Assume heavy-tailed <span className="gn-green">Laplace noise</span>{' '}
              <MathFormula tex="\epsilon \sim \operatorname{Lap}(0, b)" />. Maximising likelihood =
              minimising <MathFormula tex="\sum|y_i-\hat{y}_i|" /> (L1 loss; solved as a convex LP in Ch.
              10). Try toggling <strong>+ Add traffic-jam outlier</strong> — Laplace ignores it while
              OLS/Gaussian get pulled up!
            </>
          )
        ) : (
          <>
            <strong className="gn-green">3. The Result (ONE single ŷ per x + uncertainty):</strong>{' '}
            All those noisy stacked measurements collapse into <strong>one clean function</strong>{' '}
            <MathFormula tex="\hat{y}_{\text{new}} = \mathbf{w}\cdot\mathbf{x}_{\text{new}}" />. Slide{' '}
            <strong>Distance x</strong> below to query any input — and notice Gaussian MLE also gives
            the vertical <strong>95% confidence bar</strong>{' '}
            <MathFormula tex="\hat{y} \pm 1.96\,\sigma_{\text{ML}}" /> (Slide 18)!
          </>
        )}
      </div>

      {/* Unified SVG Plot */}
      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Commute time multiple y per x problem, solving paths, and single prediction result">
          <defs>
            <clipPath id="ch9-bp-clip">
              <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
            </clipPath>
          </defs>

          {[1, 2, 3, 4, 5].map((gx) => (
            <g key={gx}>
              <line x1={sx(gx)} y1={padT} x2={sx(gx)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
              <text x={sx(gx)} y={H - 12} fontSize="10.5" fill="var(--text-muted)" textAnchor="middle">
                {gx} km
              </text>
            </g>
          ))}
          {[10, 20, 30, 40, 50].map((gy) =>
            gy <= yMax ? (
              <g key={gy}>
                <line x1={padL} y1={sy(gy)} x2={W - padR} y2={sy(gy)} stroke="var(--gn-rule)" strokeDasharray="3 4" />
                <text x={padL - 8} y={sy(gy) + 3.5} fontSize="10" fill="var(--text-muted)" textAnchor="end">
                  {gy}m
                </text>
              </g>
            ) : null
          )}
          <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--text-muted)" />
          <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--text-muted)" />

          <g clipPath="url(#ch9-bp-clip)">
            {/* STAGE 1: Highlight the vertical stack at x = 3 km */}
            {stage === 'problem' && (
              <g>
                <rect
                  x={sx(3) - 18}
                  y={sy(Math.max(...stackedAt3) + 2.5)}
                  width="36"
                  height={sy(Math.min(...stackedAt3) - 2.5) - sy(Math.max(...stackedAt3) + 2.5)}
                  rx="8"
                  fill="var(--gn-red)"
                  fillOpacity="0.1"
                  stroke="var(--gn-red)"
                  strokeWidth="1.6"
                  strokeDasharray="4 3"
                />
                <text
                  x={sx(3) + 24}
                  y={sy(25)}
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--gn-red)"
                >
                  Same x = 3 km → {stackedAt3.length} different y’s!
                </text>
              </g>
            )}

            {/* STAGE 2: Show the chosen path's mechanism */}
            {stage === 'paths' && (
              <>
                {/* Path 1: Vertical squared residuals */}
                {path === 'ols' &&
                  pts.map((p, i) => (
                    <line
                      key={`res-${i}`}
                      x1={sx(p.x)}
                      y1={sy(p.y)}
                      x2={sx(p.x)}
                      y2={sy(predAt(p.x))}
                      stroke="var(--gn-red)"
                      strokeWidth="1.8"
                      strokeOpacity="0.7"
                    />
                  ))}

                {/* Path 2 & 3: Sideways bell/Laplace curves + horizontal likelihood density bars */}
                {(path === 'gauss' || path === 'laplace') && (
                  <>
                    {sidewaysCurves.map((c) => (
                      <path
                        key={c.x0}
                        d={c.d}
                        fill="var(--gn-green)"
                        fillOpacity="0.09"
                        stroke="var(--gn-green)"
                        strokeWidth="1.6"
                      />
                    ))}
                    {pts.map((p, i) => {
                      const spread = path === 'laplace' ? Math.max(1.8, lap.b) : Math.max(1.8, ols.sigma);
                      const peakDens =
                        path === 'laplace' ? laplacePdf(0, 0, spread) : normalPdf(0, 0, spread);
                      const dens =
                        path === 'laplace'
                          ? laplacePdf(p.y, predAt(p.x), spread)
                          : normalPdf(p.y, predAt(p.x), spread);
                      const barLen = (dens / peakDens) * 46;
                      return (
                        <line
                          key={`lik-${i}`}
                          x1={sx(p.x)}
                          y1={sy(p.y)}
                          x2={sx(p.x) - barLen}
                          y2={sy(p.y)}
                          stroke="var(--gn-red)"
                          strokeWidth="2.1"
                          strokeOpacity="0.85"
                        />
                      );
                    })}
                  </>
                )}

                {/* Fitted line */}
                <line
                  x1={sx(xMin)}
                  y1={sy(predAt(xMin))}
                  x2={sx(xMax)}
                  y2={sy(predAt(xMax))}
                  stroke={path === 'ols' ? 'var(--gn-blue)' : 'var(--gn-green)'}
                  strokeWidth="2.7"
                />
              </>
            )}

            {/* STAGE 3: Result — single ŷ per x + confidence interval bar (Slide 18) */}
            {stage === 'result' && (
              <>
                {/* Uncertainty band for Gaussian MLE */}
                {path === 'gauss' && (
                  <polygon
                    points={`${sx(xMin)},${sy(predAt(xMin) + ciHalf)} ${sx(xMax)},${sy(
                      predAt(xMax) + ciHalf
                    )} ${sx(xMax)},${sy(predAt(xMax) - ciHalf)} ${sx(xMin)},${sy(predAt(xMin) - ciHalf)}`}
                    fill="var(--gn-green)"
                    fillOpacity="0.11"
                  />
                )}
                {/* Fitted line */}
                <line
                  x1={sx(xMin)}
                  y1={sy(predAt(xMin))}
                  x2={sx(xMax)}
                  y2={sy(predAt(xMax))}
                  stroke="var(--gn-green)"
                  strokeWidth="2.8"
                />
                {/* Query vertical guide */}
                <line
                  x1={sx(queryX)}
                  y1={padT}
                  x2={sx(queryX)}
                  y2={H - padB}
                  stroke="var(--gn-green)"
                  strokeDasharray="3 3"
                  strokeOpacity="0.6"
                />
                {/* Confidence interval error bar at queryX (Gaussian MLE) */}
                {path === 'gauss' && (
                  <g>
                    <line
                      x1={sx(queryX)}
                      y1={sy(qActive + ciHalf)}
                      x2={sx(queryX)}
                      y2={sy(qActive - ciHalf)}
                      stroke="var(--gn-blue)"
                      strokeWidth="2.6"
                    />
                    <line x1={sx(queryX) - 6} y1={sy(qActive + ciHalf)} x2={sx(queryX) + 6} y2={sy(qActive + ciHalf)} stroke="var(--gn-blue)" strokeWidth="2.2" />
                    <line x1={sx(queryX) - 6} y1={sy(qActive - ciHalf)} x2={sx(queryX) + 6} y2={sy(qActive - ciHalf)} stroke="var(--gn-blue)" strokeWidth="2.2" />
                  </g>
                )}
                {/* Single bold green prediction dot */}
                <circle
                  cx={sx(queryX)}
                  cy={sy(qActive)}
                  r="6.5"
                  fill="var(--gn-green)"
                  stroke="var(--surface)"
                  strokeWidth="2.2"
                />
                <text
                  x={sx(queryX) + 10}
                  y={sy(qActive) - 8}
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--gn-green)"
                >
                  ŷ({queryX.toFixed(1)}) = {qActive.toFixed(1)} min
                </text>
              </>
            )}

            {/* Observed stacked data points */}
            {pts.map((p, i) => {
              const isOut = withOutlier && i === pts.length - 1;
              return (
                <circle
                  key={`pt-${i}`}
                  cx={sx(p.x)}
                  cy={sy(p.y)}
                  r={isOut ? 5.2 : 3.8}
                  fill={isOut ? 'var(--gn-red)' : 'var(--gn-blue)'}
                  fillOpacity={stage === 'result' ? 0.35 : 0.9}
                />
              );
            })}
          </g>
        </svg>
      </div>

      {/* Stage 3 query slider */}
      {stage === 'result' && (
        <div className="gn-controls-quiet">
          <label className="gn-slider-row">
            <span>Query x</span>
            <input
              type="range"
              min={1.0}
              max={5.0}
              step={0.1}
              value={queryX}
              onChange={(e) => setQueryX(Number(e.target.value))}
            />
            <span className="gn-slider-val">{queryX.toFixed(1)} km</span>
          </label>
        </div>
      )}

      {/* Always-visible compact comparison of ALL 3 PATHS -> Result */}
      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '0.8rem',
          }}
        >
          <thead>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)', color: 'var(--text-muted)' }}>
              <th style={{ textAlign: 'left', padding: '0.32rem 0.45rem' }}>Path</th>
              <th style={{ textAlign: 'left', padding: '0.32rem 0.45rem' }}>How it handles stacked y’s</th>
              <th style={{ textAlign: 'left', padding: '0.32rem 0.45rem' }}>
                Result at x = {queryX.toFixed(1)} km
              </th>
              <th style={{ textAlign: 'left', padding: '0.32rem 0.45rem' }}>Confidence Interval?</th>
            </tr>
          </thead>
          <tbody>
            <tr
              onClick={() => {
                setPath('ols');
                if (stage === 'problem') setStage('paths');
              }}
              style={{
                borderBottom: '1px solid var(--gn-rule)',
                cursor: 'pointer',
                background: stage !== 'problem' && path === 'ols' ? 'var(--gn-blue-soft)' : undefined,
              }}
            >
              <td style={{ padding: '0.32rem 0.45rem', fontWeight: 700 }} className="gn-blue">
                1. OLS (Optimisation)
              </td>
              <td style={{ padding: '0.32rem 0.45rem' }}>Minimise squared gaps Σ(y − ŷ)²</td>
              <td style={{ padding: '0.32rem 0.45rem', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                ŷ = {qOls.toFixed(1)} min
              </td>
              <td style={{ padding: '0.32rem 0.45rem', color: 'var(--text-muted)' }}>No (point only)</td>
            </tr>
            <tr
              onClick={() => {
                setPath('gauss');
                if (stage === 'problem') setStage('paths');
              }}
              style={{
                borderBottom: '1px solid var(--gn-rule)',
                cursor: 'pointer',
                background: stage !== 'problem' && path === 'gauss' ? 'var(--gn-green-soft)' : undefined,
              }}
            >
              <td style={{ padding: '0.32rem 0.45rem', fontWeight: 700 }} className="gn-green">
                2. Gaussian MLE
              </td>
              <td style={{ padding: '0.32rem 0.45rem' }}>Bell curve ε ~ N(0, σ²) → same line as OLS!</td>
              <td style={{ padding: '0.32rem 0.45rem', fontFamily: 'var(--font-mono)', fontWeight: 700 }} className="gn-green">
                ŷ = {qOls.toFixed(1)} ± {ciHalf.toFixed(1)} min
              </td>
              <td style={{ padding: '0.32rem 0.45rem', fontWeight: 700 }} className="gn-green">
                Yes (via σ_ML = {ols.sigma.toFixed(1)})
              </td>
            </tr>
            <tr
              onClick={() => {
                setPath('laplace');
                if (stage === 'problem') setStage('paths');
              }}
              style={{
                cursor: 'pointer',
                background: stage !== 'problem' && path === 'laplace' ? 'var(--gn-green-soft)' : undefined,
              }}
            >
              <td style={{ padding: '0.32rem 0.45rem', fontWeight: 700 }} className="gn-green">
                3. Laplace MLE
              </td>
              <td style={{ padding: '0.32rem 0.45rem' }}>Heavy-tail ε ~ Lap(0, b) → L1 loss (robust!)</td>
              <td style={{ padding: '0.32rem 0.45rem', fontFamily: 'var(--font-mono)', fontWeight: 700 }} className="gn-green">
                ŷ = {qLap.toFixed(1)} min
              </td>
              <td style={{ padding: '0.32rem 0.45rem' }}>Yes (via b_ML = {lap.b.toFixed(1)})</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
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
