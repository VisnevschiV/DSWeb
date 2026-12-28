import { useMemo, useState } from 'react';
import { QuizSection, type QuizQuestion } from '../components/ExamTools';
import { MathFormula } from '../components/Math';
import {
  CompactOneHotDemo,
  CompactOutlierDemo,
  compute1DStats,
  DEFAULT_EX23_PTS,
  FormulaVsTrainingDemo,
  SideBySideRegressionPlots,
  type DataPt,
} from '../components/ch3/LinearRegressionLabs';

const CH3_QUIZ: QuizQuestion[] = [
  {
    id: 'c3-q1',
    question:
      'You include a bias column x₀ = 1, distance x₁, and ALL 7 one-hot columns (Mon…Sun) for day of week (D + 1 = 9 columns). Is XᵀX invertible?',
    options: [
      'Yes, as long as N ≥ 9',
      'No — x_mon + … + x_sun = 1 = x₀ makes the columns linearly dependent (rank ≤ 8 < 9)',
      'Only if the residuals are zero',
      'Only if we use a quadratic basis expansion',
    ],
    correctIndex: 1,
    explanation:
      'All 7 one-hot columns sum to the constant bias column x₀ = 1, dropping rank(X) below D + 1. Dropping one baseline day restores full rank.',
  },
  {
    id: 'c3-q2',
    question:
      'In the matrix derivation of L(w) = (1/2N)(wᵀXᵀXw − 2yᵀXw + yᵀy), why is ∇_w(wᵀXᵀXw) = 2XᵀXw?',
    options: [
      'Because XᵀX is always symmetric: ∇_w(wᵀAw) = (A + Aᵀ)w = 2Aw',
      'Because X is always square and invertible',
      'Because w₀ = 0',
      'Because the factor 1/2N cancels yᵀy',
    ],
    correctIndex: 0,
    explanation:
      'For any matrix X, (XᵀX)ᵀ = XᵀX is symmetric. Applying ∇_w(wᵀAw) = 2Aw and dividing by 2N yields ∇_w L = (1/N)(XᵀXw − Xᵀy).',
  },
  {
    id: 'c3-q3',
    question:
      'Why does the lecture define the loss with 1/(2N) instead of 1/N?',
    options: [
      'It changes the optimal weights w*',
      'It cancels the factor of 2 brought down when differentiating (ŷᵢ − yᵢ)², leaving the exact same minimiser w*',
      'It makes the loss robust to outliers',
      'It guarantees XᵀX is invertible',
    ],
    correctIndex: 1,
    explanation:
      'Multiplying an objective by a positive constant (1/2) does not change where the minimum occurs, and cleanly cancels the 2 in the gradient.',
  },
  {
    id: 'c3-q4',
    question:
      'What does the hat matrix H = X(XᵀX)⁻¹Xᵀ compute when multiplied by y?',
    options: [
      'The optimal weight vector w',
      'The fitted predictions ŷ = Xw = Hy',
      'The variance Var(x)',
      'The gradient ∇_w L',
    ],
    correctIndex: 1,
    explanation:
      'Substituting w = (XᵀX)⁻¹Xᵀy into ŷ = Xw gives ŷ = X(XᵀX)⁻¹Xᵀy = Hy — it puts the hat on y.',
  },
  {
    id: 'c3-q5',
    question:
      'For 6 points with distinct x-values, which polynomial degree hits L = 0 on the training set, and what is the risk?',
    options: [
      'Degree 1; underfitting',
      'Degree 2; rank deficiency',
      'Degree 5 (N − 1); exact interpolation that memorises noise and overfits',
      'No polynomial can reach L = 0',
    ],
    correctIndex: 2,
    explanation:
      'A degree N − 1 polynomial has N parameters for N points, passing through every point with zero training residual but poor generalisation.',
  },
  {
    id: 'c3-q6',
    question:
      'Why is Huber loss h_{λ,μ}(z) preferred over both z² and |z| when outliers are present?',
    options: [
      'It is quadratic & differentiable near 0, and linear in the tails so outlier gradients are capped at ±λ',
      'It always has a closed-form normal equation',
      'It forces weights to exact zero',
      'It sets all residuals larger than λ to zero loss',
    ],
    correctIndex: 0,
    explanation:
      'At |z| = λ/(2μ), both branches have matching slope ±λ, so Huber is differentiable everywhere while limiting outlier pull.',
  },
];

export function Chapter03() {
  const [pts, setPts] = useState<DataPt[]>(DEFAULT_EX23_PTS);
  const stats = useMemo(() => compute1DStats(pts), [pts]);

  return (
    <article className="gn-sheet">
      {/* ── Prominent Blue Title & Quiet Color Key ── */}
      <header className="gn-header">
        <h1 className="gn-title">Linear Regression</h1>
        <div className="gn-legend" aria-label="Color legend">
          <span className="gn-legend-item gn-blue">
            <span className="gn-swatch-dot" />
            Observed data &amp; targets (<MathFormula tex="y_i" />)
          </span>
          <span className="gn-legend-item gn-green">
            <span className="gn-swatch-line" />
            Predictions &amp; fitted model (<MathFormula tex="\hat{y}_i" />)
          </span>
          <span className="gn-legend-item gn-red">
            <span className="gn-swatch-gap" />
            Residuals &amp; loss (<MathFormula tex="\hat{y}_i - y_i,\; L" />)
          </span>
        </div>
      </header>

      {/* ── Top: Two Side-by-Side Plots (Stacked on Narrow Screens) ── */}
      <SideBySideRegressionPlots pts={pts} onChangePts={setPts} />

      {/* ── 3-Second Visual Scan: Plain-Words Weights + Loss Comparison Table ── */}
      <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-green)', padding: '0.7rem 0.9rem', margin: '0.9rem 0 0.85rem', fontSize: '0.92rem', lineHeight: 1.65 }}>
        <div>
          <strong className="gn-green">Best slope (<MathFormula tex="w_1" />)</strong> ={' '}
          <strong>How x &amp; y move together</strong> (<MathFormula tex="\operatorname{Cov}(x,y)" />) ÷{' '}
          <strong>Spread of x</strong> (<MathFormula tex="\operatorname{Var}(x)" />)
        </div>
        <div>
          <strong className="gn-blue">Best intercept (<MathFormula tex="w_0" />)</strong> ={' '}
          <strong>Average y</strong> (<MathFormula tex="\bar{y}" />) −{' '}
          <strong>slope</strong> (<MathFormula tex="w_1" />) × <strong>Average x</strong> (<MathFormula tex="\bar{x}" />)
          {' · '}<em>(Line ALWAYS passes through the centre point <MathFormula tex="(\bar{x}, \bar{y})" />!)</em>
        </div>
      </div>

      <div style={{ overflowX: 'auto', marginBottom: '0.9rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', lineHeight: 1.48, background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.45rem 0.55rem' }}>Loss / Training choice</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Main idea</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Pros &amp; Cons</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Exam note</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-red">Squared loss (SSE / MSE / ½-MSE)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Square every red gap <MathFormula tex="(\hat{y}_i - y_i)^2" /></td>
              <td style={{ padding: '0.45rem 0.55rem' }}>+ Smooth, exact formula<br />− Outliers pull line hard!</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>SSE, MSE, ½-MSE all give the <strong>exact same best w</strong>!</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">Absolute (<MathFormula tex="|r_i|" />) &amp; Huber</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Absolute = linear penalty; Huber = squared near 0, linear far out</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>+ Robust to outliers<br />− No one-shot formula</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Huber stays smooth at 0 while capping outlier pull.</td>
            </tr>
            <tr>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-blue">Formula vs. Training (GD)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>1-shot <MathFormula tex="(X^\top X)^{-1}X^\top y" /> vs. step-by-step GD</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Formula = exact (slow for huge D); GD = scales to millions</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Include column of 1s for bias — drop 1 category in one-hot!</td>
            </tr>
          </tbody>
        </table>
      </div>

      <hr className="gn-divider" />

      {/* ── Main Notebook Reading Path: Prediction & Residual → Loss → 1D Weights → Matrix Form ── */}
      <div className="gn-flow">
        {/* 1. Prediction & Residual */}
        <section className="gn-row">
          <div className="gn-label gn-label-green">Prediction</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-green">
              <MathFormula tex="\hat{y}_i = w_0 + w_1 x_i" display />
            </div>
            <p className="gn-note">
              For each input <MathFormula tex="x_i" />, the model outputs a point on the{' '}
              <span className="gn-green">green line</span> (with intercept <MathFormula tex="w_0" /> and slope{' '}
              <MathFormula tex="w_1" />).
            </p>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-red">Residual</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-red">
              <MathFormula tex="r_i = \hat{y}_i - y_i" display />
            </div>
            <p className="gn-note">
              Each <span className="gn-red">vertical red segment</span> in the plots above is the gap between the{' '}
              <span className="gn-green">prediction <MathFormula tex="\hat{y}_i" /></span> and the{' '}
              <span className="gn-blue">observed value <MathFormula tex="y_i" /></span> at the same{' '}
              <MathFormula tex="x_i" />.
            </p>
          </div>
        </section>

        {/* 2. Loss Function */}
        <section className="gn-row">
          <div className="gn-label gn-label-red">Loss</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-red">
              <MathFormula
                tex="L(\mathbf{w}) = \frac{1}{2N}\sum_{i=1}^{N}(\hat{y}_i - y_i)^2"
                display
              />
            </div>
            <p className="gn-note">
              Average half-squared residual across all <MathFormula tex="N" /> points. Squaring penalises every gap
              positively; the <MathFormula tex="\frac{1}{2}" /> cancels the <MathFormula tex="2" /> when differentiating.
            </p>
          </div>
        </section>

        {/* 2.5 Two Ways to Find the Weights */}
        <section className="gn-row">
          <div className="gn-label gn-label-blue">2 ways to find w</div>
          <div className="gn-body">
            <p className="gn-note">
              Once you have the loss <MathFormula tex="L(\mathbf{w})" />, there are{' '}
              <strong>two ways</strong> to find the optimal weights <MathFormula tex="\mathbf{w}^*" />{' '}
              — both reach the <strong>exact same minimum</strong>:
            </p>
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Way 1 · Formula</span>
                <div>
                  <strong>Closed-form (one-shot):</strong> set{' '}
                  <MathFormula tex="\nabla_{\mathbf{w}} L = \mathbf{0}" /> and jump straight to{' '}
                  <span className="gn-green">
                    <MathFormula tex="\mathbf{w} = (X^\top X)^{-1}X^\top\mathbf{y}" />
                  </span>
                  . No loop, no learning rate! <em>Limitation:</em> inverting{' '}
                  <MathFormula tex="(D+1)\times(D+1)" /> costs <MathFormula tex="O(D^3)" />, fails if{' '}
                  <MathFormula tex="X^\top X" /> is singular, and does not exist for Huber or LASSO.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Way 2 · Training</span>
                <div>
                  <strong>Iterative (Gradient Descent · Ch. 11):</strong> start from a guess{' '}
                  <MathFormula tex="\mathbf{w}^{(0)}" /> and repeatedly step downhill:{' '}
                  <span className="gn-green">
                    <MathFormula tex="\mathbf{w}^{(t+1)} = \mathbf{w}^{(t)} - \eta\,\nabla_{\mathbf{w}} L(\mathbf{w}^{(t)})" />
                  </span>
                  . No matrix inverse, scales to huge <MathFormula tex="D, N" />, and works on any
                  differentiable loss (Huber, neural nets).
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Finding the Weights — One-Feature Formulas Kept Together */}
        <section className="gn-row">
          <div className="gn-label">Way 1 · 1D formula</div>
          <div className="gn-body">
            <p className="gn-note">
              Set <MathFormula tex="\frac{\partial L}{\partial w_0}=0" /> and{' '}
              <MathFormula tex="\frac{\partial L}{\partial w_1}=0" /> to get the exact least-squares formulas (live values from your{' '}
              <MathFormula tex={`N=${pts.length}`} /> points shown underneath):
            </p>

            <div className="gn-formula-group gn-math-lg">
              <div className="gn-formula-item">
                <MathFormula tex="\bar{x} = \frac{1}{N}\sum_{i=1}^{N} x_i" />
                <span className="gn-formula-live">= {stats.xMean.toFixed(3)}</span>
              </div>
              <div className="gn-formula-item">
                <span className="gn-blue">
                  <MathFormula tex="\bar{y} = \frac{1}{N}\sum_{i=1}^{N} y_i" />
                </span>
                <span className="gn-formula-live gn-blue">= {stats.yMean.toFixed(3)}</span>
              </div>
              <div className="gn-formula-item">
                <MathFormula tex="\operatorname{Var}(x) = \frac{1}{N}\sum_{i=1}^{N} x_i^2 - \bar{x}^2" />
                <span className="gn-formula-live">= {stats.varX.toFixed(3)}</span>
              </div>
              <div className="gn-formula-item">
                <MathFormula tex="\operatorname{Cov}(x,y) = \frac{1}{N}\sum_{i=1}^{N} x_i y_i - \bar{x}\bar{y}" />
                <span className="gn-formula-live">= {stats.covXY.toFixed(3)}</span>
              </div>
              <div className="gn-formula-item">
                <span className="gn-green">
                  <MathFormula tex="w_1 = \frac{\operatorname{Cov}(x,y)}{\operatorname{Var}(x)}" />
                </span>
                <span className="gn-formula-live gn-green">= {stats.w1.toFixed(3)}</span>
              </div>
              <div className="gn-formula-item">
                <span className="gn-green">
                  <MathFormula tex="w_0 = \bar{y} - w_1 \bar{x}" />
                </span>
                <span className="gn-formula-live gn-green">= {stats.w0.toFixed(3)}</span>
              </div>
            </div>

            <details className="gn-details">
              <summary>Step-by-step derivation (1D normal equations)</summary>
              <div className="gn-details-body">
                <MathFormula
                  tex="\frac{\partial L}{\partial w_0} = \frac{1}{N}\sum_{i=1}^N (w_0 + w_1 x_i - y_i) = 0 \;\implies\; w_0 + w_1 \bar{x} = \bar{y} \;\implies\; w_0 = \bar{y} - w_1 \bar{x}"
                  display
                />
                <MathFormula
                  tex="\frac{\partial L}{\partial w_1} = \frac{1}{N}\sum_{i=1}^N (w_0 + w_1 x_i - y_i)x_i = 0 \;\implies\; w_0 \bar{x} + w_1 \frac{1}{N}\sum x_i^2 = \frac{1}{N}\sum x_i y_i"
                  display
                />
                <p className="gn-note">
                  Substitute <MathFormula tex="w_0 = \bar{y} - w_1\bar{x}" /> into the second equation:
                </p>
                <MathFormula
                  tex="w_1\!\left(\frac{1}{N}\sum x_i^2 - \bar{x}^2\right) = \frac{1}{N}\sum x_i y_i - \bar{x}\bar{y} \;\implies\; w_1 = \frac{\operatorname{Cov}(x,y)}{\operatorname{Var}(x)}"
                  display
                />
              </div>
            </details>
          </div>
        </section>

        {/* 4. Compact Matrix Form Block */}
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Way 1 · Matrix form</div>
          <div className="gn-body">
            <p className="gn-note">
              For <MathFormula tex="D" /> features (or basis terms like <MathFormula tex="[1,\, x,\, x^2]" />), prepend{' '}
              <MathFormula tex="x_{i0}=1" /> so <MathFormula tex="X \in \mathbb{R}^{N\times(D+1)}" /> and{' '}
              <MathFormula tex="\mathbf{w} \in \mathbb{R}^{D+1}" />:
            </p>

            <div className="gn-matrix-block gn-math-lg">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Predictions</span>
                <div className="gn-green">
                  <MathFormula tex="\hat{\mathbf{y}} = X\mathbf{w}" />
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">Loss</span>
                <div className="gn-red">
                  <MathFormula tex="L(\mathbf{w}) = \frac{1}{2N}(X\mathbf{w} - \mathbf{y})^\top(X\mathbf{w} - \mathbf{y})" />
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">Gradient</span>
                <div>
                  <MathFormula tex="\nabla_{\mathbf{w}} L(\mathbf{w}) = \frac{1}{N}\!\left(X^\top X \mathbf{w} - X^\top \mathbf{y}\right)" />
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Normal eqs.</span>
                <div>
                  <MathFormula tex="X^\top X \mathbf{w} = X^\top \mathbf{y}" />
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Closed form</span>
                <div className="gn-green">
                  <MathFormula tex="\mathbf{w} = (X^\top X)^{-1} X^\top \mathbf{y}" />
                </div>
              </div>
            </div>

            <p className="gn-note">
              <MathFormula tex="X^\top X" /> is invertible iff <MathFormula tex="\operatorname{rank}(X) = D + 1 \le N" />.
              Fitted values on the training data are{' '}
              <span className="gn-green">
                <MathFormula tex="\hat{\mathbf{y}} = X(X^\top X)^{-1}X^\top \mathbf{y}" />
              </span>{' '}
              (hat matrix <MathFormula tex="H = X(X^\top X)^{-1}X^\top" />).
            </p>

            <details className="gn-details">
              <summary>Matrix calculus derivation of ∇L</summary>
              <div className="gn-details-body">
                <MathFormula
                  tex="L(\mathbf{w}) = \frac{1}{2N}\!\left(\mathbf{w}^\top (X^\top X)\mathbf{w} - 2\mathbf{y}^\top X\mathbf{w} + \mathbf{y}^\top \mathbf{y}\right)"
                  display
                />
                <p className="gn-note">
                  Since <MathFormula tex="X^\top X" /> is symmetric, <MathFormula tex="\nabla_{\mathbf{w}}(\mathbf{w}^\top A\mathbf{w}) = 2A\mathbf{w}" /> and{' '}
                  <MathFormula tex="\nabla_{\mathbf{w}}(\mathbf{c}^\top \mathbf{w}) = \mathbf{c}" /> with <MathFormula tex="\mathbf{c} = X^\top \mathbf{y}" />:
                </p>
                <MathFormula
                  tex="\nabla_{\mathbf{w}} L(\mathbf{w}) = \frac{1}{2N}\!\left(2 X^\top X\mathbf{w} - 2 X^\top \mathbf{y}\right) = \frac{1}{N}\!\left(X^\top X\mathbf{w} - X^\top \mathbf{y}\right) = \mathbf{0}"
                  display
                />
              </div>
            </details>
          </div>
        </section>

        {/* 5. Way 2: Iterative Training (Gradient Descent) */}
        <section className="gn-row">
          <div className="gn-label gn-label-green">Way 2 · Training</div>
          <div className="gn-body">
            <p className="gn-note">
              Instead of solving <MathFormula tex="\nabla L = \mathbf{0}" /> directly, start at{' '}
              <MathFormula tex="(w_0, w_1) = (0, 0)" /> and nudge the weights downhill with{' '}
              <MathFormula tex="\mathbf{w} \leftarrow \mathbf{w} - \eta\,\nabla_{\mathbf{w}} L(\mathbf{w})" />.
              Press <strong>▶ Train</strong> (or <strong>Step +1</strong>) to watch iterative training
              walk right onto the exact same line as Way 1&rsquo;s formula (deep dive in{' '}
              <strong>Chapter 11</strong>):
            </p>
            <FormulaVsTrainingDemo pts={pts} />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ── Optional Expandable Notes (Tucked Quietly Below the Main Path) ── */}
      <div className="gn-extra-stack">
        <details className="gn-details" style={{ borderTop: 'none', paddingTop: 0, marginTop: 0 }}>
          <summary>Categorical features &amp; the one-hot rank trap (Commute example)</summary>
          <div className="gn-details-body">
            <CompactOneHotDemo />
          </div>
        </details>

        <details className="gn-details">
          <summary>Outliers &amp; robust loss (Squared vs. Absolute vs. Huber)</summary>
          <div className="gn-details-body">
            <CompactOutlierDemo />
          </div>
        </details>

        <details className="gn-details">
          <summary>Quick self-check (6 exam questions)</summary>
          <div className="gn-details-body">
            <QuizSection questions={CH3_QUIZ} />
          </div>
        </details>
      </div>
    </article>
  );
}
