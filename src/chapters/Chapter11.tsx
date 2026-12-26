import { QuizSection, type QuizQuestion } from '../components/ExamTools';
import { MathFormula } from '../components/Math';
import {
  BatchVsSgdLab,
  GradientContourAndStepSizeLab,
  NewtonVsGdLab,
  SubgradientAndProjectedGdLab,
} from '../components/ch11/GradientOptLabs';

const CH11_QUIZ: QuizQuestion[] = [
  {
    id: 'c11-q1',
    question:
      'Geometrically, how is the gradient vector ∇f(x) oriented relative to the contour curve (level set) f(x) = c passing through x?',
    options: [
      'Tangent (parallel) to the contour curve',
      'Orthogonal (perpendicular) to the contour curve, pointing in the direction of steepest INCREASE',
      'Orthogonal to the contour curve, pointing in the direction of steepest DECREASE',
      'Always pointing directly toward the global minimum',
    ],
    correctIndex: 1,
    explanation:
      'Along any tangent direction d to a level curve, f does not change so ∇f(x)ᵀd = 0 (orthogonal!). By Cauchy–Schwarz, ∇f(x) points in the steepest uphill direction, so −∇f(x) is the steepest descent direction.',
  },
  {
    id: 'c11-q2',
    question:
      'What happens in Gradient Descent w⁽ᵗ⁺¹⁾ = w⁽ᵗ⁾ − η∇L(w⁽ᵗ⁾) if the step size η is too large?',
    options: [
      'It converges in exactly 1 step',
      'It overshoots the valley, zig-zags violently, and can diverge to ∞',
      'It automatically scales itself down using the Hessian',
      'It becomes identical to Stochastic Gradient Descent',
    ],
    correctIndex: 1,
    explanation:
      'For a quadratic bowl with max curvature λ_max, GD is only stable for η < 2/λ_max. Above that threshold, each step overshoots further than the previous one and diverges.',
  },
  {
    id: 'c11-q3',
    question:
      'Why does Stochastic Gradient Descent (SGD) with a CONSTANT step size η usually fail to stop at the exact minimum w*?',
    options: [
      'Because a single sample gradient is a biased estimator of the full gradient',
      'Because even at w* where the full gradient is 0, individual sample gradients ∇ℓᵢ(w*) are generally non-zero, causing SGD to bounce inside a noise ball around w*',
      'Because SGD requires inverting the Hessian matrix',
      'Because SGD only works for non-convex functions',
    ],
    correctIndex: 1,
    explanation:
      'Individual gradients average to 0 at w* (unbiased!), but each single sample still pushes w away from w*. Diminishing the step size ηₜ → 0 (with Σηₜ = ∞, Σηₜ² < ∞) lets SGD settle into w*.',
  },
  {
    id: 'c11-q4',
    question:
      'For f(w) = |w|, what is the subdifferential ∂f(0) at the non-differentiable kink w = 0?',
    options: [
      'Empty set ∅ (no subgradient exists)',
      'Only {0}',
      'The entire closed interval [−1, +1]',
      'Only {−1, +1}',
    ],
    correctIndex: 2,
    explanation:
      'Any slope g ∈ [−1, +1] gives a line y = g·w that stays globally below |w| everywhere (|w| ≥ 0 + g(w − 0)). Because 0 ∈ ∂f(0), w = 0 is verified as the global minimum.',
  },
  {
    id: 'c11-q5',
    question:
      'How does Projected Gradient Descent (PGD) solve a constrained convex problem min f(w) subject to w ∈ C?',
    options: [
      'Ignore the constraint during training and divide w by 10 at the end',
      'Take a normal gradient step w̃ = w⁽ᵗ⁾ − η∇f(w⁽ᵗ⁾), then project w̃ onto the nearest point in C: w⁽ᵗ⁺¹⁾ = Π_C(w̃)',
      'Replace f(w) with a linear function',
      'Only move along the coordinate axes',
    ],
    correctIndex: 1,
    explanation:
      'Every PGD iteration performs (1) an unconstrained gradient descent step and (2) Euclidean projection Π_C(w̃) = argmin_{u∈C} ‖u − w̃‖₂ back into the convex feasible set C.',
  },
  {
    id: 'c11-q6',
    question:
      'What is the main computational bottleneck of Newton’s method w⁽ᵗ⁺¹⁾ = w⁽ᵗ⁾ − H(w⁽ᵗ⁾)⁻¹∇f(w⁽ᵗ⁾) in high dimensions D?',
    options: [
      'It converges slower than Gradient Descent in number of iterations',
      'It requires tuning a sensitive step-size hyperparameter η',
      'Forming and inverting the D × D Hessian matrix costs O(D³) per iteration (and O(D²) memory)',
      'It cannot be used on quadratic functions',
    ],
    correctIndex: 2,
    explanation:
      'Newton enjoys quadratic convergence (very few iterations, exact 1-step jump on quadratics), but computing and solving the D × D Hessian linear system costs O(D³) per step — prohibitive when D is in the thousands or millions.',
  },
];

export function Chapter11() {
  return (
    <article className="gn-sheet">
      {/* ── Prominent Blue Title & Quiet Color Key ── */}
      <header className="gn-header">
        <h1 className="gn-title">Gradient Descent Optimisation</h1>
        <div className="gn-legend" aria-label="Color legend">
          <span className="gn-legend-item gn-blue">
            <span className="gn-swatch-dot" />
            Objective, iterates &amp; Batch GD (<MathFormula tex="L(\mathbf{w}),\, \mathbf{w}^{(t)}" />)
          </span>
          <span className="gn-legend-item gn-green">
            <span className="gn-swatch-line" />
            Descent step, optimum &amp; Newton (<MathFormula tex="-\nabla L,\, \mathbf{w}^*,\, \Pi_C" />)
          </span>
          <span className="gn-legend-item gn-red">
            <span className="gn-swatch-gap" />
            Uphill gradient, instability &amp; non-smooth kinks (<MathFormula tex="+\nabla L,\, \eta > 2/\lambda_{\max}" />)
          </span>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════
          1. CALCULUS BACKGROUND: GRADIENTS, CONTOURS & HESSIANS
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">1. Calculus Background: Gradients &amp; Hessians</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Gradient facts</div>
          <div className="gn-body">
            <div className="gn-formula-group gn-math-lg">
              <div className="gn-formula-item">
                <span className="gn-red">
                  <MathFormula tex="\nabla f(\mathbf{x}) = \begin{bmatrix}\frac{\partial f}{\partial x_1} & \cdots & \frac{\partial f}{\partial x_D}\end{bmatrix}^\top" />
                </span>
                <span className="gn-formula-live">Points in the direction of steepest INCREASE</span>
              </div>
              <div className="gn-formula-item">
                <span className="gn-green">
                  <MathFormula tex="-\nabla f(\mathbf{x}) \perp \text{contour } \{f(\mathbf{x}) = c\}" />
                </span>
                <span className="gn-formula-live">Orthogonal to level curves → steepest DECREASE</span>
              </div>
            </div>

            <details className="gn-details">
              <summary>Why is ∇f orthogonal to contours &amp; steepest uphill? (2-line proof)</summary>
              <div className="gn-details-body">
                <p className="gn-note" style={{ marginTop: 0 }}>
                  First-order Taylor expansion for a tiny unit step <MathFormula tex="\varepsilon\mathbf{u}" /> (
                  <MathFormula tex="\|\mathbf{u}\|_2 = 1" />):
                </p>
                <MathFormula
                  tex="f(\mathbf{x} + \varepsilon\mathbf{u}) \approx f(\mathbf{x}) + \varepsilon\,\nabla f(\mathbf{x})^\top\mathbf{u}"
                  display
                />
                <p className="gn-note">
                  <strong>1. Orthogonal to contours:</strong> If <MathFormula tex="\mathbf{u}" /> moves along the level
                  curve <MathFormula tex="f = c" />, then <MathFormula tex="f(\mathbf{x}+\varepsilon\mathbf{u}) = f(\mathbf{x}) \implies \nabla f(\mathbf{x})^\top\mathbf{u} = 0" />.
                  <br />
                  <strong>2. Steepest direction:</strong> By Cauchy–Schwarz,{' '}
                  <MathFormula tex="-\|\nabla f\|_2 \le \nabla f(\mathbf{x})^\top\mathbf{u} \le +\|\nabla f\|_2" />,
                  maximised at <MathFormula tex="\mathbf{u} = +\nabla f / \|\nabla f\|_2" /> and minimised at{' '}
                  <MathFormula tex="\mathbf{u} = -\nabla f / \|\nabla f\|_2" />.
                </p>
              </div>
            </details>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-green">Hessian matrix</div>
          <div className="gn-body">
            <div className="gn-math-lg gn-blue">
              <MathFormula
                tex="H(\mathbf{x}) = \nabla^2 f(\mathbf{x}) \in \mathbb{R}^{D\times D}, \qquad H_{ij}(\mathbf{x}) = \frac{\partial^2 f(\mathbf{x})}{\partial x_i \partial x_j}"
                display
              />
            </div>
            <p className="gn-note">
              The <strong>Hessian</strong> collects all second partial derivatives (local curvature). It is{' '}
              <strong>symmetric</strong> (<MathFormula tex="H_{ij}=H_{ji}" /> for smooth <MathFormula tex="f" />), and:
              <br />
              • <span className="gn-green"><strong><MathFormula tex="H(\mathbf{x}) \succeq 0" /> (PSD everywhere)</strong></span>{' '}
              <MathFormula tex="\iff f" /> is <strong>convex</strong> (bowl curves upward in every direction).
              <br />
              • Its largest eigenvalue <MathFormula tex="\lambda_{\max}(H)" /> controls the steepest wall of the bowl
              (and caps the safe step size <MathFormula tex="\eta < 2/\lambda_{\max}" />!).
            </p>
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          2. GRADIENT DESCENT (BATCH GD)
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">2. Gradient Descent (Batch GD)</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">Algorithm &amp; OLS</div>
          <div className="gn-body">
            <div className="gn-math-lg gn-green">
              <MathFormula
                tex="\mathbf{w}^{(t+1)} = \mathbf{w}^{(t)} - \color{#16a34a}{\eta_t}\,\color{#dc2626}{\nabla L(\mathbf{w}^{(t)})}"
                display
              />
            </div>

            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Least Squares</span>
                <div>
                  For <MathFormula tex="L(\mathbf{w}) = \frac{1}{2N}\|\mathbf{X}\mathbf{w} - \mathbf{y}\|_2^2" />, the
                  exact batch gradient is{' '}
                  <MathFormula tex="\nabla L(\mathbf{w}) = \frac{1}{N}\mathbf{X}^\top(\mathbf{X}\mathbf{w} - \mathbf{y})" />
                  :
                  <div className="gn-math-lg gn-blue" style={{ marginTop: '0.2rem' }}>
                    <MathFormula
                      tex="\mathbf{w}^{(t+1)} = \mathbf{w}^{(t)} - \frac{\eta}{N}\sum_{i=1}^N \bigl(\mathbf{w}^{(t)\top}\mathbf{x}_i - y_i\bigr)\mathbf{x}_i"
                      display
                    />
                  </div>
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">Step size η</span>
                <div>
                  <strong>Too small:</strong> tiny progress (crawls).{' '}
                  <strong>Too large (<MathFormula tex="\eta > 2/\lambda_{\max}" />):</strong> overshoots walls and{' '}
                  <strong>diverges</strong>! <strong>Fix:</strong> standardise features (makes contours round,{' '}
                  <MathFormula tex="\kappa \approx 1" />), tune <MathFormula tex="\eta" />, or use{' '}
                  <em>backtracking line search</em> / diminishing <MathFormula tex="\eta_t" />.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">Stopping tests</span>
                <div>
                  Stop when <MathFormula tex="\|\nabla L(\mathbf{w}^{(t)})\|_2 < \varepsilon" />, or{' '}
                  <MathFormula tex="|L(\mathbf{w}^{(t+1)}) - L(\mathbf{w}^{(t)})| < \varepsilon" />, or{' '}
                  <MathFormula tex="\|\mathbf{w}^{(t+1)} - \mathbf{w}^{(t)}\|_2 < \varepsilon" />, or max iterations{' '}
                  <MathFormula tex="T" /> reached.
                </div>
              </div>
            </div>

            <GradientContourAndStepSizeLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          3. STOCHASTIC GRADIENT DESCENT (SGD) VS. BATCH GD
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">3. Stochastic Gradient Descent (SGD) vs. Batch GD</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Why SGD?</div>
          <div className="gn-body">
            <p className="gn-note" style={{ marginTop: 0 }}>
              Empirical risk is an average over <MathFormula tex="N" /> examples:{' '}
              <MathFormula tex="L(\mathbf{w}) = \frac{1}{N}\sum_{i=1}^N \ell_i(\mathbf{w})" />. When{' '}
              <MathFormula tex="N" /> is huge (millions of rows), computing the full sum just to take 1 step is way too
              slow. <strong>SGD</strong> picks <strong>1 random sample</strong> <MathFormula tex="i_t" /> (or a{' '}
              <em>mini-batch</em> of <MathFormula tex="B" /> samples) per step:
            </p>
            <div className="gn-math-lg gn-green">
              <MathFormula
                tex="\mathbf{w}^{(t+1)} = \mathbf{w}^{(t)} - \eta_t \nabla \ell_{i_t}(\mathbf{w}^{(t)}), \qquad \mathbb{E}_{i_t}\!\left[\nabla \ell_{i_t}(\mathbf{w})\right] = \nabla L(\mathbf{w})"
                display
              />
            </div>

            {/* Clean Batch GD vs SGD comparison table */}
            <div style={{ overflowX: 'auto', margin: '0.6rem 0 0.85rem' }}>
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
                    <th style={{ padding: '0.45rem 0.6rem' }}>Property</th>
                    <th style={{ padding: '0.45rem 0.6rem' }} className="gn-blue">Batch GD (all N)</th>
                    <th style={{ padding: '0.45rem 0.6rem', color: '#d97706' }}>SGD (1 sample / mini-batch B)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.45rem 0.6rem', fontWeight: 700 }}>Cost per update</td>
                    <td style={{ padding: '0.45rem 0.6rem' }}><MathFormula tex="O(ND)" /> — slow for large <MathFormula tex="N" /></td>
                    <td style={{ padding: '0.45rem 0.6rem' }}><MathFormula tex="O(D)" /> (or <MathFormula tex="O(BD)" />) — <strong>independent of N!</strong></td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.45rem 0.6rem', fontWeight: 700 }}>Trajectory</td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>Smooth, deterministic descent every step</td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>Noisy zig-zag (loss can temporarily go UP!)</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.45rem 0.6rem', fontWeight: 700 }}>Convergence</td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>Reaches exact <MathFormula tex="\mathbf{w}^*" /> with constant small <MathFormula tex="\eta" /></td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>
                      Constant <MathFormula tex="\eta" /> bounces in a noise ball; needs{' '}
                      <strong>diminishing</strong> <MathFormula tex="\eta_t \to 0" /> (<MathFormula tex="\sum \eta_t = \infty,\;\sum \eta_t^2 < \infty" />, e.g.{' '}
                      <MathFormula tex="\eta_t = c/t" />)
                    </td>
                  </tr>
                  <tr>
                    <td style={{ padding: '0.45rem 0.6rem', fontWeight: 700 }}>Bonus advantage</td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>Easy stopping check (<MathFormula tex="\|\nabla L\|_2" />)</td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>Works on streaming data &amp; noise helps escape shallow local minima / saddle points!</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <BatchVsSgdLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          4. SUB-GRADIENT DESCENT & CONSTRAINED OPT (PGD)
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">4. Non-Smooth Kinks (Sub-Gradients) &amp; Constraints (PGD)</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-red">Sub-gradient</div>
          <div className="gn-body">
            <p className="gn-note" style={{ marginTop: 0 }}>
              <strong>Problem:</strong> LASSO (<MathFormula tex="\lambda\|\mathbf{w}\|_1" />), Laplace absolute loss, and
              SVM hinge loss are <strong>convex</strong>, but have sharp <strong>kinks</strong> where{' '}
              <MathFormula tex="\nabla f" /> does not exist!
            </p>
            <div className="gn-math-lg gn-green">
              <MathFormula
                tex="\mathbf{g} \in \partial f(\mathbf{x}) \;\iff\; f(\mathbf{y}) \ge f(\mathbf{x}) + \mathbf{g}^\top(\mathbf{y} - \mathbf{x}) \quad \forall\,\mathbf{y}"
                display
              />
            </div>
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Key example</span>
                <div>
                  For <MathFormula tex="f(w) = |w|" />:{' '}
                  <MathFormula tex="\partial |w| = \{-1\}" /> if <MathFormula tex="w < 0" />,{' '}
                  <MathFormula tex="\{+1\}" /> if <MathFormula tex="w > 0" />, and{' '}
                  <strong className="gn-green"><MathFormula tex="[-1, +1]" /></strong> at the kink{' '}
                  <MathFormula tex="w = 0" />.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Update rule</span>
                <div>
                  Pick <em>any</em> <MathFormula tex="\mathbf{g}^{(t)} \in \partial f(\mathbf{w}^{(t)})" /> and update{' '}
                  <MathFormula tex="\mathbf{w}^{(t+1)} = \mathbf{w}^{(t)} - \eta_t \mathbf{g}^{(t)}" />.{' '}
                  <strong>Watch out:</strong> not a guaranteed descent step every iteration, so track{' '}
                  <MathFormula tex="\mathbf{w}_{\text{best}} = \arg\min_{k \le t} f(\mathbf{w}^{(k)})" /> and use
                  diminishing <MathFormula tex="\eta_t \to 0" />!
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-green">Projected GD</div>
          <div className="gn-body">
            <p className="gn-note" style={{ marginTop: 0 }}>
              <strong>Problem:</strong> Minimise convex <MathFormula tex="f(\mathbf{w})" /> subject to{' '}
              <MathFormula tex="\mathbf{w} \in C" /> (a convex feasible set, e.g. <MathFormula tex="\|\mathbf{w}\|_2 \le R" />,{' '}
              <MathFormula tex="\|\mathbf{w}\|_1 \le R" />, or <MathFormula tex="w_i \ge 0" />). A plain GD step can
              walk <em>outside</em> <MathFormula tex="C" />!
            </p>
            <div className="gn-math-lg gn-blue">
              <MathFormula
                tex="\tilde{\mathbf{w}}^{(t+1)} = \mathbf{w}^{(t)} - \eta_t \nabla f(\mathbf{w}^{(t)}), \qquad \mathbf{w}^{(t+1)} = \color{#16a34a}{\Pi_C(\tilde{\mathbf{w}}^{(t+1)})} = \arg\min_{\mathbf{u}\in C} \|\mathbf{u} - \tilde{\mathbf{w}}^{(t+1)}\|_2"
                display
              />
            </div>

            <SubgradientAndProjectedGdLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          5. SECOND-ORDER METHODS: NEWTON'S METHOD
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">5. Second-Order Methods: Newton&apos;s Method</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">Idea &amp; formula</div>
          <div className="gn-body">
            <p className="gn-note" style={{ marginTop: 0 }}>
              Gradient Descent only fits a flat <strong>tangent line</strong> (first derivative).{' '}
              <strong>Newton&apos;s method</strong> uses the second derivative (Hessian) to fit a local{' '}
              <strong>quadratic parabola</strong> at <MathFormula tex="\mathbf{w}^{(t)}" /> and jumps directly to its
              minimum:
            </p>
            <div className="gn-formula-group gn-math-lg">
              <div className="gn-formula-item">
                <span className="gn-blue">
                  <MathFormula tex="\text{1D: } x^{(t+1)} = x^{(t)} - \frac{f'(x^{(t)})}{f''(x^{(t)})}" />
                </span>
                <span className="gn-formula-live">Set tangent parabola derivative = 0</span>
              </div>
              <div className="gn-formula-item">
                <span className="gn-green">
                  <MathFormula tex="\text{High-D: } \mathbf{w}^{(t+1)} = \mathbf{w}^{(t)} - H(\mathbf{w}^{(t)})^{-1}\nabla f(\mathbf{w}^{(t)})" />
                </span>
                <span className="gn-formula-live">No step-size η needed! Exact 1-step jump on quadratics</span>
              </div>
            </div>

            <NewtonVsGdLab />
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label">Method cheat sheet</div>
          <div className="gn-body">
            <div style={{ overflowX: 'auto' }}>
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
                    <th style={{ padding: '0.45rem 0.6rem' }}>Method</th>
                    <th style={{ padding: '0.45rem 0.6rem' }}>Cost / step</th>
                    <th style={{ padding: '0.45rem 0.6rem' }}>Convergence</th>
                    <th style={{ padding: '0.45rem 0.6rem' }}>Best for / Catch</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.45rem 0.6rem', fontWeight: 700 }} className="gn-blue">Batch GD</td>
                    <td style={{ padding: '0.45rem 0.6rem' }}><MathFormula tex="O(ND)" /></td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>Linear (smooth)</td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>Medium <MathFormula tex="N" />, smooth convex losses; sensitive to feature scaling &amp; <MathFormula tex="\eta" />.</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.45rem 0.6rem', fontWeight: 700, color: '#d97706' }}>SGD / Mini-batch</td>
                    <td style={{ padding: '0.45rem 0.6rem' }}><MathFormula tex="O(BD)" /></td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>Sublinear (noisy)</td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>Huge datasets &amp; deep learning; needs diminishing <MathFormula tex="\eta_t" />.</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.45rem 0.6rem', fontWeight: 700 }} className="gn-red">Sub-gradient / PGD</td>
                    <td style={{ padding: '0.45rem 0.6rem' }}><MathFormula tex="O(ND)" /> + proj</td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>Slower (<MathFormula tex="O(1/\sqrt{T})" />)</td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>Non-smooth kinks (LASSO, hinge) &amp; explicit convex constraints <MathFormula tex="\mathbf{w}\in C" />.</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '0.45rem 0.6rem', fontWeight: 700 }} className="gn-green">Newton&apos;s Method</td>
                    <td style={{ padding: '0.45rem 0.6rem' }}><MathFormula tex="O(ND^2 + D^3)" /></td>
                    <td style={{ padding: '0.45rem 0.6rem' }}><strong>Quadratic</strong> (very few steps!)</td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>Low/moderate <MathFormula tex="D" /> (e.g. Logistic Regression IRLS, Ch. 13); breaks if <MathFormula tex="H" /> is singular or <MathFormula tex="D" /> is huge.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ── Expandable Self-Check ── */}
      <details className="gn-details" style={{ borderTop: 'none', paddingTop: 0, marginTop: 0 }}>
        <summary>Quick self-check (6 exam questions)</summary>
        <div className="gn-details-body">
          <QuizSection questions={CH11_QUIZ} />
        </div>
      </details>
    </article>
  );
}
