import { useMemo, useState, type MouseEvent } from 'react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   LAB 7: Bayes' Rule & Law of Total Probability (2.3.1, Ex. 1.7 & 2.24)
   Blue = prior · Green = True Positives / Posterior · Red = False Alarms / Missed
   ══════════════════════════════════════════════════════════════════ */
export function BayesDiagnosticLab() {
  const [prior, setPrior] = useState(0.05);
  const [sens, setSens] = useState(0.9);
  const [spec, setSpec] = useState(0.95);

  const fpr = 1 - spec;
  const fnr = 1 - sens;
  const tp = prior * sens;
  const fn = prior * fnr;
  const fp = (1 - prior) * fpr;
  const tn = (1 - prior) * spec;

  const pPos = tp + fp;
  const pNeg = fn + tn;
  const postPos = pPos > 1e-12 ? tp / pPos : 0;
  const postNeg = pNeg > 1e-12 ? fn / pNeg : 0;

  const nTP = Math.round(tp * 100);
  const nFP = Math.round(fp * 100);
  const nFN = Math.round(fn * 100);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">Interactive · Diagnostic test &amp; base-rate effect</span>
        <div className="gn-btn-row">
          <button type="button" className="gn-link-btn" onClick={() => { setPrior(0.05); setSens(0.9); setSpec(0.95); }}>
            Ex. 1.7c · DATAVID (5%)
          </button>
          <button type="button" className="gn-link-btn" onClick={() => { setPrior(0.001); setSens(0.99); setSpec(0.98); }}>
            Ex. 2.24 · Rare (0.1%)
          </button>
          <button type="button" className="gn-link-btn" onClick={() => { setPrior(1 / 3); setSens(0.4); setSpec(0.8); }}>
            Ex. 1.7a/b · UZH Majors
          </button>
        </div>
      </div>

      <div className="gn-plots-grid" style={{ alignItems: 'center', gap: '1.4rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          <div className="gn-controls-quiet">
            <label className="gn-slider-row" style={{ gridTemplateColumns: '115px 1fr 50px' }}>
              <span className="gn-blue">Prior P(D)</span>
              <input type="range" min={0.001} max={0.6} step={0.001} value={prior} onChange={(e) => setPrior(Number(e.target.value))} />
              <span className="gn-slider-val">{(prior * 100).toFixed(1)}%</span>
            </label>
            <label className="gn-slider-row" style={{ gridTemplateColumns: '115px 1fr 50px' }}>
              <span>Sens. P(+|D)</span>
              <input type="range" min={0.1} max={0.99} step={0.01} value={sens} onChange={(e) => setSens(Number(e.target.value))} />
              <span className="gn-slider-val">{(sens * 100).toFixed(0)}%</span>
            </label>
            <label className="gn-slider-row" style={{ gridTemplateColumns: '115px 1fr 50px' }}>
              <span>Spec. P(−|Dᶜ)</span>
              <input type="range" min={0.5} max={0.99} step={0.01} value={spec} onChange={(e) => setSpec(Number(e.target.value))} />
              <span className="gn-slider-val">{(spec * 100).toFixed(0)}%</span>
            </label>
          </div>

          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Among all positive tests ({(pPos * 100).toFixed(2)}% of population):
          </div>
          <div
            style={{
              display: 'flex',
              height: 18,
              borderRadius: 6,
              overflow: 'hidden',
              border: '1px solid var(--gn-rule)',
              background: 'var(--bg-subtle)',
            }}
          >
            <div style={{ width: `${postPos * 100}%`, background: 'var(--gn-green)', transition: 'width 0.2s' }} />
            <div style={{ width: `${(1 - postPos) * 100}%`, background: 'var(--gn-red)', transition: 'width 0.2s' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 600 }}>
            <span className="gn-green">True pos P(D|+): {(postPos * 100).toFixed(2)}%</span>
            <span className="gn-red">False alarm: {((1 - postPos) * 100).toFixed(2)}%</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div className="gn-plot-frame" style={{ padding: '0.5rem' }}>
            <svg viewBox="0 0 220 96" style={{ cursor: 'default' }} role="img" aria-label="100-person Bayes grid">
              {Array.from({ length: 100 }, (_, i) => {
                const col = i % 20;
                const row = Math.floor(i / 20);
                let fill = 'var(--gn-rule)';
                if (i < nTP) fill = 'var(--gn-green)';
                else if (i < nTP + nFN) fill = 'var(--gn-blue)';
                else if (i < nTP + nFN + nFP) fill = 'var(--gn-red)';
                return <circle key={i} cx={8 + col * 10.7} cy={10 + row * 18} r={3.8} fill={fill} />;
              })}
            </svg>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              <span><strong className="gn-green">●</strong> TP</span>
              <span><strong className="gn-red">●</strong> FP</span>
              <span><strong className="gn-blue">●</strong> FN</span>
              <span><strong>●</strong> TN</span>
            </div>
          </div>

          <div className="gn-readout">
            <div>
              P(+) = P(+|D)P(D) + P(+|Dᶜ)P(Dᶜ) = <strong>{pPos.toFixed(5)}</strong>
            </div>
            <div className="gn-green">
              <strong>P(D | +)</strong> = {tp.toFixed(5)} / {pPos.toFixed(5)} = <strong>{(postPos * 100).toFixed(2)}%</strong>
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
    label: 'Positive',
    note: 'As X grows, Y grows → Cov(X,Y) > 0.',
    pts: [
      [-2.1, -1.7], [-1.5, -1.2], [-0.9, -0.4], [-0.3, -0.5], [0.2, 0.4],
      [0.8, 0.5], [1.3, 1.3], [1.8, 1.4], [2.2, 2.0], [-1.1, -1.1],
    ],
  },
  neg: {
    label: 'Negative',
    note: 'As X grows, Y shrinks → Cov(X,Y) < 0.',
    pts: [
      [-2.0, 1.9], [-1.4, 1.2], [-0.8, 0.9], [-0.2, 0.1], [0.4, -0.2],
      [0.9, -0.8], [1.5, -1.1], [2.0, -1.8], [-1.0, 1.3], [1.1, -1.2],
    ],
  },
  parabola: {
    label: 'Dependent, corr = 0!',
    note: 'Exam trap (Fig. 2.8): Y = X²/2 − 1 is completely dependent on X, yet Pearson correlation is 0.',
    pts: [
      [-2.2, 1.42], [-1.8, 0.62], [-1.4, -0.02], [-1.0, -0.5], [-0.5, -0.88],
      [0.0, -1.0], [0.5, -0.88], [1.0, -0.5], [1.4, -0.02], [1.8, 0.62], [2.2, 1.42],
    ],
  },
  indep: {
    label: 'Independent',
    note: 'Scattered uniformly → corr ≈ 0 and independent.',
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
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">Interactive · Covariance, correlation &amp; standardisation</span>
        <span className="gn-green" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.86rem', fontWeight: 700 }}>
          corr(X, Y) = {stats.corr.toFixed(2)}
        </span>
      </div>

      <div className="gn-btn-row">
        {Object.entries(CORR_PRESETS).map(([k, p]) => (
          <button
            key={k}
            type="button"
            className={`gn-link-btn ${preset === k ? 'active' : ''}`}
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
          type="button"
          className={`gn-link-btn ${standardised ? 'active' : ''}`}
          onClick={() => setStandardised((s) => !s)}
        >
          {standardised ? 'Standardised (μ=0, σ²=1)' : 'Standardise (x−μ)/σ'}
        </button>
      </div>

      <div className="gn-plots-grid" style={{ alignItems: 'center', gap: '1.4rem' }}>
        <div className="gn-plot-frame" style={{ maxWidth: 260, width: '100%', margin: '0 auto' }}>
          <svg viewBox={`0 0 ${S} ${S}`} onClick={handleClick} role="img" aria-label="Correlation scatter plot">
            <line x1={12} y1={sy(0)} x2={S - 12} y2={sy(0)} stroke="var(--border-strong)" strokeDasharray="3 3" />
            <line x1={sx(0)} y1={12} x2={sx(0)} y2={S - 12} stroke="var(--border-strong)" strokeDasharray="3 3" />
            <circle
              cx={sx(standardised ? 0 : stats.mx)}
              cy={sy(standardised ? 0 : stats.my)}
              r={6}
              fill="none"
              stroke="var(--gn-green)"
              strokeWidth={1.8}
            />
            {displayPts.map(([x, y], i) => (
              <circle key={i} cx={sx(x)} cy={sy(y)} r={4.4} fill="var(--gn-blue)" stroke="var(--surface)" strokeWidth={1.5} />
            ))}
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div className="gn-readout">
            <div>
              Mean (x̄, ȳ) = ({(standardised ? 0 : stats.mx).toFixed(2)}, {(standardised ? 0 : stats.my).toFixed(2)})
            </div>
            <div>
              Var(X) = {(standardised ? 1 : stats.vx).toFixed(2)} &nbsp;·&nbsp; Var(Y) = {(standardised ? 1 : stats.vy).toFixed(2)}
            </div>
            <div>
              Cov(X, Y) = {(standardised ? stats.corr : stats.cov).toFixed(2)}
            </div>
            <div className="gn-green">
              <strong>corr(X, Y) = {stats.corr.toFixed(3)}</strong> (unit-free)
            </div>
          </div>
          <p className="gn-note" style={{ fontSize: '0.86rem' }}>
            {CORR_PRESETS[preset]?.note} Click the plot to add or remove blue points.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 9: Key Distributions (Binomial, Normal vs Laplace, 2D Gaussian)
   Green = Normal / 2D Gaussian · Red = Laplace (fatter tails) · Blue = interval area / bars
   ══════════════════════════════════════════════════════════════════ */
function binomCoeff(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 1; i <= Math.min(k, n - k); i++) res = (res * (n - i + 1)) / i;
  return res;
}

export function DistributionsExplorerLab() {
  const [tab, setTab] = useState<'continuous' | 'binomial' | 'bivariate'>('continuous');

  const [nTrials, setNTrials] = useState(10);
  const [phi, setPhi] = useState(0.5);
  const [queryK, setQueryK] = useState(5);

  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(1.0);
  const [gamma, setGamma] = useState(0.71);
  const [boundA, setBoundA] = useState(-1.0);
  const [boundB, setBoundB] = useState(1.0);

  const [rho, setRho] = useState(0.65);
  const [sx2d, setSx2d] = useState(1.2);
  const [sy2d, setSy2d] = useState(0.9);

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
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">Interactive · Distributions explorer</span>
        <div className="gn-btn-row">
          <button type="button" className={`gn-link-btn ${tab === 'continuous' ? 'active' : ''}`} onClick={() => setTab('continuous')}>
            Normal vs. Laplace
          </button>
          <button type="button" className={`gn-link-btn ${tab === 'binomial' ? 'active' : ''}`} onClick={() => setTab('binomial')}>
            Bernoulli / Binomial
          </button>
          <button type="button" className={`gn-link-btn ${tab === 'bivariate' ? 'active' : ''}`} onClick={() => setTab('bivariate')}>
            2D Gaussian
          </button>
        </div>
      </div>

      {tab === 'continuous' && (() => {
        const xMin = -5;
        const xMax = 5;
        const maxY = Math.max(0.6, normalPdf(mu), laplacePdf(mu)) * 1.12;
        const sx = (x: number) => PAD.l + ((x - xMin) / (xMax - xMin)) * (W - PAD.l - PAD.r);
        const sy = (y: number) => H - PAD.b - (y / maxY) * (H - PAD.t - PAD.b);

        const buildCurve = (fn: (x: number) => number) =>
          Array.from({ length: 161 }, (_, i) => {
            const x = xMin + (i / 160) * (xMax - xMin);
            return `${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(fn(x)).toFixed(1)}`;
          }).join(' ');

        let shadeD = '';
        if (boundB > boundA) {
          const pts = [`M ${sx(boundA).toFixed(1)} ${sy(0).toFixed(1)}`];
          for (let i = 0; i <= 50; i++) {
            const x = boundA + (i / 50) * (boundB - boundA);
            pts.push(`L ${sx(x).toFixed(1)} ${sy(normalPdf(x)).toFixed(1)}`);
          }
          pts.push(`L ${sx(boundB).toFixed(1)} ${sy(0).toFixed(1)} Z`);
          shadeD = pts.join(' ');
        }

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div className="gn-plot-frame">
              <svg viewBox={`0 0 ${W} ${H}`} style={{ cursor: 'default' }} role="img" aria-label="Normal vs Laplace PDF">
                <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="var(--border-strong)" />
                {shadeD && <path d={shadeD} fill="var(--gn-blue)" opacity={0.14} />}
                <path d={buildCurve(normalPdf)} fill="none" stroke="var(--gn-green)" strokeWidth={2.5} />
                <path d={buildCurve(laplacePdf)} fill="none" stroke="var(--gn-red)" strokeWidth={2.2} strokeDasharray="5 3" />
                {[-4, -2, 0, 2, 4].map((t) => (
                  <text key={t} x={sx(t)} y={H - 8} textAnchor="middle" fontSize="9.5" fill="var(--text-muted)" fontFamily="var(--font-mono)">
                    {t}
                  </text>
                ))}
              </svg>
            </div>

            <div className="gn-controls-quiet">
              <label className="gn-slider-row">
                <span>Mean μ</span>
                <input type="range" min={-2.5} max={2.5} step={0.1} value={mu} onChange={(e) => setMu(Number(e.target.value))} />
                <span className="gn-slider-val">{mu.toFixed(1)}</span>
              </label>
              <label className="gn-slider-row">
                <span className="gn-green">Normal σ</span>
                <input type="range" min={0.4} max={2.5} step={0.1} value={sigma} onChange={(e) => setSigma(Number(e.target.value))} />
                <span className="gn-slider-val">{sigma.toFixed(1)}</span>
              </label>
              <label className="gn-slider-row">
                <span className="gn-red">Laplace γ</span>
                <input type="range" min={0.3} max={2.5} step={0.05} value={gamma} onChange={(e) => setGamma(Number(e.target.value))} />
                <span className="gn-slider-val">{gamma.toFixed(2)}</span>
              </label>
              <div className="gn-action-row">
                <div className="gn-inline-inputs" style={{ fontSize: '0.8rem' }}>
                  <span>P(</span>
                  <input type="number" className="gn-num" style={{ width: 50 }} step={0.2} value={boundA} onChange={(e) => setBoundA(Number(e.target.value) || 0)} />
                  <span>≤ X ≤</span>
                  <input type="number" className="gn-num" style={{ width: 50 }} step={0.2} value={boundB} onChange={(e) => setBoundB(Number(e.target.value) || 0)} />
                  <span>):</span>
                  <strong className="gn-green">Normal {(probNormal * 100).toFixed(1)}%</strong>
                  <span>·</span>
                  <strong className="gn-red">Laplace {(probLaplace * 100).toFixed(1)}%</strong>
                </div>
                <button type="button" className="gn-link-btn" onClick={() => setGamma(Number((sigma / Math.SQRT2).toFixed(2)))}>
                  Match variance (2γ² = σ²)
                </button>
              </div>
            </div>
          </div>
        );
      })()}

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
            <div className="gn-plot-frame">
              <svg viewBox={`0 0 ${W} ${H}`} style={{ cursor: 'pointer' }} role="img" aria-label="Binomial PMF">
                <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="var(--border-strong)" />
                {bars.map((b) => {
                  const x = PAD.l + b.k * barW + barW * 0.15;
                  const y = sy(b.p);
                  const isSel = b.k === safeK;
                  return (
                    <g key={b.k} onClick={() => setQueryK(b.k)}>
                      <rect
                        x={x}
                        y={y}
                        width={Math.max(4, barW * 0.7)}
                        height={H - PAD.b - y}
                        rx={3}
                        fill={isSel ? 'var(--gn-green)' : 'var(--gn-blue)'}
                        opacity={isSel ? 1 : 0.72}
                      />
                      {(nTrials <= 12 || b.k % 2 === 0) && (
                        <text x={x + barW * 0.35} y={H - 8} textAnchor="middle" fontSize="9" fill="var(--text-muted)" fontFamily="var(--font-mono)">
                          {b.k}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="gn-controls-quiet">
              <label className="gn-slider-row">
                <span>Trials n</span>
                <input type="range" min={1} max={20} step={1} value={nTrials} onChange={(e) => setNTrials(Number(e.target.value))} />
                <span className="gn-slider-val">{nTrials}{nTrials === 1 ? ' (Bern)' : ''}</span>
              </label>
              <label className="gn-slider-row">
                <span>Prob. φ</span>
                <input type="range" min={0.05} max={0.95} step={0.05} value={phi} onChange={(e) => setPhi(Number(e.target.value))} />
                <span className="gn-slider-val">{phi.toFixed(2)}</span>
              </label>
            </div>

            <div className="gn-readout">
              Click any bar: <strong className="gn-green">P(X = {safeK}) = {(bars[safeK]?.p ?? 0).toFixed(4)}</strong>
              {' · '}
              E[X] = <strong>{(nTrials * phi).toFixed(2)}</strong>
              {' · '}
              Var(X) = <strong>{(nTrials * phi * (1 - phi)).toFixed(2)}</strong>
            </div>
          </div>
        );
      })()}

      {tab === 'bivariate' && (() => {
        const v11 = sx2d * sx2d;
        const v22 = sy2d * sy2d;
        const v12 = rho * sx2d * sy2d;
        const det = v11 * v22 - v12 * v12;
        const tr = v11 + v22;
        const disc = Math.sqrt(Math.max(0, (v11 - v22) ** 2 + 4 * v12 * v12));
        const l1 = (tr + disc) / 2;
        const l2 = Math.max(0.01, (tr - disc) / 2);
        const angleDeg = (-0.5 * Math.atan2(2 * v12, v11 - v22) * 180) / Math.PI;
        const S2 = 220;
        const scale = 32;

        return (
          <div className="gn-plots-grid" style={{ alignItems: 'center', gap: '1.4rem' }}>
            <div className="gn-plot-frame" style={{ maxWidth: 245, width: '100%', margin: '0 auto' }}>
              <svg viewBox={`0 0 ${S2} ${S2}`} style={{ cursor: 'default' }} role="img" aria-label="2D Gaussian contour">
                <line x1={10} y1={S2 / 2} x2={S2 - 10} y2={S2 / 2} stroke="var(--gn-rule)" />
                <line x1={S2 / 2} y1={10} x2={S2 / 2} y2={S2 - 10} stroke="var(--gn-rule)" />
                {[2, 1].map((k) => (
                  <ellipse
                    key={k}
                    cx={S2 / 2}
                    cy={S2 / 2}
                    rx={Math.sqrt(l1) * scale * k}
                    ry={Math.sqrt(l2) * scale * k}
                    transform={`rotate(${angleDeg} ${S2 / 2} ${S2 / 2})`}
                    fill="var(--gn-green)"
                    fillOpacity={k === 1 ? 0.14 : 0.06}
                    stroke="var(--gn-green)"
                    strokeWidth={k === 1 ? 2.3 : 1.4}
                    strokeDasharray={k === 2 ? '4 3' : undefined}
                  />
                ))}
                <circle cx={S2 / 2} cy={S2 / 2} r={3.5} fill="var(--gn-blue)" />
              </svg>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div className="gn-controls-quiet">
                <label className="gn-slider-row">
                  <span>Corr. ρ</span>
                  <input type="range" min={-0.88} max={0.88} step={0.04} value={rho} onChange={(e) => setRho(Number(e.target.value))} />
                  <span className="gn-slider-val">{rho.toFixed(2)}</span>
                </label>
                <label className="gn-slider-row">
                  <span>Spread σₓ</span>
                  <input type="range" min={0.4} max={1.6} step={0.1} value={sx2d} onChange={(e) => setSx2d(Number(e.target.value))} />
                  <span className="gn-slider-val">{sx2d.toFixed(1)}</span>
                </label>
                <label className="gn-slider-row">
                  <span>Spread σᵧ</span>
                  <input type="range" min={0.4} max={1.6} step={0.1} value={sy2d} onChange={(e) => setSy2d(Number(e.target.value))} />
                  <span className="gn-slider-val">{sy2d.toFixed(1)}</span>
                </label>
              </div>
              <div className="gn-readout">
                Σ = [[{v11.toFixed(2)}, {v12.toFixed(2)}], [{v12.toFixed(2)}, {v22.toFixed(2)}]]
                <br />
                det(Σ) = <strong className="gn-green">{det.toFixed(3)}</strong> (&gt; 0 → PSD/PD)
              </div>
            </div>
          </div>
        );
      })()}

      <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
        <MathFormula tex="\text{Normal: } \mathcal{N}(\mu,\sigma^2)\;\text{uses }(x-\mu)^2 \quad\text{vs.}\quad \text{Laplace: } \operatorname{Lap}(\mu,\gamma)\;\text{uses }|x-\mu|\;\text{(fatter tails)}" />
      </div>
    </div>
  );
}
