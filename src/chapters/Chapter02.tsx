import { useState } from 'react';
import { QuizSection, type QuizQuestion } from '../components/ExamTools';
import { MathFormula } from '../components/Math';
import {
  DistanceMetricsLab,
  EigenTransformLab,
  NormsAndDotLab,
  PsdCheckerLab,
} from '../components/ch2/LinearAlgebraLabs';
import {
  DerivativeConcavityLab,
  GradientDescent2DLab,
  LagrangeMultiplierLab,
} from '../components/ch2/CalculusLabs';
import {
  BayesDiagnosticLab,
  CorrelationStatsLab,
  DistributionsExplorerLab,
} from '../components/ch2/ProbabilityLabs';

const CH2_QUIZ: QuizQuestion[] = [
  {
    id: 'c2-q1',
    question:
      'A symmetric matrix A has eigenvalues λ₁ = 3, λ₂ = 0, λ₃ = 1. Which statement is true?',
    options: [
      'A is Positive Definite (PD) and invertible',
      'A is Positive Semi-Definite (PSD) and NOT invertible because det(A) = 0',
      'A is neither PSD nor PD',
      'A + 0.1I is still not invertible',
    ],
    correctIndex: 1,
    explanation:
      'All eigenvalues are ≥ 0 (PSD), but λ₂ = 0 makes det(A) = λ₁λ₂λ₃ = 0 so A is singular. Adding 0.1I shifts eigenvalues to 3.1, 0.1, 1.1 (all > 0 → PD & invertible).',
  },
  {
    id: 'c2-q2',
    question: 'For a symmetric matrix A, what is ∇ₓ(xᵀAx + cᵀx)?',
    options: ['Ax + c', '2Ax + c', 'Aᵀx + cᵀ', '2xᵀA + c'],
    correctIndex: 1,
    explanation:
      'By matrix calculus rules: ∇ₓ(xᵀAx) = (A + Aᵀ)x = 2Ax (since A = Aᵀ) and ∇ₓ(cᵀx) = c.',
  },
  {
    id: 'c2-q3',
    question:
      'At a critical point x* where f′(x*) = 0, f″(x*) = 0, and f‴(x*) = 6 ≠ 0, what is x*?',
    options: [
      'A local minimum',
      'A local maximum',
      'A saddle / inflection point (not an extremum)',
      'A discontinuity',
    ],
    correctIndex: 2,
    explanation:
      'When the first non-zero derivative has odd order (here n = 3), x* is a saddle/inflection point rather than a local minimum or maximum.',
  },
  {
    id: 'c2-q4',
    question:
      'For y = g(x) (x ∈ ℝᵐ, y ∈ ℝⁿ) and scalar z = f(y), how is the multivariable chain rule written?',
    options: [
      '∇ₓz = J_g ∇_yz',
      '∇ₓz = J_gᵀ ∇_yz',
      '∇ₓz = ∇_yzᵀ J_gᵀ',
      '∇ₓz = (J_g)⁻¹ ∇_yz',
    ],
    correctIndex: 1,
    explanation:
      'J_g is n × m and ∇_yz is n × 1, so J_gᵀ ∇_yz ∈ ℝᵐ gives the gradient with respect to x (the core of backpropagation).',
  },
  {
    id: 'c2-q5',
    question:
      '5% of devices have a virus. A test has 90% sensitivity P(+|D) and 95% specificity P(−|Dᶜ). Roughly what is P(D | +)?',
    options: ['90%', '95%', '≈ 48.6%', '5%'],
    correctIndex: 2,
    explanation:
      'P(+) = 0.90·0.05 + 0.05·0.95 = 0.0925, so P(D|+) = 0.045 / 0.0925 ≈ 48.6% (Ex. 1.7c).',
  },
  {
    id: 'c2-q6',
    question:
      'If X and Y are independent with Var(X) = 4 and Var(Y) = 1, what is Var(2X − Y + 5)?',
    options: ['17', '7', '15', '22'],
    correctIndex: 0,
    explanation:
      'Adding +5 contributes 0 variance. Var(2X) + Var(−Y) = 4·Var(X) + (−1)²·Var(Y) = 16 + 1 = 17.',
  },
  {
    id: 'c2-q7',
    question:
      'If two vectors x̂, ŷ are L2-normalised to unit length (‖x̂‖₂ = ‖ŷ‖₂ = 1), how is their squared L2 distance related to cosine distance d_cos = 1 − cos θ?',
    options: [
      '‖x̂ − ŷ‖₂² = d_cos(x̂, ŷ)',
      '‖x̂ − ŷ‖₂² = 2 · d_cos(x̂, ŷ)',
      '‖x̂ − ŷ‖₂² = √(d_cos(x̂, ŷ))',
      'They are unrelated even after normalisation',
    ],
    correctIndex: 1,
    explanation:
      '‖x̂ − ŷ‖₂² = ‖x̂‖₂² + ‖ŷ‖₂² − 2 x̂·ŷ = 1 + 1 − 2 cos θ = 2(1 − cos θ) = 2 · d_cos. Therefore both give the exact same nearest-neighbour ranking on unit-normalised data.',
  },
];

function ChainRuleInlineExec() {
  const [a1, setA1] = useState(2);
  const [a2, setA2] = useState(1);

  const s1 = a1 * a1;
  const s2 = a2;
  const z = (s1 + s2) ** 2;
  const gradS = 2 * (s1 + s2);
  const dzda1 = 2 * a1 * gradS;
  const dzda2 = gradS;

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Live execution · Ex. 2.20 (<MathFormula tex="g(a_1,a_2)=(a_1^2,a_2),\; f(s_1,s_2)=(s_1+s_2)^2" />)
        </span>
      </div>
      <div className="gn-inline-inputs">
        <span className="gn-blue">a = (</span>
        <input
          type="number"
          className="gn-num"
          style={{ width: 52 }}
          step={0.5}
          value={a1}
          onChange={(e) => setA1(Number(e.target.value) || 0)}
        />
        <span>,</span>
        <input
          type="number"
          className="gn-num"
          style={{ width: 52 }}
          step={0.5}
          value={a2}
          onChange={(e) => setA2(Number(e.target.value) || 0)}
        />
        <span className="gn-blue">)</span>
        <span>→ z = <strong>{z.toFixed(1)}</strong></span>
        <span>·</span>
        <strong className="gn-green">
          ∇ₐz = [{dzda1.toFixed(1)}, {dzda2.toFixed(1)}]ᵀ
        </strong>
      </div>
      <div className="gn-readout">
        J_g = [[2a₁, 0], [0, 1]] = [[{(2 * a1).toFixed(1)}, 0], [0, 1]]
        {' · '}
        ∇_sz = [{gradS.toFixed(1)}, {gradS.toFixed(1)}]ᵀ
        {' → '}
        <strong className="gn-green">J_gᵀ ∇_sz = [{dzda1.toFixed(1)}, {dzda2.toFixed(1)}]ᵀ</strong>
      </div>
    </div>
  );
}

export function Chapter02() {
  const [pillar, setPillar] = useState<'all' | 'la' | 'calc' | 'prob'>('all');

  const showLA = pillar === 'all' || pillar === 'la';
  const showCalc = pillar === 'all' || pillar === 'calc';
  const showProb = pillar === 'all' || pillar === 'prob';

  return (
    <article className="gn-sheet">
      {/* ── Prominent Blue Title, Color Key & Pillar Switcher ── */}
      <header className="gn-header">
        <h1 className="gn-title">Mathematics for Machine Learning</h1>
        <div className="gn-legend" aria-label="Color legend">
          <span className="gn-legend-item gn-blue">
            <span className="gn-swatch-dot" />
            Inputs, vectors, functions &amp; data (<MathFormula tex="\mathbf{x}, f(x), P(D)" />)
          </span>
          <span className="gn-legend-item gn-green">
            <span className="gn-swatch-line" />
            Outputs, optima, descent &amp; posteriors (<MathFormula tex="A\mathbf{x}, -\nabla f, P(D|+)" />)
          </span>
          <span className="gn-legend-item gn-red">
            <span className="gn-swatch-gap" />
            Constraints, kinks, ascent &amp; warnings (<MathFormula tex="g=0, +\nabla f, \det=0" />)
          </span>
        </div>

        <div className="gn-btn-row" style={{ marginTop: '0.35rem' }}>
          {(
            [
              ['all', 'All sections'],
              ['la', '2.1 Linear Algebra'],
              ['calc', '2.2 Calculus'],
              ['prob', '2.3 Probability'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              className={`gn-link-btn ${pillar === k ? 'active' : ''}`}
              onClick={() => setPillar(k)}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* ── 3-Second Visual Math Cheat Table (All 3 Pillars at a Glance) ── */}
      <div style={{ overflowX: 'auto', marginBottom: '1.1rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', lineHeight: 1.48, background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.46rem 0.55rem' }}>Topic</th>
              <th style={{ padding: '0.46rem 0.55rem' }}>Plain-English meaning</th>
              <th style={{ padding: '0.46rem 0.55rem' }}>Key formula</th>
              <th style={{ padding: '0.46rem 0.55rem' }}>Exam note / trap</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.46rem 0.55rem', fontWeight: 700 }} className="gn-blue">L2 vs. L2² vs. Cosine</td>
              <td style={{ padding: '0.46rem 0.55rem' }}>L2 = ruler distance; L2² = skip √ (faster, same ranking); Cosine = angle only (ignores length)</td>
              <td style={{ padding: '0.46rem 0.55rem' }}><MathFormula tex="\|\hat{\mathbf{x}}-\hat{\mathbf{y}}\|_2^2 = 2(1-\cos\theta)" /></td>
              <td style={{ padding: '0.46rem 0.55rem', color: 'var(--amber)' }}>Equal ranking ONLY after normalising vectors to length 1!</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.46rem 0.55rem', fontWeight: 700 }} className="gn-blue">Eigenvalues (PD vs. PSD)</td>
              <td style={{ padding: '0.46rem 0.55rem' }}>All λ &gt; 0 → upward bowl &amp; invertible (PD); all λ ≥ 0 → flat spots allowed (PSD)</td>
              <td style={{ padding: '0.46rem 0.55rem' }}><MathFormula tex="\det(A - \lambda I) = 0" /></td>
              <td style={{ padding: '0.46rem 0.55rem', color: 'var(--amber)' }}>One λ = 0 makes matrix non-invertible! Adding +λI fixes it.</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.46rem 0.55rem', fontWeight: 700 }} className="gn-green">Gradient &amp; Hessian</td>
              <td style={{ padding: '0.46rem 0.55rem' }}>Gradient = uphill arrow; Hessian eigenvalues = bowl (min), hill (max), or saddle</td>
              <td style={{ padding: '0.46rem 0.55rem' }}><MathFormula tex="\nabla_{\mathbf{x}}(\mathbf{x}^\top A\mathbf{x}) = 2A\mathbf{x}" /></td>
              <td style={{ padding: '0.46rem 0.55rem', color: 'var(--amber)' }}>Mixed + and − eigenvalues = SADDLE point (not min!).</td>
            </tr>
            <tr>
              <td style={{ padding: '0.46rem 0.55rem', fontWeight: 700 }} className="gn-green">Bayes&rsquo; Rule</td>
              <td style={{ padding: '0.46rem 0.55rem' }}>Flip P(test + | sick) into P(sick | test +) using base rate P(sick)</td>
              <td style={{ padding: '0.46rem 0.55rem' }}><MathFormula tex="P(D|+) = \frac{P(+|D)P(D)}{P(+)}" /></td>
              <td style={{ padding: '0.46rem 0.55rem', color: 'var(--amber)' }}>Rare disease + false positives → P(D|+) can still be &lt; 50%!</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          2.1 LINEAR ALGEBRA
          ═══════════════════════════════════════════════════════════ */}
      {showLA && (
        <section>
          <h2 className="gn-section-heading">2.1 Linear Algebra</h2>
          <div className="gn-flow">
            {/* Vectors, Span, Independence */}
            <div className="gn-row">
              <div className="gn-label gn-label-blue">Vectors &amp; span</div>
              <div className="gn-body">
                <div className="gn-math-lg">
                  <MathFormula
                    tex="\mathbf{v} \in \mathbb{R}^D, \quad \operatorname{span}\{\mathbf{v}_1,\dots,\mathbf{v}_n\} = \Bigl\{\sum_{i=1}^n \alpha_i \mathbf{v}_i\Bigr\}"
                    display
                  />
                </div>
                <p className="gn-note">
                  Data points and model weights live as column vectors (row via <MathFormula tex="\mathbf{v}^\top" />).
                  Vectors are <strong>linearly independent</strong> if only <MathFormula tex="r_1=\dots=r_n=0" /> solves{' '}
                  <MathFormula tex="\sum r_i\mathbf{v}_i = \mathbf{0}" /> — redundant features break matrix inversion in regression.
                </p>
              </div>
            </div>

            {/* Norms & Inner Products */}
            <div className="gn-row">
              <div className="gn-label">Norms &amp; dot product</div>
              <div className="gn-body">
                <div className="gn-formula-group gn-math-lg">
                  <div className="gn-formula-item">
                    <span className="gn-red">
                      <MathFormula tex="\|\mathbf{v}\|_1 = \sum_{i=1}^D |v_i|" />
                    </span>
                    <span className="gn-formula-live">Manhattan (LASSO penalty)</span>
                  </div>
                  <div className="gn-formula-item">
                    <span className="gn-blue">
                      <MathFormula tex="\|\mathbf{v}\|_2 = \sqrt{\sum_{i=1}^D v_i^2}" />
                    </span>
                    <span className="gn-formula-live">Euclidean (MSE &amp; Ridge)</span>
                  </div>
                  <div className="gn-formula-item">
                    <MathFormula tex="\|\mathbf{v}\|_\infty = \max_i |v_i|" />
                    <span className="gn-formula-live">Max norm</span>
                  </div>
                  <div className="gn-formula-item">
                    <span className="gn-green">
                      <MathFormula tex="\mathbf{x}\cdot\mathbf{y} = \mathbf{x}^\top\mathbf{y} = \|\mathbf{x}\|_2\|\mathbf{y}\|_2\cos\theta" />
                    </span>
                    <span className="gn-formula-live">Orthogonal if = 0 · Orthonormal if also unit length</span>
                  </div>
                </div>

                <NormsAndDotLab />
              </div>
            </div>

            {/* Distance Functions (Norms & Inner Products applied — Ex. Sheet 2 k-NN, RBF Kernels, Clustering) */}
            <div className="gn-row">
              <div className="gn-label gn-label-blue">Distance functions</div>
              <div className="gn-body">
                <p className="gn-note" style={{ marginTop: 0 }}>
                  Distances measure how far apart two data points{' '}
                  <MathFormula tex="\mathbf{x}, \mathbf{y} \in \mathbb{R}^D" /> are — used directly in{' '}
                  <strong>k-NN (Ex. Sheet 2)</strong>, <strong>RBF kernels (Ch. 4)</strong>, and{' '}
                  <strong>clustering</strong>.
                </p>

                <div style={{ overflowX: 'auto', margin: '0.6rem 0 0.9rem' }}>
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      fontSize: '0.88rem',
                      lineHeight: 1.45,
                    }}
                  >
                    <thead>
                      <tr style={{ borderBottom: '2px solid var(--border-strong)', textAlign: 'left' }}>
                        <th style={{ padding: '0.45rem 0.6rem' }}>Distance</th>
                        <th style={{ padding: '0.45rem 0.6rem' }}>Formula</th>
                        <th style={{ padding: '0.45rem 0.6rem' }}>When to use</th>
                        <th style={{ padding: '0.45rem 0.6rem' }}>Problems / pitfalls</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                        <td style={{ padding: '0.5rem 0.6rem', fontWeight: 700 }} className="gn-blue">
                          Euclidean (<MathFormula tex="\ell_2" />)
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem' }}>
                          <MathFormula tex="\sqrt{\sum_{i=1}^D (x_i - y_i)^2}" />
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem' }}>
                          Low-to-medium <MathFormula tex="D" /> continuous spatial/physical features on comparable scales.
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem', color: 'var(--text-secondary)' }}>
                          <strong>Scale-sensitive</strong> (standardise first!); suffers from curse of dimensionality in high{' '}
                          <MathFormula tex="D" />; expensive <MathFormula tex="\sqrt{\cdot}" />.
                        </td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                        <td style={{ padding: '0.5rem 0.6rem', fontWeight: 700 }} className="gn-blue">
                          Squared <MathFormula tex="\ell_2^2" />
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem' }}>
                          <MathFormula tex="\sum_{i=1}^D (x_i - y_i)^2" />
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem' }}>
                          Fast k-NN search, k-means, MSE loss, and RBF kernels (skips <MathFormula tex="\sqrt{\cdot}" />).
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem', color: 'var(--text-secondary)' }}>
                          <strong>Not a true metric</strong> (violates triangle inequality); squares large gaps so{' '}
                          <strong>outliers dominate</strong>.
                        </td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                        <td style={{ padding: '0.5rem 0.6rem', fontWeight: 700, color: '#d97706' }}>
                          Cosine distance
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem' }}>
                          <MathFormula tex="1 - \frac{\mathbf{x}\cdot\mathbf{y}}{\|\mathbf{x}\|_2\|\mathbf{y}\|_2} \in [0,2]" />
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem' }}>
                          Text (TF-IDF / BoW), embeddings, sparse high-<MathFormula tex="D" /> vectors where{' '}
                          <strong>direction</strong> matters more than length.
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem', color: 'var(--text-secondary)' }}>
                          <strong>Ignores magnitude</strong> (<MathFormula tex="(1,1)" /> and <MathFormula tex="(100,100)" />{' '}
                          have distance 0); <strong>undefined for 0-vector</strong>; violates triangle inequality.
                        </td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                        <td style={{ padding: '0.5rem 0.6rem', fontWeight: 700 }} className="gn-red">
                          Manhattan (<MathFormula tex="\ell_1" />)
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem' }}>
                          <MathFormula tex="\sum_{i=1}^D |x_i - y_i|" />
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem' }}>
                          Grid-like/independent features, high-<MathFormula tex="D" /> data, or datasets with{' '}
                          <strong>outliers</strong>.
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem', color: 'var(--text-secondary)' }}>
                          Not rotation-invariant; non-differentiable at 0; still scale-sensitive.
                        </td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                        <td style={{ padding: '0.5rem 0.6rem', fontWeight: 700 }}>
                          Chebyshev (<MathFormula tex="\ell_\infty" />)
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem' }}>
                          <MathFormula tex="\max_i |x_i - y_i|" />
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem' }}>
                          Worst-case single-feature error (e.g., chess king moves, max tolerance checks).
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem', color: 'var(--text-secondary)' }}>
                          Completely ignores all smaller coordinates — <strong>1 noisy feature</strong> decides the entire distance.
                        </td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                        <td style={{ padding: '0.5rem 0.6rem', fontWeight: 700 }}>
                          Minkowski (<MathFormula tex="\ell_p" />)
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem' }}>
                          <MathFormula tex="\left(\sum_{i=1}^D |x_i - y_i|^p\right)^{1/p}" />
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem' }}>
                          General family unifying <MathFormula tex="\ell_1" /> (<MathFormula tex="p=1" />),{' '}
                          <MathFormula tex="\ell_2" /> (<MathFormula tex="p=2" />), and{' '}
                          <MathFormula tex="\ell_\infty" /> (<MathFormula tex="p\to\infty" />).
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem', color: 'var(--text-secondary)' }}>
                          Extra hyperparameter <MathFormula tex="p" />; for <MathFormula tex="0<p<1" /> it is not a metric.
                        </td>
                      </tr>
                      <tr>
                        <td style={{ padding: '0.5rem 0.6rem', fontWeight: 700 }} className="gn-green">
                          Hamming
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem' }}>
                          <MathFormula tex="\sum_{i=1}^D \mathbb{I}(x_i \neq y_i)" />
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem' }}>
                          Binary vectors, one-hot categorical features, or equal-length strings.
                        </td>
                        <td style={{ padding: '0.5rem 0.6rem', color: 'var(--text-secondary)' }}>
                          Treats any mismatch equally (no notion of numeric closeness like 1 vs 2 vs 100).
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="gn-note" style={{ marginTop: 0 }}>
                  <em>Bonus (correlated features):</em>{' '}
                  <strong>Mahalanobis distance</strong>{' '}
                  <MathFormula tex="\sqrt{(\mathbf{x}-\mathbf{y})^\top \Sigma^{-1} (\mathbf{x}-\mathbf{y})}" /> accounts for
                  feature variances and correlations (needs invertible <MathFormula tex="\Sigma" />).
                </p>

                {/* Direct Exam Q&A block answering Ex. Sheet 2 */}
                <div className="gn-matrix-block">
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-blue">
                      Plain <MathFormula tex="\ell_2" /> vs. <MathFormula tex="\ell_2^2" />
                      <br />
                      Accuracy
                    </span>
                    <div>
                      <strong>Identical nearest-neighbour ranking!</strong> Because{' '}
                      <MathFormula tex="f(d)=d^2" /> is strictly increasing on <MathFormula tex="d \ge 0" />,{' '}
                      <MathFormula tex="\|\mathbf{x}-\mathbf{y}\|_2 < \|\mathbf{x}-\mathbf{z}\|_2 \iff \|\mathbf{x}-\mathbf{y}\|_2^2 < \|\mathbf{x}-\mathbf{z}\|_2^2" />
                      . <em>Caveat:</em> in distance-weighted k-NN or regression losses (MSE vs RMSE), squaring changes relative
                      weights and penalises outliers quadratically.
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-green">
                      Plain <MathFormula tex="\ell_2" /> vs. <MathFormula tex="\ell_2^2" />
                      <br />
                      Computation
                    </span>
                    <div>
                      <strong><MathFormula tex="\ell_2^2" /> is faster &amp; smoother:</strong> it avoids computing{' '}
                      <MathFormula tex="\sqrt{\cdot}" /> for every pair of points, and its gradient{' '}
                      <MathFormula tex="2(\mathbf{x}-\mathbf{y})" /> is well-defined everywhere (whereas{' '}
                      <MathFormula tex="\nabla\|\mathbf{x}-\mathbf{y}\|_2" /> divides by 0 when{' '}
                      <MathFormula tex="\mathbf{x}=\mathbf{y}" />).
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-red">
                      Cosine ↔ <MathFormula tex="\ell_2^2" />
                      <br />
                      Exact Link
                    </span>
                    <div>
                      Expand squared <MathFormula tex="\ell_2" />:{' '}
                      <MathFormula tex="\|\mathbf{x}-\mathbf{y}\|_2^2 = \|\mathbf{x}\|_2^2 + \|\mathbf{y}\|_2^2 - 2\,\mathbf{x}\cdot\mathbf{y}" />.
                      If both vectors are <strong><MathFormula tex="\ell_2" />-normalised</strong> (
                      <MathFormula tex="\hat{\mathbf{x}} = \mathbf{x}/\|\mathbf{x}\|_2,\;\|\hat{\mathbf{x}}\|_2 = \|\hat{\mathbf{y}}\|_2 = 1" />):
                      <div className="gn-math-lg gn-green" style={{ marginTop: '0.25rem' }}>
                        <MathFormula
                          tex="\|\hat{\mathbf{x}} - \hat{\mathbf{y}}\|_2^2 = 1 + 1 - 2\cos\theta = 2(1 - \cos\theta) = 2\,d_{\cos}(\mathbf{x},\mathbf{y})"
                          display
                        />
                      </div>
                      So on unit-normalised data, <strong>squared <MathFormula tex="\ell_2" /> is exactly twice the cosine distance</strong>{' '}
                      (same nearest neighbours!). Without normalisation they differ whenever vector lengths differ.
                    </div>
                  </div>
                </div>

                <DistanceMetricsLab />
              </div>
            </div>

            {/* Matrices, Quadratic form, Determinants & Inversion */}
            <div className="gn-row">
              <div className="gn-label">Matrices &amp; inverse</div>
              <div className="gn-body">
                <div className="gn-matrix-block gn-math-lg">
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag">Product</span>
                    <div>
                      <MathFormula tex="(AB)_{i,j} = \sum_k A_{i,k} B_{k,j}, \qquad (AB)^\top = B^\top A^\top" />
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag">Quadratic form</span>
                    <div>
                      <MathFormula tex="\mathbf{x}^\top A\mathbf{x} = \sum_i\sum_j A_{i,j} x_i x_j" />
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-green">Invertible</span>
                    <div className="gn-green">
                      <MathFormula tex="AA^{-1} = I_n \iff \det(A) \neq 0 \iff \text{rows/cols independent}" />
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag">Determinant</span>
                    <div>
                      <MathFormula tex="\det\!\begin{bmatrix}a & b\\ c & d\end{bmatrix} = ad - bc, \quad \det(AB)=\det(A)\det(B)" />
                    </div>
                  </div>
                </div>
                <p className="gn-note">
                  Datasets are matrices and losses/Gaussians are quadratic forms. If <MathFormula tex="A" /> is invertible,{' '}
                  <MathFormula tex="A\mathbf{x}=\mathbf{b}" /> has exact solution <MathFormula tex="\mathbf{x}=A^{-1}\mathbf{b}" />.
                </p>
              </div>
            </div>

            {/* Eigenvalues & Eigenvectors */}
            <div className="gn-row">
              <div className="gn-label gn-label-green">Eigenvalues</div>
              <div className="gn-body">
                <div className="gn-math-lg gn-green">
                  <MathFormula tex="A\mathbf{v} = \lambda\mathbf{v} \qquad (\mathbf{v} \neq \mathbf{0}), \qquad \det(A) = \prod_{i=1}^n \lambda_i" display />
                </div>
                <p className="gn-note">
                  Powers PCA, spectral clustering, and fast matrix powers (<MathFormula tex="A^k\mathbf{v}=\lambda^k\mathbf{v}" />).
                  <strong> Recipe:</strong> (1) solve <MathFormula tex="\det(A-\lambda I)=0" /> for <MathFormula tex="\lambda_i" />,
                  then (2) solve <MathFormula tex="(A-\lambda_i I)\mathbf{x}=\mathbf{0}" /> for <MathFormula tex="\mathbf{x}\neq\mathbf{0}" />.
                </p>

                <EigenTransformLab />

                <details className="gn-details">
                  <summary>Key eigen properties (Ex. 2.7–2.9: shifted, inverted &amp; powers)</summary>
                  <div className="gn-details-body">
                    <MathFormula tex="(A + \gamma I)\mathbf{v} = (\lambda + \gamma)\mathbf{v} \quad\text{(same eigenvectors, shifted eigenvalues)}" display />
                    <MathFormula tex="A^{-1}\mathbf{v} = \lambda^{-1}\mathbf{v}, \qquad A^k \mathbf{v} = \lambda^k \mathbf{v} \;\;\forall k\in\mathbb{Z}" display />
                  </div>
                </details>
              </div>
            </div>

            {/* Positive (Semi-)Definite */}
            <div className="gn-row">
              <div className="gn-label gn-label-green">PSD &amp; PD</div>
              <div className="gn-body">
                <div className="gn-formula-group gn-math-lg">
                  <div className="gn-formula-item">
                    <MathFormula tex="\mathbf{x}^\top A\mathbf{x} \ge 0 \;\;\forall\mathbf{x} \iff \text{all } \lambda_i \ge 0" />
                    <span className="gn-formula-live">Positive Semi-Definite (PSD)</span>
                  </div>
                  <div className="gn-formula-item">
                    <span className="gn-green">
                      <MathFormula tex="\mathbf{x}^\top A\mathbf{x} > 0 \;\;\forall\mathbf{x}\neq\mathbf{0} \iff \text{all } \lambda_i > 0" />
                    </span>
                    <span className="gn-formula-live gn-green">Positive Definite (PD ⇒ invertible!)</span>
                  </div>
                </div>
                <p className="gn-note">
                  For any matrix <MathFormula tex="A" />, <MathFormula tex="A^\top A" /> is always PSD (
                  <MathFormula tex="\mathbf{x}^\top A^\top A\mathbf{x} = \|A\mathbf{x}\|_2^2 \ge 0" />). Adding{' '}
                  <MathFormula tex="\varepsilon I" /> (<MathFormula tex="\varepsilon > 0" />) makes{' '}
                  <span className="gn-green"><MathFormula tex="A^\top A + \varepsilon I" /></span> strictly PD and{' '}
                  <strong>guaranteed invertible</strong> (the core trick behind Ridge Regression).
                </p>

                <PsdCheckerLab />
              </div>
            </div>
          </div>
        </section>
      )}

      {showLA && (showCalc || showProb) && <hr className="gn-divider" />}

      {/* ═══════════════════════════════════════════════════════════
          2.2 CALCULUS
          ═══════════════════════════════════════════════════════════ */}
      {showCalc && (
        <section>
          <h2 className="gn-section-heading">2.2 Calculus</h2>
          <div className="gn-flow">
            {/* Derivatives, Extrema & Concavity */}
            <div className="gn-row">
              <div className="gn-label">1D extrema</div>
              <div className="gn-body">
                <div className="gn-math-lg">
                  <MathFormula tex="f'(x_0) = \lim_{h\to 0}\frac{f(x_0+h)-f(x_0)}{h}, \qquad f'(x^*) = 0 \;\text{(critical point)}" display />
                </div>
                <p className="gn-note">
                  Training minimises losses (maximising <MathFormula tex="f" /> = minimising <MathFormula tex="-f" />).
                  At <MathFormula tex="f'(x^*)=0" />:{' '}
                  <span className="gn-green"><strong><MathFormula tex="f''(x^*) > 0" /> → local min (convex)</strong></span>,{' '}
                  <span className="gn-red"><strong><MathFormula tex="f''(x^*) < 0" /> → local max (concave)</strong></span>;
                  if <MathFormula tex="f''=0" />, check first non-zero higher derivative (even → min/max, odd → saddle).
                </p>

                <DerivativeConcavityLab />

                <details className="gn-details">
                  <summary>1D differentiation rules &amp; why ReLU / |x| fail at 0</summary>
                  <div className="gn-details-body">
                    <MathFormula
                      tex="(x^n)'=nx^{n-1}, \quad (a^x)'=a^x\ln a, \quad (\log_a x)'=\frac{1}{x\ln a}, \quad (fg)'=f'g+fg', \quad (f\circ g)'=(f'\circ g)g'"
                      display
                    />
                    <p className="gn-note">
                      A function is differentiable at <MathFormula tex="x_0" /> only if left and right limits agree.
                      At <MathFormula tex="0" />, <MathFormula tex="|x|" /> jumps from <MathFormula tex="-1" /> to <MathFormula tex="+1" /> and ReLU jumps from <MathFormula tex="0" /> to <MathFormula tex="1" />.
                      Smooth ReLU <MathFormula tex="(\max(0, 1-x))^2" /> has both one-sided limits equal to <MathFormula tex="0" /> at <MathFormula tex="x=1" />.
                    </p>
                  </div>
                </details>
              </div>
            </div>

            {/* Gradient & Hessian */}
            <div className="gn-row">
              <div className="gn-label gn-label-green">Gradient &amp; Hessian</div>
              <div className="gn-body">
                <div className="gn-formula-group gn-math-lg">
                  <div className="gn-formula-item">
                    <MathFormula tex="[\nabla_{\mathbf{x}} f]_i = \frac{\partial f}{\partial x_i}" />
                    <span className="gn-formula-live">
                      <span className="gn-red">+∇f = steepest ascent</span> · <span className="gn-green">−∇f = steepest descent</span>
                    </span>
                  </div>
                  <div className="gn-formula-item">
                    <MathFormula tex="[\nabla^2_{\mathbf{x}} f]_{i,j} = \frac{\partial^2 f}{\partial x_i \partial x_j}" />
                    <span className="gn-formula-live">Symmetric matrix of 2nd partials (curvature)</span>
                  </div>
                </div>

                <GradientDescent2DLab />
              </div>
            </div>

            {/* Matrix Calculus & Chain Rule */}
            <div className="gn-row">
              <div className="gn-label gn-label-blue">Matrix calculus</div>
              <div className="gn-body">
                <div className="gn-matrix-block gn-math-lg">
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag">Linear form</span>
                    <div><MathFormula tex="\nabla_{\mathbf{x}}(\mathbf{c}^\top\mathbf{x}) = \mathbf{c}, \qquad \nabla_{\mathbf{x}}(A\mathbf{x}) = A^\top" /></div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag">Squared norm</span>
                    <div><MathFormula tex="\nabla_{\mathbf{x}}(\mathbf{x}^\top\mathbf{x}) = 2\mathbf{x}" /></div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-blue">Quadratic form</span>
                    <div><MathFormula tex="\nabla_{\mathbf{x}}(\mathbf{x}^\top A\mathbf{x}) = (A + A^\top)\mathbf{x} \; (= 2A\mathbf{x}\;\text{if symmetric})" /></div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-green">Chain rule</span>
                    <div className="gn-green">
                      <MathFormula tex="\nabla_{\mathbf{x}} z = \mathbf{J}_g^\top \nabla_{\mathbf{y}} z \quad \text{where } [\mathbf{J}_g]_{i,j} = \frac{\partial g_i}{\partial x_j}" />
                    </div>
                  </div>
                </div>
                <p className="gn-note">
                  Differentiates vectorised losses (OLS, Ridge) in one step, and the Jacobian chain rule powers{' '}
                  <strong>backpropagation</strong> in neural networks.
                </p>

                <ChainRuleInlineExec />
              </div>
            </div>

            {/* Lagrange Multipliers */}
            <div className="gn-row">
              <div className="gn-label gn-label-red">Lagrange</div>
              <div className="gn-body">
                <div className="gn-math-lg">
                  <MathFormula
                    tex="\Lambda(\mathbf{x}, \lambda) = f(\mathbf{x}) - \lambda\, g(\mathbf{x}), \qquad \nabla_{\mathbf{x}} f = \lambda\,\nabla_{\mathbf{x}} g \;\;\text{and}\;\; g(\mathbf{x})=0"
                    display
                  />
                </div>
                <p className="gn-note">
                  Used whenever optimisation has side constraints (PCA unit norm <MathFormula tex="\|\mathbf{w}\|^2=1" />,
                  probability simplex <MathFormula tex="\sum\pi_k=1" />, SVMs). At the optimum, the contour of{' '}
                  <span className="gn-blue"><MathFormula tex="f" /></span> touches{' '}
                  <span className="gn-red"><MathFormula tex="g=0" /></span> tangentially so their gradients align.
                </p>

                <LagrangeMultiplierLab />

                <details className="gn-details">
                  <summary>Worked solution for Ex. 2.21 (max x²y subject to x² + y² = 1)</summary>
                  <div className="gn-details-body">
                    <MathFormula tex="\Lambda(x,y,\lambda) = x^2 y - \lambda(x^2+y^2-1)" display />
                    <MathFormula tex="\frac{\partial \Lambda}{\partial x} = 2xy - 2\lambda x = 0,\quad \frac{\partial \Lambda}{\partial y} = x^2 - 2\lambda y = 0,\quad x^2+y^2=1" display />
                    <p className="gn-note">
                      For <MathFormula tex="x\neq 0" />, the first gives <MathFormula tex="\lambda = y" />, the second gives{' '}
                      <MathFormula tex="x^2 = 2y^2" />, and plugging into <MathFormula tex="x^2+y^2=1" /> gives{' '}
                      <span className="gn-green"><MathFormula tex="3y^2=1 \Rightarrow (x,y) = (\pm\sqrt{2/3},\, +\sqrt{1/3})" /></span>.
                    </p>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </section>
      )}

      {showCalc && showProb && <hr className="gn-divider" />}

      {/* ═══════════════════════════════════════════════════════════
          2.3 PROBABILITY THEORY
          ═══════════════════════════════════════════════════════════ */}
      {showProb && (
        <section>
          <h2 className="gn-section-heading">2.3 Probability Theory</h2>
          <div className="gn-flow">
            {/* Conditional Probability & Bayes' Rule */}
            <div className="gn-row">
              <div className="gn-label gn-label-green">Bayes&apos; rule</div>
              <div className="gn-body">
                <div className="gn-matrix-block gn-math-lg">
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag">Conditional</span>
                    <div><MathFormula tex="p(A\mid B) = \frac{p(A\cap B)}{p(B)}, \qquad p(A\cap B) = p(A\mid B)\,p(B)" /></div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag">Total prob.</span>
                    <div><MathFormula tex="p(B) = \sum_{i=1}^n p(B\mid A_i)\,p(A_i)" /></div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-green">Bayes&apos; rule</span>
                    <div className="gn-green">
                      <MathFormula tex="p(A\mid B) = \frac{p(B\mid A)\,p(A)}{p(B)} \;\;\propto\;\; \text{likelihood} \times \text{prior}" />
                    </div>
                  </div>
                </div>
                <p className="gn-note">
                  Updates a <span className="gn-blue">prior <MathFormula tex="p(A)" /></span> using evidence into a{' '}
                  <span className="gn-green">posterior <MathFormula tex="p(A\mid B)" /></span> (foundation of Naïve Bayes &amp; generative classifiers).
                </p>

                <BayesDiagnosticLab />
              </div>
            </div>

            {/* Random Variables, Joint & Marginal */}
            <div className="gn-row">
              <div className="gn-label">RVs &amp; joint</div>
              <div className="gn-body">
                <div className="gn-formula-group gn-math-lg">
                  <div className="gn-formula-item">
                    <MathFormula tex="\text{Discrete: } \sum_a p(X=a)=1" />
                    <span className="gn-formula-live">PMF p(X = a) · CDF p(X ≤ a)</span>
                  </div>
                  <div className="gn-formula-item">
                    <MathFormula tex="\text{Continuous: } P(a\le X\le b)=\int_a^b p(x)\,dx" />
                    <span className="gn-formula-live">PDF p(x) = CDF′ · point prob = 0</span>
                  </div>
                  <div className="gn-formula-item">
                    <MathFormula tex="\text{Marginal: } p(X=a) = \sum_b p(X=a, Y=b)" />
                    <span className="gn-formula-live">Sum (or integrate) out the other variable</span>
                  </div>
                  <div className="gn-formula-item">
                    <MathFormula tex="p(X^{(1:n)}) = p(X^{(1)})\prod_{i=2}^n p(X^{(i)}\mid X^{(1:i-1)})" />
                    <span className="gn-formula-live">Chain rule · Independent ⇒ p(x,y) = p(x)p(y)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Expectation, Variance, Covariance & Correlation */}
            <div className="gn-row">
              <div className="gn-label">Moments &amp; corr</div>
              <div className="gn-body">
                <div className="gn-formula-group gn-math-lg">
                  <div className="gn-formula-item">
                    <MathFormula tex="\mathbb{E}[\alpha X + \beta Y] = \alpha\mathbb{E}[X] + \beta\mathbb{E}[Y]" />
                    <span className="gn-formula-live">Linearity of expectation (always holds)</span>
                  </div>
                  <div className="gn-formula-item">
                    <MathFormula tex="\operatorname{Var}(X) = \mathbb{E}[X^2] - \mathbb{E}[X]^2" />
                    <span className="gn-formula-live">Var(αX + β) = α² Var(X) · SD = √Var</span>
                  </div>
                  <div className="gn-formula-item">
                    <MathFormula tex="\operatorname{Cov}(X,Y) = \mathbb{E}[XY] - \mathbb{E}[X]\mathbb{E}[Y]" />
                    <span className="gn-formula-live">Matrix Σᵢⱼ = Cov(Xᵢ, Xⱼ) is symmetric PSD</span>
                  </div>
                  <div className="gn-formula-item">
                    <span className="gn-green">
                      <MathFormula tex="\operatorname{corr}(X,Y) = \frac{\operatorname{Cov}(X,Y)}{\sqrt{\operatorname{Var}(X)\operatorname{Var}(Y)}} \in [-1,1]" />
                    </span>
                    <span className="gn-formula-live gn-red">Independent ⇒ corr = 0, but corr = 0 ⇏ independent!</span>
                  </div>
                </div>

                <CorrelationStatsLab />
              </div>
            </div>

            {/* Key Distributions */}
            <div className="gn-row">
              <div className="gn-label gn-label-blue">Distributions</div>
              <div className="gn-body">
                <div className="gn-matrix-block gn-math-lg">
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-blue">Bernoulli / Binom</span>
                    <div>
                      <MathFormula tex="p(k)=\binom{n}{k}\phi^k(1-\phi)^{n-k}, \quad \mathbb{E}=n\phi,\; \operatorname{Var}=n\phi(1-\phi)" />
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-green">Normal (1D)</span>
                    <div className="gn-green">
                      <MathFormula tex="\mathcal{N}(x;\mu,\sigma^2) = \frac{1}{\sqrt{2\pi\sigma^2}}\exp\!\left(-\frac{(x-\mu)^2}{2\sigma^2}\right)" />
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-green">Normal (kD)</span>
                    <div className="gn-green">
                      <MathFormula tex="\mathcal{N}(\mathbf{x};\boldsymbol{\mu},\Sigma) = \frac{1}{\sqrt{(2\pi)^k\det(\Sigma)}}\exp\!\left(-\frac{1}{2}(\mathbf{x}-\boldsymbol{\mu})^\top\Sigma^{-1}(\mathbf{x}-\boldsymbol{\mu})\right)" />
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-red">Laplace</span>
                    <div className="gn-red">
                      <MathFormula tex="\operatorname{Lap}(x;\mu,\gamma) = \frac{1}{2\gamma}\exp\!\left(-\frac{|x-\mu|}{\gamma}\right), \quad \operatorname{Var}=2\gamma^2" />
                    </div>
                  </div>
                </div>
                <p className="gn-note">
                  Gaussian noise MLE gives Least Squares (Ch. 9); Laplace&apos;s fatter tails give outlier-robust{' '}
                  <MathFormula tex="L_1" /> regression; Multivariate Gaussians drive QDA/LDA (Ch. 12).
                </p>

                <DistributionsExplorerLab />
              </div>
            </div>
          </div>
        </section>
      )}

      <hr className="gn-divider" />

      {/* ── Expandable Self-Check (Quietly Below Main Path) ── */}
      <details className="gn-details" style={{ borderTop: 'none', paddingTop: 0, marginTop: 0 }}>
        <summary>Quick self-check (7 exam questions)</summary>
        <div className="gn-details-body">
          <QuizSection questions={CH2_QUIZ} />
        </div>
      </details>
    </article>
  );
}
