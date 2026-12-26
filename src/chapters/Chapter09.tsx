import { QuizSection, type QuizQuestion } from '../components/ExamTools';
import { MathFormula } from '../components/Math';
import {
  DiscreteMleLab,
  GaussianVsLaplaceMleLab,
  MleBigPictureJourney,
  MleGaussianSliderLab,
} from '../components/ch9/MaximumLikelihoodLabs';

const CH9_QUIZ: QuizQuestion[] = [
  {
    id: 'c9-q1',
    question:
      'Why can we maximise the Log-Likelihood (or minimise the Negative Log-Likelihood) instead of maximising the raw Likelihood p(x₁,…,x_N | θ)?',
    options: [
      'Because log(z) is strictly monotonically increasing on ℝ⁺, so log turns products into sums without changing where the maximum argmax_θ occurs',
      'Because log makes negative probabilities positive',
      'Because taking log changes the optimal parameter θ* to avoid overfitting',
      'Because only Gaussian distributions allow taking logarithms',
    ],
    correctIndex: 0,
    explanation:
      'For any strictly increasing function like log, x₁ ≤ x₂ ⇔ log x₁ ≤ log x₂. Thus argmax_θ p = argmax_θ log p = argmin_θ (−log p), and products Π p(xᵢ|θ) cleanly become sums Σ log p(xᵢ|θ).',
  },
  {
    id: 'c9-q2',
    question:
      'In the probabilistic linear regression model p(y | x, w, σ) = N(wᵀx, σ²), why is it called a “discriminative” framework?',
    options: [
      'Because it only classifies binary labels',
      'Because the inputs X are treated as fixed and we only model the conditional distribution p(y | X, w, σ), not a distribution over X',
      'Because it discards outliers automatically',
      'Because σ² is always set to 1',
    ],
    correctIndex: 1,
    explanation:
      'Slide 12: In a discriminative framework, X = [x₁, …, x_N] is fixed; we model how y is distributed given x, without modelling p(x).',
  },
  {
    id: 'c9-q3',
    question:
      'Assuming i.i.d. Gaussian noise ε ~ N(0, σ²) in y = w · x + ε, what is the Maximum Likelihood Estimate w_ML?',
    options: [
      'The LASSO estimator',
      'The exact same estimator as Ordinary Least Squares: w_ML = (XᵀX)⁻¹Xᵀy',
      'The median of y',
      'It has no closed-form solution',
    ],
    correctIndex: 1,
    explanation:
      'Minimising Gaussian NLL = (N/2)log(2πσ²) + (1/2σ²)(Xw − y)ᵀ(Xw − y) with respect to w is identical to minimising (1/2N)(Xw − y)ᵀ(Xw − y), yielding w_ML = (XᵀX)⁻¹Xᵀy.',
  },
  {
    id: 'c9-q4',
    question:
      'What extra capability does Gaussian MLE give us beyond plain OLS when predicting on a new input x_new?',
    options: [
      'Automatic feature selection with exact zero weights',
      'It also estimates σ²_ML = (1/N)(Xw_ML − y)ᵀ(Xw_ML − y), giving predictive uncertainty / confidence intervals y_new ~ ŷ_new + N(0, σ²_ML)',
      'It guarantees zero test error',
      'It removes the need to invert XᵀX',
    ],
    correctIndex: 1,
    explanation:
      'Slides 17–18: Setting ∂NLL/∂(σ²) = 0 gives σ²_ML = (1/N)‖Xw_ML − y‖², letting us quantify uncertainty around ŷ_new = w_ML · x_new.',
  },
  {
    id: 'c9-q5',
    question:
      'If we replace Gaussian noise with heavy-tailed Laplace noise ε ~ Lap(0, b) (density (1/2b)exp(−|x−μ|/b)), what loss function does minimising the NLL correspond to?',
    options: [
      'Sum of squared residuals (OLS / ℓ₂ loss)',
      'Sum of absolute residuals Σ |yᵢ − wᵀxᵢ| (ℓ₁ loss, robust to outliers)',
      'Ridge regularisation penalty λwᵀw',
      'Mutual information',
    ],
    correctIndex: 1,
    explanation:
      'Slide 21: Laplace NLL = (1/b) Σ |yᵢ − wᵀxᵢ| + N log(2b). Minimising it with respect to w minimises the sum of absolute residuals — which has no closed form, but is a convex LP (Ch. 10)!',
  },
  {
    id: 'c9-q6',
    question:
      'In Example 2 (Slide 8: p(0)=2θ/3, p(1)=θ/3, p(2)=2(1−θ)/3, p(3)=(1−θ)/3), you observe (3,0,2,1,3,2,1,0,2,1). What is θ_ML?',
    options: [
      'θ_ML = 0.25',
      'θ_ML = 0.50',
      'θ_ML = 0.67',
      'θ_ML = 1.00',
    ],
    correctIndex: 1,
    explanation:
      'Out of 10 observations, 5 are in {0, 1} (contributing θ⁵) and 5 are in {2, 3} (contributing (1 − θ)⁵). Maximising 5 log θ + 5 log(1 − θ) gives 5/θ = 5/(1 − θ) ⇒ θ_ML = 5/10 = 0.50.',
  },
];

export function Chapter09() {
  return (
    <article className="gn-sheet">
      {/* ── Prominent Blue Title & Quiet Color Key ── */}
      <header className="gn-header">
        <h1 className="gn-title">Maximum Likelihood Estimation (MLE)</h1>
        <div className="gn-legend" aria-label="Color legend">
          <span className="gn-legend-item gn-blue">
            <span className="gn-swatch-dot" />
            Observed data &amp; log-likelihood (<MathFormula tex="x_i,\, y_i,\, \text{LL}" />)
          </span>
          <span className="gn-legend-item gn-green">
            <span className="gn-swatch-line" />
            MLE distribution, optimal <MathFormula tex="\boldsymbol{\theta}^*" /> &amp; Laplace fit
          </span>
          <span className="gn-legend-item gn-red">
            <span className="gn-swatch-gap" />
            Density bars, NLL loss &amp; Gaussian outlier pull
          </span>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════
          0. THE BIG PICTURE: PROBLEM -> ALL 3 PATHS -> SINGLE RESULT
          ═══════════════════════════════════════════════════════════ */}
      <MleBigPictureJourney />

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          1. PROBABILISTIC VIEW & GAUSSIAN RECAP
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">1. Why Probabilistic ML &amp; Gaussian Recap</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Two views of ML</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">Optimisation view</span>
                <div>
                  Pick a model + pick a loss that &ldquo;makes sense&rdquo; (like MSE) + run an optimiser
                  (Chapters 3–8).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Probabilistic view</span>
                <div>
                  Model uncertainty/noise explicitly as a probability distribution{' '}
                  <MathFormula tex="p(\cdot \mid \boldsymbol{\theta})" />. This both{' '}
                  <strong>derives the exact loss function</strong> from noise assumptions{' '}
                  <em>and</em> gives <strong>confidence intervals</strong> for predictions!
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label">Gaussian recap</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-blue">
              <MathFormula
                tex="X \sim \mathcal{N}(\mu, \sigma^2):\quad p(x) = \frac{1}{\sqrt{2\pi}\,\sigma}\exp\!\left(-\frac{(x-\mu)^2}{2\sigma^2}\right), \qquad Y = \frac{X-\mu}{\sigma} \sim \mathcal{N}(0, 1)"
                display
              />
            </div>
            <p className="gn-note">
              For <MathFormula tex="N" /> independent Gaussians{' '}
              <MathFormula tex="X_i \sim \mathcal{N}(\mu_i, \sigma_i^2)" /> with diagonal covariance{' '}
              <MathFormula tex="\mathbf{\Sigma} = \operatorname{diag}(\sigma_1^2, \dots, \sigma_N^2)" />:
            </p>
            <div>
              <MathFormula
                tex="p(x_1,\dots,x_N) = \prod_{i=1}^{N} p(x_i) = \frac{1}{(2\pi)^{N/2}|\mathbf{\Sigma}|^{1/2}}\exp\!\left(-\frac{1}{2}(\mathbf{x}-\boldsymbol{\mu})^\top\mathbf{\Sigma}^{-1}(\mathbf{x}-\boldsymbol{\mu})\right)"
                display
              />
            </div>
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          2. MAXIMUM LIKELIHOOD PRINCIPLE & EXAMPLES
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">2. The Maximum Likelihood Principle</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">MLE principle</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-green">
              <MathFormula
                tex="\boldsymbol{\theta}^* = \arg\max_{\boldsymbol{\theta}}\; p(x_1,\dots,x_N \mid \boldsymbol{\theta}) \;\stackrel{\text{i.i.d.}}{=}\; \arg\max_{\boldsymbol{\theta}} \prod_{i=1}^{N} p(x_i \mid \boldsymbol{\theta}) = \arg\min_{\boldsymbol{\theta}}\; \Big(-\sum_{i=1}^{N}\log p(x_i \mid \boldsymbol{\theta})\Big)"
                display
              />
            </div>
            <p className="gn-note">
              Assuming observations are <strong>i.i.d.</strong> (independently &amp; identically
              distributed), the <strong>likelihood</strong> is the product of each point&rsquo;s
              probability under <MathFormula tex="\boldsymbol{\theta}" />. Taking{' '}
              <MathFormula tex="-\log" /> turns tiny products into a clean sum (<strong>NLL</strong>)
              without moving the optimum, because <MathFormula tex="\log" /> is strictly increasing!
            </p>
            <MleGaussianSliderLab />
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-blue">Worked examples</div>
          <div className="gn-body">
            <DiscreteMleLab />

            <details className="gn-details">
              <summary>Example 3 derivation (Slide 10 · Gaussian MLE for N samples → μ_ML &amp; σ²_ML)</summary>
              <div className="gn-details-body">
                <MathFormula
                  tex="\text{LL}(\mu, \sigma) = -\frac{N}{2}\log(2\pi) - N\log\sigma - \frac{1}{2\sigma^2}\sum_{i=1}^{N}(x_i - \mu)^2"
                  display
                />
                <MathFormula
                  tex="\frac{\partial \text{LL}}{\partial \mu} = \frac{1}{\sigma^2}\sum_{i=1}^{N}(x_i - \mu) = 0 \;\implies\; \mu_{\text{ML}} = \frac{1}{N}\sum_{i=1}^{N} x_i"
                  display
                />
                <MathFormula
                  tex="\frac{\partial \text{LL}}{\partial \sigma} = -\frac{N}{\sigma} + \frac{1}{\sigma^3}\sum_{i=1}^{N}(x_i - \mu)^2 = 0 \;\implies\; \sigma^2_{\text{ML}} = \frac{1}{N}\sum_{i=1}^{N}(x_i - \mu_{\text{ML}})^2"
                  display
                />
              </div>
            </details>
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          3. LINEAR REGRESSION VIA MLE: GAUSSIAN (= OLS) VS LAPLACE (= L1)
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">3. Linear Regression via MLE: Gaussian vs. Laplace Noise</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Gaussian noise = OLS</div>
          <div className="gn-body">
            <p className="gn-note">
              In the <strong>discriminative framework</strong> (<MathFormula tex="\mathbf{X}" /> fixed),
              assume <MathFormula tex="y_i = \mathbf{w}\cdot\mathbf{x}_i + \epsilon_i" /> with{' '}
              <MathFormula tex="\epsilon_i \sim \mathcal{N}(0, \sigma^2)" />, i.e.,{' '}
              <MathFormula tex="p(y_i \mid \mathbf{x}_i, \mathbf{w}, \sigma) = \mathcal{N}(\mathbf{w}^\top\mathbf{x}_i, \sigma^2)" />:
            </p>
            <div className="gn-matrix-block gn-math-lg">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">Gaussian NLL</span>
                <div className="gn-red">
                  <MathFormula tex="\text{NLL}(\mathbf{y}\mid\mathbf{X},\mathbf{w},\sigma) = \frac{N}{2}\log(2\pi\sigma^2) + \frac{1}{2\sigma^2}(\mathbf{X}\mathbf{w} - \mathbf{y})^\top(\mathbf{X}\mathbf{w} - \mathbf{y})" />
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Exact MLE = OLS</span>
                <div className="gn-green">
                  <MathFormula tex="\mathbf{w}_{\text{ML}} = (\mathbf{X}^\top\mathbf{X})^{-1}\mathbf{X}^\top\mathbf{y}, \qquad \sigma_{\text{ML}}^2 = \frac{1}{N}(\mathbf{X}\mathbf{w}_{\text{ML}} - \mathbf{y})^\top(\mathbf{X}\mathbf{w}_{\text{ML}} - \mathbf{y})" />
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Prediction + CI</span>
                <div className="gn-blue">
                  <MathFormula tex="\hat{y}_{\text{new}} = \mathbf{w}_{\text{ML}}\cdot\mathbf{x}_{\text{new}}, \qquad y_{\text{new}} \sim \hat{y}_{\text{new}} + \mathcal{N}(0, \sigma_{\text{ML}}^2)" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-green">Laplace noise = L1</div>
          <div className="gn-body">
            <p className="gn-note">
              When data has <strong>outliers</strong>, model the noise with the heavier-tailed{' '}
              <strong>Laplace distribution</strong>{' '}
              <MathFormula tex="\epsilon \sim \operatorname{Lap}(0, b),\; p(x) = \frac{1}{2b}\exp\!\left(-\frac{|x-\mu|}{b}\right)" />:
            </p>
            <div className="gn-matrix-block gn-math-lg">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Laplace NLL</span>
                <div className="gn-green">
                  <MathFormula tex="\text{NLL}(\mathbf{y}\mid\mathbf{X},\mathbf{w},b) = \frac{1}{b}\sum_{i=1}^{N}|y_i - \mathbf{w}^\top\mathbf{x}_i| + N\log(2b)" />
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">How to solve?</span>
                <div>
                  Minimising this = <strong>sum of absolute residuals</strong> (outlier-robust!).{' '}
                  <strong>No closed form</strong> — but it is <strong>convex</strong> and transforms into
                  a <strong>Linear Program</strong> (Chapter 10!).
                </div>
              </div>
            </div>

            <GaussianVsLaplaceMleLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ── Expandable Exam Self-Check ── */}
      <details className="gn-details">
        <summary>Quick self-check ({CH9_QUIZ.length} exam questions)</summary>
        <div className="gn-details-body">
          <QuizSection questions={CH9_QUIZ} />
        </div>
      </details>
    </article>
  );
}
