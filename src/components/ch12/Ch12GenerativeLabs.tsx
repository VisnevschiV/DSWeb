import { useMemo, useState } from 'react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   LAB 1 (Slides 13–18): Naïve Bayes — Missing Data + Parameter Explosion
   ══════════════════════════════════════════════════════════════════ */
function gaussPdf(x: number, mu: number, sigma: number): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (Math.sqrt(2 * Math.PI) * sigma);
}

export function NaiveBayesMissingAndParamsLab() {
  const [tab, setTab] = useState<'missing' | 'params'>('missing');

  // Missing-data & mixed-feature voter prediction (inspired by Slides 5, 15, 17, 18)
  const [voted, setVoted] = useState<'Y' | 'N' | '?'>('?');
  const [income, setIncome] = useState<number>(100);
  const [stateCode, setStateCode] = useState<'NY' | 'CA' | '?'>('NY');

  // Class priors π_c (Deenice 0.50, Jayquelin 0.35, A-Aron 0.15)
  // Binary P(Voted=Y | c): Deenice 103/(103+54)=0.656 (Slide 18 exact!), Jayquelin 0.55, A-Aron 0.30
  // Continuous Income (k$) ~ N(mu, sigma^2): Deenice N(115, 45^2), Jayquelin N(95, 50^2), A-Aron N(45, 25^2)
  // Categorical State P(NY|c): Deenice 0.35, Jayquelin 0.55, A-Aron 0.25; P(CA|c): 0.45, 0.30, 0.35
  const classes = [
    { name: 'Deenice', pi: 0.5, pY: 103 / 157, muInc: 115, sdInc: 45, pNY: 0.35, pCA: 0.45, color: 'var(--gn-blue)' },
    { name: 'Jayquelin', pi: 0.35, pY: 0.55, muInc: 95, sdInc: 50, pNY: 0.55, pCA: 0.3, color: 'var(--gn-green)' },
    { name: 'A-Aron', pi: 0.15, pY: 0.3, muInc: 45, sdInc: 25, pNY: 0.25, pCA: 0.35, color: 'var(--gn-red)' },
  ];

  const scores = classes.map((c) => {
    const fVoted = voted === '?' ? 1 : voted === 'Y' ? c.pY : 1 - c.pY;
    const fInc = gaussPdf(income, c.muInc, c.sdInc);
    const fState = stateCode === '?' ? 1 : stateCode === 'NY' ? c.pNY : c.pCA;
    const joint = c.pi * fVoted * fInc * fState;
    return { ...c, fVoted, fInc, fState, joint };
  });
  const totalJoint = scores.reduce((s, r) => s + r.joint, 0) || 1e-12;
  const posteriors = scores.map((r) => ({ ...r, post: r.joint / totalJoint }));
  const winner = posteriors.reduce((best, cur) => (cur.post > best.post ? cur : best), posteriors[0]);

  // Parameter explosion (Slide 16): C * D vs C * 2^D
  const [dimD, setDimD] = useState<number>(10);
  const [numC, setNumC] = useState<number>(3);
  const nbParams = numC * dimD;
  const fullParams = numC * Math.pow(2, dimD);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · {tab === 'missing' ? 'Mixed Features & Missing Data in Naïve Bayes (Slides 15, 17–18)' : 'Curse of Dimensionality: C·D vs. C·2ᴰ Parameters (Slide 16)'}
        </span>
        <div className="gn-btn-row">
          <button type="button" className={`gn-link-btn ${tab === 'missing' ? 'active' : ''}`} onClick={() => setTab('missing')}>
            1. Missing Data &amp; Mixed Features
          </button>
          <button type="button" className={`gn-link-btn ${tab === 'params' ? 'active' : ''}`} onClick={() => setTab('params')}>
            2. Parameter Count (C·D vs C·2ᴰ)
          </button>
        </div>
      </div>

      {tab === 'missing' ? (
        <>
          <p className="gn-note" style={{ margin: 0, fontSize: '0.84rem' }}>
            Test voter <MathFormula tex="\mathbf{x}_{\text{new}} = (\text{Voted?},\; \text{Income},\; \text{State})" />.
            Switch any feature to <strong>? (Missing)</strong> — Naïve Bayes simply omits that factor from the product{' '}
            <MathFormula tex="\prod_j p(x_j \mid y=c)" /> without throwing away the row!
          </p>
          <div className="gn-btn-row" style={{ gap: '0.55rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Voted?</span>
            {(['Y', 'N', '?'] as const).map((v) => (
              <button key={v} type="button" className={`gn-link-btn ${voted === v ? 'active' : ''}`} onClick={() => setVoted(v)}>
                {v === '?' ? '? Missing' : v}
              </button>
            ))}
            <span style={{ fontSize: '0.8rem', fontWeight: 700, marginLeft: '0.4rem' }}>State:</span>
            {(['NY', 'CA', '?'] as const).map((s) => (
              <button key={s} type="button" className={`gn-link-btn ${stateCode === s ? 'active' : ''}`} onClick={() => setStateCode(s)}>
                {s === '?' ? '? Missing' : s}
              </button>
            ))}
            <button
              type="button"
              className="gn-link-btn"
              onClick={() => {
                setVoted('?');
                setIncome(100);
                setStateCode('NY');
              }}
            >
              Reset (?, 100K, NY)
            </button>
          </div>

          <div className="gn-controls-quiet">
            <label className="gn-slider-row">
              <span>Income (k$)</span>
              <input type="range" min={20} max={220} step={5} value={income} onChange={(e) => setIncome(Number(e.target.value))} />
              <span className="gn-slider-val">{income}K</span>
            </label>
          </div>

          {/* Probability Bars */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {posteriors.map((r) => (
              <div key={r.name} style={{ display: 'grid', gridTemplateColumns: '85px 1fr 64px', gap: '0.55rem', alignItems: 'center', fontSize: '0.83rem' }}>
                <strong style={{ color: r.color }}>{r.name}</strong>
                <div style={{ height: 14, borderRadius: 99, background: 'var(--bg-subtle)', overflow: 'hidden' }}>
                  <div style={{ width: `${(r.post * 100).toFixed(1)}%`, height: '100%', background: r.color, transition: 'width 0.2s' }} />
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, textAlign: 'right' }}>
                  {(r.post * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>

          <div className="gn-readout" style={{ fontSize: '0.82rem', lineHeight: 1.6 }}>
            <strong>Predicted class:</strong> <strong style={{ color: winner.color }}>{winner.name}</strong> ({(winner.post * 100).toFixed(1)}%).{' '}
            {voted === '?' && (
              <span>
                Feature 1 (<code>Voted?</code>) is missing → skipped cleanly (<MathFormula tex="\prod_{j=2}^3" />, Slide 17)!
              </span>
            )}
            <br />
            <span style={{ color: 'var(--text-muted)' }}>
              Training with missing data (Slide 18): Deenice had 103 Yes, 54 No, 25 missing → ignore the 25 missing and estimate{' '}
              <strong>θ = 103 / (103 + 54) ≈ 0.656</strong>.
            </span>
          </div>
        </>
      ) : (
        <>
          <div className="gn-controls-quiet">
            <label className="gn-slider-row">
              <span>Binary features D</span>
              <input type="range" min={2} max={20} step={1} value={dimD} onChange={(e) => setDimD(Number(e.target.value))} />
              <span className="gn-slider-val">D = {dimD}</span>
            </label>
            <label className="gn-slider-row">
              <span>Classes C</span>
              <input type="range" min={2} max={6} step={1} value={numC} onChange={(e) => setNumC(Number(e.target.value))} />
              <span className="gn-slider-val">C = {numC}</span>
            </label>
          </div>
          <div className="gn-readout" style={{ lineHeight: 1.75 }}>
            <div>
              <strong className="gn-green">With Naïve Bayes (conditional independence):</strong>{' '}
              C · D = {numC} × {dimD} = <strong className="gn-green">{nbParams.toLocaleString()} parameters</strong>
            </div>
            <div>
              <strong className="gn-red">Without independence (full joint table):</strong>{' '}
              C · 2ᴰ = {numC} × 2^{dimD} = <strong className="gn-red">{fullParams.toLocaleString()} parameters!</strong>
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Ratio: <strong>{(fullParams / nbParams).toLocaleString(undefined, { maximumFractionDigits: 0 })}× fewer parameters</strong> — that is how the “naïve” assumption breaks the curse of dimensionality and prevents overfitting (Slide 16)!
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 2 (Slides 19–26, 28, 31): Exact 2D QDA vs. LDA vs. Gaussian NB
   Computes exact 2D Gaussian log-posteriors on a real grid!
   ══════════════════════════════════════════════════════════════════ */
interface Cov2 {
  a: number; // s11
  b: number; // s12
  d: number; // s22
}

function logGaussian2D(x: number, y: number, mx: number, my: number, cov: Cov2): number {
  const det = cov.a * cov.d - cov.b * cov.b;
  if (det <= 1e-9) return -1e9;
  const dx = x - mx;
  const dy = y - my;
  const quad = (cov.d * dx * dx - 2 * cov.b * dx * dy + cov.a * dy * dy) / det;
  return -0.5 * Math.log(det) - 0.5 * quad;
}

export function QdaVsLdaInteractiveLab() {
  const [model, setModel] = useState<'qda' | 'lda' | 'gnb'>('qda');
  const [prior1, setPrior1] = useState<number>(0.5);
  const [c1Tilt, setC1Tilt] = useState<number>(0.65); // correlation / tilt of Class 1
  const [c1Stretch, setC1Stretch] = useState<number>(1.8);

  const m0: [number, number] = [-1.4, -0.4];
  const m1: [number, number] = [1.4, 0.5];

  const rawCov0: Cov2 = { a: 1.0, b: -0.25, d: 0.7 };
  const rawCov1: Cov2 = { a: 0.55, b: c1Tilt * 0.7, d: c1Stretch };

  const cov0: Cov2 =
    model === 'qda'
      ? rawCov0
      : model === 'lda'
        ? { a: (rawCov0.a + rawCov1.a) / 2, b: (rawCov0.b + rawCov1.b) / 2, d: (rawCov0.d + rawCov1.d) / 2 }
        : { a: rawCov0.a, b: 0, d: rawCov0.d };

  const cov1: Cov2 =
    model === 'qda'
      ? rawCov1
      : model === 'lda'
        ? cov0
        : { a: rawCov1.a, b: 0, d: rawCov1.d };

  // Compute exact decision grid (44 x 30) to render true shaded class regions + boundary!
  const W = 440;
  const H = 240;
  const cols = 44;
  const rows = 24;
  const xMin = -4.2;
  const xMax = 4.2;
  const yMin = -3.0;
  const yMax = 3.0;
  const cellW = W / cols;
  const cellH = H / rows;

  const cells = useMemo(() => {
    const out: { r: number; c: number; cls: 0 | 1; boundary: boolean }[] = [];
    const lp0 = Math.log(Math.max(1e-6, 1 - prior1));
    const lp1 = Math.log(Math.max(1e-6, prior1));
    for (let r = 0; r < rows; r++) {
      const y = yMax - ((r + 0.5) / rows) * (yMax - yMin);
      for (let c = 0; c < cols; c++) {
        const x = xMin + ((c + 0.5) / cols) * (xMax - xMin);
        const s0 = lp0 + logGaussian2D(x, y, m0[0], m0[1], cov0);
        const s1 = lp1 + logGaussian2D(x, y, m1[0], m1[1], cov1);
        const diff = Math.abs(s1 - s0);
        out.push({ r, c, cls: s1 >= s0 ? 1 : 0, boundary: diff < 0.22 });
      }
    }
    return out;
  }, [prior1, cov0.a, cov0.b, cov0.d, cov1.a, cov1.b, cov1.d]);

  const sx = (x: number) => ((x - xMin) / (xMax - xMin)) * W;
  const sy = (y: number) => ((yMax - y) / (yMax - yMin)) * H;

  const paramFormula =
    model === 'qda'
      ? 'QDA: separate full Σ_c → ~ C·D² parameters (most flexible, curved quadratic boundary!)'
      : model === 'lda'
        ? 'LDA: shared Σ₁ = Σ₂ = Σ → ~ D² + C·D parameters (quadratic term cancels ⇒ LINEAR boundary!)'
        : 'Gaussian NB: diagonal Σ_c (off-diagonals = 0) → 2·C·D parameters (can still curve if variances differ!)';

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Exact 2D Decision Regions: QDA vs. LDA vs. Gaussian Naïve Bayes (Slides 21–26, 31)
        </span>
        <div className="gn-btn-row">
          <button type="button" className={`gn-link-btn ${model === 'qda' ? 'active' : ''}`} onClick={() => setModel('qda')}>
            QDA (separate Σ_c)
          </button>
          <button type="button" className={`gn-link-btn ${model === 'lda' ? 'active' : ''}`} onClick={() => setModel('lda')}>
            LDA (shared Σ)
          </button>
          <button type="button" className={`gn-link-btn ${model === 'gnb' ? 'active' : ''}`} onClick={() => setModel('gnb')}>
            Gaussian NB (diagonal Σ_c)
          </button>
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => {
              setModel('qda');
              setPrior1(0.5);
              setC1Tilt(0.65);
              setC1Stretch(1.8);
            }}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="gn-plot-frame" style={{ padding: '0.35rem' }}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Exact QDA, LDA, and Gaussian Naive Bayes 2D decision boundary">
          {cells.map((cell) => (
            <rect
              key={`${cell.r}-${cell.c}`}
              x={cell.c * cellW}
              y={cell.r * cellH}
              width={cellW + 0.5}
              height={cellH + 0.5}
              fill={
                cell.boundary
                  ? 'var(--gn-green)'
                  : cell.cls === 0
                    ? 'var(--gn-blue)'
                    : 'var(--gn-red)'
              }
              fillOpacity={cell.boundary ? 0.65 : 0.14}
            />
          ))}

          {/* Class 0 mean */}
          <circle cx={sx(m0[0])} cy={sy(m0[1])} r={6} fill="var(--gn-blue)" stroke="var(--surface)" strokeWidth={2} />
          <text x={sx(m0[0])} y={sy(m0[1]) - 10} textAnchor="middle" fontSize="10" fontWeight={700} fill="var(--gn-blue)">
            Class 0 (μ₀)
          </text>

          {/* Class 1 mean */}
          <circle cx={sx(m1[0])} cy={sy(m1[1])} r={6} fill="var(--gn-red)" stroke="var(--surface)" strokeWidth={2} />
          <text x={sx(m1[0])} y={sy(m1[1]) - 10} textAnchor="middle" fontSize="10" fontWeight={700} fill="var(--gn-red)">
            Class 1 (μ₁)
          </text>
        </svg>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Prior π₁</span>
          <input type="range" min={0.1} max={0.9} step={0.05} value={prior1} onChange={(e) => setPrior1(Number(e.target.value))} />
          <span className="gn-slider-val">π₁ = {prior1.toFixed(2)}</span>
        </label>
        <label className="gn-slider-row">
          <span>Class 1 variance</span>
          <input type="range" min={0.5} max={2.8} step={0.1} value={c1Stretch} onChange={(e) => setC1Stretch(Number(e.target.value))} />
          <span className="gn-slider-val">σ²_y = {c1Stretch.toFixed(1)}</span>
        </label>
        <label className="gn-slider-row">
          <span>Class 1 corr tilt</span>
          <input type="range" min={-0.8} max={0.85} step={0.05} value={c1Tilt} onChange={(e) => setC1Tilt(Number(e.target.value))} />
          <span className="gn-slider-val">ρ = {c1Tilt.toFixed(2)}</span>
        </label>
      </div>

      <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem' }}>
        <strong className="gn-green">Green strip = decision boundary p(y=0|x) = p(y=1|x).</strong> {paramFormula}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 3 (Slides 27, 29–30): Softmax (Translation vs Scale) & Sigmoid
   ══════════════════════════════════════════════════════════════════ */
export function SoftmaxAndSigmoidLab() {
  const [shift, setShift] = useState<number>(0);
  const [scale, setScale] = useState<number>(1);

  const base = [1, 2, 3];
  const z = base.map((v) => v * scale + shift);
  const maxZ = Math.max(...z);
  const exps = z.map((v) => Math.exp(v - maxZ));
  const sumExp = exps.reduce((a, b) => a + b, 0);
  const probs = exps.map((e) => e / sumExp);

  // Sigmoid curve plot (Slide 29–30)
  const W = 250;
  const H = 155;
  const sx = (t: number) => 28 + ((t + 5) / 10) * (W - 42);
  const sy = (y: number) => 14 + (1 - y) * (H - 36);
  const sigNegD = Array.from({ length: 40 }, (_, i) => {
    const t = -5 + (5 * i) / 39;
    return `${i === 0 ? 'M' : 'L'} ${sx(t).toFixed(1)} ${sy(1 / (1 + Math.exp(-t))).toFixed(1)}`;
  }).join(' ');
  const sigPosD = Array.from({ length: 40 }, (_, i) => {
    const t = (5 * i) / 39;
    return `${i === 0 ? 'M' : 'L'} ${sx(t).toFixed(1)} ${sy(1 / (1 + Math.exp(-t))).toFixed(1)}`;
  }).join(' ');

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Softmax Translation vs. Scale Invariance (Slide 27) &amp; Two-Class Sigmoid (Slides 29–30)
        </span>
        <div className="gn-btn-row">
          <button type="button" className="gn-link-btn" onClick={() => { setScale(1); setShift(0); }}>
            Slide 27: [1, 2, 3]
          </button>
          <button type="button" className="gn-link-btn" onClick={() => { setScale(10); setShift(0); }}>
            Slide 27: [10, 20, 30]
          </button>
          <button type="button" className="gn-link-btn" onClick={() => { setScale(0.2); setShift(0); }}>
            Flat [0.2, 0.4, 0.6]
          </button>
        </div>
      </div>

      <div className="gn-plots-grid" style={{ gap: '1rem', alignItems: 'center' }}>
        {/* Left: Softmax interactive bars */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>
            z = [{z.map((v) => v.toFixed(1)).join(', ')}] → softmax(z):
          </div>
          {probs.map((p, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '48px 1fr 64px', gap: '0.45rem', alignItems: 'center', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
              <span>z_{i + 1}={z[i].toFixed(1)}</span>
              <div style={{ height: 14, borderRadius: 99, background: 'var(--bg-subtle)', overflow: 'hidden' }}>
                <div style={{ width: `${(p * 100).toFixed(1)}%`, height: '100%', background: i === 2 ? 'var(--gn-green)' : 'var(--gn-blue)' }} />
              </div>
              <strong style={{ textAlign: 'right' }}>{p < 0.0001 ? p.toExponential(1) : p.toFixed(3)}</strong>
            </div>
          ))}
          <div className="gn-controls-quiet">
            <label className="gn-slider-row">
              <span>Add shift +c</span>
              <input type="range" min={-20} max={20} step={1} value={shift} onChange={(e) => setShift(Number(e.target.value))} />
              <span className="gn-slider-val">c = {shift >= 0 ? `+${shift}` : shift}</span>
            </label>
            <label className="gn-slider-row">
              <span>Scale ×s</span>
              <input type="range" min={0.2} max={10} step={0.2} value={scale} onChange={(e) => setScale(Number(e.target.value))} />
              <span className="gn-slider-val">×{scale.toFixed(1)}</span>
            </label>
          </div>
        </div>

        {/* Right: Sigmoid convex (t<0) vs concave (t>0) */}
        <div className="gn-plot-frame" style={{ padding: '0.45rem' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.2rem' }}>
            Sigmoid(t) = 1/(1+e⁻ᵗ) (Slides 29–30)
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Sigmoid function convex for t<0 and concave for t>0">
            <line x1={28} y1={sy(0)} x2={W - 14} y2={sy(0)} stroke="var(--text-muted)" />
            <line x1={sx(0)} y1={14} x2={sx(0)} y2={sy(0)} stroke="var(--gn-rule)" strokeDasharray="3 3" />
            <path d={sigNegD} fill="none" stroke="var(--gn-blue)" strokeWidth={2.5} />
            <path d={sigPosD} fill="none" stroke="var(--gn-green)" strokeWidth={2.5} />
            <circle cx={sx(0)} cy={sy(0.5)} r={4} fill="var(--violet)" />
            <text x={sx(-2.6)} y={sy(0.32)} fontSize="8.5" fontWeight={700} fill="var(--gn-blue)">Convex (t&lt;0)</text>
            <text x={sx(0.6)} y={sy(0.88)} fontSize="8.5" fontWeight={700} fill="var(--gn-green)">Concave (t&gt;0)</text>
            <text x={sx(0) + 5} y={sy(0.47)} fontSize="8.2" fill="var(--violet)">(0, 0.5)</text>
          </svg>
        </div>
      </div>

      <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.83rem' }}>
        <strong>Slide 27 test:</strong> Drag <strong>Add shift +c</strong> → probabilities stay <strong>100% frozen</strong>{' '}
        (translation invariant!). Drag <strong>Scale ×s</strong> → probabilities morph from flat to 100% spiky (<strong>NOT scale invariant</strong>; smooth approximation of <code>argmax</code>, not <code>max</code>!).
      </div>
    </div>
  );
}
