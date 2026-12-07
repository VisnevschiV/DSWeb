import { QuizSection, type QuizQuestion } from '../components/ExamTools';
import { MathFormula } from '../components/Math';
import {
  FeatureExplosionLab,
  KernelTableWalkthrough,
  PolyBasisWalkthrough,
  PolyKernelTrickLab,
  PolyOverfitDataLab,
  RbfFeatureMapLab,
  RbfFitGammaLab,
} from '../components/ch4/BasisExpansionLabs';

const CH4_QUIZ: QuizQuestion[] = [
  {
    id: 'c4-q1',
    question:
      'You fit a degree-1 (linear) model and a degree-10 polynomial to noisy data from a true quadratic curve. What happens when you collect much more training data?',
    options: [
      'Both models converge to the true quadratic curve',
      'Degree 10 stops overfitting and hugs the quadratic, while Degree 1 still underfits',
      'Degree 1 stops underfitting, while Degree 10 overfits even more',
      'Neither model improves with more data',
    ],
    correctIndex: 1,
    explanation:
      'Extra data constrains the high-degree polynomial so its wild oscillations disappear, whereas a straight line has no x² term and can never capture curvature regardless of N.',
  },
  {
    id: 'c4-q2',
    question:
      'For D-dimensional inputs and a degree-p polynomial kernel κ(x′, x) = (x · x′ + θ)^p, how does direct kernel evaluation compare in complexity to computing φ(x′) · φ(x) explicitly?',
    options: [
      'O(D^p) for the kernel vs. O(D + log p) explicitly',
      'O(D + log p) for the kernel vs. O(D^p) explicitly',
      'Both take O(D · p)',
      'O(1) for the kernel vs. O(D²) explicitly',
    ],
    correctIndex: 1,
    explanation:
      'Explicitly constructing all degree-p monomials takes O(D^p) entries, whereas x · x′ takes O(D) and raising to the p-th power by repeated squaring takes O(log p).',
  },
  {
    id: 'c4-q3',
    question:
      'For 2D inputs x = [x₁, x₂]ᵀ and κ(x′, x) = (x · x′)² (so θ = 0, p = 2), what is the exact explicit feature map φ(x)?',
    options: [
      '[x₁², x₂², x₁x₂]ᵀ',
      '[x₁², x₂², √2 x₁x₂]ᵀ',
      '[1, x₁, x₂, x₁², x₂²]ᵀ',
      '[x₁², x₂², 2x₁x₂]ᵀ',
    ],
    correctIndex: 1,
    explanation:
      '(x₁x₁′ + x₂x₂′)² = x₁²(x₁′)² + x₂²(x₂′)² + 2x₁x₂x₁′x₂′. Splitting the factor 2 symmetrically between φ(x) and φ(x′) requires √2 on the cross-term.',
  },
  {
    id: 'c4-q4',
    question:
      'Why can we never compute the explicit feature map φ_RBF(x) of the Gaussian RBF kernel κ(x′, x) = exp(−γ‖x − x′‖²)?',
    options: [
      'Because exp(−z) can be negative',
      'Because its Taylor expansion maps ℝ^D into an infinite-dimensional space ℝ^∞',
      'Because it requires knowing the labels y_i first',
      'Because γ must be an integer',
    ],
    correctIndex: 1,
    explanation:
      'Expanding exp(2γ x·x′) = Σ_{d=0}^∞ (2γ x·x′)^d / d! sums polynomial feature maps of every degree d = 0, 1, 2, …, ∞. The kernel trick evaluates this infinite dot product in O(D).',
  },
  {
    id: 'c4-q5',
    question:
      'In an RBF linear model, what does a very large γ (e.g., γ = 50) produce, and does gathering much more data help?',
    options: [
      'Very wide bumps → underfitting; more data fixes it',
      'Very wide bumps → underfitting; more data does not fix it',
      'Very narrow spiky bumps → overfitting; more data can reduce the overfitting',
      'Very narrow spiky bumps → underfitting; more data makes it worse',
    ],
    correctIndex: 2,
    explanation:
      'Large γ shrinks the width of each bell curve, creating spikes around training points (overfitting). Dense data makes neighbouring spikes overlap and smooth out — whereas tiny γ (too wide) underfits even with huge data.',
  },
  {
    id: 'c4-q6',
    question:
      'Why do RBF kernels degrade in very high-dimensional spaces (curse of dimensionality)?',
    options: [
      'Pairwise Euclidean distances ‖x − x′‖ become nearly identical, so exp(−γ‖x − x′‖²) cannot tell points apart and the model underfits',
      'The RBF value exceeds 1 in high dimensions',
      'Matrix multiplication is undefined for D > 100',
      'Large D forces γ to become negative',
    ],
    correctIndex: 0,
    explanation:
      'When D is very large, distances between points concentrate around similar values, making RBF similarities nearly uniform across points unless dataset size grows exponentially or dimension is reduced.',
  },
];

export function Chapter04() {
  return (
    <article className="gn-sheet">
      {/* ── Prominent Blue Title & Quiet Color Key ── */}
      <header className="gn-header">
        <h1 className="gn-title">Basis Expansion &amp; Kernels</h1>
        <div className="gn-legend" aria-label="Color legend">
          <span className="gn-legend-item gn-blue">
            <span className="gn-swatch-dot" />
            Observed data, inputs &amp; centres (<MathFormula tex="\mathbf{x},\, y_i,\, \boldsymbol{\mu}_m" />)
          </span>
          <span className="gn-legend-item gn-green">
            <span className="gn-swatch-line" />
            Fitted model, good fit &amp; kernel shortcut (<MathFormula tex="\hat{y},\, \kappa" />)
          </span>
          <span className="gn-legend-item gn-red">
            <span className="gn-swatch-gap" />
            Under-/overfitting, residuals &amp; <MathFormula tex="O(D^p)" /> cost
          </span>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════
          4.1 & 4.2 · POLYNOMIAL BASIS EXPANSION
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">1. Polynomial Basis Expansion</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">Why we need it</div>
          <div className="gn-body gn-math-lg">
            <p className="gn-note">
              Plain linear regression (<MathFormula tex="\hat{y} = w_0 + w_1 x" />) can{' '}
              <span className="gn-red">only draw a straight line</span>. When your data curves, no choice
              of <MathFormula tex="w_0, w_1" /> can bend it.
            </p>
            <div className="gn-green">
              <MathFormula
                tex="\text{Trick:}\quad x \;\longmapsto\; \psi_{\text{poly}}^{d}(x) = \begin{bmatrix} 1 & x & x^2 & \cdots & x^d \end{bmatrix}^\top, \qquad \hat{y} = \mathbf{w}\cdot\psi(x) = \sum_{k=0}^{d} w_k x^k"
                display
              />
            </div>
            <p className="gn-note">
              We invent extra feature columns (<MathFormula tex="x^2, x^3, \dots" />) from{' '}
              <span className="gn-blue">
                <MathFormula tex="x" />
              </span>{' '}
              and feed the bigger matrix <MathFormula tex="X" /> into the{' '}
              <strong>exact same linear regression formula</strong>{' '}
              <span className="gn-green">
                <MathFormula tex="\mathbf{w} = (X^\top X)^{-1}X^\top\mathbf{y}" />
              </span>
              . The result is curved in <MathFormula tex="x" />, yet still linear in the weights{' '}
              <MathFormula tex="\mathbf{w}" />.
            </p>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-blue">Step-by-step</div>
          <div className="gn-body">
            <p className="gn-note">
              Watch the exact same 5 curved points fitted with plain linear regression vs. after adding
              one column <span className="gn-green"><MathFormula tex="x^2" /></span>. Edit any{' '}
              <span className="gn-blue"><MathFormula tex="y" /></span> or slide{' '}
              <strong>Test x</strong> to see every matrix and formula recalculate live:
            </p>
            <PolyBasisWalkthrough />
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label">Too many powers?</div>
          <div className="gn-body">
            <p className="gn-note">
              If adding <MathFormula tex="x^2" /> helps, why not add up to <MathFormula tex="x^{10}" />?
              Compare <span className="gn-red">Deg 1 (underfits)</span>,{' '}
              <span className="gn-green">Deg 2 (matches true quadratic)</span>, and{' '}
              <span className="gn-red">Deg 7 / 10 (overfits small data)</span>. Then switch to{' '}
              <strong>More data (N=72)</strong>: extra data tames high-degree wiggles, while Deg 1{' '}
              <em>still</em> underfits.
            </p>
            <PolyOverfitDataLab />
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-red">Higher dims &amp; cost</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">2D linear plane</span>
                <div className="gn-blue">
                  <MathFormula tex="\psi_{\text{poly}}^{1}(\mathbf{x}) = [1,\; x_1,\; x_2]^\top" />
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">2D quadratic surface</span>
                <div className="gn-blue">
                  <MathFormula tex="\psi_{\text{poly}}^{2}(\mathbf{x}) = [1,\; x_1,\; x_2,\; x_1^2,\; x_2^2,\; x_1 x_2]^\top" />
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">D dims, degree p</span>
                <div className="gn-red">
                  <MathFormula tex="\text{Features} = \binom{D+p}{p} = O(D^p) \quad \text{(curse of dimensionality)}" />
                </div>
              </div>
            </div>
            <p className="gn-note">
              In higher dimensions, all cross-products <MathFormula tex="x_1^{n_1}\cdots x_D^{n_D}" /> cause
              the feature vector and parameter count to explode as{' '}
              <span className="gn-red">
                <MathFormula tex="O(D^p)" />
              </span>
              , quickly becoming slow and prone to overfitting.
            </p>
            <FeatureExplosionLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          4.3 · KERNELS & THE KERNEL TRICK
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">2. Kernels &amp; the Kernel Trick</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">What columns?</div>
          <div className="gn-body">
            <p className="gn-note">
              Think of a kernel in the <strong>exact same table mindset</strong> as polynomial basis
              expansion — only the <em>recipe for the new columns</em> changes:
            </p>
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">Plain linear</span>
                <div>
                  Columns <MathFormula tex="[1,\; x]" /> → only fits straight lines.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Polynomial basis</span>
                <div>
                  Adds power columns <MathFormula tex="[1,\; x,\; x^2,\; \dots]" /> → explodes as{' '}
                  <span className="gn-red"><MathFormula tex="O(D^p)" /></span> in high dimensions.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Kernel basis</span>
                <div>
                  Pick <MathFormula tex="M" /> landmarks{' '}
                  <span className="gn-blue"><MathFormula tex="\boldsymbol{\mu}_1, \dots, \boldsymbol{\mu}_M" /></span>{' '}
                  and add <strong>similarity columns</strong>{' '}
                  <span className="gn-green">
                    <MathFormula tex="[1,\; \kappa(\boldsymbol{\mu}_1,\mathbf{x}),\; \dots,\; \kappa(\boldsymbol{\mu}_M,\mathbf{x})]" />
                  </span>
                  , then run the <strong>exact same</strong>{' '}
                  <MathFormula tex="\mathbf{w}=(X^\top X)^{-1}X^\top\mathbf{y}" />!
                </div>
              </div>
            </div>
            <KernelTableWalkthrough />
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-green">The kernel trick</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-green">
              <MathFormula tex="\kappa(\mathbf{x}', \mathbf{x}) = \phi(\mathbf{x}') \cdot \phi(\mathbf{x})" display />
            </div>
            <p className="gn-note">
              Why call that similarity function a <strong>kernel</strong>? Because behind the scenes,{' '}
              <span className="gn-green"><MathFormula tex="\kappa(\boldsymbol{\mu}_m, \mathbf{x})" /></span>{' '}
              equals the dot product <MathFormula tex="\phi(\boldsymbol{\mu}_m)\cdot\phi(\mathbf{x})" />{' '}
              in a huge (or even infinite-dimensional!) expanded feature space — computed directly from{' '}
              <span className="gn-blue"><MathFormula tex="\boldsymbol{\mu}_m, \mathbf{x}" /></span> in one
              fast step, without ever writing out <MathFormula tex="\phi(\mathbf{x})" />. That shortcut is
              the <strong className="gn-green">kernel trick</strong>.
            </p>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-blue">Kernel model</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-blue">
              <MathFormula
                tex="\psi(\mathbf{x}) = \begin{bmatrix} 1 & \kappa(\boldsymbol{\mu}_1, \mathbf{x}) & \cdots & \kappa(\boldsymbol{\mu}_M, \mathbf{x}) \end{bmatrix}^\top"
                display
              />
            </div>
            <div className="gn-green">
              <MathFormula
                tex="\hat{y} = \mathbf{w}\cdot\psi(\mathbf{x}) = w_0 + \sum_{m=1}^{M} w_m\,\kappa(\boldsymbol{\mu}_m, \mathbf{x})"
                display
              />
            </div>
            <p className="gn-note">
              The centres{' '}
              <span className="gn-blue">
                <MathFormula tex="\boldsymbol{\mu}_1, \dots, \boldsymbol{\mu}_M" />
              </span>{' '}
              are hyperparameters (often set to the training points themselves). Kernels also work on
              non-vector data (string, graph, and tree kernels; revisited in SVMs).
            </p>
          </div>
        </section>

        {/* 4.3.1 Polynomial Kernel */}
        <section className="gn-row">
          <div className="gn-label gn-label-green">Polynomial kernel</div>
          <div className="gn-body">
            <div className="gn-math-lg gn-green">
              <MathFormula tex="\kappa_{\text{poly}}(\mathbf{x}', \mathbf{x}) = (\mathbf{x}\cdot\mathbf{x}' + \theta)^p" display />
            </div>

            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">2D, p=2, θ=0</span>
                <div className="gn-blue">
                  <MathFormula tex="\phi(\mathbf{x}) = \big[x_1^2,\; x_2^2,\; \sqrt{2}\,x_1 x_2\big]^\top" />
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">2D, p=2, θ≠0</span>
                <div className="gn-blue">
                  <MathFormula tex="\phi(\mathbf{x}) = \big[x_1^2,\; x_2^2,\; \sqrt{2}\,x_1 x_2,\; \sqrt{2\theta}\,x_1,\; \sqrt{2\theta}\,x_2,\; \theta\big]^\top" />
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">Complexity</span>
                <div>
                  <span className="gn-red">
                    <MathFormula tex="\phi(\mathbf{x}')\cdot\phi(\mathbf{x}):\; O(D^p)" />
                  </span>{' '}
                  &nbsp;vs.&nbsp;{' '}
                  <span className="gn-green">
                    <MathFormula tex="(\mathbf{x}\cdot\mathbf{x}'+\theta)^p:\; O(D + \log p)" />
                  </span>
                </div>
              </div>
            </div>

            <p className="gn-note">
              Setting <MathFormula tex="\theta > 0" /> automatically includes all lower-degree terms down
              to degree 0 (bias), while <MathFormula tex="\theta = 0" /> keeps only pure degree-
              <MathFormula tex="p" /> terms. Notice the <MathFormula tex="\sqrt{2}" /> factor that
              splits the cross-term <MathFormula tex="2 x_1 x_2 x_1' x_2'" /> evenly.
            </p>

            <PolyKernelTrickLab />

            <details className="gn-details">
              <summary>General multinomial proof (Exercise 4.3 · any D and p, θ = 0)</summary>
              <div className="gn-details-body">
                <MathFormula
                  tex="(\mathbf{x}\cdot\mathbf{x}')^p = \left(\sum_{i=1}^{D} x_i x_i'\right)^p = \sum_{\substack{n_1,\dots,n_D \ge 0 \\ n_1+\dots+n_D = p}} C(p;\, n_1,\dots,n_D)\prod_{i=1}^{D}(x_i x_i')^{n_i}"
                  display
                />
                <MathFormula
                  tex="C(p;\, n_1,\dots,n_D) = \frac{p!}{n_1!\,n_2!\cdots n_D!}"
                  display
                />
                <p className="gn-note">
                  Each entry of <MathFormula tex="\phi_{\text{poly}}(\mathbf{x})" /> is therefore{' '}
                  <MathFormula tex="\sqrt{C(p;\, n_1,\dots,n_D)}\, x_1^{n_1}\cdots x_D^{n_D}" />, so{' '}
                  <MathFormula tex="\phi_{\text{poly}}(\mathbf{x}')\cdot\phi_{\text{poly}}(\mathbf{x}) = (\mathbf{x}\cdot\mathbf{x}')^p" />{' '}
                  identically.
                </p>
              </div>
            </details>
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          4.3.2 & 4.4 · RBF (GAUSSIAN) KERNEL & HYPERPARAMETERS
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">3. Radial Basis Function (RBF) Kernel</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">RBF formula</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-green">
              <MathFormula
                tex="\kappa_{\text{RBF}}(\mathbf{x}', \mathbf{x}) = \exp\!\left(-\gamma\|\mathbf{x} - \mathbf{x}'\|^2\right) = \frac{1}{e^{\gamma\|\mathbf{x}-\mathbf{x}'\|^2}} \in (0, 1]"
                display
              />
            </div>
            <p className="gn-note">
              Also written with width <MathFormula tex="\gamma = \frac{1}{2\sigma^2} > 0" />. It acts as
              a smooth <strong>similarity score</strong> between 0 and 1:
            </p>
            <div className="gn-formula-group">
              <div className="gn-formula-item">
                <span className="gn-green">
                  <MathFormula tex="\gamma\|\mathbf{x}-\mathbf{x}'\|^2 \to 0 \;\implies\; \kappa_{\text{RBF}} \to 1" />
                </span>
                <span className="gn-formula-live">Points very close (or γ very small → wide bump)</span>
              </div>
              <div className="gn-formula-item">
                <span className="gn-red">
                  <MathFormula tex="\gamma\|\mathbf{x}-\mathbf{x}'\|^2 \to \infty \;\implies\; \kappa_{\text{RBF}} \to 0" />
                </span>
                <span className="gn-formula-live">Points far apart (or γ very large → narrow spike)</span>
              </div>
            </div>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-blue">Infinite space</div>
          <div className="gn-body">
            <p className="gn-note">
              Unlike the polynomial kernel, the implicit map{' '}
              <span className="gn-blue">
                <MathFormula tex="\phi_{\text{RBF}} : \mathbb{R}^D \to \mathbb{R}^\infty" />
              </span>{' '}
              is <strong>infinite-dimensional</strong> — impossible to compute explicitly, yet{' '}
              <span className="gn-green">
                <MathFormula tex="\exp(-\gamma\|\mathbf{x}-\mathbf{x}'\|^2)" />
              </span>{' '}
              takes only <MathFormula tex="O(D)" /> time!
            </p>

            <RbfFeatureMapLab />

            <details className="gn-details">
              <summary>Derivation: why φ_RBF maps to ℝ^∞ (Exercise 4.7 · Taylor expansion)</summary>
              <div className="gn-details-body">
                <p className="gn-note">
                  Set <MathFormula tex="\gamma = 1" /> and expand{' '}
                  <MathFormula tex="\|\mathbf{x}-\mathbf{x}'\|^2 = \|\mathbf{x}\|^2 + \|\mathbf{x}'\|^2 - 2\mathbf{x}\cdot\mathbf{x}'" />:
                </p>
                <MathFormula
                  tex="\kappa_{\text{RBF}}(\mathbf{x}',\mathbf{x}) = e^{-\|\mathbf{x}\|^2}\, e^{-\|\mathbf{x}'\|^2}\, \exp\!\left(2\,\mathbf{x}\cdot\mathbf{x}'\right)"
                  display
                />
                <p className="gn-note">
                  Apply the Taylor series <MathFormula tex="\exp(z) = \sum_{d=0}^{\infty} \frac{z^d}{d!}" />:
                </p>
                <MathFormula
                  tex="= e^{-\|\mathbf{x}\|^2}\, e^{-\|\mathbf{x}'\|^2}\sum_{d=0}^{\infty}\frac{1}{d!}\big((\sqrt{2}\mathbf{x})\cdot(\sqrt{2}\mathbf{x}')\big)^d"
                  display
                />
                <MathFormula
                  tex="\implies \text{block } d \text{ of } \phi_{\text{RBF}}(\mathbf{x}) \;=\; \sqrt{\frac{1}{d!}}\, e^{-\|\mathbf{x}\|^2}\,\phi_{\text{poly}}^{d}\!\left(\sqrt{2}\,\mathbf{x}\right),\quad d = 0,1,2,\dots,\infty"
                  display
                />
              </div>
            </details>
          </div>
        </section>

        {/* 4.4 Choosing centres μ_i and width γ */}
        <section className="gn-row">
          <div className="gn-label">Hyperparameters</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Centres μ₁…μ_M</span>
                <div>
                  Common choice: use all <MathFormula tex="N" /> training points as centres →{' '}
                  <MathFormula tex="N \times N" /> kernel matrix (<MathFormula tex="N^2" /> entries, costly
                  for huge <MathFormula tex="N" />).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">Small γ (wide)</span>
                <div className="gn-red">
                  <strong>Underfits</strong> (nearly flat curve).{' '}
                  <strong>Adding more data does NOT help!</strong>
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Suitable γ</span>
                <div className="gn-green">
                  <strong>Good fit</strong> — closely tracks true wave; more data refines it further.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">Large γ (narrow)</span>
                <div className="gn-red">
                  <strong>Overfits</strong> (spiky needles at each point).{' '}
                  <strong>More data can reduce overfitting</strong> (though tuning <MathFormula tex="\gamma" />{' '}
                  is better).
                </div>
              </div>
            </div>

            <RbfFitGammaLab />
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-red">Limits &amp; scope</div>
          <div className="gn-body">
            <p className="gn-note">
              <strong>Curse of dimensionality:</strong> in very high dimensions, pairwise Euclidean
              distances <MathFormula tex="\|\mathbf{x}-\mathbf{x}'\|" /> become nearly equal across all
              points, so RBF similarities lose contrast and the model{' '}
              <span className="gn-red">underfits</span> unless data grows exponentially or dimension is
              reduced.
            </p>
            <p className="gn-note">
              <strong>Universality:</strong> RBF kernels are <em>universal</em> — with enough centres{' '}
              <MathFormula tex="M" /> they can approximate any continuous function arbitrarily well, at the
              price of overfitting risk and <MathFormula tex="O(N^2)" /> compute when using all data as
              centres. (We tune <MathFormula tex="\gamma" /> systematically via validation in Ch. 7.)
            </p>
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ── Expandable Exam Self-Check ── */}
      <details className="gn-details">
        <summary>Quick self-check ({CH4_QUIZ.length} exam questions)</summary>
        <div className="gn-details-body">
          <QuizSection questions={CH4_QUIZ} />
        </div>
      </details>
    </article>
  );
}
