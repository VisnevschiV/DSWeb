import { QuizSection, type QuizQuestion } from '../components/ExamTools';
import { MathFormula } from '../components/Math';
import {
  OverfitRescueLab,
  RegularisationPathsLab,
  RidgeVsLassoGeometryLab,
  StandardisationDemo,
} from '../components/ch6/RegularisationLabs';

const CH6_QUIZ: QuizQuestion[] = [
  {
    id: 'c6-q1',
    question:
      'Which of these models REQUIRE standardising input features (x ↦ (x − μ)/σ) before fitting so that changing units (e.g. °C → °F) does not change predictions?',
    options: [
      'Only Ridge Regression',
      'Only Plain Linear Regression (OLS)',
      'Both Ridge (ℓ₂) and LASSO (ℓ₁) — plain OLS predictions are already scale-invariant',
      'None of them — linear models never depend on feature scale',
    ],
    correctIndex: 2,
    explanation:
      'Plain OLS rescales wᵢ by 1/c when xᵢ is scaled by c, keeping predictions identical. Both Ridge (λΣwᵢ²) and LASSO (λΣ|wᵢ|) directly penalise the size of wᵢ, so raw units unfairly distort the penalty unless features are standardised.',
  },
  {
    id: 'c6-q2',
    question: 'Are Ridge and LASSO different model families from Linear Regression, and how do they “improve” it?',
    options: [
      'They replace the line with a high-degree polynomial curve',
      'They fit the exact same linear model ŷ = Xw, but penalise large weights to cut variance (overfitting) and improve unseen test error — at the cost of slightly higher training error (bias)',
      'They always achieve lower training error than plain OLS',
      'They eliminate both bias and variance simultaneously',
    ],
    correctIndex: 1,
    explanation:
      'Ridge and LASSO are regularised ways of training linear regression. Plain OLS already minimises training error; Ridge/LASSO trade a small increase in bias (training error) for a large drop in variance (test error).',
  },
  {
    id: 'c6-q3',
    question: 'Why do we NOT penalise the intercept w₀, and how does centring y simplify the math?',
    options: [
      'Varying w₀ only shifts predictions vertically (not complexity); centring outputs (mean 0) makes w₀ = 0 automatically',
      'Because w₀ is always negative',
      'Because penalising w₀ makes XᵀX + λI non-invertible',
      'Because w₀ depends on the units of x',
    ],
    correctIndex: 0,
    explanation:
      'Vertical translation does not make a model wiggly or overfit. When inputs are standardised and outputs are centred (ȳ = 0), the optimal intercept is w₀ = 0.',
  },
  {
    id: 'c6-q4',
    question:
      'For standardised inputs and centred outputs, what is the closed-form solution to Ridge Regression min_w (Xw − y)ᵀ(Xw − y) + λwᵀw?',
    options: [
      'w_ridge = (XᵀX)⁻¹Xᵀy + λI',
      'w_ridge = (XᵀX + λI_D)⁻¹Xᵀy',
      'w_ridge = (XᵀX − λI_D)⁻¹Xᵀy',
      'Ridge has no closed-form solution',
    ],
    correctIndex: 1,
    explanation:
      'Setting ∇_w L_ridge = 2((XᵀX + λI_D)w − Xᵀy) = 0 yields w_ridge = (XᵀX + λI_D)⁻¹Xᵀy — and adding λI_D (λ > 0) guarantees the matrix is always invertible.',
  },
  {
    id: 'c6-q5',
    question: 'Why does LASSO (ℓ₁) produce sparse models with EXACT zeros while Ridge (ℓ₂) rarely does?',
    options: [
      'LASSO uses a closed-form matrix inverse that drops columns',
      'The ℓ₁ constraint Σ|wᵢ| ≤ R is a diamond with sharp corners on the coordinate axes, so expanding OLS loss ellipses frequently hit a corner where one or more wᵢ = 0',
      'Ridge only penalises positive weights',
      'LASSO forces all weights to be integers',
    ],
    correctIndex: 1,
    explanation:
      'Ridge’s circular constraint wᵀw ≤ R has a smooth round boundary, so tangency almost never lands on an axis. LASSO’s pointy diamond corners sit directly on the axes, producing exact zeros.',
  },
  {
    id: 'c6-q6',
    question:
      'In the constrained form min_w (Xw − y)ᵀ(Xw − y) subject to wᵀw ≤ R (or Σ|wᵢ| ≤ R), how does budget R correspond to λ?',
    options: [
      'λ = 0 corresponds to R = 0; λ → ∞ corresponds to R → ∞',
      'λ = 0 corresponds to R ≥ ‖w_OLS‖ (constraint inactive → plain OLS); λ → ∞ corresponds to R → 0 (forces w = 0)',
      'λ and R are always equal',
      'R is fixed at 1 for all datasets',
    ],
    correctIndex: 1,
    explanation:
      'λ and R move in opposite directions: shrinking λ expands budget R until it covers w_OLS (plain OLS); raising λ → ∞ collapses R → 0 (maximum shrinkage / underfitting).',
  },
];

export function Chapter06() {
  return (
    <article className="gn-sheet">
      {/* ── Prominent Blue Title & Quiet Color Key ── */}
      <header className="gn-header">
        <h1 className="gn-title">Regularisation (Ridge &amp; LASSO)</h1>
        <div className="gn-legend" aria-label="Color legend">
          <span className="gn-legend-item gn-blue">
            <span className="gn-swatch-dot" />
            Plain OLS &amp; true signal (<MathFormula tex="\mathbf{w}_{\text{OLS}},\, w_1" />)
          </span>
          <span className="gn-legend-item gn-green">
            <span className="gn-swatch-line" />
            Prep, budget &amp; sparse LASSO (<MathFormula tex="R,\, \mathbf{w}_{\text{lasso}}" />)
          </span>
          <span className="gn-legend-item gn-red">
            <span className="gn-swatch-gap" />
            Overfitting, weight tax &amp; shrinkage (<MathFormula tex="\lambda,\, \mathbf{w}^*" />)
          </span>
        </div>
      </header>

      {/* ── 3-Second Visual Comparison: OLS vs. Ridge vs. LASSO ── */}
      <div style={{ overflowX: 'auto', marginBottom: '1.1rem' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '0.84rem',
            lineHeight: 1.48,
            background: 'var(--surface)',
            border: '1px solid var(--gn-rule)',
          }}
        >
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.48rem 0.55rem' }}>Method</th>
              <th style={{ padding: '0.48rem 0.55rem' }}>Weight tax added</th>
              <th style={{ padding: '0.48rem 0.55rem' }}>Budget shape</th>
              <th style={{ padding: '0.48rem 0.55rem' }}>Exact 0s?</th>
              <th style={{ padding: '0.48rem 0.55rem' }}>One-shot formula?</th>
              <th style={{ padding: '0.48rem 0.55rem' }}>Standardise first?</th>
              <th style={{ padding: '0.48rem 0.55rem' }}>Exam note</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.48rem 0.55rem', fontWeight: 700 }} className="gn-blue">Plain OLS</td>
              <td style={{ padding: '0.48rem 0.55rem' }}>None (<MathFormula tex="\lambda = 0" />)</td>
              <td style={{ padding: '0.48rem 0.55rem' }}>No fence</td>
              <td style={{ padding: '0.48rem 0.55rem' }}>No</td>
              <td style={{ padding: '0.48rem 0.55rem' }}><MathFormula tex="(X^\top X)^{-1}X^\top y" /></td>
              <td style={{ padding: '0.48rem 0.55rem' }}>No</td>
              <td style={{ padding: '0.48rem 0.55rem', color: 'var(--amber)' }}>Breaks if <MathFormula tex="X^\top X" /> singular; overfits noisy cols.</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.48rem 0.55rem', fontWeight: 700 }} className="gn-blue">Ridge (<MathFormula tex="\ell_2" />)</td>
              <td style={{ padding: '0.48rem 0.55rem' }}><MathFormula tex="+\,\lambda \sum w_i^2" /></td>
              <td style={{ padding: '0.48rem 0.55rem' }}><strong>Smooth circle</strong></td>
              <td style={{ padding: '0.48rem 0.55rem' }} className="gn-red">Rarely (shrinks near 0)</td>
              <td style={{ padding: '0.48rem 0.55rem' }} className="gn-green"><MathFormula tex="(X^\top X + \lambda I)^{-1}X^\top y" /></td>
              <td style={{ padding: '0.48rem 0.55rem', fontWeight: 700 }} className="gn-red">YES!</td>
              <td style={{ padding: '0.48rem 0.55rem', color: 'var(--amber)' }}><strong>Always invertible</strong> for <MathFormula tex="\lambda>0" />! Never penalise <MathFormula tex="w_0" />.</td>
            </tr>
            <tr>
              <td style={{ padding: '0.48rem 0.55rem', fontWeight: 700 }} className="gn-green">LASSO (<MathFormula tex="\ell_1" />)</td>
              <td style={{ padding: '0.48rem 0.55rem' }}><MathFormula tex="+\,\lambda \sum |w_i|" /></td>
              <td style={{ padding: '0.48rem 0.55rem' }}><strong>Pointy diamond</strong></td>
              <td style={{ padding: '0.48rem 0.55rem', fontWeight: 700 }} className="gn-green">YES! (Sparse)</td>
              <td style={{ padding: '0.48rem 0.55rem' }} className="gn-red">No (iterative / QP)</td>
              <td style={{ padding: '0.48rem 0.55rem', fontWeight: 700 }} className="gn-red">YES!</td>
              <td style={{ padding: '0.48rem 0.55rem', color: 'var(--amber)' }}>Diamond corners sit on axes → deletes junk columns!</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          1. THE PROBLEM WE ARE TRYING TO SOLVE
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">1. The Problem: Why Plain Linear Regression Overfits</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-red">The problem</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-blue">
              <MathFormula tex="\mathcal{L}_{\text{OLS}}(\mathbf{w}) = (\mathbf{X}\mathbf{w} - \mathbf{y})^\top(\mathbf{X}\mathbf{w} - \mathbf{y})" display />
            </div>
            <p className="gn-note">
              Plain Linear Regression (OLS) only cares about making training error tiny — it has{' '}
              <span className="gn-red">no speed limit on how huge the weights <MathFormula tex="w_i" /> can get</span>.
              When you have lots of noisy columns, OLS assigns crazy huge positive and negative weights just
              to cancel out training noise. Train error hits 0, while{' '}
              <strong className="gn-red">test error blows up (overfitting)</strong>.
            </p>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-green">The simple fix</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Same formula!</span>
                <div>
                  Ridge and LASSO are <strong>not</strong> fancy new curves — they still predict with the{' '}
                  <strong>exact same straight-line formula</strong>{' '}
                  <MathFormula tex="\hat{y} = w_0 + w_1 x_1 + \dots + w_D x_D" />.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Just add a weight tax</span>
                <div>
                  During training, we add a <span className="gn-red">tax on big weights</span> (controlled by
                  knob <MathFormula tex="\lambda \ge 0" />). Smaller weights stop the model from chasing
                  random noise, cutting <strong>test error</strong> dramatically.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">The catch</span>
                <div>
                  Training error goes up a tiny bit (a little extra <strong>bias</strong>). That&rsquo;s a
                  great trade when OLS overfits — just don&rsquo;t crank <MathFormula tex="\lambda" /> too
                  high or every weight shrinks to 0 (<span className="gn-red">underfitting</span>)!
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          2. PREPROCESSING (BEFORE APPLYING ANY REGULARISER)
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">2. Preprocessing First: Standardisation &amp; Centring</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Why &amp; how</div>
          <div className="gn-body">
            <p className="gn-note">
              Before applying <em>any</em> regularised regression (Ridge <strong>or</strong> LASSO),
              prepare the data so the penalty treats every feature fairly:
            </p>
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">1. Never penalise w₀</span>
                <div>
                  Changing the intercept <MathFormula tex="w_0" /> only translates predictions vertically
                  — it does <strong>not</strong> increase complexity. If we{' '}
                  <strong>centre outputs</strong> (<MathFormula tex="\bar{y} = 0" />), then{' '}
                  <MathFormula tex="w_0 = 0" /> automatically!
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">2. The scaling trap</span>
                <div>
                  Converting temperature from <MathFormula tex="^\circ\text{C}" /> to{' '}
                  <MathFormula tex="^\circ\text{F}" /> (<MathFormula tex="x = \frac{5}{9}x' - \frac{160}{9}" />)
                  shrinks the slope to <MathFormula tex="\frac{5}{9}w_1" /> — silently cutting an{' '}
                  <MathFormula tex="\ell_2" /> penalty to <span className="gn-red"><MathFormula tex="\frac{25}{81}w_1^2" /></span>{' '}
                  and an <MathFormula tex="\ell_1" /> penalty to <span className="gn-red"><MathFormula tex="\frac{5}{9}|w_1|" /></span>!
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">3. Standardise inputs</span>
                <div className="gn-green">
                  Compute each feature&rsquo;s mean <MathFormula tex="\mu" /> and std{' '}
                  <MathFormula tex="\sigma" />, then map{' '}
                  <MathFormula tex="x \;\longmapsto\; \dfrac{x - \mu}{\sigma}" /> (mean 0, variance 1).
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label">Which models need it?</div>
          <div className="gn-body">
            <div style={{ overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '0.88rem',
                  background: 'var(--surface)',
                  border: '1px solid var(--gn-rule)',
                  borderRadius: '8px',
                }}
              >
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)', color: 'var(--text-muted)' }}>
                    <th style={{ textAlign: 'left', padding: '0.5rem 0.65rem' }}>Regression Method</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem 0.65rem' }}>Needs Standardisation?</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem 0.65rem' }}>Why</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.5rem 0.65rem', fontWeight: 600 }} className="gn-blue">
                      Plain Linear Regression (OLS)
                    </td>
                    <td style={{ padding: '0.5rem 0.65rem', fontWeight: 700 }}>No (scale-invariant)</td>
                    <td style={{ padding: '0.5rem 0.65rem', color: 'var(--text-secondary)' }}>
                      Scaling <MathFormula tex="x_j" /> by <MathFormula tex="c" /> just scales{' '}
                      <MathFormula tex="w_j" /> by <MathFormula tex="1/c" /> — predictions{' '}
                      <MathFormula tex="\hat{y}" /> stay identical.
                    </td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.5rem 0.65rem', fontWeight: 600 }} className="gn-green">
                      Ridge Regression (<MathFormula tex="\ell_2" />)
                    </td>
                    <td style={{ padding: '0.5rem 0.65rem', fontWeight: 700 }} className="gn-red">
                      YES — Required
                    </td>
                    <td style={{ padding: '0.5rem 0.65rem', color: 'var(--text-secondary)' }}>
                      Penalty <MathFormula tex="\lambda\sum w_i^2" /> shrinks features in smaller units
                      much harder unless all features share variance 1.
                    </td>
                  </tr>
                  <tr>
                    <td style={{ padding: '0.5rem 0.65rem', fontWeight: 600 }} className="gn-green">
                      LASSO (<MathFormula tex="\ell_1" />)
                    </td>
                    <td style={{ padding: '0.5rem 0.65rem', fontWeight: 700 }} className="gn-red">
                      YES — Required
                    </td>
                    <td style={{ padding: '0.5rem 0.65rem', color: 'var(--text-secondary)' }}>
                      Penalty <MathFormula tex="\lambda\sum |w_i|" /> would unfairly zero out features
                      solely because of their measurement units.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <StandardisationDemo />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          3. METHOD 1: RIDGE REGRESSION (L2)
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">3. Ridge Regression (<MathFormula tex="\ell_2" /> / Weight Decay)</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-red">Objective</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-blue">
              <MathFormula
                tex="\mathcal{L}_{\text{ridge}}(\mathbf{w}) = (\mathbf{X}\mathbf{w} - \mathbf{y})^\top(\mathbf{X}\mathbf{w} - \mathbf{y}) + \color{#dc2626}{\lambda \sum_{i=1}^{D} w_i^2} = (\mathbf{X}\mathbf{w} - \mathbf{y})^\top(\mathbf{X}\mathbf{w} - \mathbf{y}) + \color{#dc2626}{\lambda \mathbf{w}^\top \mathbf{w}}"
                display
              />
            </div>
            <p className="gn-note">
              Equivalent constrained problem (Lagrangian form): minimise OLS error subject to the{' '}
              <strong>circular disk</strong> <MathFormula tex="\mathbf{w}^\top\mathbf{w} \le R" />.
            </p>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-green">How it improves OLS</div>
          <div className="gn-body">
            <div className="gn-math-lg gn-green">
              <MathFormula
                tex="\mathbf{w}_{\text{ridge}} = \left(\mathbf{X}^\top\mathbf{X} + \lambda \mathbf{I}_D\right)^{-1}\mathbf{X}^\top\mathbf{y}"
                display
              />
            </div>
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">1. Dampens noise</span>
                <div>
                  Pulls all weights smoothly toward 0 (weight decay), preventing huge opposing weights on
                  noisy or correlated features.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">2. Always invertible</span>
                <div>
                  Even when plain OLS breaks (<MathFormula tex="\mathbf{X}^\top\mathbf{X}" /> singular or{' '}
                  <MathFormula tex="D > N" />), adding <MathFormula tex="\lambda\mathbf{I}_D" /> (
                  <MathFormula tex="\lambda > 0" />) guarantees a unique, exact closed-form solution!
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">Limitation</span>
                <div>
                  Because the <MathFormula tex="\ell_2" /> circle is smooth and round, weights shrink
                  near 0 but <strong>rarely hit exact 0</strong> — irrelevant noise features still stay
                  in the model.
                </div>
              </div>
            </div>

            <details className="gn-details">
              <summary>Step-by-step gradient derivation (Slide 7)</summary>
              <div className="gn-details-body">
                <MathFormula
                  tex="\mathcal{L}_{\text{ridge}}(\mathbf{w}) = \mathbf{w}^\top\mathbf{X}^\top\mathbf{X}\mathbf{w} - 2\mathbf{y}^\top\mathbf{X}\mathbf{w} + \mathbf{y}^\top\mathbf{y} + \lambda\mathbf{w}^\top\mathbf{w}"
                  display
                />
                <MathFormula
                  tex="\nabla_{\mathbf{w}}\mathcal{L}_{\text{ridge}} = 2(\mathbf{X}^\top\mathbf{X})\mathbf{w} - 2\mathbf{X}^\top\mathbf{y} + 2\lambda\mathbf{w} = 2\Big((\mathbf{X}^\top\mathbf{X} + \lambda\mathbf{I}_D)\mathbf{w} - \mathbf{X}^\top\mathbf{y}\Big) = \mathbf{0}"
                  display
                />
                <MathFormula
                  tex="\implies \left(\mathbf{X}^\top\mathbf{X} + \lambda\mathbf{I}_D\right)\mathbf{w} = \mathbf{X}^\top\mathbf{y} \;\implies\; \mathbf{w}_{\text{ridge}} = \left(\mathbf{X}^\top\mathbf{X} + \lambda\mathbf{I}_D\right)^{-1}\mathbf{X}^\top\mathbf{y}"
                  display
                />
              </div>
            </details>
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          4. METHOD 2: LASSO (L1)
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">4. LASSO (<MathFormula tex="\ell_1" /> · Sparse Feature Selection)</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-red">Objective</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-blue">
              <MathFormula
                tex="\mathcal{L}_{\text{lasso}}(\mathbf{w}) = (\mathbf{X}\mathbf{w} - \mathbf{y})^\top(\mathbf{X}\mathbf{w} - \mathbf{y}) + \color{#dc2626}{\lambda \sum_{i=1}^{D} |w_i|}"
                display
              />
            </div>
            <p className="gn-note">
              <strong>LASSO</strong> = <em>Least Absolute Shrinkage and Selection Operator</em>.
              Equivalent constrained problem: minimise OLS error subject to the{' '}
              <strong>pointy diamond</strong> <MathFormula tex="\sum_{i=1}^{D} |w_i| \le R" />.
            </p>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-green">How it improves OLS</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">1. Exact zeros (sparsity)</span>
                <div>
                  The diamond&rsquo;s sharp corners sit directly on the coordinate axes — so expanding
                  OLS ellipses hit a corner first, forcing irrelevant weights to{' '}
                  <strong className="gn-green">exact 0</strong>.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">2. Feature selection</span>
                <div>
                  Automatically drops useless noise features, yielding simpler, faster, more
                  interpretable linear models that outperform both OLS and Ridge when the true signal is
                  sparse.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">Limitation</span>
                <div>
                  Because <MathFormula tex="|w_i|" /> is not differentiable at 0, there is{' '}
                  <strong>no simple closed-form formula</strong> — weights must be found iteratively
                  (e.g., coordinate descent or sub-gradient methods).
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          5. HEAD-TO-HEAD: GEOMETRY, PATHS & RESCUING OVERFITTING
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">5. Ridge vs. LASSO Head-to-Head</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label">λ ↔ R geometry</div>
          <div className="gn-body">
            <p className="gn-note">
              In both methods, penalty <MathFormula tex="\lambda" /> and budget <MathFormula tex="R" />{' '}
              move in opposite directions: <MathFormula tex="\lambda = 0 \iff R \ge \|\mathbf{w}_{\text{OLS}}\|" />{' '}
              (constraint inactive → plain OLS), while <MathFormula tex="\lambda \to \infty \iff R \to 0" />{' '}
              (forces <MathFormula tex="\mathbf{w} = \mathbf{0}" />). Press{' '}
              <strong>▶ Sweep λ: ∞ → 0</strong> to see LASSO hit the corner at exact{' '}
              <strong className="gn-green">w₁ = 0</strong>:
            </p>
            <RidgeVsLassoGeometryLab />
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-blue">Weight paths</div>
          <div className="gn-body">
            <p className="gn-note">
              As <MathFormula tex="\lambda" /> decreases (moving right), watch Ridge pull all 6 weights
              away from 0 smoothly while <strong className="gn-green">LASSO</strong> keeps the 3 noise
              weights pinned at <strong>exact 0</strong>:
            </p>
            <RegularisationPathsLab />
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-green">Does it beat OLS?</div>
          <div className="gn-body">
            <p className="gn-note">
              Back to Chapter 5&rsquo;s overfitting trap (<MathFormula tex="y_i = x_{i,1} + \mathcal{N}(0, 0.2^2)" />{' '}
              with 49 pure-noise features): compare <strong>OLS</strong>, <strong>Ridge</strong>, and{' '}
              <strong className="gn-green">LASSO</strong> directly on unseen test error:
            </p>
            <OverfitRescueLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ── Expandable Exam Self-Check ── */}
      <details className="gn-details">
        <summary>Quick self-check ({CH6_QUIZ.length} exam questions)</summary>
        <div className="gn-details-body">
          <QuizSection questions={CH6_QUIZ} />
        </div>
      </details>
    </article>
  );
}
