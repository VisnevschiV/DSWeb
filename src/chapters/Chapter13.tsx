import type { CSSProperties } from 'react';
import { QuizSection, type QuizQuestion } from '../components/ExamTools';
import { MathFormula } from '../components/Math';
import {
  ContourLinesAndBoundaryLab,
  CrossEntropyAndGradientLab,
  ErrorAndTrainingWalkthroughLab,
  IrlsNewtonStepperLab,
  MultiClassSoftmaxBoundaryLab,
} from '../components/ch13/Ch13LogisticLabs';

const CH13_SECTIONS = [
  { id: 'ch13-model', short: '1. Model & Sigmoid' },
  { id: 'ch13-contours', short: '2. Contours & Boundary' },
  { id: 'ch13-nll', short: '3. Measuring & Calculating Error' },
  { id: 'ch13-irls', short: '4. Newton = IRLS' },
  { id: 'ch13-multi', short: '5. Multi-Class Softmax' },
  { id: 'ch13-traps', short: '6. Overfit & Curves' },
  { id: 'ch13-quiz', short: '7. Quiz' },
] as const;

const CH13_QUIZ: QuizQuestion[] = [
  {
    id: 'c13-q1',
    question: 'What is the equation of the constant-probability contour line where p(y = 1 | x, w) = p₀ (Slide 5)?',
    options: [
      'x · w = p₀',
      'x · w = log(p₀ / (1 − p₀)) — and at the 50/50 boundary (p₀ = 0.5), this simplifies to x · w = 0',
      'x · w = 1 / (1 + p₀)',
      'x · w = p₀(1 − p₀)',
    ],
    correctIndex: 1,
    explanation:
      'Setting 1 / (1 + exp(−x·w)) = p₀ and solving gives exp(x·w) = p₀ / (1 − p₀), so x·w = log(p₀ / (1 − p₀)). At p₀ = 1/2, log(1) = 0, giving the linear boundary x·w = 0.',
  },
  {
    id: 'c13-q2',
    question: 'Why is the Logistic Regression negative log-likelihood (Cross-Entropy) guaranteed to have NO bad local minima (Slide 8)?',
    options: [
      'Because it has a closed-form matrix inverse like OLS',
      'Because its Hessian H = XᵀSX (with S_ii = μ_i(1 − μ_i) > 0) is positive definite everywhere, making NLL strictly convex!',
      'Because Sigmoid is convex everywhere',
      'Because it uses L1 regularisation by default',
    ],
    correctIndex: 1,
    explanation:
      'Even though Sigmoid itself is NOT convex (convex for t<0, concave for t>0), the Cross-Entropy NLL has Hessian H = XᵀSX with positive diagonal entries S_ii = μ_i(1 − μ_i) > 0, so NLL is strictly convex!',
  },
  {
    id: 'c13-q3',
    question: 'In Newton’s method for Logistic Regression (IRLS, Slides 9–11), each update w_{t+1} = (XᵀS_tX)⁻¹XᵀS_tz_t solves a Weighted Least Squares problem. Which points get the LARGEST weight S_{t,ii} = μ_i(1 − μ_i)?',
    options: [
      'Points already classified with 99.9% confidence (μ_i ≈ 1 or 0)',
      'Uncertain points sitting near the decision boundary (μ_i ≈ 0.5, where S_{t,ii} peaks at 0.25!)',
      'Only points with y_i = 1',
      'All points get equal weight 1',
    ],
    correctIndex: 1,
    explanation:
      'μ(1 − μ) reaches its maximum 0.25 at μ = 0.5 and shrinks toward 0 as μ → 0 or 1. So IRLS focuses its effort on the uncertain points near the boundary!',
  },
  {
    id: 'c13-q4',
    question: 'How does binary (2-class) Logistic Regression relate to Multi-Class Softmax Logistic Regression (Slide 12)?',
    options: [
      'They are completely unrelated models',
      'Binary Logistic Regression is the exact special case C = 2: softmax([w₁ᵀx, w₀ᵀx])₁ = σ((w₁ − w₀)ᵀx)',
      'Multi-class Softmax produces curved quadratic boundaries',
      'Multi-class Softmax uses squared error loss instead of NLL',
    ],
    correctIndex: 1,
    explanation:
      'Dividing numerator and denominator of exp(w₁ᵀx) / (exp(w₁ᵀx) + exp(w₀ᵀx)) by exp(w₁ᵀx) gives 1 / (1 + exp(−(w₁ − w₀)ᵀx)) = σ((w₁ − w₀)ᵀx).',
  },
  {
    id: 'c13-q5',
    question: 'What happens if you train unregularised Logistic Regression on perfectly linearly separable data (Slide 14 Exercise)?',
    options: [
      'All weights shrink to 0 immediately',
      'The weights grow toward infinity (‖w‖ → ∞) to push probabilities toward exact 0 and 1, turning the sigmoid into a sharp step and causing overfitting — so regularisation is needed!',
      'NLL becomes negative',
      'IRLS finishes in exactly 1 step with finite weights',
    ],
    correctIndex: 1,
    explanation:
      'When data is cleanly separable, scaling up any separating w increases the margin scores and drives NLL strictly closer to 0 forever (no finite minimiser!). Adding L2/L1 regularisation keeps w finite.',
  },
  {
    id: 'c13-q6',
    question: 'How do you handle a dataset whose true class boundary is a circle (non-linear) using Logistic Regression (Slide 14)?',
    options: [
      'Increase the Newton iteration count',
      'Apply Polynomial or Kernel/RBF Basis Expansion to x first, then run Logistic Regression on the expanded features (+ regularisation if needed)',
      'Change labels from {0, 1} to {−1, +1}',
      'It is impossible — Logistic Regression can never separate circular data',
    ],
    correctIndex: 1,
    explanation:
      'Just like Linear Regression in Chapter 4, adding non-linear basis columns (e.g. x₁², x₂² or RBF landmarks) lets a linear hyperplane in expanded space draw a curved circle in original x-space!',
  },
];

const TBL: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: '0.84rem',
  lineHeight: 1.48,
  background: 'var(--surface)',
  border: '1px solid var(--gn-rule)',
};

const TH: CSSProperties = {
  textAlign: 'left',
  padding: '0.46rem 0.56rem',
  borderBottom: '2px solid var(--border-strong)',
  background: 'var(--bg-subtle)',
  fontWeight: 700,
  fontSize: '0.76rem',
  textTransform: 'uppercase',
  letterSpacing: '0.03em',
  color: 'var(--text-muted)',
};

const TD: CSSProperties = {
  padding: '0.46rem 0.56rem',
  borderBottom: '1px solid var(--gn-rule)',
  verticalAlign: 'top',
};

export function Chapter13() {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <article className="gn-sheet">
      <header className="gn-header" style={{ marginBottom: '0.9rem' }}>
        <h1 className="gn-title">Logistic Regression</h1>
        <p className="gn-note" style={{ marginTop: '0.25rem' }}>
          Quick-scan visual guide to Prof. Dan Olteanu&rsquo;s official Slides 1–14 (<code>13-logistic-regression.pdf</code>).
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.32rem',
            marginTop: '0.6rem',
            padding: '0.4rem 0.6rem',
            borderRadius: 9,
            border: '1px solid var(--gn-rule)',
            background: 'var(--surface)',
          }}
        >
          <span style={{ fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-muted)', marginRight: '0.2rem' }}>
            JUMP TO:
          </span>
          {CH13_SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              className="gn-link-btn"
              style={{ fontSize: '0.73rem', padding: '0.16rem 0.42rem' }}
              onClick={() => scrollTo(s.id)}
            >
              {s.short}
            </button>
          ))}
        </div>
      </header>

      {/* ── 3-Second Visual Scan: Linear vs. Binary Logistic vs. Multi-Class Softmax ── */}
      <div style={{ overflowX: 'auto', marginBottom: '1.1rem' }}>
        <table style={TBL}>
          <thead>
            <tr>
              <th style={TH}>Model</th>
              <th style={TH}>Predicts</th>
              <th style={TH}>Formula</th>
              <th style={TH}>Loss function</th>
              <th style={TH}>How to train</th>
              <th style={TH}>Exam note</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ ...TD, fontWeight: 700 }}>Linear Reg (Ch. 3)</td>
              <td style={TD}>Any number <MathFormula tex="\mathbb{R}" /></td>
              <td style={TD}><MathFormula tex="\mathbf{w}^\top\mathbf{x}" /></td>
              <td style={TD}>Squared error (MSE)</td>
              <td style={TD}>1-shot <MathFormula tex="(X^\top X)^{-1}X^\top y" /></td>
              <td style={TD}>Not bounded to 0–1!</td>
            </tr>
            <tr>
              <td style={{ ...TD, fontWeight: 800 }} className="gn-green">Binary Logistic (Slides 1–11)</td>
              <td style={TD}>Prob in <MathFormula tex="(0, 1)" /> for 2 classes <code>{'{0, 1}'}</code></td>
              <td style={TD}><MathFormula tex="\sigma(\mathbf{w}\cdot\mathbf{x}) = \frac{1}{1+e^{-\mathbf{w}\cdot\mathbf{x}}}" /></td>
              <td style={TD}>Cross-Entropy NLL (<strong>strictly convex!</strong>)</td>
              <td style={TD}>GD or <strong>Newton (IRLS)</strong></td>
              <td style={{ ...TD, color: 'var(--amber)' }}>Straight cut <MathFormula tex="\mathbf{w}\cdot\mathbf{x}=0" />!</td>
            </tr>
            <tr>
              <td style={{ ...TD, fontWeight: 800 }} className="gn-blue">Multi-Class Softmax (Slides 12–13)</td>
              <td style={TD}>C probs summing to 1</td>
              <td style={TD}><MathFormula tex="\frac{e^{\mathbf{w}_c^\top\mathbf{x}}}{\sum_{c'} e^{\mathbf{w}_{c'}^\top\mathbf{x}}}" /></td>
              <td style={TD}>Multi-class Cross-Entropy (convex)</td>
              <td style={TD}>Convex optimisation / GD</td>
              <td style={{ ...TD, color: 'var(--amber)' }}>Linear borders; 2-class Softmax = Sigmoid!</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          1. MODEL, BERNOULLI & SIGMOID (Slides 1–4)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch13-model" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">1. Binary Model, Bernoulli &amp; Sigmoid (Slides 1–4)</h2>

        <div
          className="gn-readout"
          style={{
            fontFamily: 'inherit',
            borderLeft: '4px solid var(--gn-green)',
            padding: '0.78rem 0.95rem',
            lineHeight: 1.65,
            fontSize: '0.94rem',
            marginBottom: '0.85rem',
          }}
        >
          <div style={{ fontWeight: 700 }}>
            <span className="gn-green">Chance of Class 1 (<MathFormula tex="\mu = \sigma(t)" />)</span>{' '}
            = <code>1 ÷ (1 + e^(−linear score t))</code>, where{' '}
            <span className="gn-blue">linear score (<MathFormula tex="t" />) = <MathFormula tex="\mathbf{w}\cdot\mathbf{x}" /></span>{' '}
            <span style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>(with <MathFormula tex="x_0 = 1" /> for bias!)</span>
          </div>
          <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            <strong>Easy decision rule (Slide 4):</strong>{' '}
            <strong className="gn-green">Score ≥ 0</strong> → prob ≥ 50% → predict <strong>1</strong> ·{' '}
            <strong className="gn-blue">Score &lt; 0</strong> → prob &lt; 50% → predict <strong>0</strong>.
          </div>
        </div>

        <div style={{ overflowX: 'auto', marginBottom: '0.85rem' }}>
          <table style={TBL}>
            <thead>
              <tr>
                <th style={TH}>Piece (Slides 1–3)</th>
                <th style={TH}>Plain-English meaning</th>
                <th style={TH}>Formula</th>
                <th style={TH}>Exam note</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...TD, fontWeight: 700 }} className="gn-blue">Label encoding</td>
                <td style={TD}>Ch. 13 uses <code>{'{0, 1}'}</code>; later SVMs use <code>{'{-1, +1}'}</code> — purely for neat math!</td>
                <td style={TD}><MathFormula tex="(-1,+1) \xrightarrow{(y+1)/2} (0,1)" /></td>
                <td style={TD}>Flip back via <MathFormula tex="\operatorname{sign}(y - 0.5)" />.</td>
              </tr>
              <tr>
                <td style={{ ...TD, fontWeight: 700 }} className="gn-green">Bernoulli shortcut</td>
                <td style={TD}>One-line switch: picks <MathFormula tex="\theta" /> if <MathFormula tex="y=1" />, or <MathFormula tex="1-\theta" /> if <MathFormula tex="y=0" /></td>
                <td style={TD}><MathFormula tex="p(y\mid\theta) = \theta^{y}(1-\theta)^{1-y}" /></td>
                <td style={TD}>Here <MathFormula tex="\theta = \sigma(\mathbf{w}\cdot\mathbf{x})" />!</td>
              </tr>
              <tr>
                <td style={{ ...TD, fontWeight: 700 }}>Sigmoid <MathFormula tex="\sigma(t)" /></td>
                <td style={TD}>Squashes any score <MathFormula tex="(-\infty, +\infty)" /> cleanly into <MathFormula tex="(0, 1)" /></td>
                <td style={TD}><MathFormula tex="\sigma(t) = \frac{1}{1+e^{-t}}" /></td>
                <td style={{ ...TD, color: 'var(--amber)' }}>Magic derivative: <MathFormula tex="\sigma'(t) = \sigma(t)(1-\sigma(t))" />!</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          2. CONTOUR LINES & DECISION BOUNDARY (Slides 5–6)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch13-contours" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">2. Probability Contour Lines &amp; Decision Boundary (Slides 5–6)</h2>

        <div
          className="gn-readout"
          style={{
            fontFamily: 'inherit',
            borderLeft: '4px solid #9333ea',
            padding: '0.75rem 0.95rem',
            lineHeight: 1.6,
            fontSize: '0.93rem',
            marginBottom: '0.85rem',
          }}
        >
          <div style={{ fontWeight: 700 }}>
            Every constant-probability line <MathFormula tex="p(y=1\mid\mathbf{x}) = p_0" /> is a straight parallel line:{' '}
            <span style={{ color: '#9333ea' }}><MathFormula tex="\mathbf{x}\cdot\mathbf{w} = \log\!\left(\dfrac{p_0}{1 - p_0}\right)" /></span>
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            • At the 50/50 decision cut (<MathFormula tex="p_0 = 0.5" />): <MathFormula tex="\log(0.5/0.5) = \log(1) = \mathbf{0}" /> →{' '}
            <strong className="gn-green"><MathFormula tex="\mathbf{x}\cdot\mathbf{w} = 0" /></strong>.<br />
            • At <MathFormula tex="p_0 = 0.75" />: <MathFormula tex="\mathbf{x}\cdot\mathbf{w} = \log(3) \approx +1.10" /> (shifted parallel toward Class 1!).
          </div>
        </div>

        <details className="gn-details" style={{ marginBottom: '0.85rem' }}>
          <summary>Optional 3-line derivation of the contour line equation (Slide 5)</summary>
          <div className="gn-details-body">
            <MathFormula tex="\frac{1}{1 + e^{-\mathbf{x}\cdot\mathbf{w}}} = p_0 \implies e^{-\mathbf{x}\cdot\mathbf{w}} = \frac{1 - p_0}{p_0} \implies e^{\mathbf{x}\cdot\mathbf{w}} = \frac{p_0}{1 - p_0} \implies \mathbf{x}\cdot\mathbf{w} = \log\frac{p_0}{1 - p_0}" display />
          </div>
        </details>

        <ContourLinesAndBoundaryLab />
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          3. HOW WE MEASURE ERROR & HOW TO CALCULATE IT (Slides 7–8)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch13-nll" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">3. How We Measure Error &amp; Calculate It Step by Step (Slides 7–8)</h2>

        {/* A. WHY NOT mistake count or squared error? */}
        <div style={{ overflowX: 'auto', marginBottom: '0.85rem' }}>
          <table style={TBL}>
            <thead>
              <tr>
                <th style={TH}>Way to measure error</th>
                <th style={TH}>What it measures</th>
                <th style={TH}>Works for training Logistic Reg?</th>
                <th style={TH}>Why / Why not?</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...TD, fontWeight: 700 }}>Count mistakes (0/1 error)</td>
                <td style={TD}>1 if wrong class, 0 if right</td>
                <td style={{ ...TD, fontWeight: 700 }} className="gn-red">NO (can&rsquo;t train with it)</td>
                <td style={TD}>Flat staircase — slope is 0 almost everywhere, so Gradient Descent has no clue which way to move <MathFormula tex="\mathbf{w}" />!</td>
              </tr>
              <tr>
                <td style={{ ...TD, fontWeight: 700 }}>Squared error <MathFormula tex="(\mu - y)^2" /></td>
                <td style={TD}>Squared gap between prob and 0/1</td>
                <td style={{ ...TD, fontWeight: 700 }} className="gn-red">BAD CHOICE</td>
                <td style={TD}>Becomes bumpy (non-convex) with Sigmoid, AND barely punishes being 99% confidently wrong (loss = only 0.98!).</td>
              </tr>
              <tr>
                <td style={{ ...TD, fontWeight: 800 }} className="gn-green">Cross-Entropy / Log-Loss (NLL)</td>
                <td style={TD}><code>−ln(prob we gave the RIGHT answer)</code></td>
                <td style={{ ...TD, fontWeight: 800 }} className="gn-green">YES — Standard!</td>
                <td style={TD}>Smooth <strong>strictly convex bowl</strong> (1 unique minimum!), AND slams a 99%-confident wrong guess with <strong>4.61</strong> penalty!</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* B. The programmer's if/else translation of the scary formula */}
        <div
          className="gn-readout"
          style={{
            fontFamily: 'inherit',
            borderLeft: '4px solid var(--gn-red)',
            padding: '0.8rem 0.95rem',
            lineHeight: 1.65,
            fontSize: '0.92rem',
            marginBottom: '0.85rem',
          }}
        >
          <div style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--gn-red)', marginBottom: '0.25rem' }}>
            How to calculate Cross-Entropy error for ONE row (It&rsquo;s literally an if / else!)
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.86rem', background: 'var(--bg-subtle)', padding: '0.5rem 0.65rem', borderRadius: 6, marginBottom: '0.4rem' }}>
            <div><strong className="gn-green">if</strong> (true label y == 1) &nbsp;row_error = <strong>−ln( μ )</strong> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: 'var(--text-muted)' }}>// μ = prob of class 1 (want μ ≈ 1 → −ln(1) = 0)</span></div>
            <div><strong className="gn-blue">if</strong> (true label y == 0) &nbsp;row_error = <strong>−ln( 1 − μ )</strong> &nbsp;<span style={{ color: 'var(--text-muted)' }}>// 1−μ = prob of class 0 (want μ ≈ 0 → −ln(1) = 0)</span></div>
          </div>
          <div>
            <strong>Math packs that exact <code>if / else</code> onto 1 line</strong> (since <MathFormula tex="y" /> is only 0 or 1, one term always turns off!) and sums all <MathFormula tex="N" /> rows:
          </div>
          <div style={{ overflowX: 'auto', marginTop: '0.2rem' }}>
            <MathFormula tex="\text{Total Error (NLL)} = \sum_{i=1}^N \Bigl[\,-y_i\ln(\mu_i) \;-\; (1 - y_i)\ln(1 - \mu_i)\,\Bigr]" display />
          </div>
        </div>

        {/* C. LIVE STEP-BY-STEP CALCULATOR (3-STUDENT WORKED NUMBERS + APPLY STEP!) */}
        <ErrorAndTrainingWalkthroughLab />

        {/* D. VISUAL CURVE + GRADIENT & HESSIAN SUMMARY */}
        <div style={{ marginTop: '0.85rem', marginBottom: '0.85rem' }}>
          <CrossEntropyAndGradientLab />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={TBL}>
            <thead>
              <tr>
                <th style={TH}>Derivative needed to train (Slide 8)</th>
                <th style={TH}>Plain-English calculation</th>
                <th style={TH}>Matrix formula</th>
                <th style={TH}>Exam note</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...TD, fontWeight: 700 }} className="gn-blue">Gradient (Slope of Error)</td>
                <td style={TD}>For each row: compute <code>(predicted prob μᵢ − true label yᵢ) × xᵢ</code>, then add all rows up!</td>
                <td style={TD}><MathFormula tex="\nabla_{\mathbf{w}}\text{NLL} = \mathbf{X}^\top(\boldsymbol{\mu} - \mathbf{y})" /></td>
                <td style={{ ...TD, color: 'var(--amber)' }}>Looks <strong>identical</strong> to Linear Reg&rsquo;s <MathFormula tex="\mathbf{X}^\top(\hat{\mathbf{y}} - \mathbf{y})" />!</td>
              </tr>
              <tr>
                <td style={{ ...TD, fontWeight: 700 }} className="gn-green">Hessian (Curvature of Error)</td>
                <td style={TD}>Weighted version of <MathFormula tex="\mathbf{X}^\top\mathbf{X}" /> where each row gets positive weight <MathFormula tex="S_{ii} = \mu_i(1-\mu_i)" /></td>
                <td style={TD}><MathFormula tex="H = \mathbf{X}^\top S \mathbf{X},\;\; S_{ii} = \mu_i(1-\mu_i)" /></td>
                <td style={{ ...TD, color: 'var(--amber)' }}><strong>Positive Definite everywhere ⇔ Strictly Convex!</strong> (No bad local traps!)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          4. NEWTON'S METHOD = IRLS (Slides 9–11)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch13-irls" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">4. Newton&rsquo;s Method = Iteratively Re-Weighted Least Squares (IRLS, Slides 9–11)</h2>

        <div style={{ overflowX: 'auto', marginBottom: '0.85rem' }}>
          <table style={TBL}>
            <thead>
              <tr>
                <th style={TH}>Method</th>
                <th style={TH}>Loss being solved at each step</th>
                <th style={TH}>Closed-form update</th>
                <th style={TH}>Key intuition</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...TD, fontWeight: 700 }} className="gn-blue">Ordinary Least Squares (Ch. 3)</td>
                <td style={TD}><MathFormula tex="\sum_i (\mathbf{x}_i^\top\mathbf{w} - y_i)^2" /> (every point weight = 1)</td>
                <td style={TD}><MathFormula tex="\mathbf{w} = (\mathbf{X}^\top\mathbf{X})^{-1}\mathbf{X}^\top\mathbf{y}" /></td>
                <td style={TD}>Done in 1 single shot.</td>
              </tr>
              <tr>
                <td style={{ ...TD, fontWeight: 800 }} className="gn-green">IRLS / Newton Step (Slides 9–11)</td>
                <td style={TD}><MathFormula tex="\sum_i S_{t,ii}(\mathbf{x}_i^\top\mathbf{w} - z_{t,i})^2" /></td>
                <td style={TD}><MathFormula tex="\mathbf{w}_{t+1} = (\mathbf{X}^\top S_t\mathbf{X})^{-1}\mathbf{X}^\top S_t\mathbf{z}_t" /></td>
                <td style={TD}>Re-weights each point by <MathFormula tex="S_{t,ii}=\mu_i(1-\mu_i)" /> (uncertain border dots matter most!) and repeats until converged. Best for small <MathFormula tex="D" />!</td>
              </tr>
            </tbody>
          </table>
        </div>

        <details className="gn-details" style={{ marginBottom: '0.85rem' }}>
          <summary>Optional exam derivation: How Newton turns into Weighted Least Squares (Slides 9–10)</summary>
          <div className="gn-details-body">
            <MathFormula tex="\mathbf{w}_{t+1} = \mathbf{w}_t - H_t^{-1}\mathbf{g}_t = \mathbf{w}_t + (\mathbf{X}^\top S_t\mathbf{X})^{-1}\mathbf{X}^\top(\mathbf{y}-\boldsymbol{\mu}_t)" display />
            <MathFormula tex="= (\mathbf{X}^\top S_t\mathbf{X})^{-1}\mathbf{X}^\top S_t\underbrace{\bigl(\mathbf{X}\mathbf{w}_t + S_t^{-1}(\mathbf{y}-\boldsymbol{\mu}_t)\bigr)}_{\mathbf{z}_t} = (\mathbf{X}^\top S_t\mathbf{X})^{-1}\mathbf{X}^\top S_t\mathbf{z}_t" display />
            <p className="gn-note">
              Setting <MathFormula tex="\tilde{\mathbf{X}} = S_t^{1/2}\mathbf{X}" /> and <MathFormula tex="\tilde{\mathbf{y}} = S_t^{1/2}\mathbf{z}_t" />{' '}
              gives plain OLS <MathFormula tex="(\tilde{\mathbf{X}}^\top\tilde{\mathbf{X}})^{-1}\tilde{\mathbf{X}}^\top\tilde{\mathbf{y}}" />,
              minimising <MathFormula tex="\sum_i S_{t,ii}(\mathbf{x}_i^\top\mathbf{w} - z_{t,i})^2" />!
            </p>
          </div>
        </details>

        <IrlsNewtonStepperLab />
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          5. MULTI-CLASS LOGISTIC REGRESSION (SOFTMAX, Slides 12–13)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch13-multi" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">5. Multi-Class Logistic Regression (Softmax, Slides 12–13)</h2>

        <div
          className="gn-readout"
          style={{
            fontFamily: 'inherit',
            borderLeft: '4px solid var(--gn-blue)',
            padding: '0.75rem 0.95rem',
            lineHeight: 1.6,
            fontSize: '0.92rem',
            marginBottom: '0.85rem',
          }}
        >
          <div>
            <strong>Got <MathFormula tex="C > 2" /> classes?</strong> Give each class <MathFormula tex="c" /> its own weight
            vector <MathFormula tex="\mathbf{w}_c" /> (stacked in matrix <MathFormula tex="W = [\mathbf{w}_1,\dots,\mathbf{w}_C] \in \mathbb{R}^{D\times C}" />)
            and pass all <MathFormula tex="C" /> scores through <strong>Softmax</strong>:
          </div>
          <div style={{ marginTop: '0.25rem' }}>
            <MathFormula tex="p(y=c\mid\mathbf{x}, W) = \frac{\exp(\mathbf{w}_c^\top\mathbf{x})}{\sum_{c'=1}^C \exp(\mathbf{w}_{c'}^\top\mathbf{x})} = \operatorname{softmax}\!\bigl([\mathbf{w}_1^\top\mathbf{x},\dots,\mathbf{w}_C^\top\mathbf{x}]^\top\bigr)_c" display />
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            <strong>2-class special case (Slide 12):</strong>{' '}
            <MathFormula tex="\operatorname{softmax}([\mathbf{w}_1^\top\mathbf{x}, \mathbf{w}_0^\top\mathbf{x}])_1 = \sigma((\mathbf{w}_1 - \mathbf{w}_0)^\top\mathbf{x})" /> —
            reduces directly back to binary Logistic Regression!
          </div>
        </div>

        <MultiClassSoftmaxBoundaryLab />
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          6. EXAM TRAPS: SEPARABLE OVERFITTING & CURVED BORDERS (Slide 14)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch13-traps" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">6. Two Key Exam Traps &amp; Fixes (Slide 14)</h2>

        <div style={{ overflowX: 'auto', marginBottom: '0.85rem' }}>
          <table style={TBL}>
            <thead>
              <tr>
                <th style={TH}>Situation (Slide 14)</th>
                <th style={TH}>What goes wrong?</th>
                <th style={TH}>How to fix it</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...TD, fontWeight: 700 }} className="gn-red">1. Data is linearly separable!</td>
                <td style={TD}>Unregularised MLE pushes <MathFormula tex="\|\mathbf{w}\| \to \infty" /> to drive probabilities to exact 0 and 1 (sharp vertical cliff → overfitting!).</td>
                <td style={{ ...TD, fontWeight: 700 }} className="gn-green">Add <MathFormula tex="\ell_2" /> (Ridge) or <MathFormula tex="\ell_1" /> (LASSO) regularisation to keep <MathFormula tex="\mathbf{w}" /> finite!</td>
              </tr>
              <tr>
                <td style={{ ...TD, fontWeight: 700 }} className="gn-blue">2. True boundary is curved (non-linear)</td>
                <td style={TD}>Plain Logistic Regression can ONLY draw straight linear hyperplanes.</td>
                <td style={{ ...TD, fontWeight: 700 }} className="gn-green">Apply <strong>Polynomial or RBF Basis Expansion</strong> (Ch. 4) to <MathFormula tex="\mathbf{x}" /> first (+ regularisation to stop overfitting!).</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          7. SELF-CHECK QUIZ (SLIDES 1–14)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch13-quiz" style={{ scrollMarginTop: 80 }}>
        <details className="gn-details" style={{ borderTop: 'none', paddingTop: 0, marginTop: 0 }}>
          <summary>Quick self-check ({CH13_QUIZ.length} exam questions from Slides 1–14)</summary>
          <div className="gn-details-body">
            <QuizSection questions={CH13_QUIZ} />
          </div>
        </details>
      </section>
    </article>
  );
}
