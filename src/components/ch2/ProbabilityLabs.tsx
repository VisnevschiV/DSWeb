import { useMemo, useState, type MouseEvent } from 'react';
import { RotateCcw } from 'lucide-react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   LAB 7: Bayes' Rule & Law of Total Probability Lab (2.3.1, Ex. 1.7 & 2.24)
   ══════════════════════════════════════════════════════════════════ */
export function BayesDiagnosticLab() {
  const [prior, setPrior] = useState(0.05); // P(D)
  const [sens, setSens] = useState(0.9); // P(+ | D)
  const [spec, setSpec] = useState(0.95); // P(- | ~D)

  const fpr = 1 - spec; // P(+ | ~D)
  const fnr = 1 - sens; // P(- | D)

  const tp = prior * sens;
  const fn = prior * fnr;
  const fp = (1 - prior) * fpr;
  const tn = (1 - prior) * spec;

  const pPos = tp + fp; // Law of total probability
  const pNeg = fn + tn;
  const postPos = pPos > 1e-12 ? tp / pPos : 0; // P(D | +)
  const postNeg = pNeg > 1e-12 ? fn / pNeg : 0; // P(D | -)

  // Visual 100-dot population grid (rounded counts)
  const nTotal = 100;
  const nTP = Math.round(tp * nTotal);
  const nFP = Math.round(fp * nTotal);
  const nFN = Math.round(fn * nTotal);

  return (
    <div className="plot-card">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">Interactive Lab · Bayes&apos; Rule &amp; Law of Total Probability</h3>
          <p style={{ fontSize: '0.82rem', margin: '0.2rem 0 0' }}>
            Adjust the <strong>prior</strong> <MathFormula tex="P(D)" />, <strong>sensitivity</strong>{' '}
            <MathFormula tex="P(+\mid D)" />, and <strong>specificity</strong> <MathFormula tex="P(-\mid D^C)" />.
            Notice how rare priors produce many false positives (amber) even with an accurate test!
          </p>
        </div>
        <span className="badge blue">2.3.1</span>
      </div>

      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
        <button
          className="mini-btn"
          onClick={() => {
            setPrior(0.05);
            setSens(0.9);
            setSpec(0.95);
          }}
        >
          Ex. 1.7c · DATAVID (5%)
        </button>
        <button
          className="mini-btn"
          onClick={() => {
            setPrior(0.001);
            setSens(0.99);
            setSpec(0.98);
          }}
        >
          Ex. 2.24 · Rare Disease (0.1%)
        </button>
        <button
          className="mini-btn"
          onClick={() => {
            setPrior(1 / 3);
            setSens(0.4);
            setSpec(0.8);
          }}
        >
          Ex. 1.7a/b · UZH Majors
        </button>
      </div>

      <div className="grid-2" style={{ alignItems: 'center' }}>
        {/* Left: Sliders + Positive-test composition bar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div className="plot-controls">
            <label className="slider-label">
              <span>Prior P(D)</span>
              <input
                type="range"
                min={0.001}
                max={0.6}
                step={0.001}
                value={prior}
                onChange={(e) => setPrior(Number(e.target.value))}
              />
              <span className="mono-val">{(prior * 100).toFixed(1)}%</span>
            </label>
          </div>
          <div className="plot-controls">
            <label className="slider-label">
              <span>Sensitivity P(+|D)</span>
              <input
                type="range"
                min={0.1}
                max={0.99}
                step={0.01}
                value={sens}
                onChange={(e) => setSens(Number(e.target.value))}
              />
              <span className="mono-val">{(sens * 100).toFixed(0)}%</span>
            </label>
          </div>
          <div className="plot-controls">
            <label className="slider-label">
              <span>Specificity P(−|Dᶜ)</span>
              <input
                type="range"
                min={0.5}
                max={0.99}
                step={0.01}
                value={spec}
                onChange={(e) => setSpec(Number(e.target.value))}
              />
              <span className="mono-val">{(spec * 100).toFixed(0)}%</span>
            </label>
          </div>

          {/* Visual breakdown of Positive Tests: TP vs FP */}
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
            <strong>Among all positive tests ({(pPos * 100).toFixed(2)}% of population):</strong>
          </div>
          <div
            style={{
              display: 'flex',
              height: 22,
              borderRadius: 6,
              overflow: 'hidden',
              border: '1px solid var(--border)',
              background: 'var(--bg-subtle)',
            }}
          >
            <div
              style={{
                width: `${postPos * 100}%`,
                background: 'var(--teal)',
                transition: 'width 0.2s',
              }}
              title={`True Positives: ${(postPos * 100).toFixed(1)}%`}
            />
            <div
              style={{
                width: `${(1 - postPos) * 100}%`,
                background: 'var(--amber)',
                transition: 'width 0.2s',
              }}
              title={`False Positives: ${((1 - postPos) * 100).toFixed(1)}%`}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem' }}>
            <span style={{ color: 'var(--teal)', fontWeight: 600 }}>
              True Pos P(D|+): {(postPos * 100).toFixed(2)}%
            </span>
            <span style={{ color: 'var(--amber)', fontWeight: 600 }}>
              False Alarm P(Dᶜ|+): {((1 - postPos) * 100).toFixed(2)}%
            </span>
          </div>
        </div>

        {/* Right: 100-unit grid + step-by-step Bayes equation */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div className="plot-svg-wrap" style={{ padding: '0.55rem' }}>
            <svg viewBox="0 0 220 96" width="100%" role="img" aria-label="100-person Bayes population grid">
              {Array.from({ length: 100 }, (_, i) => {
                const col = i % 20;
                const row = Math.floor(i / 20);
                let fill = 'var(--border-strong)';
                if (i < nTP) fill = 'var(--teal)';
                else if (i < nTP + nFN) fill = 'var(--coral)';
                else if (i < nTP + nFN + nFP) fill = 'var(--amber)';
                return (
                  <circle
                    key={i}
                    cx={8 + col * 10.7}
                    cy={10 + row * 18}
                    r={3.8}
                    fill={fill}
                  />
                );
              })}
            </svg>
            <div style={{ display: 'flex', gap: '0.7rem', justifyContent: 'center', fontSize: '0.71rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
              <span><strong style={{ color: 'var(--teal)' }}>●</strong> TP</span>
              <span><strong style={{ color: 'var(--amber)' }}>●</strong> FP</span>
              <span><strong style={{ color: 'var(--coral)' }}>●</strong> FN</span>
              <span><strong style={{ color: 'var(--border-strong)' }}>●</strong> TN</span>
            </div>
          </div>

          <div className="algo-box" style={{ lineHeight: 1.72 }}>
            <div>
              P(+) = P(+|D)P(D) + P(+|Dᶜ)P(Dᶜ) = <strong>{pPos.toFixed(5)}</strong>
            </div>
            <div style={{ color: 'var(--teal)' }}>
              P(D | +) = {tp.toFixed(5)} / {pPos.toFixed(5)} = <strong>{(postPos * 100).toFixed(2)}%</strong>
            </div>
            <div>
              P(D | −) = {fn.toFixed(5)} / {pNeg.toFixed(5)} = <strong>{(postNeg * 100).toFixed(3)}%</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 8: Correlation vs. Independence & Standardisation (2.3.5–2.3.6)
   ══════════════════════════════════════════════════════════════════ */
type Pt2 = [number, number];

const CORR_PRESETS: Record<string, { label: string; pts: Pt2[]; note: string }> = {
  pos: {
    label: 'Positive Corr',
    note: 'As X increases, Y tends to increase → Cov(X,Y) > 0.',
    pts: [
      [-2.1, -1.7], [-1.5, -1.2], [-0.9, -0.4], [-0.3, -0.5], [0.2, 0.4],
      [0.8, 0.5], [1.3, 1.3], [1.8, 1.4], [2.2, 2.0], [-1.1, -1.1],
    ],
  },
  neg: {
    label: 'Negative Corr',
    note: 'As X increases, Y tends to decrease → Cov(X,Y) < 0.',
    pts: [
      [-2.0, 1.9], [-1.4, 1.2], [-0.8, 0.9], [-0.2, 0.1], [0.4, -0.2],
      [0.9, -0.8], [1.5, -1.1], [2.0, -1.8], [-1.0, 1.3], [1.1, -1.2],
    ],
  },
  parabola: {
    label: 'Dependent, Corr ≈ 0!',
    note: 'Exam trap (Fig. 2.8): Y = X²/2 − 1 is 100% deterministic from X, yet Pearson correlation is 0 because linear trends cancel!',
    pts: [
      [-2.2, 1.42], [-1.8, 0.62], [-1.4, -0.02], [-1.0, -0.5], [-0.5, -0.88],
      [0.0, -1.0], [0.5, -0.88], [1.0, -0.5], [1.4, -0.02], [1.8, 0.62], [2.2, 1.42],
    ],
  },
  indep: {
    label: 'Independent Noise',
    note: 'Scattered randomly → Corr ≈ 0 and independent.',
    pts: [
      [-2.0, 1.4], [-1.6, -1.2], [-1.1, 0.5], [-0.6, -1.6], [-0.2, 1.8],
      [0.3, -0.4], [0.8, 1.2], [1.3, -1.5], [1.8, 0.7], [2.1, -0.8],
    ],
  },
};

export function CorrelationStatsLab() {
  const [preset, setPreset] = useState<string>('parabola');
  const [pts, setPts] = useState<Pt2[]>(CORR_PRESETS.parabola.pts);
  const [standardised, setStandardised] = useState(false);

  const stats = useMemo(() => {
    const n = pts.length;
    if (n === 0) return { mx: 0, my: 0, vx: 0, vy: 0, cov: 0, corr: 0 };
    const mx = pts.reduce((a, p) => a + p[0], 0) / n;
    const my = pts.reduce((a, p) => a + p[1], 0) / n;
    const vx = pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0) / n;
    const vy = pts.reduce((a, p) => a + (p[1] - my) ** 2, 0) / n;
    const cov = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / n;
    const denom = Math.sqrt(vx * vy);
    const corr = denom > 1e-8 ? cov / denom : 0;
    return { mx, my, vx, vy, cov, corr };
  }, [pts]);

  const displayPts: Pt2[] = useMemo(() => {
    if (!standardised) return pts;
    const sdx = Math.sqrt(stats.vx) || 1;
    const sdy = Math.sqrt(stats.vy) || 1;
    return pts.map(([x, y]) => [(x - stats.mx) / sdx, (y - stats.my) / sdy]);
  }, [pts, standardised, stats]);

  const S = 240;
  const R = 3.0;
  const sx = (x: number) => S / 2 + (x / R) * (S / 2 - 14);
  const sy = (y: number) => S / 2 - (y / R) * (S / 2 - 14);
  const invX = (px: number) => ((px - S / 2) / (S / 2 - 14)) * R;
  const invY = (py: number) => ((S / 2 - py) / (S / 2 - 14)) * R;

  const handleClick = (e: MouseEvent<SVGSVGElement>) => {
    if (standardised) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * S;
    const py = ((e.clientY - rect.top) / rect.height) * S;
    const hitIdx = pts.findIndex((p) => Math.hypot(sx(p[0]) - px, sy(p[1]) - py) < 10);
    if (hitIdx !== -1 && pts.length > 2) {
      setPts((prev) => prev.filter((_, i) => i !== hitIdx));
      return;
    }
    const nx = Number(Math.max(-2.7, Math.min(2.7, invX(px))).toFixed(2));
    const ny = Number(Math.max(-2.7, Math.min(2.7, invY(py))).toFixed(2));
    setPts((prev) => [...prev, [nx, ny]]);
  };

  return (
    <div className="plot-card">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">Interactive Lab · Covariance, Correlation &amp; Standardisation</h3>
          <p style={{ fontSize: '0.82rem', margin: '0.2rem 0 0' }}>
            Click to add/remove points or switch patterns to see live <MathFormula tex="\Sigma" /> and Pearson{' '}
            <MathFormula tex="\text{corr}(X,Y)" />. Toggle <strong>Standardise</strong> (<MathFormula tex="(x-\mu)/\sigma" />) to centre at mean 0, variance 1!
          </p>
        </div>
        <span className="badge amber">corr = {stats.corr.toFixed(2)}</span>
      </div>

      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
        {Object.entries(CORR_PRESETS).map(([k, p]) => (
          <button
            key={k}
            className={`mini-btn ${preset === k ? 'active' : ''}`}
            onClick={() => {
              setPreset(k);
              setPts(p.pts);
              setStandardised(false);
            }}
          >
            {p.label}
          </button>
        ))}
        <button
          className={`mini-btn ${standardised ? 'active' : ''}`}
          onClick={() => setStandardised((s) => !s)}
        >
          {standardised ? 'Standardised (μ=0, σ²=1)' : 'Standardise (Ex. 1.8)'}
        </button>
      </div>

      <div className="grid-2" style={{ alignItems: 'center' }}>
        <div className="plot-svg-wrap interactive" style={{ maxWidth: 280, margin: '0 auto' }}>
          <svg viewBox={`0 0 ${S} ${S}`} width="100%" onClick={handleClick} role="img" aria-label="Correlation scatter plot">
            <line x1={12} y1={sy(0)} x2={S - 12} y2={sy(0)} stroke="var(--border-strong)" strokeDasharray="3 3" />
            <line x1={sx(0)} y1={12} x2={sx(0)} y2={S - 12} stroke="var(--border-strong)" strokeDasharray="3 3" />
            {/* Mean crosshair */}
            <circle
              cx={sx(standardised ? 0 : stats.mx)}
              cy={sy(standardised ? 0 : stats.my)}
              r={6}
              fill="none"
              stroke="var(--amber)"
              strokeWidth={1.8}
            />
            {displayPts.map(([x, y], i) => (
              <circle
                key={i}
                cx={sx(x)}
                cy={sy(y)}
                r={4.2}
                fill="var(--accent)"
                stroke="var(--surface)"
                strokeWidth={1.4}
              />
            ))}
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div className="algo-box" style={{ lineHeight: 1.75 }}>
            <div>
              Mean: ({(standardised ? 0 : stats.mx).toFixed(2)}, {(standardised ? 0 : stats.my).toFixed(2)})
            </div>
            <div>
              Var(X) = {(standardised ? 1 : stats.vx).toFixed(2)} &nbsp;·&nbsp; Var(Y) = {(standardised ? 1 : stats.vy).toFixed(2)}
            </div>
            <div>
              Cov(X, Y) = {(standardised ? stats.corr : stats.cov).toFixed(2)}
            </div>
            <div style={{ color: 'var(--accent)' }}>
              <strong>corr(X, Y) = {stats.corr.toFixed(3)}</strong> (unit-free, invariant to scaling!)
            </div>
          </div>

          <p style={{ fontSize: '0.82rem', margin: 0 }}>
            {CORR_PRESETS[preset]?.note}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 9: Key Distributions Explorer (Binomial, Normal vs Laplace, 2D Gaussian)
   ══════════════════════════════════════════════════════════════════ */
function binomCoeff(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 1; i <= Math.min(k, n - k); i++) {
    res = (res * (n - i + 1)) / i;
  }
  return res;
}

export function DistributionsExplorerLab() {
  const [tab, setTab] = useState<'binomial' | 'continuous' | 'bivariate'>('continuous');

  // Binomial state
  const [nTrials, setNTrials] = useState(10);
  const [phi, setPhi] = useState(0.5);
  const [queryK, setQueryK] = useState(5);

  // Continuous Normal vs Laplace state
  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(1.0);
  const [gamma, setGamma] = useState(0.71); // matched variance sqrt(2)*gamma ≈ sigma
  const [boundA, setBoundA] = useState(-1.0);
  const [boundB, setBoundB] = useState(1.0);

  // Bivariate Gaussian state
  const [rho, setRho] = useState(0.65);
  const [sx2d, setSx2d] = useState(1.2);
  const [sy2d, setSy2d] = useState(0.9);

  // Numerical integration for P(a <= X <= b)
  const normalPdf = (x: number) =>
    (1 / Math.sqrt(2 * Math.PI * sigma * sigma)) * Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma));
  const laplacePdf = (x: number) =>
    (1 / (2 * gamma)) * Math.exp(-Math.abs(x - mu) / gamma);

  const integrate = (fn: (x: number) => number, a: number, b: number) => {
    if (b <= a) return 0;
    const steps = 120;
    const h = (b - a) / steps;
    let sum = 0.5 * (fn(a) + fn(b));
    for (let i = 1; i < steps; i++) sum += fn(a + i * h);
    return sum * h;
  };

  const probNormal = integrate(normalPdf, boundA, boundB);
  const probLaplace = integrate(laplacePdf, boundA, boundB);

  const W = 420;
  const H = 185;
  const PAD = { l: 34, r: 16, t: 14, b: 24 };

  return (
    <div className="plot-card">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">Interactive Lab · Distributions Explorer</h3>
          <p style={{ fontSize: '0.82rem', margin: '0.2rem 0 0' }}>
            Compare discrete (Bernoulli / Binomial) and continuous (Normal, Laplace, 2D Gaussian) distributions directly from Sections 2.3.7–2.3.8.
          </p>
        </div>
        <div className="tab-strip">
          <button className={`tab-btn ${tab === 'binomial' ? 'active' : ''}`} onClick={() => setTab('binomial')}>
            Bernoulli / Binomial
          </button>
          <button className={`tab-btn ${tab === 'continuous' ? 'active' : ''}`} onClick={() => setTab('continuous')}>
            Normal vs. Laplace
          </button>
          <button className={`tab-btn ${tab === 'bivariate' ? 'active' : ''}`} onClick={() => setTab('bivariate')}>
            2D Gaussian
          </button>
        </div>
      </div>

      {/* TAB 1: BINOMIAL */}
      {tab === 'binomial' && (() => {
        const safeK = Math.min(queryK, nTrials);
        const bars = Array.from({ length: nTrials + 1 }, (_, k) => ({
          k,
          p: binomCoeff(nTrials, k) * Math.pow(phi, k) * Math.pow(1 - phi, nTrials - k),
        }));
        const maxP = Math.max(0.25, ...bars.map((b) => b.p));
        const barW = (W - PAD.l - PAD.r) / (nTrials + 1);
        const sy = (p: number) => H - PAD.b - (p / maxP) * (H - PAD.t - PAD.b);

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div className="plot-svg-wrap">
              <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Binomial PMF">
                <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="var(--border-strong)" />
                {bars.map((b) => {
                  const x = PAD.l + b.k * barW + barW * 0.15;
                  const y = sy(b.p);
                  const isSel = b.k === safeK;
                  return (
                    <g key={b.k} style={{ cursor: 'pointer' }} onClick={() => setQueryK(b.k)}>
                      <rect
                        x={x}
                        y={y}
                        width={Math.max(4, barW * 0.7)}
                        height={H - PAD.b - y}
                        rx={3}
                        fill={isSel ? 'var(--amber)' : 'var(--accent)'}
                        opacity={isSel ? 1 : 0.78}
                      />
                      {(nTrials <= 12 || b.k % 2 === 0) && (
                        <text
                          x={x + barW * 0.35}
                          y={H - 8}
                          textAnchor="middle"
                          fontSize="9"
                          fill="var(--text-muted)"
                          fontFamily="var(--font-mono)"
                        >
                          {b.k}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="plot-controls">
              <label className="slider-label">
                <span>Trials n {nTrials === 1 ? '(Bernoulli!)' : ''}</span>
                <input type="range" min={1} max={20} step={1} value={nTrials} onChange={(e) => setNTrials(Number(e.target.value))} />
                <span className="mono-val">n = {nTrials}</span>
              </label>
              <label className="slider-label">
                <span>Success prob φ</span>
                <input type="range" min={0.05} max={0.95} step={0.05} value={phi} onChange={(e) => setPhi(Number(e.target.value))} />
                <span className="mono-val">φ = {phi.toFixed(2)}</span>
              </label>
            </div>

            <div className="query-bar">
              <span>
                Click any bar: <strong>P(X = {safeK}) = {(bars[safeK]?.p ?? 0).toFixed(4)}</strong>
              </span>
              <span className="query-result">
                E[X] = {(nTrials * phi).toFixed(2)} &nbsp;·&nbsp; Var(X) = {(nTrials * phi * (1 - phi)).toFixed(2)}
              </span>
            </div>
          </div>
        );
      })()}

      {/* TAB 2: NORMAL vs LAPLACE */}
      {tab === 'continuous' && (() => {
        const xMin = -5;
        const xMax = 5;
        const maxY = Math.max(0.6, normalPdf(mu), laplacePdf(mu)) * 1.12;
        const sx = (x: number) => PAD.l + ((x - xMin) / (xMax - xMin)) * (W - PAD.l - PAD.r);
        const sy = (y: number) => H - PAD.b - (y / maxY) * (H - PAD.t - PAD.b);

        const buildCurve = (fn: (x: number) => number) => {
          const pts: string[] = [];
          for (let i = 0; i <= 160; i++) {
            const x = xMin + (i / 160) * (xMax - xMin);
            pts.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(fn(x)).toFixed(1)}`);
          }
          return pts.join(' ');
        };

        // Shaded area under Normal between [boundA, boundB]
        let shadeD = '';
        if (boundB > boundA) {
          const pts: string[] = [`M ${sx(boundA).toFixed(1)} ${sy(0).toFixed(1)}`];
          for (let i = 0; i <= 50; i++) {
            const x = boundA + (i / 50) * (boundB - boundA);
            pts.push(`L ${sx(x).toFixed(1)} ${sy(normalPdf(x)).toFixed(1)}`);
          }
          pts.push(`L ${sx(boundB).toFixed(1)} ${sy(0).toFixed(1)} Z`);
          shadeD = pts.join(' ');
        }

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div className="plot-svg-wrap">
              <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Normal vs Laplace PDF">
                <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="var(--border-strong)" />
                {shadeD && <path d={shadeD} fill="var(--accent)" opacity={0.16} />}
                <path d={buildCurve(normalPdf)} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
                <path d={buildCurve(laplacePdf)} fill="none" stroke="var(--coral)" strokeWidth={2.2} strokeDasharray="5 3" />
                {[-4, -2, 0, 2, 4].map((t) => (
                  <text key={t} x={sx(t)} y={H - 8} textAnchor="middle" fontSize="9.5" fill="var(--text-muted)" fontFamily="var(--font-mono)">
                    {t}
                  </text>
                ))}
              </svg>
            </div>

            <div className="plot-controls">
              <label className="slider-label">
                <span>Mean μ</span>
                <input type="range" min={-2.5} max={2.5} step={0.1} value={mu} onChange={(e) => setMu(Number(e.target.value))} />
                <span className="mono-val">{mu.toFixed(1)}</span>
              </label>
              <label className="slider-label">
                <span style={{ color: 'var(--accent)' }}>Normal σ</span>
                <input type="range" min={0.4} max={2.5} step={0.1} value={sigma} onChange={(e) => setSigma(Number(e.target.value))} />
                <span className="mono-val">σ={sigma.toFixed(1)}</span>
              </label>
              <label className="slider-label">
                <span style={{ color: 'var(--coral)' }}>Laplace γ</span>
                <input type="range" min={0.3} max={2.5} step={0.05} value={gamma} onChange={(e) => setGamma(Number(e.target.value))} />
                <span className="mono-val">γ={gamma.toFixed(2)}</span>
              </label>
              <button className="mini-btn" onClick={() => setGamma(Number((sigma / Math.SQRT2).toFixed(2)))}>
                <RotateCcw size={11} /> Match Variance (2γ² = σ²)
              </button>
            </div>

            <div className="query-bar">
              <div className="query-input-group">
                <span>Interval [a, b] = [</span>
                <input type="number" className="num-input" style={{ width: 52 }} step={0.2} value={boundA} onChange={(e) => setBoundA(Number(e.target.value) || 0)} />
                <span>,</span>
                <input type="number" className="num-input" style={{ width: 52 }} step={0.2} value={boundB} onChange={(e) => setBoundB(Number(e.target.value) || 0)} />
                <span>]</span>
              </div>
              <span className="query-result">
                Normal: {(probNormal * 100).toFixed(1)}% · Laplace: {(probLaplace * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        );
      })()}

      {/* TAB 3: 2D MULTIVARIATE GAUSSIAN */}
      {tab === 'bivariate' && (() => {
        const v11 = sx2d * sx2d;
        const v22 = sy2d * sy2d;
        const v12 = rho * sx2d * sy2d;
        const det = v11 * v22 - v12 * v12;

        // Eigendecomposition of 2x2 covariance for ellipse rotation & semi-axes
        const tr = v11 + v22;
        const disc = Math.sqrt(Math.max(0, (v11 - v22) ** 2 + 4 * v12 * v12));
        const l1 = (tr + disc) / 2;
        const l2 = Math.max(0.01, (tr - disc) / 2);
        const angleRad = 0.5 * Math.atan2(2 * v12, v11 - v22);
        const angleDeg = (-angleRad * 180) / Math.PI; // SVG y-down

        const S2 = 220;
        const scale = 32;

        return (
          <div className="grid-2" style={{ alignItems: 'center' }}>
            <div className="plot-svg-wrap" style={{ maxWidth: 260, margin: '0 auto' }}>
              <svg viewBox={`0 0 ${S2} ${S2}`} width="100%" role="img" aria-label="2D Multivariate Gaussian Contour">
                <line x1={10} y1={S2 / 2} x2={S2 - 10} y2={S2 / 2} stroke="var(--border-strong)" strokeDasharray="3 3" />
                <line x1={S2 / 2} y1={10} x2={S2 / 2} y2={S2 - 10} stroke="var(--border-strong)" strokeDasharray="3 3" />
                {/* 2-sigma and 1-sigma equiprobable ellipses */}
                {[2, 1].map((k) => (
                  <ellipse
                    key={k}
                    cx={S2 / 2}
                    cy={S2 / 2}
                    rx={Math.sqrt(l1) * scale * k}
                    ry={Math.sqrt(l2) * scale * k}
                    transform={`rotate(${angleDeg} ${S2 / 2} ${S2 / 2})`}
                    fill="var(--teal)"
                    fillOpacity={k === 1 ? 0.16 : 0.08}
                    stroke="var(--teal)"
                    strokeWidth={k === 1 ? 2.2 : 1.4}
                    strokeDasharray={k === 2 ? '4 3' : undefined}
                  />
                ))}
                <circle cx={S2 / 2} cy={S2 / 2} r={3.5} fill="var(--amber)" />
              </svg>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div className="plot-controls">
                <label className="slider-label">
                  <span>Correlation ρ</span>
                  <input type="range" min={-0.88} max={0.88} step={0.04} value={rho} onChange={(e) => setRho(Number(e.target.value))} />
                  <span className="mono-val">{rho.toFixed(2)}</span>
                </label>
              </div>
              <div className="plot-controls">
                <label className="slider-label">
                  <span>σₓ</span>
                  <input type="range" min={0.4} max={1.6} step={0.1} value={sx2d} onChange={(e) => setSx2d(Number(e.target.value))} />
                  <span className="mono-val">{sx2d.toFixed(1)}</span>
                </label>
                <label className="slider-label">
                  <span>σᵧ</span>
                  <input type="range" min={0.4} max={1.6} step={0.1} value={sy2d} onChange={(e) => setSy2d(Number(e.target.value))} />
                  <span className="mono-val">{sy2d.toFixed(1)}</span>
                </label>
              </div>
              <div className="algo-box">
                Σ = [[{v11.toFixed(2)}, {v12.toFixed(2)}], [{v12.toFixed(2)}, {v22.toFixed(2)}]]
                <br />
                det(Σ) = <strong>{det.toFixed(3)}</strong> (always &gt; 0 for |ρ| &lt; 1 → PSD/PD)
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
