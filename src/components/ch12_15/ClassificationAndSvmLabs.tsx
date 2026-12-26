import { useMemo, useState } from 'react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   CH 12 LAB: Categorical Naïve Bayes (Laplace Smoothing) + LDA vs QDA
   ══════════════════════════════════════════════════════════════════ */
const VOCAB = ['win', 'free', 'prize', 'hi', 'team', 'lunch'] as const;
type Word = (typeof VOCAB)[number];
const SPAM_COUNTS: Record<Word, number> = { win: 2, free: 1, prize: 1, hi: 0, team: 0, lunch: 0 };
const HAM_COUNTS: Record<Word, number> = { win: 0, free: 0, prize: 0, hi: 1, team: 2, lunch: 1 };

export function NaiveBayesAndGdaLab() {
  const [tab, setTab] = useState<'nb' | 'gda'>('nb');
  const [alpha, setAlpha] = useState<number>(1);
  const [selectedWords, setSelectedWords] = useState<Word[]>(['win', 'lunch']);
  const [equalCov, setEqualCov] = useState<boolean>(true);

  const toggleWord = (w: Word) => {
    setSelectedWords((prev) =>
      prev.includes(w) ? (prev.length > 1 ? prev.filter((x) => x !== w) : prev) : [...prev, w]
    );
  };

  const totalSpamW = 4;
  const totalHamW = 4;
  const V = VOCAB.length;

  const pWord = (w: Word, cls: 'spam' | 'ham') => {
    const cnt = cls === 'spam' ? SPAM_COUNTS[w] : HAM_COUNTS[w];
    const denom = (cls === 'spam' ? totalSpamW : totalHamW) + alpha * V;
    return denom > 0 ? (cnt + alpha) / denom : 0;
  };

  const spamRaw = 0.5 * selectedWords.reduce((acc, w) => acc * pWord(w, 'spam'), 1);
  const hamRaw = 0.5 * selectedWords.reduce((acc, w) => acc * pWord(w, 'ham'), 1);
  const sumRaw = spamRaw + hamRaw;
  const pSpam = sumRaw > 0 ? spamRaw / sumRaw : NaN;

  const logSpam = Math.log(0.5) + selectedWords.reduce((s, w) => s + Math.log(Math.max(1e-12, pWord(w, 'spam'))), 0);
  const logHam = Math.log(0.5) + selectedWords.reduce((s, w) => s + Math.log(Math.max(1e-12, pWord(w, 'ham'))), 0);

  // LDA vs QDA 2D SVG
  const W = 460;
  const H = 200;

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · {tab === 'nb' ? 'Naïve Bayes + Laplace Smoothing (α)' : 'LDA (Shared Σ) vs. QDA (Separate Σ_c)'}
        </span>
        <div className="gn-btn-row">
          <button type="button" className={`gn-link-btn ${tab === 'nb' ? 'active' : ''}`} onClick={() => setTab('nb')}>
            1. Naïve Bayes &amp; Smoothing
          </button>
          <button type="button" className={`gn-link-btn ${tab === 'gda' ? 'active' : ''}`} onClick={() => setTab('gda')}>
            2. LDA vs. QDA Boundaries
          </button>
        </div>
      </div>

      {tab === 'nb' ? (
        <>
          <p className="gn-note" style={{ margin: 0, fontSize: '0.84rem' }}>
            <strong>Guided experiment:</strong> Click words to build a test email, then toggle <strong>α = 0</strong> (no smoothing) to see how ONE unseen word multiplies the entire probability to <strong>0</strong>!
          </p>
          <div className="gn-btn-row">
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Test email words:</span>
            {VOCAB.map((w) => (
              <button
                key={w}
                type="button"
                className={`gn-link-btn ${selectedWords.includes(w) ? 'active' : ''}`}
                onClick={() => toggleWord(w)}
              >
                {w}
              </button>
            ))}
            <button
              type="button"
              className={`gn-link-btn ${alpha === 0 ? 'active' : ''}`}
              onClick={() => setAlpha(alpha === 0 ? 1 : 0)}
            >
              Laplace α = {alpha} (toggle {alpha === 0 ? '1' : '0'})
            </button>
          </div>

          <div className="gn-readout" style={{ lineHeight: 1.65 }}>
            <div>
              <strong className="gn-red">Spam score:</strong> 0.5 ×{' '}
              {selectedWords.map((w) => `P(${w}|S)=${pWord(w, 'spam').toFixed(2)}`).join(' × ')} ={' '}
              <strong>{spamRaw.toFixed(5)}</strong> (log = {alpha === 0 && spamRaw === 0 ? '−∞' : logSpam.toFixed(2)})
            </div>
            <div>
              <strong className="gn-blue">Ham score:</strong> 0.5 ×{' '}
              {selectedWords.map((w) => `P(${w}|H)=${pWord(w, 'ham').toFixed(2)}`).join(' × ')} ={' '}
              <strong>{hamRaw.toFixed(5)}</strong> (log = {alpha === 0 && hamRaw === 0 ? '−∞' : logHam.toFixed(2)})
            </div>
            <div style={{ marginTop: '0.25rem', borderTop: '1px solid var(--gn-rule)', paddingTop: '0.25rem' }}>
              {Number.isNaN(pSpam) ? (
                <span className="gn-red">
                  <strong>0 / 0 NaN Collapse!</strong> Both classes had an unseen word when α = 0 — that is why Laplace smoothing α = 1 is mandatory!
                </span>
              ) : (
                <span className="gn-green">
                  <strong>Prediction:</strong> {pSpam >= 0.5 ? 'SPAM' : 'HAM'} — P(Spam | x) ={' '}
                  <strong>{(pSpam * 100).toFixed(1)}%</strong>, P(Ham | x) ={' '}
                  <strong>{((1 - pSpam) * 100).toFixed(1)}%</strong>
                </span>
              )}
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="gn-btn-row">
            <button type="button" className={`gn-link-btn ${equalCov ? 'active' : ''}`} onClick={() => setEqualCov(true)}>
              LDA: Shared Σ₁ = Σ₂ (Linear boundary!)
            </button>
            <button type="button" className={`gn-link-btn ${!equalCov ? 'active' : ''}`} onClick={() => setEqualCov(false)}>
              QDA: Different Σ₁ ≠ Σ₂ (Curved quadratic boundary!)
            </button>
          </div>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="LDA linear vs QDA quadratic decision boundary">
              {/* Class 0 Gaussian contours (blue) */}
              <ellipse cx={145} cy={105} rx={52} ry={34} fill="var(--gn-blue)" fillOpacity={0.12} stroke="var(--gn-blue)" strokeWidth={1.8} />
              <ellipse cx={145} cy={105} rx={26} ry={17} fill="none" stroke="var(--gn-blue)" strokeDasharray="3 3" />
              <text x={145} y={109} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--gn-blue)">Class 0 (μ₀, Σ₀)</text>

              {/* Class 1 Gaussian contours (red) */}
              <ellipse
                cx={315}
                cy={98}
                rx={equalCov ? 52 : 24}
                ry={equalCov ? 34 : 64}
                fill="var(--gn-red)"
                fillOpacity={0.12}
                stroke="var(--gn-red)"
                strokeWidth={1.8}
              />
              <ellipse
                cx={315}
                cy={98}
                rx={equalCov ? 26 : 12}
                ry={equalCov ? 17 : 32}
                fill="none"
                stroke="var(--gn-red)"
                strokeDasharray="3 3"
              />
              <text x={315} y={102} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--gn-red)">Class 1 (μ₁, Σ₁)</text>

              {/* Decision boundary (green) */}
              {equalCov ? (
                <line x1={238} y1={16} x2={222} y2={186} stroke="var(--gn-green)" strokeWidth={2.8} />
              ) : (
                <path d="M 270 16 Q 210 100 265 186" fill="none" stroke="var(--gn-green)" strokeWidth={2.8} />
              )}
              <text x={242} y={28} fontSize="9.5" fontWeight="700" fill="var(--gn-green)">
                {equalCov ? 'Linear LDA boundary' : 'Quadratic QDA curve'}
              </text>
            </svg>
          </div>
          <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem' }}>
            {equalCov ? (
              <>
                <strong>Why linear?</strong> When <MathFormula tex="\Sigma_0 = \Sigma_1 = \Sigma" />, the quadratic term{' '}
                <MathFormula tex="-\tfrac{1}{2}\mathbf{x}^\top\Sigma^{-1}\mathbf{x}" /> is identical in both classes and{' '}
                <strong>cancels out</strong>, leaving a straight line!
              </>
            ) : (
              <>
                <strong>Why curved?</strong> When <MathFormula tex="\Sigma_0 \neq \Sigma_1" />, the{' '}
                <MathFormula tex="\mathbf{x}^\top(\Sigma_1^{-1} - \Sigma_0^{-1})\mathbf{x}" /> term survives, bending the
                boundary around the tighter cluster (more flexible, more parameters, higher variance!).
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   CH 13 LAB: Logistic Regression — Sigmoid, Threshold & Cross-Entropy
   ══════════════════════════════════════════════════════════════════ */
export function LogisticRegressionLab() {
  const [w0, setW0] = useState<number>(-3.0);
  const [w1, setW1] = useState<number>(1.0);
  const [tau, setTau] = useState<number>(0.5);

  const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
  const boundaryX = Math.abs(w1) > 1e-6 ? (Math.log(tau / (1 - tau)) - w0) / w1 : 0;

  const W = 480;
  const H = 200;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const xMin = -2;
  const xMax = 8;

  const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const sy = (y: number) => padT + (1 - y) * (H - padT - padB);

  const curveD = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const x = xMin + ((xMax - xMin) * i) / 100;
      const p = sigmoid(w0 + w1 * x);
      pts.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(p).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [w0, w1]);

  const samplePts = [
    { x: 0.2, y: 0 },
    { x: 1.1, y: 0 },
    { x: 2.0, y: 0 },
    { x: 4.1, y: 1 },
    { x: 5.2, y: 1 },
    { x: 6.8, y: 1 },
  ];

  const nll = samplePts.reduce((acc, pt) => {
    const p = Math.max(1e-9, Math.min(1 - 1e-9, sigmoid(w0 + w1 * pt.x)));
    return acc - (pt.y * Math.log(p) + (1 - pt.y) * Math.log(1 - p));
  }, 0);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Sigmoid <MathFormula tex="\sigma(w_0 + w_1 x)" />, Decision Boundary &amp; Cross-Entropy NLL
        </span>
        <button
          type="button"
          className="gn-link-btn"
          onClick={() => {
            setW0(-3.0);
            setW1(1.0);
            setTau(0.5);
          }}
        >
          Reset
        </button>
      </div>

      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Logistic regression sigmoid curve and decision threshold">
          {[0, 2, 4, 6].map((gx) => (
            <g key={gx}>
              <line x1={sx(gx)} y1={padT} x2={sx(gx)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
              <text x={sx(gx)} y={H - 10} fontSize="9.5" fill="var(--text-muted)" textAnchor="middle">x={gx}</text>
            </g>
          ))}
          {[0, 0.5, 1].map((gy) => (
            <g key={gy}>
              <line x1={padL} y1={sy(gy)} x2={W - padR} y2={sy(gy)} stroke="var(--gn-rule)" strokeDasharray="3 4" />
              <text x={padL - 7} y={sy(gy) + 3.5} fontSize="9.5" fill="var(--text-muted)" textAnchor="end">{gy}</text>
            </g>
          ))}
          <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--text-muted)" />
          <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--text-muted)" />

          {/* Threshold horizontal line */}
          <line x1={padL} y1={sy(tau)} x2={W - padR} y2={sy(tau)} stroke="var(--amber)" strokeDasharray="4 3" strokeWidth={1.6} />
          {/* Decision boundary vertical line */}
          {boundaryX >= xMin && boundaryX <= xMax && (
            <>
              <line x1={sx(boundaryX)} y1={padT} x2={sx(boundaryX)} y2={H - padB} stroke="var(--gn-green)" strokeDasharray="4 3" strokeWidth={1.8} />
              <text x={sx(boundaryX) + 5} y={padT + 12} fontSize="9.5" fontWeight="700" fill="var(--gn-green)">
                x* = {boundaryX.toFixed(2)}
              </text>
            </>
          )}

          {/* Sigmoid curve */}
          <path d={curveD} fill="none" stroke="var(--gn-blue)" strokeWidth={2.6} />

          {/* Class 0 & Class 1 training samples */}
          {samplePts.map((pt, i) => (
            <circle
              key={i}
              cx={sx(pt.x)}
              cy={sy(pt.y)}
              r={4.8}
              fill={pt.y === 1 ? 'var(--gn-green)' : 'var(--gn-red)'}
            />
          ))}
        </svg>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Slope w₁</span>
          <input type="range" min={0.3} max={3.5} step={0.1} value={w1} onChange={(e) => setW1(Number(e.target.value))} />
          <span className="gn-slider-val">w₁ = {w1.toFixed(1)}</span>
        </label>
        <label className="gn-slider-row">
          <span>Bias w₀</span>
          <input type="range" min={-8} max={2} step={0.2} value={w0} onChange={(e) => setW0(Number(e.target.value))} />
          <span className="gn-slider-val">w₀ = {w0.toFixed(1)}</span>
        </label>
        <label className="gn-slider-row">
          <span>Threshold τ</span>
          <input type="range" min={0.1} max={0.9} step={0.05} value={tau} onChange={(e) => setTau(Number(e.target.value))} />
          <span className="gn-slider-val">τ = {tau.toFixed(2)}</span>
        </label>
      </div>

      <div className="gn-readout">
        Boundary at <strong>x* = {boundaryX.toFixed(2)}</strong> (where P(y=1|x) = {tau.toFixed(2)}) ·{' '}
        Cross-Entropy <strong className="gn-red">NLL = {nll.toFixed(3)}</strong> (notice larger w₁ makes the S-curve steeper and lowers NLL on separable data!).
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   CH 14 LAB: Interactive Threshold → Confusion Matrix + ROC + PR
   ══════════════════════════════════════════════════════════════════ */
const ROC_SAMPLES: { score: number; y: 0 | 1 }[] = [
  { score: 0.94, y: 1 },
  { score: 0.86, y: 1 },
  { score: 0.78, y: 0 },
  { score: 0.72, y: 1 },
  { score: 0.61, y: 1 },
  { score: 0.53, y: 0 },
  { score: 0.44, y: 1 },
  { score: 0.35, y: 0 },
  { score: 0.21, y: 0 },
  { score: 0.10, y: 0 },
];

function evalAtTau(tau: number) {
  let tp = 0, fp = 0, tn = 0, fn = 0;
  for (const s of ROC_SAMPLES) {
    const pred = s.score >= tau ? 1 : 0;
    if (pred === 1 && s.y === 1) tp++;
    else if (pred === 1 && s.y === 0) fp++;
    else if (pred === 0 && s.y === 0) tn++;
    else fn++;
  }
  const tpr = tp / Math.max(1, tp + fn);
  const fpr = fp / Math.max(1, fp + tn);
  const prec = tp + fp > 0 ? tp / (tp + fp) : 1;
  const f1 = prec + tpr > 0 ? (2 * prec * tpr) / (prec + tpr) : 0;
  const acc = (tp + tn) / ROC_SAMPLES.length;
  return { tp, fp, tn, fn, tpr, fpr, prec, f1, acc };
}

export function RocPrConfusionLab() {
  const [tau, setTau] = useState<number>(0.55);

  const cur = evalAtTau(tau);
  const thresholds = [1.01, 0.94, 0.86, 0.78, 0.72, 0.61, 0.53, 0.44, 0.35, 0.21, 0.10, 0.0];
  const rocPts = thresholds.map((t) => evalAtTau(t));

  // Trapezoidal AUC
  let auc = 0;
  for (let i = 1; i < rocPts.length; i++) {
    auc += (rocPts[i].fpr - rocPts[i - 1].fpr) * ((rocPts[i].tpr + rocPts[i - 1].tpr) / 2);
  }

  const S = 185;
  const P = 28;
  const sx = (v: number) => P + v * (S - P - 14);
  const sy = (v: number) => 14 + (1 - v) * (S - P - 14);

  const rocPath = rocPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.fpr).toFixed(1)} ${sy(p.tpr).toFixed(1)}`).join(' ');
  const prPath = rocPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.tpr).toFixed(1)} ${sy(p.prec).toFixed(1)}`).join(' ');

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Sweep threshold τ to see Confusion Matrix, ROC (AUC = {auc.toFixed(2)}) &amp; PR Curve move together
        </span>
        <button type="button" className="gn-link-btn" onClick={() => setTau(0.55)}>Reset</button>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Threshold τ</span>
          <input type="range" min={0.05} max={0.98} step={0.02} value={tau} onChange={(e) => setTau(Number(e.target.value))} />
          <span className="gn-slider-val">τ = {tau.toFixed(2)}</span>
        </label>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.85rem', alignItems: 'center' }}>
        {/* Confusion Matrix */}
        <div className="gn-plot-frame" style={{ padding: '0.65rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.4rem' }}>Confusion Matrix (N = 10)</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'center', fontFamily: 'var(--font-mono)' }}>
            <thead>
              <tr>
                <th />
                <th style={{ padding: '0.25rem' }}>Pred +</th>
                <th style={{ padding: '0.25rem' }}>Pred −</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ fontWeight: 700 }}>True +</td>
                <td style={{ padding: '0.35rem', background: 'var(--gn-green-soft)', fontWeight: 700 }} className="gn-green">TP = {cur.tp}</td>
                <td style={{ padding: '0.35rem', background: 'var(--coral-soft)' }} className="gn-red">FN = {cur.fn}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700 }}>True −</td>
                <td style={{ padding: '0.35rem', background: 'var(--coral-soft)' }} className="gn-red">FP = {cur.fp}</td>
                <td style={{ padding: '0.35rem', background: 'var(--accent-soft)', fontWeight: 700 }} className="gn-blue">TN = {cur.tn}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* ROC Curve */}
        <div className="gn-plot-frame" style={{ padding: '0.45rem' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--gn-blue)' }}>ROC Curve (TPR vs FPR)</div>
          <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label="ROC Curve">
            <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(1)} stroke="var(--border-strong)" strokeDasharray="3 3" />
            <line x1={P} y1={sy(0)} x2={S - 14} y2={sy(0)} stroke="var(--text-muted)" />
            <line x1={P} y1={14} x2={P} y2={sy(0)} stroke="var(--text-muted)" />
            <path d={rocPath} fill="none" stroke="var(--gn-blue)" strokeWidth={2.4} />
            <circle cx={sx(cur.fpr)} cy={sy(cur.tpr)} r={5} fill="var(--gn-red)" stroke="var(--surface)" strokeWidth={1.6} />
            <text x={S - 14} y={S - 6} textAnchor="end" fontSize="8.5" fill="var(--text-muted)">FPR</text>
            <text x={P + 4} y={22} fontSize="8.5" fill="var(--text-muted)">TPR</text>
          </svg>
        </div>

        {/* PR Curve */}
        <div className="gn-plot-frame" style={{ padding: '0.45rem' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--gn-green)' }}>Precision–Recall Curve</div>
          <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label="Precision-Recall Curve">
            <line x1={P} y1={sy(0)} x2={S - 14} y2={sy(0)} stroke="var(--text-muted)" />
            <line x1={P} y1={14} x2={P} y2={sy(0)} stroke="var(--text-muted)" />
            <path d={prPath} fill="none" stroke="var(--gn-green)" strokeWidth={2.4} />
            <circle cx={sx(cur.tpr)} cy={sy(cur.prec)} r={5} fill="var(--gn-red)" stroke="var(--surface)" strokeWidth={1.6} />
            <text x={S - 14} y={S - 6} textAnchor="end" fontSize="8.5" fill="var(--text-muted)">Recall</text>
            <text x={P + 4} y={22} fontSize="8.5" fill="var(--text-muted)">Prec</text>
          </svg>
        </div>
      </div>

      <div className="gn-readout">
        <strong>Acc</strong> = {(cur.acc * 100).toFixed(0)}% ·{' '}
        <strong className="gn-blue">Precision</strong> = {(cur.prec * 100).toFixed(1)}% ·{' '}
        <strong className="gn-green">Recall (TPR)</strong> = {(cur.tpr * 100).toFixed(1)}% ·{' '}
        <strong>F1</strong> = {cur.f1.toFixed(3)} ·{' '}
        <strong className="gn-red">FPR</strong> = {(cur.fpr * 100).toFixed(1)}%
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   CH 15 LAB: SVM Maximum Margin Geometry (RS2 Ex. 5a vs 5b + Move Point!)
   ══════════════════════════════════════════════════════════════════ */
export function SvmMarginLab() {
  const [addPoint51, setAddPoint51] = useState<boolean>(false);
  const [nonSvX, setNonSvX] = useState<number>(1.0);

  // Clean RS2 Ex. 5 style geometry:
  // Part (a): Pos (+1): (nonSvX, 2), (3, 1), (3, 3); Neg (-1): (7, 1), (7, 3), (8, 2)
  //   -> boundary x1 = 5, w = [-0.5, 0], w0 = 2.5, margin = 4.0!
  // Part (b): Add Neg (-1) at (5, 1) -> closest neg is now (5, 1)!
  //   -> street shrinks & tilts to separate {(3,1),(3,3)} from {(5,1)} -> boundary x1 = 4, w = [-1, 0], w0 = 4, margin = 2.0!
  const posPts = [
    { x: nonSvX, y: 2.0, sv: false },
    { x: 3.0, y: 1.0, sv: true },
    { x: 3.0, y: 3.0, sv: !addPoint51 },
  ];
  const negPts = [
    ...(addPoint51 ? [{ x: 5.0, y: 1.0, sv: true }] : []),
    { x: 7.0, y: 1.0, sv: !addPoint51 },
    { x: 7.0, y: 3.0, sv: !addPoint51 },
    { x: 8.2, y: 2.0, sv: false },
  ];

  const boundaryX = addPoint51 ? 4.0 : 5.0;
  const gutterPos = 3.0;
  const gutterNeg = addPoint51 ? 5.0 : 7.0;
  const wNorm = addPoint51 ? 1.0 : 0.5;
  const margin = 2 / wNorm;

  const W = 480;
  const H = 215;
  const padL = 36;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const sx = (x: number) => padL + (x / 9) * (W - padL - padR);
  const sy = (y: number) => padT + ((4.5 - y) / 4.5) * (H - padT - padB);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · SVM Support Vectors, Margin <MathFormula tex="2/\|\mathbf{w}\|_2" /> &amp; RS2 Ex. 5(b)
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${addPoint51 ? 'active' : ''}`}
            onClick={() => setAddPoint51((v) => !v)}
          >
            {addPoint51 ? 'Remove (−1) at (5, 1)' : '+ Add (−1) at (5, 1) (RS2 Ex. 5b)'}
          </button>
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => {
              setAddPoint51(false);
              setNonSvX(1.0);
            }}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="SVM maximum margin street and support vectors">
          {[1, 3, 5, 7, 9].map((gx) => (
            <g key={gx}>
              <line x1={sx(gx)} y1={padT} x2={sx(gx)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
              <text x={sx(gx)} y={H - 10} fontSize="9.5" fill="var(--text-muted)" textAnchor="middle">{gx}</text>
            </g>
          ))}
          <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--text-muted)" />
          <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--text-muted)" />

          {/* Shaded Margin Street */}
          <rect
            x={sx(gutterPos)}
            y={padT}
            width={sx(gutterNeg) - sx(gutterPos)}
            height={H - padT - padB}
            fill="var(--gn-green)"
            fillOpacity={0.11}
          />
          {/* +1 and -1 Gutters */}
          <line x1={sx(gutterPos)} y1={padT} x2={sx(gutterPos)} y2={H - padB} stroke="var(--gn-blue)" strokeDasharray="4 3" strokeWidth={1.6} />
          <line x1={sx(gutterNeg)} y1={padT} x2={sx(gutterNeg)} y2={H - padB} stroke="var(--gn-red)" strokeDasharray="4 3" strokeWidth={1.6} />
          {/* Decision Boundary */}
          <line x1={sx(boundaryX)} y1={padT} x2={sx(boundaryX)} y2={H - padB} stroke="var(--gn-green)" strokeWidth={2.8} />

          {/* Normal vector w perpendicular to boundary */}
          <line x1={sx(boundaryX)} y1={sy(3.8)} x2={sx(boundaryX - 1.1)} y2={sy(3.8)} stroke="var(--violet)" strokeWidth={2.5} />
          <text x={sx(boundaryX - 0.55)} y={sy(4.05)} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--violet)">
            w ⊥ boundary
          </text>

          {/* Points (+1 blue circles, -1 red triangles, purple ring = Support Vector!) */}
          {posPts.map((p, i) => (
            <g key={`p-${i}`}>
              {p.sv && <circle cx={sx(p.x)} cy={sy(p.y)} r={9} fill="none" stroke="var(--violet)" strokeWidth={2.2} />}
              <circle cx={sx(p.x)} cy={sy(p.y)} r={5} fill="var(--gn-blue)" />
            </g>
          ))}
          {negPts.map((p, i) => (
            <g key={`n-${i}`}>
              {p.sv && <circle cx={sx(p.x)} cy={sy(p.y)} r={9} fill="none" stroke="var(--violet)" strokeWidth={2.2} />}
              <polygon
                points={`${sx(p.x)},${sy(p.y) - 6} ${sx(p.x) - 5.5},${sy(p.y) + 5} ${sx(p.x) + 5.5},${sy(p.y) + 5}`}
                fill="var(--gn-red)"
              />
            </g>
          ))}
        </svg>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Move non-SV (+1)</span>
          <input type="range" min={0.4} max={2.5} step={0.1} value={nonSvX} onChange={(e) => setNonSvX(Number(e.target.value))} />
          <span className="gn-slider-val">x₁ = {nonSvX.toFixed(1)}</span>
        </label>
      </div>

      <div className="gn-readout" style={{ lineHeight: 1.6 }}>
        <div>
          <strong>Boundary:</strong> <span className="gn-green">x₁ = {boundaryX.toFixed(1)}</span> ·{' '}
          <strong style={{ color: 'var(--violet)' }}>‖w‖₂ = {wNorm.toFixed(2)}</strong> ·{' '}
          <strong className="gn-green">Total Margin 2/‖w‖₂ = {margin.toFixed(1)}</strong>
        </div>
        <div style={{ fontSize: '0.82rem' }}>
          <strong>Observe:</strong> Dragging the far non-support vector (x₁ = {nonSvX.toFixed(1)}) changes the boundary by{' '}
          <strong>0.00</strong> (αᵢ = 0!), whereas adding (−1) at (5, 1) immediately halves the margin from 4.0 → 2.0 and doubles ‖w‖₂!
        </div>
      </div>
    </div>
  );
}
