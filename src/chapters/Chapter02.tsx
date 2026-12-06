import { useState } from 'react';
import { Compass, Sigma } from 'lucide-react';
import {
  FlashcardDeck,
  QuizSection,
  type FlashcardItem,
  type QuizQuestion,
} from '../components/ExamTools';
import { MathFormula } from '../components/Math';
import {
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

const CH2_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'c2-fc1',
    tag: 'Linear Algebra',
    term: 'Why is AᵀA always PSD, and why does adding εI (ε > 0) guarantee invertibility?',
    answer:
      'For any x, xᵀ(AᵀA)x = ‖Ax‖₂² ≥ 0 so AᵀA is PSD (all eigenvalues ≥ 0). Adding εI shifts every eigenvalue to λ + ε > 0, making AᵀA + εI strictly PD → det ≠ 0 → invertible (used in Ridge Regression).',
  },
  {
    id: 'c2-fc2',
    tag: 'Linear Algebra',
    term: 'How do you compute Aᵏv fast if v is an eigenvector with eigenvalue λ?',
    answer:
      'Since Av = λv, applying A k times simply multiplies by λᵏ: Aᵏv = λᵏv. Express any vector y in an eigenbasis y = c₁v₁ + c₂v₂ to get Aᵏy = c₁λ₁ᵏv₁ + c₂λ₂ᵏv₂.',
  },
  {
    id: 'c2-fc3',
    tag: 'Calculus',
    term: 'Why are |x| and ReLU = max(0, x) NOT differentiable at x = 0, while (max(0, 1−x))² IS differentiable at x = 1?',
    answer:
      'For |x| and ReLU, the left-hand and right-hand derivative limits disagree at 0 (−1 ≠ 1 and 0 ≠ 1). For (max(0,1−x))², both left and right limits at x = 1 equal 0.',
  },
  {
    id: 'c2-fc4',
    tag: 'Calculus',
    term: 'What is ∇ₓ(xᵀAx) in general vs. when A is symmetric?',
    answer:
      'In general, ∇ₓ(xᵀAx) = Ax + Aᵀx. When A is symmetric (A = Aᵀ), this simplifies to 2Ax.',
  },
  {
    id: 'c2-fc5',
    tag: 'Calculus',
    term: 'What is the geometric condition for Lagrange Multipliers (maximise f subject to g(x) = 0)?',
    answer:
      'At an optimum, the contour of f is tangent to g(x) = 0, so their gradients are parallel: ∇f = λ∇g. Set ∇Λ(x, λ) = 0 where Λ(x, λ) = f(x) − λg(x).',
  },
  {
    id: 'c2-fc6',
    tag: 'Probability',
    term: 'Does corr(X, Y) = 0 imply that X and Y are independent?',
    answer:
      'No! Independence implies corr(X, Y) = 0 (necessary condition), but zero correlation only means no LINEAR relationship—variables can still be strongly dependent non-linearly.',
  },
  {
    id: 'c2-fc7',
    tag: 'Probability',
    term: 'How does Var(αX + β) behave under scaling and shifting?',
    answer:
      'Var(αX + β) = α² Var(X). Shifting by a constant β does not change spread; scaling by α scales variance by α² (and SD by |α|).',
  },
  {
    id: 'c2-fc8',
    tag: 'Probability',
    term: 'Normal vs. Laplace distribution — what is the key difference in their tails?',
    answer:
      'Normal uses squared deviation −(x−μ)²/(2σ²) in the exponent, while Laplace uses absolute deviation −|x−μ|/γ, giving Laplace a sharper peak and fatter tails (more robust to outliers).',
  },
];

const CH2_QUIZ: QuizQuestion[] = [
  {
    id: 'c2-q1',
    question:
      'If a symmetric matrix A has eigenvalues λ₁ = 3, λ₂ = 0, λ₃ = 1, which statement is true?',
    options: [
      'A is Positive Definite (PD) and invertible',
      'A is Positive Semi-Definite (PSD) and NOT invertible, because det(A) = 3·0·1 = 0',
      'A is neither PSD nor PD',
      'A + 0.1I is still NOT invertible',
    ],
    correctIndex: 1,
    explanation:
      'All eigenvalues are ≥ 0 (so A is PSD), but λ₂ = 0 makes det(A) = λ₁λ₂λ₃ = 0, so A is not invertible. Adding 0.1I shifts eigenvalues to 3.1, 0.1, 1.1 (all > 0 → PD & invertible).',
  },
  {
    id: 'c2-q2',
    question:
      'For a symmetric matrix A, what is the gradient ∇ₓ(xᵀAx + cᵀx)?',
    options: ['Ax + c', '2Ax + c', 'Aᵀx + cᵀ', '2xᵀA + c'],
    correctIndex: 1,
    explanation:
      'By linearity and matrix calculus rules (Slide 17): ∇ₓ(xᵀAx) = Ax + Aᵀx = 2Ax (since A = Aᵀ) and ∇ₓ(cᵀx) = c.',
  },
  {
    id: 'c2-q3',
    question:
      'At a critical point x* of a smooth 1D function where f′(x*) = 0, f″(x*) = 0, and f‴(x*) = 6 ≠ 0, what is x*?',
    options: [
      'A local minimum',
      'A local maximum',
      'A saddle / inflection point (not an extremum)',
      'A discontinuity',
    ],
    correctIndex: 2,
    explanation:
      'Higher-order test (Slide 13): when the first non-zero derivative has ODD order (here n = 3), x* is a saddle/inflection point, not a local minimum or maximum.',
  },
  {
    id: 'c2-q4',
    question:
      'For y = g(x) (x ∈ ℝᵐ, y ∈ ℝⁿ) and scalar z = f(y), how is the multivariable chain rule written in matrix form?',
    options: [
      '∇ₓz = J_g ∇_yz',
      '∇ₓz = J_gᵀ ∇_yz',
      '∇ₓz = ∇_yzᵀ J_gᵀ',
      '∇ₓz = (J_g)⁻¹ ∇_yz',
    ],
    correctIndex: 1,
    explanation:
      'Since J_g is n × m and ∇_yz is n × 1, J_gᵀ is m × n, giving ∇ₓz = J_gᵀ ∇_yz ∈ ℝᵐ (the foundation of backpropagation).',
  },
  {
    id: 'c2-q5',
    question:
      'A virus affects 5% of devices. A test has 90% sensitivity P(+|D) and 95% specificity P(−|Dᶜ). Roughly what is P(D | +)?',
    options: ['90%', '95%', '≈ 48.6%', '5%'],
    correctIndex: 2,
    explanation:
      'P(+) = 0.90·0.05 + 0.05·0.95 = 0.045 + 0.0475 = 0.0925. By Bayes’ rule, P(D|+) = 0.045 / 0.0925 ≈ 48.6% (Ex. 1.7c).',
  },
  {
    id: 'c2-q6',
    question:
      'If X and Y are independent random variables with Var(X) = 4 and Var(Y) = 1, what is Var(2X − Y + 5)?',
    options: ['17', '7', '15', '22'],
    correctIndex: 0,
    explanation:
      'Shifting by +5 adds 0 variance. Using Var(αX) = α²Var(X) and independence: Var(2X) + Var(−Y) = 4·Var(X) + (−1)²·Var(Y) = 4·4 + 1·1 = 17.',
  },
];

/* Mini Interactive Chain Rule Checker (Ex. 2.20) */
function ChainRuleMiniWidget() {
  const [a1, setA1] = useState(2);
  const [a2, setA2] = useState(1);

  const s1 = a1 * a1;
  const s2 = a2;
  const z = (s1 + s2) ** 2;
  const gradS1 = 2 * (s1 + s2);
  const gradS2 = 2 * (s1 + s2);
  const dzda1 = 2 * a1 * gradS1;
  const dzda2 = 1 * gradS2;

  return (
    <div className="topic-card">
      <h3>2.2.8 Multivariable Chain Rule &amp; Jacobian (Ex. 2.20)</h3>
      <div className="topic-row">
        <span className="topic-label what">What</span>
        Differentiates composed vector functions <MathFormula tex="\mathbf{y}=g(\mathbf{x}),\, z=f(\mathbf{y})" /> using the{' '}
        <MathFormula tex="n\times m" /> Jacobian <MathFormula tex="[\mathbf{J}_g]_{i,j}=\frac{\partial g_i}{\partial x_j}" />.
      </div>
      <div className="topic-row">
        <span className="topic-label why">Why in ML</span>
        This <em>is</em> <strong>backpropagation</strong> in neural networks (Ch. 16): passing gradients backward layer-by-layer.
      </div>
      <div className="topic-row">
        <span className="topic-label how">How</span>
        <MathFormula tex="\nabla_{\mathbf{x}} z = \mathbf{J}_g^\top \nabla_{\mathbf{y}} z" />{' '}
        &nbsp;— try <MathFormula tex="g(a_1,a_2)=(a_1^2, a_2),\; f(s_1,s_2)=(s_1+s_2)^2" /> live:
      </div>

      <div className="query-bar">
        <div className="query-input-group">
          <span>a = (</span>
          <input
            type="number"
            className="num-input"
            style={{ width: 52 }}
            step={0.5}
            value={a1}
            onChange={(e) => setA1(Number(e.target.value) || 0)}
          />
          <span>,</span>
          <input
            type="number"
            className="num-input"
            style={{ width: 52 }}
            step={0.5}
            value={a2}
            onChange={(e) => setA2(Number(e.target.value) || 0)}
          />
          <span>)</span>
        </div>
        <span className="query-result">
          z = {z.toFixed(1)} · ∇ₐz = [{dzda1.toFixed(1)}, {dzda2.toFixed(1)}]ᵀ
        </span>
      </div>
      <div className="algo-box" style={{ fontSize: '0.76rem' }}>
        J_g = [[2a₁, 0], [0, 1]] = [[{(2 * a1).toFixed(1)}, 0], [0, 1]] &nbsp;·&nbsp; ∇_sz = [{gradS1.toFixed(1)}, {gradS2.toFixed(1)}]ᵀ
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
    <div>
      {/* Hero */}
      <header className="chapter-hero">
        <div className="chapter-kicker">
          <Sigma size={14} />
          <span>Part I · Foundations · Chapter 2</span>
        </div>
        <h1 className="chapter-title">Chapter 2 · Mathematics for Machine Learning</h1>
        <p className="chapter-lead">
          Every topic from Lecture 2 &amp; Exercise Sheet 1 broken into <strong>What it is</strong>,{' '}
          <strong>Why ML needs it</strong>, and <strong>How to calculate it</strong>—paired with interactive
          visualisations and animations so you can test values yourself.
        </p>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap', marginTop: '1.15rem' }}>
          <div className="tab-strip">
            {(
              [
                ['all', 'All Topics'],
                ['la', '2.1 Linear Algebra'],
                ['calc', '2.2 Calculus'],
                ['prob', '2.3 Probability'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                className={`tab-btn ${pillar === k ? 'active' : ''}`}
                onClick={() => setPillar(k)}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="jump-pill"
            style={{ cursor: 'pointer' }}
            onClick={() =>
              document.getElementById('ch2-quiz')?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            Jump to Quick Check ↓
          </button>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════
          2.1 LINEAR ALGEBRA
          ═══════════════════════════════════════════════════════════ */}
      {showLA && (
        <section id="linear-algebra" className="study-section">
          <div className="section-header">
            <h2 className="section-title">
              2.1 Linear Algebra
              <span className="section-tag">Vectors · Matrices · Eigen · PSD</span>
            </h2>
          </div>

          <div className="grid-2" style={{ marginBottom: '1.15rem' }}>
            <div className="topic-card">
              <h3>2.1.1 Vectors, Span &amp; Linear Independence</h3>
              <div className="topic-row">
                <span className="topic-label what">What</span>
                Column arrays <MathFormula tex="\mathbf{v}\in\mathbb{R}^D" /> (row via <MathFormula tex="\mathbf{v}^\top" />).
                Span = all linear combinations <MathFormula tex="\sum \alpha_i \mathbf{v}_i" />. Independent if only{' '}
                <MathFormula tex="r_i=0" /> solves <MathFormula tex="\sum r_i\mathbf{v}_i=\mathbf{0}" />.
              </div>
              <div className="topic-row">
                <span className="topic-label why">Why in ML</span>
                Data samples &amp; weights are vectors; redundant (dependent) features break matrix inversion in regression.
              </div>
              <div className="topic-row">
                <span className="topic-label how">How</span>
                Stack vectors as columns of <MathFormula tex="\mathbf{V}" />: independent iff{' '}
                <MathFormula tex="\det(\mathbf{V})\neq 0" />. Rank = number of independent rows/columns.
              </div>
            </div>

            <div className="topic-card">
              <h3>2.1.2 – 2.1.3 Vector Norms &amp; Inner Products</h3>
              <div className="topic-row">
                <span className="topic-label what">What</span>
                <MathFormula tex="\|\mathbf{v}\|_p = (\sum |v_i|^p)^{1/p}" /> measures length (<MathFormula tex="\ell_1,\ell_2,\ell_\infty" />).
                Dot product <MathFormula tex="\mathbf{x}\cdot\mathbf{y} = \mathbf{x}^\top\mathbf{y} = \|\mathbf{x}\|_2\|\mathbf{y}\|_2\cos\theta" />.
              </div>
              <div className="topic-row">
                <span className="topic-label why">Why in ML</span>
                Measures prediction error &amp; regularisation penalties (<MathFormula tex="\ell_1" /> LASSO, <MathFormula tex="\ell_2" /> Ridge);
                orthogonal/orthonormal bases power PCA &amp; hyperplanes.
              </div>
              <div className="topic-row">
                <span className="topic-label how">How</span>
                <MathFormula tex="\ell_1=\sum|v_i|,\; \ell_2=\sqrt{\sum v_i^2},\; \ell_\infty=\max|v_i|" />. Orthogonal if{' '}
                <MathFormula tex="\mathbf{x}^\top\mathbf{y}=0" />; orthonormal if also unit length.
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '1.15rem' }}>
            <NormsAndDotLab />
          </div>

          <div className="grid-2" style={{ marginBottom: '1.15rem' }}>
            <div className="topic-card">
              <h3>2.1.4 – 2.1.5 Matrices, Products &amp; Quadratic Form</h3>
              <div className="topic-row">
                <span className="topic-label what">What</span>
                2D array <MathFormula tex="A\in\mathbb{R}^{m\times n}" />. Symmetric (<MathFormula tex="A=A^\top" />),
                diagonal (<MathFormula tex="A_{i,j}=0, i\neq j" />), identity <MathFormula tex="I_n" />.
                Quadratic form: <MathFormula tex="\mathbf{x}^\top A\mathbf{x} = \sum_i\sum_j A_{i,j}x_i x_j" />.
              </div>
              <div className="topic-row">
                <span className="topic-label why">Why in ML</span>
                Datasets are matrices, neural layers are matrix multiplies, and squared errors/Gaussians are quadratic forms.
              </div>
              <div className="topic-row">
                <span className="topic-label how">How</span>
                <MathFormula tex="(AB)_{i,j}=\sum_k A_{i,k}B_{k,j}" /> (not commutative!). Key identity:{' '}
                <MathFormula tex="(AB)^\top = B^\top A^\top" />.
              </div>
            </div>

            <div className="topic-card">
              <h3>2.1.6 Determinants, Inversion &amp; Linear Systems</h3>
              <div className="topic-row">
                <span className="topic-label what">What</span>
                <MathFormula tex="A\in\mathbb{R}^{n\times n}" /> is invertible iff <MathFormula tex="\exists A^{-1}: AA^{-1}=I_n" />{' '}
                iff rows/cols independent iff <MathFormula tex="\det(A)\neq 0" />.
              </div>
              <div className="topic-row">
                <span className="topic-label why">Why in ML</span>
                Solves <MathFormula tex="A\mathbf{x}=\mathbf{b}\Rightarrow \mathbf{x}=A^{-1}\mathbf{b}" />. ML data usually has more equations than unknowns (over-determined), requiring least squares.
              </div>
              <div className="topic-row">
                <span className="topic-label how">How</span>
                2×2: <MathFormula tex="ad-bc" />. 3×3: Laplace expansion <MathFormula tex="\sum_j (-1)^{i+j}a_{ij}M_{ij}" />.
                Rules: <MathFormula tex="\det(A^\top)=\det(A)" />, <MathFormula tex="\det(AB)=\det(A)\det(B)" />.
              </div>
            </div>

            <div className="topic-card">
              <h3>2.1.7 Eigenvectors, Eigenvalues &amp; Fast Powers</h3>
              <div className="topic-row">
                <span className="topic-label what">What</span>
                Non-zero <MathFormula tex="\mathbf{v}" /> with <MathFormula tex="A\mathbf{v}=\lambda\mathbf{v}" />: multiplying by{' '}
                <MathFormula tex="A" /> only scales <MathFormula tex="\mathbf{v}" /> by <MathFormula tex="\lambda" />.
              </div>
              <div className="topic-row">
                <span className="topic-label why">Why in ML</span>
                Drives PCA (directions of max variance), spectral clustering, stability, and fast powers <MathFormula tex="A^k\mathbf{v}=\lambda^k\mathbf{v}" />.
                Note: <MathFormula tex="A+\gamma I" /> keeps eigenvectors and shifts <MathFormula tex="\lambda \to \lambda+\gamma" />.
              </div>
              <div className="topic-row">
                <span className="topic-label how">How</span>
                (1) Solve <MathFormula tex="\det(A-\lambda I)=0" /> for roots <MathFormula tex="\lambda_i" />.{' '}
                (2) Solve <MathFormula tex="(A-\lambda_i I)\mathbf{x}=\mathbf{0}" /> for <MathFormula tex="\mathbf{x}\neq\mathbf{0}" />.{' '}
                Check: <MathFormula tex="\det(A)=\prod\lambda_i" />.
              </div>
            </div>

            <div className="topic-card">
              <h3>2.1.8 Positive (Semi-)Definite Matrices</h3>
              <div className="topic-row">
                <span className="topic-label what">What</span>
                Symmetric <MathFormula tex="A" /> is <strong>PSD</strong> if <MathFormula tex="\mathbf{x}^\top A\mathbf{x}\ge 0\;\forall\mathbf{x}" />{' '}
                (all <MathFormula tex="\lambda_i\ge 0" />); <strong>PD</strong> if <MathFormula tex=">0\;\forall\mathbf{x}\neq\mathbf{0}" />{' '}
                (all <MathFormula tex="\lambda_i>0 \Rightarrow" /> invertible!).
              </div>
              <div className="topic-row">
                <span className="topic-label why">Why in ML</span>
                <MathFormula tex="A^\top A" /> is always PSD (<MathFormula tex="\|A\mathbf{x}\|_2^2\ge 0" />). Adding Ridge penalty{' '}
                <MathFormula tex="\varepsilon I" /> makes <MathFormula tex="A^\top A+\varepsilon I" /> strictly PD and <strong>guaranteed invertible</strong>!
              </div>
              <div className="topic-row">
                <span className="topic-label how">How</span>
                Check symmetry (<MathFormula tex="A=A^\top" />), then compute eigenvalues: all <MathFormula tex=">0\Rightarrow" /> PD; all <MathFormula tex="\ge 0\Rightarrow" /> PSD.
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <EigenTransformLab />
            <PsdCheckerLab />
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════════
          2.2 CALCULUS
          ═══════════════════════════════════════════════════════════ */}
      {showCalc && (
        <section id="calculus" className="study-section">
          <div className="section-header">
            <h2 className="section-title">
              2.2 Calculus
              <span className="section-tag">Derivatives · Gradients · Matrix Calc · Lagrange</span>
            </h2>
          </div>

          <div className="grid-2" style={{ marginBottom: '1.15rem' }}>
            <div className="topic-card">
              <h3>2.2.1 – 2.2.2 Objective Extrema &amp; Differentiability</h3>
              <div className="topic-row">
                <span className="topic-label what">What</span>
                Slope at <MathFormula tex="x_0" />: <MathFormula tex="f'(x_0)=\lim_{h\to 0}\frac{f(x_0+h)-f(x_0)}{h}" /> exists iff left &amp; right limits match.
                Maximising <MathFormula tex="f" /> = minimising <MathFormula tex="-f" />.
              </div>
              <div className="topic-row">
                <span className="topic-label why">Why in ML</span>
                Training minimises loss functions; knowing where activations like ReLU or <MathFormula tex="|x|" /> have non-differentiable kinks matters for optimisation.
              </div>
              <div className="topic-row">
                <span className="topic-label how">How</span>
                Rules: <MathFormula tex="(x^n)'=nx^{n-1}" />, <MathFormula tex="(a^x)'=a^x\ln a" />,{' '}
                <MathFormula tex="(\log_a x)'=\frac{1}{x\ln a}" />, product <MathFormula tex="f'g+fg'" />, chain{' '}
                <MathFormula tex="(f\circ g)'=(f'\circ g)g'" />.
              </div>
            </div>

            <div className="topic-card">
              <h3>2.2.3 – 2.2.4 Testing Extrema &amp; Concavity</h3>
              <div className="topic-row">
                <span className="topic-label what">What</span>
                <MathFormula tex="f'(x^*)=0" /> marks a stationary/critical point. Curvature <MathFormula tex="f''>0" /> is convex (concave up);{' '}
                <MathFormula tex="f''<0" /> is concave down; <MathFormula tex="f''=0" /> is an inflection point.
              </div>
              <div className="topic-row">
                <span className="topic-label why">Why in ML</span>
                Distinguishes loss minima (good!) from maxima and saddle points (where neural nets can stall).
              </div>
              <div className="topic-row">
                <span className="topic-label how">How</span>
                (1) Solve <MathFormula tex="f'(x^*)=0" />. (2) Check first non-zero derivative of order <MathFormula tex="n\ge 2" />:
                <strong> even &amp; &gt;0 → min</strong>; <strong>even &amp; &lt;0 → max</strong>; <strong>odd → saddle</strong>.
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '1.15rem' }}>
            <DerivativeConcavityLab />
          </div>

          <div className="grid-2" style={{ marginBottom: '1.15rem' }}>
            <div className="topic-card">
              <h3>2.2.5 – 2.2.6 Gradient, Hessian &amp; Jacobian</h3>
              <div className="topic-row">
                <span className="topic-label what">What</span>
                Gradient <MathFormula tex="[\nabla_{\mathbf{x}}f]_i = \frac{\partial f}{\partial x_i}" /> (vector of partials).
                Hessian <MathFormula tex="[\nabla^2_{\mathbf{x}}f]_{i,j}=\frac{\partial^2 f}{\partial x_i\partial x_j}" /> (symmetric when smooth).
                Jacobian <MathFormula tex="[\mathbf{J}_{\mathbf{f}}]_{i,j}=\frac{\partial f_i}{\partial x_j}" /> for vector outputs.
              </div>
              <div className="topic-row">
                <span className="topic-label why">Why in ML</span>
                <MathFormula tex="-\nabla f" /> gives the <strong>steepest descent</strong> direction (Gradient Descent, Ch. 11);
                Hessians power Newton&apos;s method &amp; convexity tests.
              </div>
              <div className="topic-row">
                <span className="topic-label how">How</span>
                Differentiate wrt each <MathFormula tex="x_i" /> treating all other variables as constants. Set{' '}
                <MathFormula tex="\nabla_{\mathbf{x}}f(\mathbf{a})=\mathbf{0}" /> for critical points.
              </div>
            </div>

            <div className="topic-card">
              <h3>2.2.7 Essential Matrix Calculus Rules</h3>
              <div className="topic-row">
                <span className="topic-label why">Why in ML</span>
                Lets you differentiate vectorised loss functions (like OLS &amp; Ridge MSE) in one line instead of messy sums.
              </div>
              <div className="plot-formula" style={{ lineHeight: 1.9 }}>
                <MathFormula
                  tex="\begin{aligned}
                  \nabla_{\mathbf{x}}(\mathbf{c}^\top \mathbf{x}) &= \mathbf{c} &
                  \nabla_{\mathbf{x}}(\mathbf{x}^\top \mathbf{x}) &= 2\mathbf{x} \\
                  \nabla_{\mathbf{x}}(A\mathbf{x}) &= A^\top &
                  \nabla_{\mathbf{x}}(\mathbf{x}^\top A\mathbf{x}) &= (A + A^\top)\mathbf{x} \; (=2A\mathbf{x}\text{ if sym.})
                  \end{aligned}"
                  display
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', marginBottom: '1.15rem' }}>
            <GradientDescent2DLab />
            <ChainRuleMiniWidget />
          </div>

          <div className="topic-card" style={{ marginBottom: '1.15rem' }}>
            <h3>2.2.9 Constrained Optimisation · Lagrange Multipliers</h3>
            <div className="topic-row">
              <span className="topic-label what">What</span>
              Optimise <MathFormula tex="f(\mathbf{x})" /> subject to equality constraints <MathFormula tex="g_i(\mathbf{x})=0" />.
            </div>
            <div className="topic-row">
              <span className="topic-label why">Why in ML</span>
              Crucial whenever parameters have side constraints—e.g., probability simplex <MathFormula tex="\sum \pi_k = 1" />,
              unit eigenvectors in PCA (<MathFormula tex="\|\mathbf{w}\|_2^2=1" />), and SVM duals.
            </div>
            <div className="topic-row">
              <span className="topic-label how">How</span>
              Build the Lagrangian <MathFormula tex="\Lambda(\mathbf{x},\lambda) = f(\mathbf{x}) - \lambda g(\mathbf{x})" /> and solve{' '}
              <MathFormula tex="\nabla_{\mathbf{x}}\Lambda = \mathbf{0}" /> (<MathFormula tex="\nabla f = \lambda \nabla g" />) together with{' '}
              <MathFormula tex="g(\mathbf{x})=0" />.
            </div>
          </div>

          <LagrangeMultiplierLab />
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════════
          2.3 PROBABILITY THEORY
          ═══════════════════════════════════════════════════════════ */}
      {showProb && (
        <section id="probability" className="study-section">
          <div className="section-header">
            <h2 className="section-title">
              2.3 Probability Theory
              <span className="section-tag">Bayes · Expectations · Distributions</span>
            </h2>
          </div>

          <div className="grid-2" style={{ marginBottom: '1.15rem' }}>
            <div className="topic-card">
              <h3>2.3.1 Axioms, Conditional Prob., Total Prob. &amp; Bayes</h3>
              <div className="topic-row">
                <span className="topic-label what">What</span>
                <MathFormula tex="p(\emptyset)=0,\, p(S)=1" />, <MathFormula tex="p(\bar{A})=1-p(A)" />,{' '}
                <MathFormula tex="p(A\cup B)=p(A)+p(B)-p(A\cap B)" />. Conditional:{' '}
                <MathFormula tex="p(A\mid B)=\frac{p(A\cap B)}{p(B)}" />.
              </div>
              <div className="topic-row">
                <span className="topic-label why">Why in ML</span>
                Foundation of Naïve Bayes, Generative Classifiers (Ch. 12), and updating beliefs from observed data.
              </div>
              <div className="topic-row">
                <span className="topic-label how">How</span>
                Bayes&apos; rule: <MathFormula tex="\underbrace{p(A\mid B)}_{\text{posterior}} = \frac{\overbrace{p(B\mid A)}^{\text{likelihood}}\cdot\overbrace{p(A)}^{\text{prior}}}{p(B)}" />{' '}
                with <MathFormula tex="p(B)=\sum_i p(B\mid A_i)p(A_i)" /> (Law of Total Probability).
              </div>
            </div>

            <div className="topic-card">
              <h3>2.3.2 – 2.3.3 Random Variables, Joint &amp; Marginal</h3>
              <div className="topic-row">
                <span className="topic-label what">What</span>
                Discrete RV: PMF <MathFormula tex="p_X(a)=p(X=a)" />, <MathFormula tex="\sum p=1" />. Continuous RV: PDF{' '}
                <MathFormula tex="p(x)" />, <MathFormula tex="P(a\le X\le b)=\int_a^b p(x)\,dx" /> (point prob = 0). CDF:{' '}
                <MathFormula tex="p(X\le a)" />.
              </div>
              <div className="topic-row">
                <span className="topic-label why">Why in ML</span>
                Models noisy observations, multi-feature datasets <MathFormula tex="p(X,Y)" />, and factorised sequential models.
              </div>
              <div className="topic-row">
                <span className="topic-label how">How</span>
                Marginalise by summing/integrating out <MathFormula tex="Y" />: <MathFormula tex="p(X=a)=\sum_b p(X=a,Y=b)" />.
                Chain rule: <MathFormula tex="p(X^{(1)},\dots,X^{(n)})=p(X^{(1)})\prod_{i=2}^n p(X^{(i)}\mid X^{(1:i-1)})" />.
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '1.15rem' }}>
            <BayesDiagnosticLab />
          </div>

          <div className="grid-2" style={{ marginBottom: '1.15rem' }}>
            <div className="topic-card">
              <h3>2.3.4 Expectation &amp; Variance</h3>
              <div className="topic-row">
                <span className="topic-label what">What</span>
                Centre <MathFormula tex="\mathbb{E}[X]=\sum x\,p(x)" /> (or <MathFormula tex="\int x\,p(x)dx" />); spread{' '}
                <MathFormula tex="\text{Var}(X)=\mathbb{E}[(X-\mathbb{E}[X])^2]=\mathbb{E}[X^2]-\mathbb{E}[X]^2" />.
              </div>
              <div className="topic-row">
                <span className="topic-label why">Why in ML</span>
                Defines Bias–Variance decomposition (Ch. 5), MSE, and feature standardisation (<MathFormula tex="z=(x-\mu)/\sigma" />).
              </div>
              <div className="topic-row">
                <span className="topic-label how">How</span>
                Linearity: <MathFormula tex="\mathbb{E}[\alpha X+\beta Y]=\alpha\mathbb{E}[X]+\beta\mathbb{E}[Y]" />.
                Variance: <MathFormula tex="\text{Var}(\alpha X+\beta)=\alpha^2\text{Var}(X)" />; if independent,{' '}
                <MathFormula tex="\text{Var}(X+Y)=\text{Var}(X)+\text{Var}(Y)" />.
              </div>
            </div>

            <div className="topic-card">
              <h3>2.3.5 – 2.3.6 Covariance, Correlation &amp; Independence</h3>
              <div className="topic-row">
                <span className="topic-label what">What</span>
                <MathFormula tex="\text{SD}(X)=\sqrt{\text{Var}(X)}" />. Covariance{' '}
                <MathFormula tex="\text{Cov}(X,Y)=\mathbb{E}[XY]-\mathbb{E}[X]\mathbb{E}[Y]" />; covariance matrix{' '}
                <MathFormula tex="\Sigma_{i,j}=\text{Cov}(X_i,X_j)" /> (symmetric PSD).
              </div>
              <div className="topic-row">
                <span className="topic-label why">Why in ML</span>
                Detects correlated features, defines multivariate Gaussians (QDA/LDA), and drives PCA eigenvectors.
              </div>
              <div className="topic-row">
                <span className="topic-label how">How</span>
                Pearson <MathFormula tex="\text{corr}(X,Y)=\frac{\text{Cov}(X,Y)}{\sqrt{\text{Var}(X)\text{Var}(Y)}}\in[-1,1]" />.
                Remember: <strong>Independent ⇒ corr = 0</strong>, but <strong>corr = 0 ⇏ independent</strong>!
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '1.15rem' }}>
            <CorrelationStatsLab />
          </div>

          <div className="grid-2" style={{ marginBottom: '1.15rem' }}>
            <div className="topic-card">
              <h3>2.3.7 Discrete · Bernoulli &amp; Binomial</h3>
              <div className="topic-row">
                <span className="topic-label what">What</span>
                <strong>Bernoulli</strong>(<MathFormula tex="\phi" />): single 0/1 trial,{' '}
                <MathFormula tex="p(k)=\phi^k(1-\phi)^{1-k}" />.{' '}
                <strong>Binomial</strong>(<MathFormula tex="n,\phi" />): successes in <MathFormula tex="n" /> independent trials.
              </div>
              <div className="topic-row">
                <span className="topic-label why">Why in ML</span>
                Models binary classification targets (logistic regression, spam/not-spam) &amp; count accuracy.
              </div>
              <div className="topic-row">
                <span className="topic-label how">How</span>
                <MathFormula tex="p(X=k)=\binom{n}{k}\phi^k(1-\phi)^{n-k}" />,{' '}
                <MathFormula tex="\mathbb{E}[X]=n\phi" />, <MathFormula tex="\text{Var}(X)=n\phi(1-\phi)" /> (set <MathFormula tex="n=1" /> for Bernoulli).
              </div>
            </div>

            <div className="topic-card">
              <h3>2.3.8 Continuous · Normal (1D/kD) &amp; Laplace</h3>
              <div className="topic-row">
                <span className="topic-label what">What</span>
                <strong>Normal</strong> <MathFormula tex="\mathcal{N}(\mu,\sigma^2)" /> uses squared distance <MathFormula tex="(x-\mu)^2" />;{' '}
                <strong>Laplace</strong> <MathFormula tex="\text{Lap}(\mu,\gamma)" /> uses <MathFormula tex="|x-\mu|" /> (fatter tails!).
              </div>
              <div className="topic-row">
                <span className="topic-label why">Why in ML</span>
                Gaussian noise MLE = Least Squares (OLS); Laplace noise MLE = outlier-robust <MathFormula tex="L_1" /> regression (Ch. 9);
                Multivariate Gaussian powers QDA/LDA (Ch. 12).
              </div>
              <div className="topic-row">
                <span className="topic-label how">How</span>
                Normal: <MathFormula tex="\mathbb{E}=\mu,\, \text{Var}=\sigma^2" />. Laplace: <MathFormula tex="\mathbb{E}=\mu,\, \text{Var}=2\gamma^2" />.
                Multivariate: <MathFormula tex="\mathcal{N}(\mathbf{x};\boldsymbol{\mu},\Sigma) \propto \exp(-\frac{1}{2}(\mathbf{x}-\boldsymbol{\mu})^\top\Sigma^{-1}(\mathbf{x}-\boldsymbol{\mu}))" />.
              </div>
            </div>
          </div>

          <DistributionsExplorerLab />
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════════
          2.4 ACTIVE EXAM CHECK
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch2-quiz" className="study-section">
        <div className="section-header">
          <h2 className="section-title">
            Chapter 2 Quick Check
            <span className="section-tag">Active Recall</span>
          </h2>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <h3
            style={{
              fontSize: '1rem',
              marginBottom: '0.7rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <Compass size={16} color="var(--accent)" /> Flashcards
          </h3>
          <FlashcardDeck cards={CH2_FLASHCARDS} />
        </div>

        <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>
          Exam-Style Practice Questions
        </h3>
        <QuizSection questions={CH2_QUIZ} />
      </section>
    </div>
  );
}
