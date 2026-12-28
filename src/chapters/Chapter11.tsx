import { useState } from 'react';
import { MathFormula } from '../components/Math';
import {
  BatchSgdMiniBatchLab,
  GradientDescent1DStepperLab,
  LearningRateAndBacktrackingLab,
  LeastSquaresGdLab,
  NewtonVsGdComparisonLab,
  ProjectedGd1D2DLab,
  SubgradientKinkLab,
  SurfaceAndContour3DLab,
} from '../components/ch11/Ch11VisualLabs';
import {
  Ch11FormulaReference,
  Ch11MixedMockTest,
  TopicExerciseWidget,
  type TopicExerciseSpec,
} from '../components/ch11/Ch11ExercisesAndTest';
import { CH11_SECTIONS, useCh11Progress } from '../components/ch11/ch11Progress';

/* ══════════════════════════════════════════════════════════════════
   PER-TOPIC EXERCISES (with misconception-specific feedback!)
   ══════════════════════════════════════════════════════════════════ */
const TOPIC_EXERCISES: Record<string, TopicExerciseSpec> = {
  calc: {
    id: 'ch11-ex-calc',
    sectionId: 'ch11-calc',
    title: 'Chain Rule & Hessian Check',
    primary: {
      prompt: 'Evaluate the derivative of f(x) = exp(−3x²) at x = 1, divided by e⁻³ (i.e. if f′(1) = k · e⁻³, what is k?).',
      kind: 'numeric',
      numericAnswer: -6,
      tolerance: 0.01,
      placeholder: 'e.g. -6',
      hint1Concept: 'Apply the chain rule: outer derivative of exp(u) times inner derivative of u = −3x².',
      hint2FormulaTex: '\\frac{d}{dx}\\exp(u(x)) = \\exp(u(x)) \\cdot u\'(x)',
      hint3SubstituteTex: 'u(x) = -3x^2 \\implies u\'(x) = -6x \\implies f\'(1) = -6(1)e^{-3}',
      fullSolutionTex: 'f\'(x) = -6x\\,e^{-3x^2} \\implies f\'(1) = -6e^{-3} \\implies k = -6',
      fullSolutionText: 'Outer exp(−3x²) stays unchanged; multiplying by the inner exponent derivative −6x gives k = −6.',
      traps: [
        { matchNum: 1, feedback: 'You forgot to multiply by the derivative of the exponent (−3x²)′ = −6x! exp(u)′ is exp(u)·u′, not just exp(u).' },
        { matchNum: -3, feedback: 'Almost! The derivative of −3x² brings down the power 2: −3 · 2x = −6x, not −3x.' },
        { matchNum: 6, feedback: 'Watch the minus sign in the exponent −3x²! (−3x²)′ = −6x.' },
      ],
    },
    alternate: {
      prompt: 'A smooth function has ∇f(0, 0) = 0 and Hessian H = [[4, 0], [0, 0]]. What does the Hessian eigenvalue test conclude about (0, 0)?',
      kind: 'mcq',
      options: [
        'Strict local minimum',
        'Saddle point',
        'Inconclusive (zero eigenvalue with no mixed signs)',
        'Strict local maximum',
      ],
      correctOpt: 2,
      hint1Concept: 'Check the eigenvalue table: λ₁ = 4 > 0 and λ₂ = 0.',
      hint2FormulaTex: '\\lambda_1 > 0,\\; \\lambda_2 = 0 \\implies \\text{inconclusive}',
      hint3SubstituteTex: '\\text{Zero eigenvalue without a negative eigenvalue means higher derivatives decide.}',
      fullSolutionTex: 'H \\text{ has } \\lambda = 4, 0 \\implies \\text{inconclusive!}',
      fullSolutionText: 'All positive = strict min; mixed signs = saddle; zero without mixed signs = inconclusive (could be a flat min or a cubic inflection!).',
      traps: [
        { matchOpt: 0, feedback: 'Watch out — λ₂ = 0 is NOT strictly positive, so the second-order test is inconclusive!' },
      ],
    },
  },

  gd: {
    id: 'ch11-ex-gd',
    sectionId: 'ch11-gd',
    title: 'One Gradient Descent Step (Catch Classic Mistakes)',
    primary: {
      prompt: 'For f(x) = (4x − 3)², starting at x₀ = 2 with η = 0.01, compute x₁ after 1 Gradient Descent step.',
      kind: 'numeric',
      numericAnswer: 1.6,
      tolerance: 0.01,
      placeholder: 'e.g. 1.6',
      hint1Concept: 'Differentiate (4x − 3)² using the chain rule, evaluate at x₀ = 2, and update x (not f(x)!).',
      hint2FormulaTex: 'x_1 = x_0 - \\eta f\'(x_0), \\qquad f\'(x) = 2(4x-3)\\cdot 4',
      hint3SubstituteTex: 'f\'(2) = 8(8-3) = 40 \\implies x_1 = 2 - 0.01(40)',
      fullSolutionTex: 'x_1 = 2 - 0.4 = 1.6',
      fullSolutionText: 'f′(2) = 40, so x₁ = 2 − 0.01·40 = 1.6 (and loss f drops from 25 to 11.56).',
      traps: [
        { matchNum: 1.9, feedback: 'You forgot the inner derivative ×4 from the chain rule on (4x − 3)²! 2(4·2−3) = 10, times 4 = 40!' },
        { matchNum: 11.56, feedback: '11.56 is the new LOSS f(x₁), NOT the updated parameter x₁! Gradient descent updates x, not f(x).' },
        { matchNum: 24.6, feedback: 'You subtracted 0.4 from f(2) = 25 instead of from x₀ = 2! Always update x_t, never f(x_t).' },
        { matchNum: 2.4, feedback: 'You ADDED +ηf′(x₀) instead of SUBTRACTING −ηf′(x₀) — adding walks UPHILL!' },
      ],
    },
    alternate: {
      prompt: 'For f(x) = (2x − 6)², starting at x₀ = 5 with η = 0.1, compute x₁.',
      kind: 'numeric',
      numericAnswer: 3.4,
      tolerance: 0.01,
      placeholder: 'e.g. 3.4',
      hint1Concept: 'Compute f′(x) with the inner factor ×2, evaluate at 5, then subtract η·f′(5) from 5.',
      hint2FormulaTex: 'f\'(x) = 2(2x-6)\\cdot 2 = 8x - 24',
      hint3SubstituteTex: 'f\'(5) = 40 - 24 = 16 \\implies x_1 = 5 - 0.1(16)',
      fullSolutionTex: 'x_1 = 5 - 1.6 = 3.4',
      fullSolutionText: 'f′(5) = 16, so x₁ = 5 − 1.6 = 3.4.',
      traps: [
        { matchNum: 4.2, feedback: 'Forgot the inner derivative ×2 in (2x − 6)²!' },
      ],
    },
  },

  ols: {
    id: 'ch11-ex-ols',
    sectionId: 'ch11-ols',
    title: 'Least Squares Matrix Gradient',
    primary: {
      prompt: 'Given X = [1, 2, 3]ᵀ, y = [2, 4, 6]ᵀ, w₀ = 1 (no bias), and SSE loss L(w) = ‖Xw − y‖², what is w₁ after 1 GD step with η = 0.02?',
      kind: 'numeric',
      numericAnswer: 1.56,
      tolerance: 0.01,
      placeholder: 'e.g. 1.56',
      hint1Concept: 'Follow the 5-step recipe: predictions → errors → gradient 2Xᵀ(Xw−y) → update w.',
      hint2FormulaTex: '\\nabla L(w) = 2\\mathbf{X}^\\top(\\mathbf{X}w - \\mathbf{y}), \\qquad w_1 = w_0 - \\eta\\nabla L(w_0)',
      hint3SubstituteTex: '\\mathbf{e}=[-1,-2,-3]^\\top \\implies \\nabla L(1) = 2(-14) = -28 \\implies w_1 = 1 - 0.02(-28)',
      fullSolutionTex: 'w_1 = 1 + 0.56 = 1.56',
      fullSolutionText: 'Because the gradient is −28 (negative slope!), subtracting η(−28) adds +0.56 → w₁ = 1.56.',
      traps: [
        { matchNum: 0.44, feedback: 'Double-negative sign trap! w₁ = 1 − 0.02·(−28) = 1 + 0.56 = 1.56, NOT 1 − 0.56.' },
        { matchNum: 1.28, feedback: 'Check η! This exercise uses η = 0.02 (not 0.01), or did you forget the factor of 2 in 2Xᵀ(Xw−y)?' },
      ],
    },
    alternate: {
      prompt: 'When adding a bias term w₀ to a 2-feature dataset with N = 50 rows, what are the dimensions of the design matrix X and the gradient ∇L(w)?',
      kind: 'mcq',
      options: [
        'X is 50 × 2 and ∇L is 2 × 1',
        'X is 50 × 3 (column of 1s + 2 features) and ∇L is 3 × 1',
        'X is 3 × 50 and ∇L is 50 × 1',
        'X is 50 × 3 and ∇L is 50 × 1',
      ],
      correctOpt: 1,
      hint1Concept: 'Adding a bias w₀ prepends a column of 1s to X, and ∇L always has the exact same shape as w!',
      hint2FormulaTex: '\\mathbf{X} \\in \\mathbb{R}^{N\\times(D+1)}, \\qquad \\nabla_{\\mathbf{w}}L = 2\\mathbf{X}^\\top(\\mathbf{X}\\mathbf{w}-\\mathbf{y}) \\in \\mathbb{R}^{(D+1)\\times 1}',
      hint3SubstituteTex: 'N=50,\\; D=2 \\implies \\mathbf{X} \\text{ is } 50\\times 3,\\; \\nabla L \\text{ is } 3\\times 1',
      fullSolutionTex: '\\mathbf{X}^\\top(3\\times 50) \\cdot \\mathbf{e}(50\\times 1) = (3\\times 1)',
      fullSolutionText: 'Prepending the column of 1s gives 3 columns (w₀, w₁, w₂), so X is 50×3 and the gradient is 3×1.',
      traps: [
        { matchOpt: 0, feedback: 'You forgot the bias column of 1s! With bias w₀, 2 features become 3 columns.' },
      ],
    },
  },

  lr: {
    id: 'ch11-ex-lr',
    sectionId: 'ch11-lr',
    title: 'Backtracking & Stopping Criteria',
    primary: {
      prompt: 'At x_t = 2, f(2) = 25 and f′(2) = 40 for f(x) = (4x−3)². Backtracking starts at η = 0.08, which gives x_new = −1.2 and f(−1.2) = 60.84. Halving η once gives η = 0.04. What is the accepted x_new?',
      kind: 'numeric',
      numericAnswer: 0.4,
      tolerance: 0.01,
      placeholder: 'e.g. 0.4',
      hint1Concept: 'Retry from the ORIGINAL x_t = 2 (NOT from −1.2!) using the halved η = 0.04.',
      hint2FormulaTex: 'x_{\\text{new}} = x_t - \\eta_{\\text{halved}} f\'(x_t)',
      hint3SubstituteTex: 'x_{\\text{new}} = 2 - 0.04(40) = 2 - 1.6',
      fullSolutionTex: 'x_{\\text{new}} = 0.4,\\quad f(0.4) = (-1.4)^2 = 1.96 < 25 \\;\\checkmark',
      fullSolutionText: 'Always retry from the original x_t = 2! 2 − 0.04·40 = 0.4, where loss drops from 25 to 1.96 (accepted!).',
      traps: [
        { matchNum: -2.8, feedback: 'Never step from the REJECTED point −1.2! Backtracking always retries from the ORIGINAL position x_t = 2.' },
      ],
    },
    alternate: {
      prompt: 'Suppose GD stops because |f(w_{t+1}) − f(w_t)| ≤ 10⁻⁶. Does this guarantee we found the global minimum?',
      kind: 'mcq',
      options: [
        'Yes, always',
        'No — we could be at a flat plateau, a saddle point, a local minimum of a non-convex f, or just using a tiny η',
        'Yes, as long as η is constant',
        'Only if we ran more than 100 iterations',
      ],
      correctOpt: 1,
      hint1Concept: 'Think of 3 ways loss can barely change without being at the global minimum.',
      hint2FormulaTex: '|f(w_{t+1}) - f(w_t)| \\le \\varepsilon \\;\\not\\!\\implies\\; w_t = w^*_{\\text{global}}',
      hint3SubstituteTex: '\\text{Tiny } \\eta \\text{ or flat saddle point also produces } \\Delta f \\approx 0!',
      fullSolutionTex: '\\text{Stopping tests check lack of progress, NOT global optimality!}',
      fullSolutionText: 'Stopping only measures small movement; you could be stuck on a non-convex local minimum, saddle, or crawling with tiny η.',
    },
  },

  sgd: {
    id: 'ch11-ex-sgd',
    sectionId: 'ch11-sgd',
    title: 'Epochs & Updates Calculation',
    primary: {
      prompt: 'You have N = 1,000 training examples and train for 3 full epochs using Mini-Batch GD with batch size B = 50. How many TOTAL weight updates occur across all 3 epochs?',
      kind: 'numeric',
      numericAnswer: 60,
      tolerance: 0.01,
      placeholder: 'e.g. 60',
      hint1Concept: 'First find updates in 1 epoch (N / B), then multiply by 3 epochs.',
      hint2FormulaTex: '\\text{Total updates} = \\text{epochs} \\times \\frac{N}{B}',
      hint3SubstituteTex: '3 \\times \\frac{1000}{50} = 3 \\times 20',
      fullSolutionTex: '60 \\text{ weight updates}',
      fullSolutionText: 'Each epoch performs 1000 / 50 = 20 updates, so 3 epochs perform 60 updates.',
      traps: [
        { matchNum: 20, feedback: '20 is the number of updates in ONE epoch — the question asks for 3 full epochs (3 × 20 = 60)!' },
        { matchNum: 3, feedback: '3 updates would be Batch GD (1 update/epoch), not Mini-batch GD with B = 50!' },
        { matchNum: 3000, feedback: '3,000 updates would be pure SGD (B = 1), not Mini-batch GD with B = 50!' },
      ],
    },
    alternate: {
      prompt: 'Why is Mini-Batch GD usually preferred over pure 1-sample SGD in practice (Slide 15)?',
      kind: 'mcq',
      options: [
        'It guarantees finding the exact global minimum of non-convex neural nets',
        'Averaging B sample gradients reduces gradient variance (more stable) while remaining much faster per update than full Batch GD',
        'It eliminates the need for a learning rate',
        'It computes the exact Hessian matrix',
      ],
      correctOpt: 1,
      hint1Concept: 'Compare variance of 1 random sample vs. an average of B samples.',
      hint2FormulaTex: '\\operatorname{Var}\\!\\left(\\frac{1}{B}\\sum_{i=1}^B \\mathbf{g}_i\\right) = \\frac{1}{B}\\operatorname{Var}(\\mathbf{g}_i)',
      hint3SubstituteTex: 'B = 50 \\text{ cuts gradient variance by } 50\\times\\text{!}',
      fullSolutionTex: '\\text{Lower variance + vectorised GPU/matrix speed!}',
      fullSolutionText: 'Mini-batching reduces gradient noise by a factor of B while staying fast and hardware-friendly (Slide 15).',
    },
  },

  sub: {
    id: 'ch11-ex-sub',
    sectionId: 'ch11-sub',
    title: 'Subgradient Step at a Kink',
    primary: {
      prompt: 'For f(x) = (x − 3)² + |x|, at the kink x₀ = 0 the subdifferential is ∂f(0) = [−7, −5]. Pick the midpoint subgradient g = −6 and take 1 subgradient step with η = 0.2. What is x₁?',
      kind: 'numeric',
      numericAnswer: 1.2,
      tolerance: 0.01,
      placeholder: 'e.g. 1.2',
      hint1Concept: 'Use the exact same update rule x₁ = x₀ − η·g with g = −6.',
      hint2FormulaTex: 'x_1 = x_0 - \\eta g',
      hint3SubstituteTex: 'x_1 = 0 - 0.2(-6)',
      fullSolutionTex: 'x_1 = +1.2 \\quad (f(0)=9 \\to f(1.2)=4.44!)',
      fullSolutionText: 'x₁ = 0 − 0.2(−6) = +1.2 — moving cleanly right toward the true minimum x* = 2.5!',
      traps: [
        { matchNum: -1.2, feedback: 'Watch the double negative: 0 − 0.2(−6) = +1.2 (positive!).' },
        { matchNum: 0, feedback: 'Even though f′(0) is undefined, 0 ∉ [−7, −5] — x = 0 is NOT the minimum, so we DO move!' },
      ],
    },
    alternate: {
      prompt: 'What is the subdifferential ∂f(0) of the ReLU function f(z) = max(z, 0) at z = 0 (Slide 20)?',
      kind: 'mcq',
      options: ['[−1, 1]', '[0, 1]', '{0} only', 'Empty set ∅'],
      correctOpt: 1,
      hint1Concept: 'Left slope of max(z, 0) is 0; right slope is +1.',
      hint2FormulaTex: '\\max(z, 0) \\ge g(0)\\cdot z\\;\\forall z \\iff g(0) \\in [0, 1]',
      hint3SubstituteTex: '\\text{Any slope between } 0 \\text{ (left) and } 1 \\text{ (right) stays beneath the curve!}',
      fullSolutionTex: '\\partial\\max(z, 0)\\big|_{z=0} = [0, 1]',
      fullSolutionText: 'Slide 20: Any slope g(0) ∈ [0, 1] stays globally below max(z, 0).',
    },
  },

  pgd: {
    id: 'ch11-ex-pgd',
    sectionId: 'ch11-pgd',
    title: 'Projected Gradient Descent Step',
    primary: {
      prompt: 'Minimise f(x) = (x − 5)² subject to 0 ≤ x ≤ 3. Starting at x₀ = 2.5 with η = 0.2, compute the FINAL projected point x₁ after step 1 (GD) + step 2 (projection).',
      kind: 'numeric',
      numericAnswer: 3,
      tolerance: 0.01,
      placeholder: 'e.g. 3',
      hint1Concept: 'First take the unconstrained GD step z₁ = x₀ − ηf′(x₀), then clamp onto [0, 3].',
      hint2FormulaTex: 'z_1 = x_0 - \\eta\\cdot 2(x_0 - 5), \\qquad x_1 = \\operatorname{Clamp}(z_1, 0, 3)',
      hint3SubstituteTex: 'f\'(2.5) = -5 \\implies z_1 = 2.5 - 0.2(-5) = 3.5 > 3',
      fullSolutionTex: 'x_1 = \\operatorname{Clamp}(3.5, 0, 3) = 3',
      fullSolutionText: 'Unconstrained z₁ = 3.5 violates x ≤ 3, so projecting onto [0, 3] snaps it straight to x₁ = 3!',
      traps: [
        { matchNum: 3.5, feedback: '3.5 is the INVALID unconstrained point z₁! You forgot Step 2: project/clamp z₁ back into [0, 3] → 3.' },
      ],
    },
    alternate: {
      prompt: 'In 2D, the feasible set is the ℓ₂ disk ‖w‖₂ ≤ 1. Your unconstrained GD step lands at z = (3, 4) (norm 5). What is the x₁-coordinate of the true Euclidean projection Π_C(z)?',
      kind: 'numeric',
      numericAnswer: 0.6,
      tolerance: 0.01,
      placeholder: 'e.g. 0.6 or 3/5',
      hint1Concept: 'Projecting onto a ball of radius R divides the vector by its Euclidean norm and multiplies by R.',
      hint2FormulaTex: '\\Pi_{\\text{ball}}(\\mathbf{z}) = R\\,\\frac{\\mathbf{z}}{\\|\\mathbf{z}\\|_2}',
      hint3SubstituteTex: '\\|\\mathbf{z}\\|_2 = \\sqrt{3^2 + 4^2} = 5 \\implies \\mathbf{w}_1 = \\frac{1}{5}(3, 4)',
      fullSolutionTex: 'w_{1,1} = \\frac{3}{5} = 0.6',
      fullSolutionText: 'Rescaling radially gives (3/5, 4/5) = (0.6, 0.8), whose norm is exact 1.0 (unlike coordinate clamping (1, 1) which has norm √2 > 1!).',
      traps: [
        { matchNum: 1, feedback: 'Clamping each coordinate to 1 gives (1, 1) which has norm √2 ≈ 1.41 > 1 — OUTSIDE the disk! Scale radially by R / ‖z‖₂.' },
      ],
    },
  },

  newton: {
    id: 'ch11-ex-newton',
    sectionId: 'ch11-newton',
    title: "Newton's Method Step & Pitfalls",
    primary: {
      prompt: 'Apply 1 step of Newton’s method to f(x) = x³ − 9x (Slides 25–26) starting at x₀ = 3. What is x₁?',
      kind: 'numeric',
      numericAnswer: 2,
      tolerance: 0.01,
      placeholder: 'e.g. 2',
      hint1Concept: 'Compute both f′(x) = 3x² − 9 and f″(x) = 6x at x₀ = 3, then divide.',
      hint2FormulaTex: 'x_1 = x_0 - \\frac{f\'(x_0)}{f\'\'(x_0)}',
      hint3SubstituteTex: 'f\'(3) = 27 - 9 = 18,\\; f\'\'(3) = 18 \\implies x_1 = 3 - \\frac{18}{18}',
      fullSolutionTex: 'x_1 = 3 - 1 = 2',
      fullSolutionText: 'f′(3) = 18 and f″(3) = 18, so x₁ = 3 − 18/18 = 2 (heading rapidly toward exact min √3 ≈ 1.732!).',
      traps: [
        { matchNum: 4, feedback: 'Sign error! Subtract f′/f″: 3 − 1 = 2, not 3 + 1.' },
      ],
    },
    alternate: {
      prompt: 'If you start Newton’s method on f(x) = x³ − 9x at x₀ = −2.5 (where f″(−2.5) = −15 < 0), what happens?',
      kind: 'mcq',
      options: [
        'It still converges to the local minimum at +√3',
        'Because f″ < 0, the local parabola opens downward so Newton climbs to the local MAXIMUM at −√3!',
        'It stays frozen at −2.5 forever',
        'It automatically switches to Gradient Descent',
      ],
      correctOpt: 1,
      hint1Concept: 'Newton solves f′(x) = 0 — it jumps to the vertex of the local parabola whether it opens UP or DOWN!',
      hint2FormulaTex: 'f\'\'(x_k) < 0 \\implies \\text{local parabola is CONCAVE (vertex is a MAX!)}',
      hint3SubstituteTex: 'x_0 = -2.5 \\to -1.85 \\to -1.736 \\to -\\sqrt{3}\\;(\\text{local MAX!})',
      fullSolutionTex: '\\text{Newton finds stationary points } f\'(x)=0 \\text{ — NOT guaranteed minima!}',
      fullSolutionText: 'When f″ < 0, the quadratic approximation is concave, so jumping to its stationary point pushes you straight into a local MAXIMUM!',
      traps: [
        { matchOpt: 0, feedback: 'Classic misconception! Standard Newton does NOT check the sign of f″ — when f″ < 0 it happily climbs uphill to a maximum!' },
      ],
    },
  },
};

export function Chapter11() {
  const [viewMode, setViewMode] = useState<'learn' | 'revision'>('learn');
  const { state, setTopicStatus, setExerciseOutcome, markSectionVisited, resetProgress } = useCh11Progress();

  const isLearn = viewMode === 'learn';

  const scrollTo = (id: string) => {
    markSectionVisited(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const understoodCount = CH11_SECTIONS.filter((s) => state.topicStatus[s.id] === 'understood').length;
  const lastSec = CH11_SECTIONS.find((s) => s.id === state.lastSectionId) ?? CH11_SECTIONS[0];

  return (
    <article className="gn-sheet">
      {/* ── Header, View Mode Toggle & Resume Bar ── */}
      <header className="gn-header" style={{ marginBottom: '1rem' }}>
        <h1 className="gn-title">Gradient Descent Optimisation</h1>
        <p className="gn-note" style={{ marginTop: '0.25rem' }}>
          Aligned with Prof. Dan Olteanu&rsquo;s <code>11-gradient-descent-optimisation.pdf</code> (Slides 1–28, PDF pp. 1–59).
        </p>

        {/* Consistent Color Legend */}
        <div className="gn-legend" aria-label="Color legend" style={{ marginTop: '0.5rem' }}>
          <span className="gn-legend-item gn-blue"><span className="gn-swatch-dot" />Blue = Function / Data / Outer deriv</span>
          <span className="gn-legend-item gn-green"><span className="gn-swatch-line" />Green = Optimal / Accepted / Descent</span>
          <span className="gn-legend-item gn-red"><span className="gn-swatch-gap" />Red = Gradient (+∇f) / Error / Rejected</span>
          <span className="gn-legend-item" style={{ color: 'var(--violet)' }}><strong>Purple</strong> = Parameter (x, w) / Inner deriv</span>
        </div>

        {/* LEARN vs REVISION mode bar + Resume */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.55rem',
            marginTop: '0.85rem',
            padding: '0.5rem 0.7rem',
            borderRadius: 10,
            border: '1px solid var(--gn-rule)',
            background: 'var(--surface)',
          }}
        >
          <div className="gn-btn-row" role="tablist" aria-label="Chapter 11 viewing mode">
            <button
              type="button"
              role="tab"
              aria-selected={isLearn}
              className={`gn-link-btn ${isLearn ? 'active' : ''}`}
              onClick={() => setViewMode('learn')}
            >
              LEARN MODE · Full Tutor &amp; Visualisations
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isLearn}
              className={`gn-link-btn ${!isLearn ? 'active' : ''}`}
              onClick={() => setViewMode('revision')}
            >
              REVISION MODE · Compact Formulas &amp; Practice
            </button>
          </div>
          <div className="gn-btn-row" style={{ fontSize: '0.78rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>
              Understood: <strong className="gn-green">{understoodCount}/{CH11_SECTIONS.length}</strong>
            </span>
            <button type="button" className="gn-link-btn" onClick={() => scrollTo(lastSec.id)}>
              Resume: {lastSec.short}
            </button>
            <button type="button" className="gn-link-btn" onClick={resetProgress}>
              Reset Ch. 11
            </button>
          </div>
        </div>
      </header>

      {/* ── Sticky Chapter Navigation Menu ── */}
      <nav
        aria-label="Chapter 11 sections"
        style={{
          position: 'sticky',
          top: 56,
          zIndex: 20,
          background: 'color-mix(in srgb, var(--surface) 92%, transparent)',
          backdropFilter: 'blur(6px)',
          border: '1px solid var(--gn-rule)',
          borderRadius: 10,
          padding: '0.4rem 0.55rem',
          marginBottom: '1.35rem',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.3rem',
        }}
      >
        {CH11_SECTIONS.map((sec) => {
          const st = state.topicStatus[sec.id] ?? 'not_started';
          const isLast = state.lastSectionId === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => scrollTo(sec.id)}
              style={{
                fontSize: '0.74rem',
                padding: '0.2rem 0.48rem',
                borderRadius: 6,
                border: `1px solid ${isLast ? 'var(--gn-blue)' : st === 'understood' ? 'var(--gn-green)' : st === 'revisit' ? 'var(--amber)' : 'var(--gn-rule)'}`,
                background: isLast ? 'var(--accent-soft)' : st === 'understood' ? 'var(--gn-green-soft)' : 'transparent',
                color: st === 'revisit' ? 'var(--amber)' : isLast ? 'var(--gn-blue)' : 'var(--text-secondary)',
                fontWeight: isLast || st !== 'not_started' ? 700 : 500,
                cursor: 'pointer',
              }}
            >
              {sec.short}
              {st === 'understood' ? ' ✓' : st === 'revisit' ? ' ⚑' : ''}
            </button>
          );
        })}
      </nav>

      {/* ── 3-Second Visual Scan: All Ch. 11 Optimisers Side-by-Side ── */}
      <div style={{ marginBottom: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-blue)', padding: '0.7rem 0.9rem', fontSize: '0.92rem', lineHeight: 1.6 }}>
          <strong className="gn-blue">Gradient Descent in Plain English:</strong>{' '}
          <strong>Next guess (<MathFormula tex="x_{t+1}" />)</strong> ={' '}
          <strong>Current guess (<MathFormula tex="x_t" />)</strong> −{' '}
          <strong>Step size (<MathFormula tex="\eta" />)</strong> ×{' '}
          <strong>Slope here (<MathFormula tex="f'(x_t)" />)</strong>
          {' · '}<em>(Always update <strong>x</strong>, NEVER f(x)!)</em>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem', lineHeight: 1.46, background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.44rem 0.52rem' }}>Optimiser</th>
                <th style={{ padding: '0.44rem 0.52rem' }}>Main idea / Step rule</th>
                <th style={{ padding: '0.44rem 0.52rem' }}>Pros &amp; Cons</th>
                <th style={{ padding: '0.44rem 0.52rem' }}>Exam note</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                <td style={{ padding: '0.44rem 0.52rem', fontWeight: 700 }} className="gn-blue">Batch GD</td>
                <td style={{ padding: '0.44rem 0.52rem' }}>Uses ALL N rows per step: <MathFormula tex="w - \eta\nabla L(w)" /></td>
                <td style={{ padding: '0.44rem 0.52rem' }}>+ Smooth path<br />− Slow if N = 100M</td>
                <td style={{ padding: '0.44rem 0.52rem', color: 'var(--amber)' }}>Fixed <MathFormula tex="\eta" /> too big → diverges!</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                <td style={{ padding: '0.44rem 0.52rem', fontWeight: 700 }} className="gn-green">SGD / Mini-Batch</td>
                <td style={{ padding: '0.44rem 0.52rem' }}>Uses 1 row (SGD) or B rows (Mini-Batch) per step</td>
                <td style={{ padding: '0.44rem 0.52rem' }}>+ Fast updates, scales huge<br />− Noisy zig-zag path</td>
                <td style={{ padding: '0.44rem 0.52rem', color: 'var(--amber)' }}>Unbiased on average; shrink <MathFormula tex="\eta_t \to 0" /> to settle.</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                <td style={{ padding: '0.44rem 0.52rem', fontWeight: 700 }}>Subgradient</td>
                <td style={{ padding: '0.44rem 0.52rem' }}>Handles sharp V-corners like <MathFormula tex="|x|" /> using valid slope <MathFormula tex="g\in[-1,1]" /></td>
                <td style={{ padding: '0.44rem 0.52rem' }}>+ Works on LASSO / Hinge<br />− Doesn&rsquo;t drop loss every step</td>
                <td style={{ padding: '0.44rem 0.52rem', color: 'var(--amber)' }}>At a kink, 0 ∈ ∂f(x*) proves minimum!</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                <td style={{ padding: '0.44rem 0.52rem', fontWeight: 700 }}>Projected GD</td>
                <td style={{ padding: '0.44rem 0.52rem' }}>Take normal GD step → clamp/project back inside allowed zone</td>
                <td style={{ padding: '0.44rem 0.52rem' }}>+ Enforces constraints<br />− Projection can be tricky in 2D+</td>
                <td style={{ padding: '0.44rem 0.52rem', color: 'var(--amber)' }}>In 1D interval = Unity <code>Mathf.Clamp(x, min, max)</code>!</td>
              </tr>
              <tr>
                <td style={{ padding: '0.44rem 0.52rem', fontWeight: 700 }} className="gn-red">Newton&rsquo;s Method</td>
                <td style={{ padding: '0.44rem 0.52rem' }}>Divides by curvature (Hessian): <MathFormula tex="w - H^{-1}\nabla f(w)" /></td>
                <td style={{ padding: '0.44rem 0.52rem' }}>+ No η needed; 1 step on quadratics!<br />− <MathFormula tex="O(D^3)" /> inverse; breaks if H singular</td>
                <td style={{ padding: '0.44rem 0.52rem', color: 'var(--amber)' }}>Can jump to a MAXIMUM if <MathFormula tex="f'' < 0" />!</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          SECTION 1 (Prompt §2): CHAPTER INTRODUCTION — WHY GD?
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch11-intro" style={{ scrollMarginTop: 120 }}>
        <h2 className="gn-section-heading">1. Why Do We Need Gradient Descent?</h2>

        <div className="gn-flow">
          <div className="gn-row">
            <div className="gn-label gn-label-blue">The core question</div>
            <div className="gn-body">
              <p className="gn-note" style={{ marginTop: 0 }}>
                <strong>&ldquo;If I already know how to find a minimum by solving <MathFormula tex="f'(x) = 0" />, why do I need Gradient Descent?&rdquo;</strong>
              </p>

              {isLearn && (
                <div className="gn-matrix-block">
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-green">Easy toy case</span>
                    <div>
                      For <MathFormula tex="f(x) = (x - 5)^2" />, setting{' '}
                      <MathFormula tex="f'(x) = 2(x - 5) = 0" /> instantly gives{' '}
                      <strong className="gn-green"><MathFormula tex="x^* = 5" /></strong> in one line of algebra!
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-red">Where that breaks</span>
                    <div>
                      1. <strong>Non-linear equations</strong> (Logistic Regression, Neural Networks): setting{' '}
                      <MathFormula tex="\nabla L(\mathbf{w}) = \mathbf{0}" /> has <strong>no closed-form algebraic solution</strong>!
                      <br />
                      2. <strong>Huge linear systems</strong> (Ch. 3 Normal Equation{' '}
                      <MathFormula tex="\mathbf{w} = (\mathbf{X}^\top\mathbf{X})^{-1}\mathbf{X}^\top\mathbf{y}" />):
                      inverting a <MathFormula tex="D \times D" /> matrix costs <MathFormula tex="O(D^3)" /> — fine
                      for <MathFormula tex="D = 10" />, completely impossible for <MathFormula tex="D = 10^6" /> parameters!
                    </div>
                  </div>
                </div>
              )}

              <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.86rem' }}>
                <strong>Central idea of Chapter 11:</strong> Chapters 3–10 already defined <em>what</em> loss function
                we want to minimise. This chapter teaches <strong>computational algorithms</strong> to walk to that
                minimum when direct algebra is impossible or too expensive.
              </div>

              {/* Visual Chapter Roadmap */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center', fontSize: '0.78rem', marginTop: '0.2rem' }}>
                <strong style={{ color: 'var(--text-muted)' }}>ROADMAP:</strong>
                {[
                  ['Calculus (∇f, H)', 'ch11-calc'],
                  ['1D GD', 'ch11-gd'],
                  ['OLS Matrix GD', 'ch11-ols'],
                  ['Step Size η & Backtracking', 'ch11-lr'],
                  ['Batch / Mini-Batch / SGD', 'ch11-sgd'],
                  ['Kinks → Subgradient', 'ch11-sub'],
                  ['Constraints → Projected GD', 'ch11-pgd'],
                  ['Curvature → Newton', 'ch11-newton'],
                ].map(([lbl, id], i, arr) => (
                  <span key={id} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <button type="button" className="gn-link-btn" style={{ fontSize: '0.74rem', padding: '0.14rem 0.42rem' }} onClick={() => scrollTo(id)}>
                      {lbl}
                    </button>
                    {i < arr.length - 1 && <span style={{ color: 'var(--text-muted)' }}>→</span>}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          SECTION 2 (Prompt §3): CALCULUS REFRESHER (Slides 1–6, PDF pp. 2–10)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch11-calc" style={{ scrollMarginTop: 120 }}>
        <h2 className="gn-section-heading">2. Calculus Refresher (Skippable · Slides 1–6, PDF pp. 2–10)</h2>

        <div className="gn-flow">
          <div className="gn-row">
            <div className="gn-label gn-label-blue">Core facts</div>
            <div className="gn-body">
              {isLearn && (
                <p className="gn-note" style={{ marginTop: 0 }}>
                  In 1D, <MathFormula tex="f'(x)" /> is the slope. In <MathFormula tex="D" /> dimensions, the{' '}
                  <strong>gradient</strong> <MathFormula tex="\nabla f(\mathbf{w}) = [\frac{\partial f}{\partial w_1}, \dots, \frac{\partial f}{\partial w_D}]^\top" />{' '}
                  collects all partial derivatives. Two hikers on a mountain (Slide 2, PDF p. 3) — one hiking steepest
                  uphill (<MathFormula tex="+\nabla f" />), one walking along a flat contour curve — always leave at{' '}
                  <strong>90°</strong>. Therefore{' '}
                  <strong className="gn-green"><MathFormula tex="-\nabla f" /> points steepest downhill</strong> (Slides 3–4, PDF pp. 4–7)!
                </p>
              )}

              {/* Stationary-point Hessian Classification Table (Slide 5, PDF p. 8) */}
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-strong)', textAlign: 'left' }}>
                      <th style={{ padding: '0.4rem 0.5rem' }}>Hessian H = ∇²f eigenvalues at stationary point (∇f = 0)</th>
                      <th style={{ padding: '0.4rem 0.5rem' }}>Classification</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                      <td style={{ padding: '0.4rem 0.5rem' }}>All eigenvalues strictly positive (<MathFormula tex="\lambda_i > 0" />)</td>
                      <td style={{ padding: '0.4rem 0.5rem', fontWeight: 700 }} className="gn-green">Strict local minimum (curves up everywhere)</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                      <td style={{ padding: '0.4rem 0.5rem' }}>All eigenvalues strictly negative (<MathFormula tex="\lambda_i < 0" />)</td>
                      <td style={{ padding: '0.4rem 0.5rem', fontWeight: 700 }} className="gn-red">Strict local maximum (curves down everywhere)</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                      <td style={{ padding: '0.4rem 0.5rem' }}>Mixed positive and negative eigenvalues</td>
                      <td style={{ padding: '0.4rem 0.5rem', fontWeight: 700, color: 'var(--amber)' }}>Saddle point (up in one direction, down in another)</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '0.4rem 0.5rem' }}>Zero eigenvalue(s) without mixed signs</td>
                      <td style={{ padding: '0.4rem 0.5rem', fontWeight: 700, color: 'var(--text-muted)' }}>Inconclusive (need higher derivatives!)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="gn-note" style={{ fontSize: '0.84rem' }}>
                <strong style={{ color: 'var(--amber)' }}>Crucial trap:</strong> A zero gradient{' '}
                <MathFormula tex="\nabla f(\mathbf{w}) = \mathbf{0}" /> only means a <em>stationary point</em> — it
                does <strong>NOT</strong> automatically guarantee a minimum (unless <MathFormula tex="f" /> is convex, Ch. 10!).
              </p>

              {isLearn && <SurfaceAndContour3DLab />}

              {/* Collapsible Color-Coded Chain Rule Refresher */}
              <details className="gn-details">
                <summary>Chain Rule Refresher — Outer (blue) × Inner (purple) with 3 exact examples</summary>
                <div className="gn-details-body">
                  <p className="gn-note" style={{ margin: 0 }}>
                    Rule: differentiate the <strong className="gn-blue">outer shell</strong> keeping the inside intact,
                    then <strong>multiply</strong> by the derivative of the{' '}
                    <strong style={{ color: 'var(--violet)' }}>inner expression</strong>!
                  </p>
                  <MathFormula tex="\frac{d}{dx}(4x - 3)^2 = \color{#2563eb}{2(4x - 3)} \cdot \color{#7c3aed}{4} = 32x - 24" display />
                  <MathFormula tex="\frac{d}{dx}(x^2 + 2x)^4 = \color{#2563eb}{4(x^2 + 2x)^3} \cdot \color{#7c3aed}{(2x + 2)}" display />
                  <MathFormula tex="\frac{d}{dx}\exp(-3x^2) = \color{#2563eb}{\exp(-3x^2)} \cdot \color{#7c3aed}{(-6x)} = -6x\,e^{-3x^2}" display />
                </div>
              </details>

              <details className="gn-details">
                <summary>Optional depth: Directional derivative proof why +∇f is steepest ascent (Slides 3–4, PDF pp. 4–7)</summary>
                <div className="gn-details-body">
                  <MathFormula
                    tex="\mathbf{v}^* = \arg\max_{\|\mathbf{v}\|=1} \nabla_{\mathbf{v}} f(\mathbf{a}) = \arg\max_{\|\mathbf{v}\|=1} \nabla f(\mathbf{a})\cdot\mathbf{v} = \arg\max_{\|\mathbf{v}\|=1} \|\nabla f(\mathbf{a})\|\cos\theta \implies \theta = 0^\circ"
                    display
                  />
                </div>
              </details>

              <TopicExerciseWidget
                spec={TOPIC_EXERCISES.calc}
                topicStatus={state.topicStatus['ch11-calc'] ?? 'not_started'}
                exerciseOutcome={state.exerciseOutcome['ch11-ex-calc']}
                onSetTopicStatus={setTopicStatus}
                onSetExerciseOutcome={setExerciseOutcome}
              />
            </div>
          </div>
        </div>
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          SECTION 3 (Prompt §4): GRADIENT DESCENT (Slides 7–8, PDF pp. 12–13)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch11-gd" style={{ scrollMarginTop: 120 }}>
        <h2 className="gn-section-heading">3. Gradient Descent (Slides 7–8, PDF pp. 12–13)</h2>

        <div className="gn-flow">
          <div className="gn-row">
            <div className="gn-label gn-label-green">Fog analogy &amp; rule</div>
            <div className="gn-body">
              {isLearn && (
                <p className="gn-note" style={{ marginTop: 0 }}>
                  <strong>Intuition:</strong> Imagine standing on a mountain in thick fog. You cannot see the valley
                  floor, but you can feel which way the ground slopes right under your boots — take a step{' '}
                  <em>downhill</em>, feel the slope again, and repeat!
                </p>
              )}

              <div className="gn-math-lg">
                <MathFormula tex="\color{#7c3aed}{x_{t+1}} = \color{#7c3aed}{x_t} - \color{#16a34a}{\eta}\,\color{#dc2626}{f'(x_t)}" display />
              </div>

              {/* Explicit 5-symbol disambiguation */}
              <div className="gn-matrix-block">
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag" style={{ color: 'var(--violet)' }}>x_t (parameter)</span>
                  <div>Your <strong>current position</strong> on the horizontal axis (what we are updating!).</div>
                </div>
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag gn-blue">f(x_t) (loss)</span>
                  <div>Your current height/error — we <strong>evaluate</strong> it to check progress, we NEVER subtract ηf′ from f(x)!</div>
                </div>
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag gn-red">f′(x_t) (slope)</span>
                  <div>Positive slope means uphill to the right ⇒ subtracting moves LEFT; negative slope ⇒ subtracting moves RIGHT.</div>
                </div>
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag gn-green">η &amp; ηf′(x_t)</span>
                  <div><MathFormula tex="\eta > 0" /> is the step size (learning rate); <MathFormula tex="\eta f'(x_t)" /> is the signed update magnitude.</div>
                </div>
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag" style={{ color: 'var(--amber)' }}>Watch out!</span>
                  <div>
                    <strong>Do NOT confuse GD with Taylor approximation!</strong> First-order Taylor approximates{' '}
                    <em>y-values</em> <MathFormula tex="f(x) \approx f(x_t) + f'(x_t)(x - x_t)" />; Gradient Descent
                    uses the slope only to pick a new <em>x-position</em> <MathFormula tex="x_{t+1} = x_t - \eta f'(x_t)" />.
                  </div>
                </div>
              </div>

              {/* Worked Example: f(x) = (4x - 3)^2, x0 = 2, eta = 0.01 */}
              <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.86rem', lineHeight: 1.65 }}>
                <strong>Worked Example:</strong> <MathFormula tex="f(x) = (4x - 3)^2,\; x_0 = 2,\; \eta = 0.01" />
                <br />• <strong>Step 1 (Derivative):</strong> <MathFormula tex="f'(x) = 2(4x - 3)\cdot 4 = 32x - 24" />
                <br />• <strong>Step 2 (Evaluate at x₀ = 2):</strong> <MathFormula tex="f'(2) = 32(2) - 24 = 40" />
                <br />• <strong>Step 3 (Update parameter x):</strong>{' '}
                <strong className="gn-green"><MathFormula tex="x_1 = 2 - 0.01 \cdot 40 = 1.6" /></strong>
                <br />• <strong>Step 4 (Verify loss improved):</strong>{' '}
                <MathFormula tex="f(2) = 25 \longrightarrow f(1.6) = (6.4 - 3)^2 = 11.56 < 25\;\checkmark" />
              </div>

              {isLearn && <GradientDescent1DStepperLab />}

              <TopicExerciseWidget
                spec={TOPIC_EXERCISES.gd}
                topicStatus={state.topicStatus['ch11-gd'] ?? 'not_started'}
                exerciseOutcome={state.exerciseOutcome['ch11-ex-gd']}
                onSetTopicStatus={setTopicStatus}
                onSetExerciseOutcome={setExerciseOutcome}
              />
            </div>
          </div>
        </div>
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          SECTION 4 (Prompt §5): GD FOR LEAST SQUARES (Slide 9, PDF pp. 14–15)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch11-ols" style={{ scrollMarginTop: 120 }}>
        <h2 className="gn-section-heading">4. Gradient Descent for Least Squares (Slide 9, PDF pp. 14–15)</h2>

        <div className="gn-flow">
          <div className="gn-row">
            <div className="gn-label gn-label-blue">Scalar → Matrix</div>
            <div className="gn-body">
              {isLearn && (
                <p className="gn-note" style={{ marginTop: 0 }}>
                  Same optimisation problem as Chapter 3 (Linear Regression), just solved iteratively instead of inverting{' '}
                  <MathFormula tex="\mathbf{X}^\top\mathbf{X}" />! Start with 1 sample:{' '}
                  <MathFormula tex="L(w) = (xw - y)^2 \implies L'(w) = 2(xw - y)x" />. Now replace scalars by vectors/matrices:
                </p>
              )}

              {/* Scalar vs Matrix Comparison Table */}
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-strong)', textAlign: 'left' }}>
                      <th style={{ padding: '0.4rem 0.55rem' }}>Quantity</th>
                      <th style={{ padding: '0.4rem 0.55rem' }}>Scalar (1 pt, 1 weight)</th>
                      <th style={{ padding: '0.4rem 0.55rem' }}>Matrix (N pts, D weights)</th>
                      <th style={{ padding: '0.4rem 0.55rem' }}>Dimensions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                      <td style={{ padding: '0.4rem 0.55rem', fontWeight: 700 }}>Prediction</td>
                      <td style={{ padding: '0.4rem 0.55rem' }}><MathFormula tex="xw" /></td>
                      <td style={{ padding: '0.4rem 0.55rem' }}><MathFormula tex="\mathbf{X}\mathbf{w}" /></td>
                      <td style={{ padding: '0.4rem 0.55rem', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>(N×D)(D×1) = N×1</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                      <td style={{ padding: '0.4rem 0.55rem', fontWeight: 700 }}>Error</td>
                      <td style={{ padding: '0.4rem 0.55rem' }}><MathFormula tex="xw - y" /></td>
                      <td style={{ padding: '0.4rem 0.55rem' }}><MathFormula tex="\mathbf{X}\mathbf{w} - \mathbf{y}" /></td>
                      <td style={{ padding: '0.4rem 0.55rem', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>N×1</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                      <td style={{ padding: '0.4rem 0.55rem', fontWeight: 700 }}>Loss (SSE)</td>
                      <td style={{ padding: '0.4rem 0.55rem' }}><MathFormula tex="(xw - y)^2" /></td>
                      <td style={{ padding: '0.4rem 0.55rem' }}><MathFormula tex="\|\mathbf{X}\mathbf{w} - \mathbf{y}\|^2" /></td>
                      <td style={{ padding: '0.4rem 0.55rem', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>scalar</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '0.4rem 0.55rem', fontWeight: 700 }}>Gradient</td>
                      <td style={{ padding: '0.4rem 0.55rem' }}><MathFormula tex="2x(xw - y)" /></td>
                      <td style={{ padding: '0.4rem 0.55rem' }} className="gn-red"><MathFormula tex="2\mathbf{X}^\top(\mathbf{X}\mathbf{w} - \mathbf{y})" /></td>
                      <td style={{ padding: '0.4rem 0.55rem', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>(D×N)(N×1) = D×1</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="gn-note" style={{ fontSize: '0.85rem' }}>
                <strong>Why does <MathFormula tex="\mathbf{X}^\top" /> appear?</strong> Errors{' '}
                <MathFormula tex="\mathbf{e} = \mathbf{X}\mathbf{w} - \mathbf{y}" /> have length <MathFormula tex="N" />,
                but the gradient must have length <MathFormula tex="D" /> (one entry per weight!). Multiplying by{' '}
                <MathFormula tex="\mathbf{X}^\top" /> (<MathFormula tex="D\times N" />) dots each feature column with the error vector!
                <br />
                <strong>SSE vs. MSE vs. Half-MSE:</strong> SSE gradient = <MathFormula tex="2\mathbf{X}^\top\mathbf{e}" />,
                MSE (<MathFormula tex="\div N" />) gradient = <MathFormula tex="\frac{2}{N}\mathbf{X}^\top\mathbf{e}" />,
                Half-MSE (<MathFormula tex="\div 2N" />) gradient = <MathFormula tex="\frac{1}{N}\mathbf{X}^\top\mathbf{e}" />.
              </p>

              {/* 5-step algorithm + Worked Example */}
              <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.85rem', lineHeight: 1.65 }}>
                <strong>5-Step Algorithm:</strong> (1) Predictions <MathFormula tex="\mathbf{X}\mathbf{w}" /> → (2) Errors{' '}
                <MathFormula tex="\mathbf{e} = \mathbf{X}\mathbf{w}-\mathbf{y}" /> → (3) Gradient{' '}
                <MathFormula tex="2\mathbf{X}^\top\mathbf{e}" /> → (4) Update <MathFormula tex="\mathbf{w} \leftarrow \mathbf{w} - \eta\nabla L" /> → (5) Repeat!
                <br />
                <strong>Worked Example (no bias):</strong>{' '}
                <MathFormula tex="\mathbf{X}=[1,2,3]^\top,\; \mathbf{y}=[2,4,6]^\top,\; w_0=1,\; \eta=0.01" />:
                <br />1. Predictions = <MathFormula tex="[1,2,3]^\top" /> · 2. Errors = <MathFormula tex="[-1,-2,-3]^\top" /> ·
                3. Gradient = <MathFormula tex="2(1(-1)+2(-2)+3(-3)) = \mathbf{-28}" /> · 4.{' '}
                <strong className="gn-green"><MathFormula tex="w_1 = 1 - 0.01(-28) = 1.28" /></strong> (approaching exact <MathFormula tex="w^*=2" />!).
              </div>

              {isLearn && <LeastSquaresGdLab />}

              <details className="gn-details">
                <summary>Advanced worked example: Multiple weights + bias column (X ∈ ℝ³ˣ², w = [w₀, w₁]ᵀ)</summary>
                <div className="gn-details-body">
                  <p className="gn-note" style={{ margin: 0 }}>
                    Data <MathFormula tex="(1,3),(2,5),(3,7)" /> (true line <MathFormula tex="y = 1 + 2x" />), prepend column of 1s for bias <MathFormula tex="w_0" />, start at <MathFormula tex="\mathbf{w}^{(0)}=[0,0]^\top,\; \eta=0.02" />:
                  </p>
                  <MathFormula
                    tex="\mathbf{X}=\begin{bmatrix}1&1\\1&2\\1&3\end{bmatrix},\; \mathbf{e}=\begin{bmatrix}-3\\-5\\-7\end{bmatrix} \implies \nabla L = 2\begin{bmatrix}1&1&1\\1&2&3\end{bmatrix}\begin{bmatrix}-3\\-5\\-7\end{bmatrix} = 2\begin{bmatrix}-15\\-34\end{bmatrix} = \begin{bmatrix}-30\\-68\end{bmatrix}"
                    display
                  />
                  <MathFormula tex="\mathbf{w}^{(1)} = \begin{bmatrix}0\\0\end{bmatrix} - 0.02\begin{bmatrix}-30\\-68\end{bmatrix} = \begin{bmatrix}0.60\\1.36\end{bmatrix} \quad (\text{moving straight toward } [1, 2]^\top!)" display />
                </div>
              </details>

              <TopicExerciseWidget
                spec={TOPIC_EXERCISES.ols}
                topicStatus={state.topicStatus['ch11-ols'] ?? 'not_started'}
                exerciseOutcome={state.exerciseOutcome['ch11-ex-ols']}
                onSetTopicStatus={setTopicStatus}
                onSetExerciseOutcome={setExerciseOutcome}
              />
            </div>
          </div>
        </div>
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          SECTION 5 (Prompt §6): LEARNING RATE & CONVERGENCE (Slides 10–12, PDF pp. 16–20)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch11-lr" style={{ scrollMarginTop: 120 }}>
        <h2 className="gn-section-heading">5. Learning Rate &amp; Convergence (Slides 10–12, PDF pp. 16–20)</h2>

        <div className="gn-flow">
          <div className="gn-row">
            <div className="gn-label gn-label-red">Strategies &amp; Stopping</div>
            <div className="gn-body">
              <div className="gn-matrix-block">
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag gn-blue">3 Step-size choices (Slide 11)</span>
                  <div>
                    1. <strong>Constant</strong> <MathFormula tex="\eta_t = c" /> ·
                    2. <strong>Decaying</strong> <MathFormula tex="\eta_t = c/t" /> or <MathFormula tex="1/\sqrt{t}" /> ·
                    3. <strong>Backtracking line search:</strong> (1) try a step → (2) check <MathFormula tex="f(\mathbf{w}_t - \eta_t\nabla f) < f(\mathbf{w}_t)" /> → (3) if not, halve <MathFormula tex="\eta_t \leftarrow 0.5\eta_t" /> → (4) retry from original <MathFormula tex="\mathbf{w}_t" /> → (5) accept!
                  </div>
                </div>
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag">Stopping criteria (Slide 12)</span>
                  <div>
                    Max iterations <MathFormula tex="t \ge T" />, small loss change <MathFormula tex="|f(\mathbf{w}_{t+1})-f(\mathbf{w}_t)| \le \varepsilon_1" />,
                    small parameter move <MathFormula tex="\|\mathbf{w}_{t+1}-\mathbf{w}_t\| \le \varepsilon_2" />, or tiny gradient <MathFormula tex="\|\nabla f\| \le \varepsilon_3" />.{' '}
                    <strong style={{ color: 'var(--amber)' }}>Caveat:</strong> Stopping does NOT prove global optimality (could be a local min, saddle, or tiny <MathFormula tex="\eta" />!).
                  </div>
                </div>
              </div>

              {isLearn && <LearningRateAndBacktrackingLab />}

              <TopicExerciseWidget
                spec={TOPIC_EXERCISES.lr}
                topicStatus={state.topicStatus['ch11-lr'] ?? 'not_started'}
                exerciseOutcome={state.exerciseOutcome['ch11-ex-lr']}
                onSetTopicStatus={setTopicStatus}
                onSetExerciseOutcome={setExerciseOutcome}
              />
            </div>
          </div>
        </div>
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          SECTION 6 (Prompt §7): BATCH, STOCHASTIC & MINI-BATCH GD (Slides 13–15, PDF pp. 22–28)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch11-sgd" style={{ scrollMarginTop: 120 }}>
        <h2 className="gn-section-heading">6. Batch, Stochastic &amp; Mini-Batch GD (Slides 13–15, PDF pp. 22–28)</h2>

        <div className="gn-flow">
          <div className="gn-row">
            <div className="gn-label gn-label-blue">100M samples?</div>
            <div className="gn-body">
              {isLearn && (
                <p className="gn-note" style={{ marginTop: 0 }}>
                  <strong>The problem:</strong> If you have <strong>100 million</strong> training rows, scanning all
                  100M just to take ONE tiny weight step is brutally slow. The update formula stays identical — we
                  just estimate the gradient from fewer rows! One full pass through all <MathFormula tex="N" /> rows
                  is called an <strong>epoch</strong>.
                  <br />
                  <strong>Example (<MathFormula tex="N = 1000,\; B = 50" />):</strong> Batch GD = <strong>1</strong>{' '}
                  update/epoch · SGD = <strong>1,000</strong> updates/epoch · Mini-batch GD = <strong>20</strong> updates/epoch.
                </p>
              )}

              {/* Full Comparison Table */}
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', lineHeight: 1.45 }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-strong)', textAlign: 'left' }}>
                      <th style={{ padding: '0.38rem 0.45rem' }}>Property</th>
                      <th style={{ padding: '0.38rem 0.45rem' }} className="gn-blue">Batch GD</th>
                      <th style={{ padding: '0.38rem 0.45rem' }} className="gn-red">SGD (B = 1)</th>
                      <th style={{ padding: '0.38rem 0.45rem' }} className="gn-green">Mini-Batch (B = 50)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['Rows per update', 'All N', '1 random sample', 'B samples (e.g. 32–256)'],
                      ['Cost per update', 'O(ND) — very slow', 'O(D) — instant', 'O(BD) — fast + vectorised'],
                      ['Gradient variance', 'Zero (exact)', 'Very high (noisy)', 'Moderate (cuts var by B)'],
                      ['Stability', 'Smooth monotone', 'Bounces in noise ball', 'Balanced & stable (Slide 15)'],
                      ['Memory', 'High (all N)', 'Tiny (1 row)', 'Fits GPU/RAM cleanly'],
                      ['Updates / epoch (N=1000)', '1', '1,000', '20'],
                      ['Best use case', 'Small/medium convex', 'Streaming / online learning', 'Default for deep learning & big N'],
                    ].map(([prop, b, s, m]) => (
                      <tr key={prop} style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                        <td style={{ padding: '0.36rem 0.45rem', fontWeight: 700 }}>{prop}</td>
                        <td style={{ padding: '0.36rem 0.45rem' }}>{b}</td>
                        <td style={{ padding: '0.36rem 0.45rem' }}>{s}</td>
                        <td style={{ padding: '0.36rem 0.45rem' }}>{m}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {isLearn && <BatchSgdMiniBatchLab />}

              <details className="gn-details">
                <summary>Optional depth: Proof that uniform SGD is an unbiased estimator (Slides 13–14, PDF pp. 22–26)</summary>
                <div className="gn-details-body">
                  <MathFormula
                    tex="L(\mathbf{w}) = \frac{1}{N}\sum_{i=1}^N \ell(\mathbf{w}; \mathbf{x}_i, y_i) + \lambda R(\mathbf{w}), \qquad \mathbb{E}_i[\nabla_{\mathbf{w}}\ell(\mathbf{w};\mathbf{x}_i,y_i)] = \sum_{i=1}^N \frac{1}{N}\nabla_{\mathbf{w}}\ell(\mathbf{w};\mathbf{x}_i,y_i)"
                    display
                  />
                  <p className="gn-note" style={{ margin: 0 }}>
                    In expectation, one random point&rsquo;s gradient matches the exact average data-loss gradient
                    (remember to still add the deterministic regularisation gradient <MathFormula tex="\lambda\nabla R(\mathbf{w})" />!).
                  </p>
                </div>
              </details>

              <TopicExerciseWidget
                spec={TOPIC_EXERCISES.sgd}
                topicStatus={state.topicStatus['ch11-sgd'] ?? 'not_started'}
                exerciseOutcome={state.exerciseOutcome['ch11-ex-sgd']}
                onSetTopicStatus={setTopicStatus}
                onSetExerciseOutcome={setExerciseOutcome}
              />
            </div>
          </div>
        </div>
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          SECTION 7 (Prompt §8): SUBGRADIENT DESCENT (Slides 16–20, PDF pp. 30–40)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch11-sub" style={{ scrollMarginTop: 120 }}>
        <h2 className="gn-section-heading">7. Subgradient Descent (Slides 16–20, PDF pp. 30–40)</h2>

        <div className="gn-flow">
          <div className="gn-row">
            <div className="gn-label gn-label-red">Sharp corners</div>
            <div className="gn-body">
              <p className="gn-note" style={{ marginTop: 0 }}>
                For <MathFormula tex="f(x) = |x|" />, the slope jumps from <MathFormula tex="-1" /> to{' '}
                <MathFormula tex="+1" /> at <MathFormula tex="x = 0" />, so <MathFormula tex="f'(0)" /> is{' '}
                <strong>undefined</strong>.
                <br />
                <strong>&ldquo;Wait — for |x|, 0 is already the minimum! Why is that a problem?&rdquo;</strong>
                <br />
                Look at <strong className="gn-blue"><MathFormula tex="f(x) = (x - 3)^2 + |x|" /></strong> (just like
                LASSO: smooth squared loss + <MathFormula tex="|w|" /> penalty, Slide 16!): it is STILL not
                differentiable at <MathFormula tex="x = 0" />, even though the true minimum sits way over at{' '}
                <strong className="gn-green"><MathFormula tex="x^* = 2.5" /></strong>!
              </p>

              <div className="gn-matrix-block">
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag gn-green">Subdifferential ∂|x|</span>
                  <div>
                    <MathFormula tex="\partial |x| = \{-1\}\;(x<0),\quad [-1, 1]\;(x=0),\quad \{+1\}\;(x>0)" />{' '}
                    — any line staying globally <em>beneath</em> convex <MathFormula tex="f" /> is a valid subgradient!
                  </div>
                </div>
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag" style={{ color: 'var(--amber)' }}>3 things NOT to mix up</span>
                  <div>
                    • <strong>Zero derivative</strong> (<MathFormula tex="f'(x)=0" />): smooth flat tangent.<br />
                    • <strong>Undefined derivative</strong>: sharp kink — does <em>not</em> mean minimum!<br />
                    • <strong><MathFormula tex="0 \in \partial f(x^*)" /></strong>: the TRUE global minimum test for convex functions!
                  </div>
                </div>
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag gn-blue">Worked step</span>
                  <div>
                    For <MathFormula tex="f(x)=(x-3)^2+|x|" /> at <MathFormula tex="x_0=0" />,{' '}
                    <MathFormula tex="\partial f(0) = -6 + [-1,1] = [-7,-5]" /> (does NOT contain 0!). Pick{' '}
                    <MathFormula tex="g = -6" /> with <MathFormula tex="\eta = 0.2" /> →{' '}
                    <strong className="gn-green"><MathFormula tex="x_1 = 0 - 0.2(-6) = 1.2" /></strong> (loss drops 9 → 4.44!).
                  </div>
                </div>
              </div>

              {isLearn && <SubgradientKinkLab />}

              <details className="gn-details">
                <summary>Optional depth: Formal definition &amp; Slide 18 piecewise kink + Slide 20 ReLU max(z, 0)</summary>
                <div className="gn-details-body">
                  <MathFormula tex="f(\mathbf{x}) \ge f(\mathbf{x}_0) + \mathbf{g}(\mathbf{x}_0)^\top(\mathbf{x} - \mathbf{x}_0)\quad\forall\,\mathbf{x}\qquad (\text{Slide 17, PDF p. 32})" display />
                  <p className="gn-note" style={{ margin: 0 }}>
                    • <strong>Slide 18 (PDF p. 33):</strong> <MathFormula tex="f_2(x)=0.1x^2" /> (<MathFormula tex="x<2" />),{' '}
                    <MathFormula tex="2x-3.6" /> (<MathFormula tex="x\ge 2" />) has kink at <MathFormula tex="x=2" /> with left slope 0.4 and right slope 2 → <MathFormula tex="g(2)\in[0.4, 2]" />.<br />
                    • <strong>Slide 20 (PDF p. 39):</strong> <MathFormula tex="\max(z, 0)" /> at <MathFormula tex="z=0" /> has <MathFormula tex="g(0) \in [0, 1]" />.<br />
                    • <strong>Ridge vs. LASSO:</strong> Ridge (<MathFormula tex="\lambda\mathbf{w}^\top\mathbf{w}" />) is smooth everywhere; LASSO (<MathFormula tex="\lambda\sum|w_i|" />) has kinks on every axis → needs subgradient / convex solver.
                  </p>
                </div>
              </details>

              <TopicExerciseWidget
                spec={TOPIC_EXERCISES.sub}
                topicStatus={state.topicStatus['ch11-sub'] ?? 'not_started'}
                exerciseOutcome={state.exerciseOutcome['ch11-ex-sub']}
                onSetTopicStatus={setTopicStatus}
                onSetExerciseOutcome={setExerciseOutcome}
              />
            </div>
          </div>
        </div>
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          SECTION 8 (Prompt §9): CONSTRAINED CONVEX OPTIMISATION (Slides 21–22, PDF pp. 42–44)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch11-pgd" style={{ scrollMarginTop: 120 }}>
        <h2 className="gn-section-heading">8. Constrained Convex Optimisation — Projected GD (Slides 21–22, PDF pp. 42–44)</h2>

        <div className="gn-flow">
          <div className="gn-row">
            <div className="gn-label gn-label-green">Unity Clamp → PGD</div>
            <div className="gn-body">
              <p className="gn-note" style={{ marginTop: 0 }}>
                <strong>Constrained convex optimisation</strong> is the <em>problem</em> (minimise convex{' '}
                <MathFormula tex="f(\mathbf{w})" /> while staying inside a feasible region <MathFormula tex="\mathbf{w}\in C" />);{' '}
                <strong>Projected Gradient Descent (PGD)</strong> is the <em>algorithm</em> to solve it!
                <br />
                Example: minimise <MathFormula tex="f(x) = (x - 5)^2" /> subject to <MathFormula tex="0 \le x \le 3" />.
                Unconstrained minimum is <MathFormula tex="5" />, but <MathFormula tex="5" /> is illegal — the closest
                allowed optimum is <strong className="gn-green"><MathFormula tex="x^* = 3" /></strong>!
              </p>

              <div className="gn-matrix-block">
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag gn-blue">Unity 1D analogy</span>
                  <div>
                    <code>z = x - eta * grad;</code> &nbsp;→&nbsp; <code>x = Mathf.Clamp(z, min, max);</code>
                  </div>
                </div>
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag gn-green">Slide 21 math</span>
                  <div>
                    <MathFormula tex="\mathbf{z}_{t+1} = \mathbf{w}_t - \eta_t\nabla f(\mathbf{w}_t), \qquad \mathbf{w}_{t+1} = \arg\min_{\mathbf{w}_C \in C}\|\mathbf{z}_{t+1} - \mathbf{w}_C\|" display />
                  </div>
                </div>
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag" style={{ color: 'var(--amber)' }}>Higher-D catch!</span>
                  <div>
                    In 2D+, projecting onto a Ridge ball (<MathFormula tex="\mathbf{w}^\top\mathbf{w} < R" />) or LASSO
                    diamond (<MathFormula tex="\sum|w_i| < R" />, Slide 22) is <strong>NOT</strong> per-coordinate{' '}
                    <code>Mathf.Clamp</code> — clamping each axis projects onto a box, leaving corners outside the circle!
                  </div>
                </div>
              </div>

              {isLearn && <ProjectedGd1D2DLab />}

              <TopicExerciseWidget
                spec={TOPIC_EXERCISES.pgd}
                topicStatus={state.topicStatus['ch11-pgd'] ?? 'not_started'}
                exerciseOutcome={state.exerciseOutcome['ch11-ex-pgd']}
                onSetTopicStatus={setTopicStatus}
                onSetExerciseOutcome={setExerciseOutcome}
              />
            </div>
          </div>
        </div>
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          SECTION 9 (Prompt §10): NEWTON'S METHOD (Slides 23–28, PDF pp. 46–59)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch11-newton" style={{ scrollMarginTop: 120 }}>
        <h2 className="gn-section-heading">9. Newton&rsquo;s Method — Second-Order Curvature (Slides 23–28, PDF pp. 46–59)</h2>

        <div className="gn-flow">
          <div className="gn-row">
            <div className="gn-label gn-label-green">GD vs. Newton</div>
            <div className="gn-body">
              <div className="gn-formula-group gn-math-lg">
                <div className="gn-formula-item">
                  <span className="gn-blue"><MathFormula tex="\text{GD: } x_{t+1} = x_t - \eta f'(x_t)" /></span>
                  <span className="gn-formula-live">Fits flat tangent line g(x); needs manual η</span>
                </div>
                <div className="gn-formula-item">
                  <span className="gn-green"><MathFormula tex="\text{Newton: } x_{t+1} = x_t - \frac{f'(x_t)}{f''(x_t)}" /></span>
                  <span className="gn-formula-live">Fits local parabola r(x) &amp; jumps to vertex — no η!</span>
                </div>
              </div>

              {/* Direct Q&A answering all 7 curvature/pitfall questions */}
              <div className="gn-matrix-block">
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag gn-blue">Why no manual η?</span>
                  <div>
                    Curvature <MathFormula tex="1/f''(x_t)" /> acts as an <strong>automatic adaptive step size</strong>!
                    High positive curvature (steep narrow bowl) gives a <strong>smaller step</strong> (won&rsquo;t
                    overshoot); flat shallow curvature gives a bigger jump.
                  </div>
                </div>
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag gn-red">Edge cases (f″)</span>
                  <div>
                    • <strong><MathFormula tex="f'' = 0" />:</strong> Division by zero (undefined!).<br />
                    • <strong><MathFormula tex="f'' \approx 0" />:</strong> Giant explosive jump!<br />
                    • <strong><MathFormula tex="f'' < 0" />:</strong> Parabola opens DOWNWARD — Newton climbs uphill to a <strong>local MAXIMUM</strong> (because originally Newton finds roots of <MathFormula tex="f'(x)=0" />, i.e. <em>any</em> stationary point, Slide 23!).
                  </div>
                </div>
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag gn-green">Worked examples</span>
                  <div>
                    <strong>1. Quadratic (<MathFormula tex="f(x)=(x-5)^2,\; x_0=2" />):</strong>{' '}
                    <MathFormula tex="f'(2)=-6,\; f''(2)=2 \implies x_1 = 2 - (-6)/2 = \mathbf{5}" /> —{' '}
                    <strong>EXACT in 1 step!</strong> (The local parabola IS <MathFormula tex="f" /> identically!)<br />
                    <strong>2. Non-quadratic (Slides 25–26, <MathFormula tex="f(x)=x^3-9x,\; x_0=3" />):</strong>{' '}
                    <MathFormula tex="x_1 = 3 - 18/18 = 2 \to x_2 = 1.75 \to x_3 = 1.7321 \approx \sqrt{3}" /> (3 steps!).
                  </div>
                </div>
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag">High-D (Slides 27–28)</span>
                  <div>
                    <MathFormula tex="\mathbf{w}_{t+1} = \mathbf{w}_t - H(\mathbf{w}_t)^{-1}\nabla f(\mathbf{w}_t)" /> — in
                    practice solve linear system <MathFormula tex="H_k(\mathbf{w}_{t+1}-\mathbf{w}_t) = -\mathbf{g}_k" />{' '}
                    (e.g. Cholesky), requiring <MathFormula tex="D + \binom{D}{2}" /> second partials and{' '}
                    <MathFormula tex="O(D^3)" /> compute! Fails on deep nets due to <MathFormula tex="O(D^3)" /> cost +{' '}
                    <strong>abundance of saddle points</strong> (Slide 28).
                  </div>
                </div>
              </div>

              {isLearn && <NewtonVsGdComparisonLab />}

              {/* Complete 10-row GD vs Newton Comparison Table */}
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', lineHeight: 1.45 }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-strong)', textAlign: 'left' }}>
                      <th style={{ padding: '0.38rem 0.45rem' }}>Criterion</th>
                      <th style={{ padding: '0.38rem 0.45rem' }} className="gn-blue">Gradient Descent (1st-order)</th>
                      <th style={{ padding: '0.38rem 0.45rem' }} className="gn-green">Newton&rsquo;s Method (2nd-order)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['Required derivatives', 'Gradient ∇f (D partials)', 'Gradient ∇f + Hessian H (D + C(D,2) partials)'],
                      ['Learning rate η', 'Must choose/tune (or backtrack)', 'Automatic via H⁻¹ (no manual η)'],
                      ['Cost per step', 'O(ND) (or O(BD) mini-batch)', 'O(ND² + D³) to build & solve H_k Δ = −g_k'],
                      ['Memory', 'O(D)', 'O(D²) to store Hessian'],
                      ['Convergence speed', 'Linear (many steps if ill-conditioned)', 'Quadratic near x* (1 step on convex quadratics!)'],
                      ['Failure cases', 'Bad η → diverges; slow on elongated valleys', 'Singular/indefinite H; attracted to maxima & saddle points'],
                      ['Best use cases', 'High-D ML, deep neural nets, huge N', 'Low/medium D convex problems (e.g. Logistic IRLS, Ch. 13)'],
                    ].map(([k, gd, nw]) => (
                      <tr key={k} style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                        <td style={{ padding: '0.36rem 0.45rem', fontWeight: 700 }}>{k}</td>
                        <td style={{ padding: '0.36rem 0.45rem' }}>{gd}</td>
                        <td style={{ padding: '0.36rem 0.45rem' }}>{nw}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <TopicExerciseWidget
                spec={TOPIC_EXERCISES.newton}
                topicStatus={state.topicStatus['ch11-newton'] ?? 'not_started'}
                exerciseOutcome={state.exerciseOutcome['ch11-ex-newton']}
                onSetTopicStatus={setTopicStatus}
                onSetExerciseOutcome={setExerciseOutcome}
              />
            </div>
          </div>
        </div>
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          SECTION 10 (Prompt §12): CHAPTER SUMMARY, FORMULA SHEET & MOCK TEST
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch11-summary" style={{ scrollMarginTop: 120 }}>
        <h2 className="gn-section-heading">10. Chapter 11 Summary, Formula Sheet &amp; Mixed Mock Test</h2>

        <div className="gn-flow">
          {/* A. What I Must Understand & B. What I Must Be Able to Calculate */}
          <div className="gn-row">
            <div className="gn-label gn-label-blue">A &amp; B. Checklists</div>
            <div className="gn-body">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.8rem' }}>
                <div className="gn-matrix-block">
                  <div style={{ fontWeight: 700 }} className="gn-blue">A. What I Must Understand</div>
                  <ul style={{ margin: '0.2rem 0 0', paddingLeft: '1.15rem', fontSize: '0.84rem', lineHeight: 1.55 }}>
                    <li>Why iterative methods beat closed form for non-linear models &amp; large <MathFormula tex="D" />.</li>
                    <li><MathFormula tex="+\nabla f \perp" /> contours (uphill); <MathFormula tex="-\nabla f" /> is steepest descent.</li>
                    <li>GD updates <strong>parameter x</strong>, never loss <MathFormula tex="f(x)" />, and differs from Taylor approximation.</li>
                    <li>Overshooting ≠ divergence; stopping ≠ proof of global min.</li>
                    <li>Batch vs. Mini-batch vs. SGD variance/speed trade-off &amp; unbiased expectation.</li>
                    <li>Zero derivative vs. undefined derivative vs. <MathFormula tex="0 \in \partial f(x^*)" />.</li>
                    <li>Why 2D projection ≠ per-coordinate clamping; why Newton fails on deep nets (saddle points + <MathFormula tex="O(D^3)" />).</li>
                  </ul>
                </div>

                <div className="gn-matrix-block" style={{ borderLeftColor: 'var(--gn-green)' }}>
                  <div style={{ fontWeight: 700 }} className="gn-green">B. What I Must Be Able to Calculate</div>
                  <ul style={{ margin: '0.2rem 0 0', paddingLeft: '1.15rem', fontSize: '0.84rem', lineHeight: 1.55 }}>
                    <li>Derivatives via chain rule (powers, <MathFormula tex="\exp(\cdot)" />, <MathFormula tex="\ln(\cdot)" />).</li>
                    <li>Gradient vectors <MathFormula tex="\nabla f" /> and Hessian matrices <MathFormula tex="H = \nabla^2 f" />.</li>
                    <li>1–3 manual Gradient Descent iterations by hand.</li>
                    <li>Least-squares gradient <MathFormula tex="2\mathbf{X}^\top(\mathbf{X}\mathbf{w}-\mathbf{y})" /> (with &amp; without bias).</li>
                    <li>Updates per epoch (<MathFormula tex="\lceil N/B \rceil" />).</li>
                    <li>Subgradients of <MathFormula tex="|x|" />, <MathFormula tex="\max(x,0)" />, and simple sums.</li>
                    <li>1D clamp &amp; 2D ball Projected GD steps.</li>
                    <li>1–2 manual Newton iterations <MathFormula tex="x_{k+1} = x_k - f'/f''" />.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* C. Searchable Formula Sheet & Method Decision Table */}
          <div className="gn-row">
            <div className="gn-label gn-label-green">C. Formula Sheet</div>
            <div className="gn-body">
              <Ch11FormulaReference />

              <div style={{ overflowX: 'auto', marginTop: '0.35rem' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-strong)', textAlign: 'left' }}>
                      <th style={{ padding: '0.4rem 0.5rem' }}>When I see this type of exercise…</th>
                      <th style={{ padding: '0.4rem 0.5rem' }}>Which method should I use?</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['Small smooth quadratic / linear regression (D small)', 'Closed form (XᵀX)⁻¹Xᵀy or 1-step Newton'],
                      ['Smooth differentiable loss, medium N & D', 'Batch Gradient Descent (with backtracking if η unsure)'],
                      ['Huge dataset (N = 10⁶+) or streaming data', 'Mini-Batch GD (or SGD with decaying η_t)'],
                      ['Convex loss with |w| or max(z, 0) sharp kinks (LASSO)', 'Subgradient Descent (pick any g ∈ ∂f)'],
                      ['Convex loss + explicit parameter constraint w ∈ C', 'Projected Gradient Descent (GD step + Π_C)'],
                      ['Twice-differentiable convex loss, small D, fast accuracy', "Newton's Method (solve H_k Δ = −g_k)"],
                    ].map(([see, use]) => (
                      <tr key={see} style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                        <td style={{ padding: '0.38rem 0.5rem', fontWeight: 700 }} className="gn-blue">{see}</td>
                        <td style={{ padding: '0.38rem 0.5rem' }} className="gn-green"><strong>{use}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Mixed Chapter 11 Mock Test */}
          <div className="gn-row">
            <div className="gn-label gn-label-red">Mock Test</div>
            <div className="gn-body">
              <Ch11MixedMockTest onJumpToSection={scrollTo} />
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
