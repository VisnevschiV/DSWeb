import { Compass, TrendingUp } from 'lucide-react';
import {
  FlashcardDeck,
  QuizSection,
  type FlashcardItem,
  type QuizQuestion,
} from '../components/ExamTools';
import { MathFormula } from '../components/Math';
import {
  CommuteModelLab,
  LeastSquaresBowlLab,
  OutlierHuberLab,
} from '../components/ch3/LinearRegressionLabs';
import { Sheet2ClassifiersLab } from '../components/ch3/Sheet2ClassifiersLab';

const CH3_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'c3-fc1',
    tag: 'Encoding (Slide 5 & 16)',
    term: 'Why is encoding Mon=0…Sun=6 bad, and what rank trap occurs with full 7-column one-hot encoding + bias?',
    answer:
      'Integer coding 0…6 invents fake ordering/distances (implying Sun is 6× Tue). Full one-hot encoding satisfies x_mon + … + x_sun = 1 = x₀, creating a linear dependency so rank(X) < D+1 and XᵀX is NOT invertible. Fix: drop one category (e.g., drop x_sun).',
  },
  {
    id: 'c3-fc2',
    tag: 'Normal Equations',
    term: 'Closed-form OLS solution in 1D and in D dimensions?',
    answer:
      '1D: w₁ = cov(x,y) / var(x), w₀ = ȳ − w₁x̄. Multi-D: set ∇_w L = (1/N)(XᵀXw − Xᵀy) = 0 → w = (XᵀX)⁻¹ Xᵀy (valid iff rank(X) = D+1).',
  },
  {
    id: 'c3-fc3',
    tag: 'Hat Matrix',
    term: 'What is the "hat" matrix H and what does it do?',
    answer:
      'H = X(XᵀX)⁻¹Xᵀ. Multiplying y by H directly produces the fitted predictions ŷ = Xw = Hy (puts the "hat" on y).',
  },
  {
    id: 'c3-fc4',
    tag: 'Outliers & Huber (Ex. 2.6)',
    term: 'Compare Squared (z²), Absolute (|z|), and Huber (h_{λ,μ}) loss on differentiability and outliers.',
    answer:
      'Squared: differentiable everywhere, very sensitive to outliers. Absolute: robust to outliers, NOT differentiable at z = 0. Huber: quadratic near 0 and linear for |z| ≥ λ/(2μ) — differentiable EVERYWHERE and robust to outliers (bounded slope ±λ).',
  },
  {
    id: 'c3-fc5',
    tag: 'Perceptron Gates (Ex. 2.1)',
    term: 'Why can a single perceptron implement AND, OR, NOT, but NOT XOR or SAME?',
    answer:
      'A single perceptron creates one linear hyperplane w₀ + w·x = 0. AND/OR/NOT are linearly separable on {0,1}², whereas XOR and SAME place +1 and −1 on opposite diagonals—requiring a multi-layer perceptron.',
  },
  {
    id: 'c3-fc6',
    tag: 'k-NN (Ex. 2.2)',
    term: 'Parameters, memory, prediction cost, and L₂ vs. Cosine link for k-NN?',
    answer:
      'k-NN learns 0 weights, must store the entire dataset O(ND), and costs O(ND) per query. Squared L₂ gives the exact same nearest-neighbour ranking as L₂ without computing √; for unit-normalised vectors, ‖u−v‖₂² = 2(1 − cos θ).',
  },
];

const CH3_QUIZ: QuizQuestion[] = [
  {
    id: 'c3-q1',
    question:
      'You have N = 100 rows, a bias column x₀ = 1, distance x₁, and ALL 7 one-hot columns (x_mon … x_sun) for day of week (D+1 = 9 columns). What is the maximum possible rank of XᵀX?',
    options: [
      '9 — XᵀX is always invertible when N > D + 1',
      '8 — because x_mon + … + x_sun = x₀ creates a linear dependency, so XᵀX is NOT invertible',
      '7 — because distance is continuous',
      '100 — equal to N',
    ],
    correctIndex: 1,
    explanation:
      'Slide 16: since x_mon + … + x_sun = 1 = x₀, one column is a linear combination of the others, capping rank(X) ≤ 8 < 9. Dropping one day column restores full rank.',
  },
  {
    id: 'c3-q2',
    question:
      'In the matrix derivation of Least Squares, how do we obtain ∇_w L = (1/N)(XᵀXw − Xᵀy) from L(w) = (1/2N)(wᵀXᵀXw − 2yᵀXw + yᵀy)?',
    options: [
      'Because XᵀX is symmetric, ∇_w(wᵀXᵀXw) = 2XᵀXw, and ∇_w(yᵀXw) = Xᵀy',
      'By taking the inverse of X directly',
      'By setting y = 0 and solving',
      'By using Lagrange multipliers on w₀',
    ],
    correctIndex: 0,
    explanation:
      'Using Ch. 2 matrix calculus rules: since A = XᵀX is symmetric, ∇_w(wᵀAw) = 2Aw = 2XᵀXw; and ∇_w((Xᵀy)ᵀw) = Xᵀy. Dividing by 2N gives (1/N)(XᵀXw − Xᵀy).',
  },
  {
    id: 'c3-q3',
    question:
      'For Exercise 2.3 (6 data points with distinct x-values), what polynomial degree achieves MSE = 0 on the training set D, and why is that dangerous?',
    options: [
      'Degree 1 (linear), because OLS minimises MSE',
      'Degree 2 (quadratic), because 6 is even',
      'Degree 5 (N − 1), which passes through every point exactly and severely overfits noise',
      'No polynomial can reach MSE = 0',
    ],
    correctIndex: 2,
    explanation:
      'A degree N−1 = 5 polynomial has 6 parameters for 6 points, interpolating every training point with 0 training error—memorising noise and generalising poorly to new x.',
  },
  {
    id: 'c3-q4',
    question:
      'What is the derivative h′_{λ,μ}(z) of the Huber loss from Exercise 2.6 at the transition point z = +λ / (2μ)?',
    options: [
      'Undefined — Huber loss has a sharp kink like |z|',
      '2μ·(λ/2μ) = λ from the left and λ from the right → smooth & differentiable everywhere!',
      '0 from both sides',
      'λ² / (4μ)',
    ],
    correctIndex: 1,
    explanation:
      'At z = λ/(2μ), the quadratic branch has derivative 2μz = λ and the linear branch has derivative λ·sign(z) = λ. Both match, making Huber differentiable everywhere while capping outlier gradients at ±λ!',
  },
  {
    id: 'c3-q5',
    question:
      'In Exercise 2.2 (k-NN), how does replacing plain L₂ distance ‖x−x′‖₂ with squared L₂ distance ‖x−x′‖₂² affect accuracy and speed?',
    options: [
      'Lower accuracy, same speed',
      'Higher accuracy, slower speed',
      'Identical accuracy (same neighbour ranking), faster computation (skips √)',
      'Only works for k = 1',
    ],
    correctIndex: 2,
    explanation:
      'Because f(d) = d² is strictly increasing for d ≥ 0, squaring preserves the exact nearest-neighbour ordering while avoiding expensive square-root operations.',
  },
  {
    id: 'c3-q6',
    question:
      'How do you adapt a single perceptron gate (AND/OR/NOT) to satisfy the strict tanh threshold > 0.99 / < −0.99 in Exercise 2.1(d)?',
    options: [
      'You cannot — tanh can never exceed 0.99',
      'Multiply all weights (w₀, w₁, w₂) by a sufficiently large positive constant c (e.g., c = 10) without changing the separating line',
      'Replace w₀ with 0',
      'Use squared error loss instead',
    ],
    correctIndex: 1,
    explanation:
      'Scaling (w₀, w₁, w₂) by c > 0 leaves the boundary w₀ + w·x = 0 unchanged, while pushing |c·z| large enough that tanh(c·z) > 0.99 for positive cases and < −0.99 for negative cases.',
  },
];

export function Chapter03() {
  return (
    <div>
      {/* Hero */}
      <header className="chapter-hero">
        <div className="chapter-kicker">
          <TrendingUp size={14} />
          <span>Part II · Regression &amp; Generalisation · Chapter 3</span>
        </div>
        <h1 className="chapter-title">Chapter 3 · Linear Regression</h1>
        <p className="chapter-lead">
          Closed-form least squares in 1D and <MathFormula tex="D" /> dimensions, categorical encoding &amp; the rank trap,
          outlier robustness (Squared vs. Absolute vs. Huber loss), plus Exercise Sheet 2&apos;s Perceptron gates &amp;{' '}
          <MathFormula tex="k" />-NN—each with <strong>What · Why · How</strong> and playable labs.
        </p>

        <div className="jump-pills">
          {[
            ['ch3-model', '3.1 Model & Encoding'],
            ['ch3-ols', '3.2 Least Squares & Hat Matrix'],
            ['ch3-outliers', '3.3 Outliers & Huber Loss'],
            ['ch3-sheet2', '3.4 Sheet 2: Gates & k-NN'],
            ['ch3-quiz', '3.5 Quick Check'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              className="jump-pill"
              style={{ cursor: 'pointer' }}
              onClick={() =>
                document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════
          3.1 LINEAR MODEL, ENCODING & DUMMY FEATURE
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch3-model" className="study-section">
        <div className="section-header">
          <h2 className="section-title">
            3.1 Linear Model, Categorical Encoding &amp; Design Matrix
            <span className="section-tag">Slides 2–7, 16 · Ex. 2.4–2.5</span>
          </h2>
        </div>

        <div className="grid-2" style={{ marginBottom: '1.15rem' }}>
          <div className="topic-card">
            <h3>Linear Model &amp; Dummy Bias Feature</h3>
            <div className="topic-row">
              <span className="topic-label what">What</span>
              <MathFormula tex="y = w_0 + x_1 w_1 + \dots + x_D w_D + \epsilon" /> where <MathFormula tex="w_0" /> is the
              intercept/bias and <MathFormula tex="\epsilon" /> is noise. Prepending <MathFormula tex="x_{i0}=1" /> turns predictions into{' '}
              <MathFormula tex="\hat{\mathbf{y}} = X\mathbf{w}" />.
            </div>
            <div className="topic-row">
              <span className="topic-label why">Why in ML</span>
              Many processes are locally linear, it admits an exact closed-form solution, and it introduces core ML ideas (train/test split, loss, optimisation vs. probabilistic views).
            </div>
            <div className="topic-row">
              <span className="topic-label how">How</span>
              Stack rows <MathFormula tex="\mathbf{x}_i^\top \in \mathbb{R}^{1\times(D+1)}" /> into design matrix{' '}
              <MathFormula tex="X \in \mathbb{R}^{N\times(D+1)}" />; predict unseen data via <MathFormula tex="\hat{y}_{\text{new}} = \mathbf{x}_{\text{new}}\cdot\mathbf{w}" />.
            </div>
          </div>

          <div className="topic-card">
            <h3>Categorical Encoding &amp; The One-Hot Rank Trap</h3>
            <div className="topic-row">
              <span className="topic-label what">What</span>
              Converting non-numeric categories (e.g., Mon–Sun, bus/car, time frames in Ex. 2.4) into binary <strong>one-hot</strong> indicator features instead of arbitrary integers 0…6.
            </div>
            <div className="topic-row">
              <span className="topic-label why">Why in ML</span>
              Integer encoding forces false ordering &amp; spacing. However, keeping <em>all</em> <MathFormula tex="K" /> one-hot columns alongside bias <MathFormula tex="x_0=1" /> makes <MathFormula tex="\sum_{k=1}^K x_k = x_0" /> (linearly dependent → <MathFormula tex="X^\top X" /> singular!).
            </div>
            <div className="topic-row">
              <span className="topic-label how">How</span>
              Use <MathFormula tex="K - 1" /> one-hot columns (drop one baseline category, e.g., Sunday) so <MathFormula tex="\text{rank}(X)=D+1" />.
              To make decisions (Ex. 2.4b/c: bus vs. car), evaluate <MathFormula tex="\hat{y}" /> for each option and pick the lowest commute time!
            </div>
          </div>
        </div>

        <CommuteModelLab />

        <div className="grid-2" style={{ marginTop: '1.15rem' }}>
          <div className="topic-card">
            <h3>Optimisation vs. Probabilistic View (Slide 19)</h3>
            <div className="topic-row">
              <span className="topic-label what">Optimisation</span>
              Choose a model family + sensible loss function (e.g., RSS/MSE), then minimise it directly over <MathFormula tex="\mathbf{w}" />.
            </div>
            <div className="topic-row">
              <span className="topic-label why">Probabilistic</span>
              Explicitly model noise <MathFormula tex="\epsilon" /> with a probability distribution (e.g., Gaussian → OLS, Laplace → <MathFormula tex="L_1" /> in Ch. 9) to quantify uncertainty.
            </div>
          </div>

          <div className="topic-card">
            <h3>Time-Series Features · Jogging Times (Ex. 2.5)</h3>
            <div className="topic-row">
              <span className="topic-label what">What</span>
              Predict next value <MathFormula tex="x_{t+1}" /> or change <MathFormula tex="\Delta_{t+1}=x_{t+1}-x_t" /> using lagged values as features:{' '}
              <MathFormula tex="\Delta_{t+1} = w_0 + w_1 \Delta_t + w_2 x_t + \epsilon" />.
            </div>
            <div className="topic-row">
              <span className="topic-label how">How</span>
              From <MathFormula tex="T" /> consecutive days <MathFormula tex="x_1,\dots,x_T" />, build <MathFormula tex="T-2" /> supervised pairs{' '}
              <MathFormula tex="([1, x_t - x_{t-1}, x_t],\; x_{t+1}-x_t)" /> for <MathFormula tex="t=2,\dots,T-1" /> and run OLS!
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          3.2 LEAST SQUARES DERIVATION & HAT MATRIX
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch3-ols" className="study-section">
        <div className="section-header">
          <h2 className="section-title">
            3.2 Deriving Least Squares &amp; Invertibility
            <span className="section-tag">Slides 8–16 · Ex. 2.3</span>
          </h2>
        </div>

        <div className="grid-2" style={{ marginBottom: '1.15rem' }}>
          <div className="topic-card">
            <h3>1D Normal Equations (Slide 10)</h3>
            <div className="topic-row">
              <span className="topic-label what">What</span>
              Minimise Residual Sum of Squares (RSS / MSE):{' '}
              <MathFormula tex="\mathcal{L}(w_0,w_1) = \frac{1}{2N}\sum_{i=1}^N (w_0 + w_1 x_i - y_i)^2" /> (convex bowl → unique global min!).
            </div>
            <div className="topic-row">
              <span className="topic-label how">How</span>
              Set <MathFormula tex="\frac{\partial\mathcal{L}}{\partial w_0}=0" /> and <MathFormula tex="\frac{\partial\mathcal{L}}{\partial w_1}=0" />:
              <MathFormula
                tex="w_1 = \frac{\widehat{\text{cov}}(x,y)}{\widehat{\text{var}}(x)}, \qquad w_0 = \bar{y} - w_1 \bar{x}"
                display
              />
            </div>
          </div>

          <div className="topic-card">
            <h3>Multi-D Closed Form &amp; Hat Matrix (Slides 13–16)</h3>
            <div className="topic-row">
              <span className="topic-label what">What</span>
              <MathFormula tex="\mathcal{L}(\mathbf{w}) = \frac{1}{2N}(X\mathbf{w}-\mathbf{y})^\top(X\mathbf{w}-\mathbf{y}) = \frac{1}{2N}(\mathbf{w}^\top X^\top X\mathbf{w} - 2\mathbf{y}^\top X\mathbf{w} + \mathbf{y}^\top\mathbf{y})" />.
            </div>
            <div className="topic-row">
              <span className="topic-label how">How</span>
              Differentiate via Ch. 2 matrix calculus (<MathFormula tex="X^\top X" /> is symmetric):
              <MathFormula
                tex="\nabla_{\mathbf{w}}\mathcal{L} = \frac{1}{N}(X^\top X\mathbf{w} - X^\top\mathbf{y}) = \mathbf{0} \;\Rightarrow\; \mathbf{w} = (X^\top X)^{-1} X^\top \mathbf{y}"
                display
              />
              Invertible iff <MathFormula tex="\text{rank}(X^\top X)=\text{rank}(X)=D+1 \le N" />. Predictions:{' '}
              <MathFormula tex="\hat{\mathbf{y}} = \underbrace{X(X^\top X)^{-1}X^\top}_{\text{Hat matrix}}\mathbf{y}" />.
            </div>
          </div>
        </div>

        <LeastSquaresBowlLab />
      </section>

      {/* ═══════════════════════════════════════════════════════════
          3.3 OUTLIERS & HUBER LOSS
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch3-outliers" className="study-section">
        <div className="section-header">
          <h2 className="section-title">
            3.3 Outliers: Squared vs. Absolute vs. Huber Loss
            <span className="section-tag">Slide 17 · Ex. 2.6</span>
          </h2>
        </div>

        <div className="topic-card" style={{ marginBottom: '1.15rem' }}>
          <h3>Why Squared Error Fails on Outliers — and How Huber Fixes Both</h3>
          <div className="topic-row">
            <span className="topic-label what">What</span>
            Replacing <MathFormula tex="\ell(z)" /> in <MathFormula tex="\mathcal{L}(\mathbf{w}) = \frac{1}{N}\sum_{i=1}^N \ell(y_i - \mathbf{w}^\top \mathbf{x}_i)" /> with:
            Squared <MathFormula tex="g(z)=z^2" />, Absolute <MathFormula tex="f(z)=|z|" />, or Huber{' '}
            <MathFormula tex="h_{\lambda,\mu}(z) = \mu z^2" /> if <MathFormula tex="|z| < \frac{\lambda}{2\mu}" />, else{' '}
            <MathFormula tex="\lambda(|z| - \frac{\lambda}{4\mu})" />.
          </div>
          <div className="topic-row">
            <span className="topic-label why">Why in ML</span>
            Squared loss squares large outlier errors (pulling the whole line away from true data). Absolute loss is robust,
            but has a non-differentiable corner at <MathFormula tex="z=0" />. <strong>Huber</strong> is smooth/differentiable everywhere AND linear in the tails!
          </div>
          <div className="topic-row">
            <span className="topic-label how">How (Ex. 2.6c)</span>
            Chain rule gives <MathFormula tex="\nabla_{\mathbf{w}}\mathcal{L} = -\frac{1}{N}\sum_{i=1}^N h'_{\lambda,\mu}(z_i)\,\mathbf{x}_i" /> where{' '}
            <MathFormula tex="z_i = y_i - \mathbf{w}^\top\mathbf{x}_i" /> and{' '}
            <MathFormula tex="h'_{\lambda,\mu}(z) = \begin{cases} 2\mu z & |z| < \frac{\lambda}{2\mu} \\ \lambda\,\text{sign}(z) & |z| \ge \frac{\lambda}{2\mu} \end{cases}" />{' '}
            (outlier pull is capped at <MathFormula tex="\pm\lambda" />!).
          </div>
        </div>

        <OutlierHuberLab />
      </section>

      {/* ═══════════════════════════════════════════════════════════
          3.4 EXERCISE SHEET 2: PERCEPTRON GATES & k-NN
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch3-sheet2" className="study-section">
        <div className="section-header">
          <h2 className="section-title">
            3.4 Exercise Sheet 2 · Perceptron Gates &amp; k-NN
            <span className="section-tag">Ex. 2.1 – 2.2</span>
          </h2>
        </div>

        <div className="grid-2" style={{ marginBottom: '1.15rem' }}>
          <div className="topic-card">
            <h3>Ex. 2.1 · Logical Gates &amp; Multi-Layer SAME</h3>
            <div className="topic-row">
              <span className="topic-label what">What</span>
              A single perceptron outputs <MathFormula tex="+1" /> iff <MathFormula tex="w_0+\sum w_i x_i \ge 0" />.
              AND (<MathFormula tex="w_0=-1.5, w_1=w_2=1" />), OR (<MathFormula tex="w_0=-0.5, w_1=w_2=1" />), NOT (<MathFormula tex="w_0=0.5, w_1=-1" />).
            </div>
            <div className="topic-row">
              <span className="topic-label why">Why in ML</span>
              XOR &amp; SAME are <em>not linearly separable</em>—motivating multi-layer neural networks (Ch. 16) and smooth activations like <MathFormula tex="\tanh(z)" />.
            </div>
          </div>

          <div className="topic-card">
            <h3>Ex. 2.2 · k-Nearest Neighbour (k-NN)</h3>
            <div className="topic-row">
              <span className="topic-label what">What</span>
              Non-parametric classifier: finds the <MathFormula tex="k" /> closest training points to <MathFormula tex="\mathbf{x}'" /> and outputs their majority label.
            </div>
            <div className="topic-row">
              <span className="topic-label why">Why in ML</span>
              Captures arbitrary non-linear boundaries (unlike linear Perceptron), with 0 training time—at the tradeoff of{' '}
              <MathFormula tex="O(ND)" /> storage and <MathFormula tex="O(ND)" /> cost per query!
            </div>
          </div>
        </div>

        <Sheet2ClassifiersLab />
      </section>

      {/* ═══════════════════════════════════════════════════════════
          3.5 QUICK CHECK
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch3-quiz" className="study-section">
        <div className="section-header">
          <h2 className="section-title">
            Chapter 3 Quick Check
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
          <FlashcardDeck cards={CH3_FLASHCARDS} />
        </div>

        <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>
          Exam-Style Practice Questions
        </h3>
        <QuizSection questions={CH3_QUIZ} />
      </section>
    </div>
  );
}
