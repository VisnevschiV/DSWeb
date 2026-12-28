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
            Data &amp; landmarks (<MathFormula tex="\mathbf{x},\, y_i,\, \boldsymbol{\mu}_m" />)
          </span>
          <span className="gn-legend-item gn-green">
            <span className="gn-swatch-line" />
            Fitted curve &amp; kernel shortcut (<MathFormula tex="\hat{y},\, \kappa" />)
          </span>
          <span className="gn-legend-item gn-red">
            <span className="gn-swatch-gap" />
            Over/underfitting &amp; <MathFormula tex="O(D^p)" /> blow-up
          </span>
        </div>
      </header>

      {/* ── 3-Second Visual Scan: Plain Linear vs. Polynomial vs. Kernels ── */}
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
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.77rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.48rem 0.58rem' }}>Method</th>
              <th style={{ padding: '0.48rem 0.58rem' }}>What columns you put in table</th>
              <th style={{ padding: '0.48rem 0.58rem' }}>Pros</th>
              <th style={{ padding: '0.48rem 0.58rem' }}>Cons</th>
              <th style={{ padding: '0.48rem 0.58rem' }}>Formula</th>
              <th style={{ padding: '0.48rem 0.58rem' }}>Exam note</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.48rem 0.58rem', fontWeight: 700 }}>Plain Linear</td>
              <td style={{ padding: '0.48rem 0.58rem' }}>Just <code>[1, x]</code></td>
              <td style={{ padding: '0.48rem 0.58rem' }}>Super fast, hard to overfit</td>
              <td style={{ padding: '0.48rem 0.58rem' }}>Stuck straight (underfits curves!)</td>
              <td style={{ padding: '0.48rem 0.58rem' }}><MathFormula tex="w_0 + w_1 x" /></td>
              <td style={{ padding: '0.48rem 0.58rem', color: 'var(--amber)' }}>More data NEVER fixes curved underfit.</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.48rem 0.58rem', fontWeight: 700 }} className="gn-blue">Polynomial Basis</td>
              <td style={{ padding: '0.48rem 0.58rem' }}>Add powers <code>[1, x, x², …, xᵖ]</code></td>
              <td style={{ padding: '0.48rem 0.58rem' }}>Fits curves with the exact same OLS formula!</td>
              <td style={{ padding: '0.48rem 0.58rem' }}>Explodes to <strong className="gn-red"><MathFormula tex="O(D^p)" /></strong> cols in high D</td>
              <td style={{ padding: '0.48rem 0.58rem' }}><MathFormula tex="\sum_{k=0}^p w_k x^k" /></td>
              <td style={{ padding: '0.48rem 0.58rem', color: 'var(--amber)' }}>Curved in <MathFormula tex="x" />, still LINEAR in weights <MathFormula tex="w" />!</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.48rem 0.58rem', fontWeight: 700 }} className="gn-green">Poly Kernel</td>
              <td style={{ padding: '0.48rem 0.58rem' }}>Similarity to landmarks (no explicit expansion!)</td>
              <td style={{ padding: '0.48rem 0.58rem' }}>Runs in <strong className="gn-green"><MathFormula tex="O(D+\log p)" /></strong> instead of <MathFormula tex="O(D^p)" /></td>
              <td style={{ padding: '0.48rem 0.58rem' }}>Needs landmark pairs (<MathFormula tex="N\times N" /> matrix)</td>
              <td style={{ padding: '0.48rem 0.58rem' }}><MathFormula tex="(\mathbf{x}\cdot\mathbf{x}'+\theta)^p" /></td>
              <td style={{ padding: '0.48rem 0.58rem', color: 'var(--amber)' }}>Cross-term has <MathFormula tex="\sqrt{2}" />! <MathFormula tex="\theta>0" /> adds lower degrees.</td>
            </tr>
            <tr>
              <td style={{ padding: '0.48rem 0.58rem', fontWeight: 700 }} className="gn-green">RBF Kernel</td>
              <td style={{ padding: '0.48rem 0.58rem' }}>Bell-curve closeness to each centre <MathFormula tex="\boldsymbol{\mu}_m" /></td>
              <td style={{ padding: '0.48rem 0.58rem' }}>Fits almost ANY shape (universal); runs in <MathFormula tex="O(D)" /></td>
              <td style={{ padding: '0.48rem 0.58rem' }}>Struggles in very high D (all distances look equal)</td>
              <td style={{ padding: '0.48rem 0.58rem' }}><MathFormula tex="\exp(-\gamma\|\mathbf{x}-\mathbf{x}'\|^2)" /></td>
              <td style={{ padding: '0.48rem 0.58rem', color: 'var(--amber)' }}>Secretly infinite-dim! Big <MathFormula tex="\gamma" /> = spiky overfit!</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          4.1 & 4.2 · POLYNOMIAL BASIS EXPANSION
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">1. Polynomial Basis Expansion</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">The problem &amp; trick</div>
          <div className="gn-body gn-math-lg">
            <p className="gn-note">
              Plain linear regression (<MathFormula tex="\hat{y} = w_0 + w_1 x" />) can{' '}
              <span className="gn-red">only draw a straight line</span>. If your real data bends like a
              U-shape or a wave, no straight line will ever fit it well.
            </p>
            <div className="gn-green">
              <MathFormula
                tex="\text{Trick:}\quad x \;\longmapsto\; \psi_{\text{poly}}^{d}(x) = \begin{bmatrix} 1 & x & x^2 & \cdots & x^d \end{bmatrix}^\top, \qquad \hat{y} = \mathbf{w}\cdot\psi(x) = \sum_{k=0}^{d} w_k x^k"
                display
              />
            </div>
            <p className="gn-note">
              <strong>Here is the whole trick:</strong> before running linear regression, we just add extra
              calculated columns (<MathFormula tex="x^2, x^3, \dots" />) to our table from{' '}
              <span className="gn-blue"><MathFormula tex="x" /></span>. Then we run the{' '}
              <strong>exact same linear regression formula</strong>{' '}
              <span className="gn-green"><MathFormula tex="\mathbf{w} = (X^\top X)^{-1}X^\top\mathbf{y}" /></span>!
              Even though the plotted curve bends in <MathFormula tex="x" />, the math only sees a normal
              weighted sum of columns — so nothing in our solver has to change.
            </p>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-blue">See it happen</div>
          <div className="gn-body">
            <p className="gn-note">
              Look at the same 5 curved points below: on the left is plain linear regression (stuck straight),
              and on the right we added just one column <span className="gn-green"><MathFormula tex="x^2" /></span>.
              Change any <span className="gn-blue"><MathFormula tex="y" /></span> or slide{' '}
              <strong>Test x</strong> to watch the table and numbers update live:
            </p>
            <PolyBasisWalkthrough />
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label">Too many columns?</div>
          <div className="gn-body">
            <p className="gn-note">
              Wait: if adding <MathFormula tex="x^2" /> works great, why not add all the way up to{' '}
              <MathFormula tex="x^{10}" />? Because too many powers let the curve wiggle wildly just to touch
              every noisy dot! Compare <span className="gn-red">Deg 1 (too stiff / underfits)</span>,{' '}
              <span className="gn-green">Deg 2 (just right)</span>, and{' '}
              <span className="gn-red">Deg 7 / 10 (too wiggly / overfits)</span>. Then click{' '}
              <strong>More data (N=72)</strong>: extra data calms down the wiggles, while Deg 1 stays stuck
              straight.
            </p>
            <PolyOverfitDataLab />
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-red">The big catch</div>
          <div className="gn-body">
            <p className="gn-note" style={{ marginTop: 0 }}>
              With 1 input <MathFormula tex="x" />, adding powers is cheap. With many inputs (like 100
              columns), you have to add every combination like <MathFormula tex="x_1 x_2, x_1 x_3, \dots" /> —
              and the number of columns explodes fast:
            </p>
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">2 inputs, degree 1</span>
                <div className="gn-blue">
                  <MathFormula tex="\psi_{\text{poly}}^{1}(\mathbf{x}) = [1,\; x_1,\; x_2]^\top" /> (3 columns)
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">2 inputs, degree 2</span>
                <div className="gn-blue">
                  <MathFormula tex="\psi_{\text{poly}}^{2}(\mathbf{x}) = [1,\; x_1,\; x_2,\; x_1^2,\; x_2^2,\; x_1 x_2]^\top" /> (6 columns)
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">D inputs, degree p</span>
                <div className="gn-red">
                  <MathFormula tex="\text{Columns} = \binom{D+p}{p} = O(D^p) \quad \text{(way too many columns!)}" />
                </div>
              </div>
            </div>
            <p className="gn-note">
              Try dragging <MathFormula tex="D" /> and <MathFormula tex="p" /> below to see how quickly
              building explicit polynomial columns becomes impossible:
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
              <strong>In plain words:</strong> a kernel is a math shortcut. Instead of actually expanding two
              points into a million power columns <MathFormula tex="\phi(\mathbf{x})" /> and dotting them
              together, you plug the original short vectors <span className="gn-blue"><MathFormula tex="\mathbf{x}, \mathbf{x}'" /></span>{' '}
              into one tiny formula <span className="gn-green"><MathFormula tex="\kappa(\mathbf{x}', \mathbf{x})" /></span>{' '}
              and get the <strong>exact same answer</strong>! Think of it like computing{' '}
              <MathFormula tex="(a+b)^2" /> directly instead of expanding <MathFormula tex="a^2+2ab+b^2" />.
            </p>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-blue">Using it to predict</div>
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
              Pick <MathFormula tex="M" /> reference landmarks{' '}
              <span className="gn-blue"><MathFormula tex="\boldsymbol{\mu}_1, \dots, \boldsymbol{\mu}_M" /></span>{' '}
              (often just your training points!). For any new point <MathFormula tex="\mathbf{x}" />, score
              how similar it is to each landmark and take a weighted sum. Bonus: kernels even work on text or
              graphs as long as you can define a similarity score!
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
          <div className="gn-label gn-label-green">RBF in plain words</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-green)', padding: '0.7rem 0.9rem', fontSize: '0.92rem', lineHeight: 1.6 }}>
              <div>
                <strong className="gn-green">Closeness score (<MathFormula tex="\kappa_{\text{RBF}}" />)</strong> ={' '}
                <code>1 ÷ e^(sharpness γ × squared distance ‖x − c‖²)</code>
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                Always between <strong>0</strong> and <strong>1</strong>: sitting right on the landmark gives{' '}
                <strong className="gn-green">e⁰ = 1</strong>; far away drops smoothly toward{' '}
                <strong className="gn-red">0</strong>. (Remember: NO square root on distance!)
              </div>
            </div>
            <div className="gn-green">
              <MathFormula
                tex="\kappa_{\text{RBF}}(\mathbf{x}', \mathbf{x}) = \exp\!\left(-\gamma\|\mathbf{x} - \mathbf{x}'\|^2\right) = \frac{1}{e^{\gamma\|\mathbf{x}-\mathbf{x}'\|^2}} \in (0, 1], \qquad \gamma = \frac{1}{2\sigma^2} > 0"
                display
              />
            </div>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-blue">Why it’s “infinite”</div>
          <div className="gn-body">
            <p className="gn-note">
              Fun exam fact: if you Taylor-expand <MathFormula tex="\exp(\cdot)" />, the RBF kernel is
              secretly doing a dot product of polynomial terms of <strong>every degree from 0 to ∞</strong>!
              You could <em>never</em> build an infinite table by hand — yet{' '}
              <span className="gn-green">
                <MathFormula tex="\exp(-\gamma\|\mathbf{x}-\mathbf{x}'\|^2)" />
              </span>{' '}
              computes the exact result in just <MathFormula tex="O(D)" /> time.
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
          <div className="gn-label">Tuning γ (Scan table)</div>
          <div className="gn-body">
            <div style={{ overflowX: 'auto', marginBottom: '0.75rem' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '0.84rem',
                  lineHeight: 1.45,
                  background: 'var(--surface)',
                  border: '1px solid var(--gn-rule)',
                }}
              >
                <thead>
                  <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '0.45rem 0.55rem' }}>Knob setting</th>
                    <th style={{ padding: '0.45rem 0.55rem' }}>Bump shape</th>
                    <th style={{ padding: '0.45rem 0.55rem' }}>Result</th>
                    <th style={{ padding: '0.45rem 0.55rem' }}>Does more data fix it?</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-red">Tiny γ (e.g. 0.01)</td>
                    <td style={{ padding: '0.45rem 0.55rem' }}>Huge wide flat hill</td>
                    <td style={{ padding: '0.45rem 0.55rem' }} className="gn-red"><strong>Underfits</strong> (too smooth)</td>
                    <td style={{ padding: '0.45rem 0.55rem' }} className="gn-red"><strong>NO!</strong> (must raise γ)</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">Just-right γ</td>
                    <td style={{ padding: '0.45rem 0.55rem' }}>Smooth local bumps</td>
                    <td style={{ padding: '0.45rem 0.55rem' }} className="gn-green"><strong>Good fit</strong></td>
                    <td style={{ padding: '0.45rem 0.55rem' }} className="gn-green">Yes, gets even cleaner</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-red">Huge γ (e.g. 50)</td>
                    <td style={{ padding: '0.45rem 0.55rem' }}>Skinny sharp needles</td>
                    <td style={{ padding: '0.45rem 0.55rem' }} className="gn-red"><strong>Overfits</strong> (memorises dots)</td>
                    <td style={{ padding: '0.45rem 0.55rem' }} className="gn-green"><strong>Yes</strong> (dense dots overlap &amp; smooth out, though lowering γ is faster!)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <RbfFitGammaLab />
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-red">When RBF struggles</div>
          <div className="gn-body">
            <p className="gn-note">
              <strong>Too many dimensions (curse of dimensionality):</strong> when your data has hundreds of
              columns, almost every pair of points ends up roughly the same distance apart. So the RBF
              similarity score looks nearly the same for everyone, and the model{' '}
              <span className="gn-red">underfits</span> unless you cut down dimensions or get huge data.
            </p>
            <p className="gn-note">
              <strong>Big upside &amp; cost:</strong> RBF bumps can fit practically <em>any</em> smooth
              curve (it is &ldquo;universal&rdquo;), as long as you have enough landmarks — though using all{' '}
              <MathFormula tex="N" /> training points as landmarks builds an <MathFormula tex="N\times N" />{' '}
              table (slow for big datasets). We’ll see how to pick the best <MathFormula tex="\gamma" />{' '}
              properly in Chapter 7.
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
