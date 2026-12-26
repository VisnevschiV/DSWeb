import { useState } from 'react';
import { MathFormula } from '../Math';

type QuestionKind = 'conceptual' | 'tf' | 'numerical' | 'analytical';

interface PracticeItem {
  id: string;
  kind: QuestionKind;
  prompt: string;
  formulaTex?: string;
  options?: string[];
  correctOption?: number;
  numericAnswer?: number;
  numericTolerance?: number;
  numericPlaceholder?: string;
  hint1: string;
  nextCalcTex?: string;
  nextCalcText: string;
  fullSolutionTex?: string;
  fullSolutionText: string;
}

const PRACTICE_ITEMS: PracticeItem[] = [
  /* ── 5 CONCEPTUAL QUESTIONS ── */
  {
    id: 'c1',
    kind: 'conceptual',
    prompt: 'What is the fundamental difference between a probability density curve p(x | θ) and a likelihood curve L(θ)?',
    options: [
      'They are the exact same function with different names',
      'p(x | θ) fixes the parameter θ and varies possible observations x; L(θ) fixes the observed data x and varies candidate parameter values θ',
      'L(θ) always integrates to 1 over θ, while p(x | θ) does not',
      'Likelihood is only defined for discrete random variables',
    ],
    correctOption: 1,
    hint1: 'Ask yourself: which variable is on the horizontal axis in each graph?',
    nextCalcText: 'In Graph 1 (density), x varies and θ is locked. In Graph 2 (likelihood), the observed data (4, 5, 7) is locked and θ varies.',
    fullSolutionText: 'Density p(x | θ) fixes θ and measures how density is spread across possible observations x (integrating to 1 over x). Likelihood L(θ) plugs the fixed observed data into p and treats θ as the variable — it is a score over candidate parameters and does NOT integrate to 1 over θ.',
  },
  {
    id: 'c2',
    kind: 'conceptual',
    prompt: 'In the running example (weights 4, 5, 7), why do we draw Gaussian curves at μ = 5, μ = 6, and μ = 5.33 on the SAME observations?',
    options: [
      'Because each observation has its own different true mean',
      'Because we are comparing competing hypotheses for the unknown parameter μ to see which one assigns the highest joint density to our fixed observations',
      'Because Gaussians only work when you average three bell curves together',
      'Because σ changes every time we pick a new μ',
    ],
    correctOption: 1,
    hint1: 'Remember: we assume ONE unknown true weight μ generated all three measurements.',
    nextCalcText: 'For each candidate μ, compute L(μ) = p(4|μ)·p(5|μ)·p(7|μ): L(5) = 0.00521, L(6) = 0.00316, L(5.33) = 0.00616.',
    fullSolutionText: 'Each bell curve represents a different hypothesis for the unknown true parameter μ. The data (4, 5, 7) stays fixed; we slide the distribution shape to find the parameter value under which our observed dataset is least surprising (maximum likelihood).',
  },
  {
    id: 'c3',
    kind: 'conceptual',
    prompt: 'What is the difference between a Maximum Likelihood ESTIMATOR and a Maximum Likelihood ESTIMATE?',
    options: [
      'An estimator is a general formula/recipe in terms of data (e.g. μ̂ = (1/N)Σxᵢ); an estimate is the concrete number after plugging in actual observations (e.g. 5.33)',
      'An estimate uses log-likelihood, while an estimator uses raw likelihood',
      'An estimator is for regression, while an estimate is for classification',
      'There is no difference; both always mean a single number',
    ],
    correctOption: 0,
    hint1: 'Think like a software engineer: function definition vs. return value for a specific input.',
    nextCalcText: 'Estimator = function f(x₁,…,x_N) = (1/N)Σxᵢ. Estimate = f(4, 5, 7) = 16/3 ≈ 5.33.',
    fullSolutionText: 'The Maximum Likelihood Estimator is the general rule/formula mapping any dataset to parameters (e.g. σ̂ = √(Σxᵢ² / 2n)). The Maximum Likelihood Estimate is the specific numerical value obtained once you substitute your observed numbers (e.g. σ̂ = 12).',
  },
  {
    id: 'c4',
    kind: 'conceptual',
    prompt: 'How do L1 residual loss (Laplace MLE) and LASSO regularisation differ?',
    options: [
      'They are identical — both add λΣ|wⱼ| to squared error',
      'L1 residual loss penalises prediction errors Σ|yᵢ − ŷᵢ| (robust to y-outliers); LASSO adds λΣ|wⱼ| on the MODEL WEIGHTS to create sparse zero weights',
      'LASSO handles outliers in y, while Laplace MLE zeros out irrelevant features',
      'L1 residual loss uses Ridge regression under the hood',
    ],
    correctOption: 1,
    hint1: 'Look at WHAT is inside the absolute value bars: residuals (yᵢ − ŷᵢ) or weights (wⱼ)?',
    nextCalcTex: '\\text{Laplace MLE: } \\sum_i |y_i - \\mathbf{w}^\\top\\mathbf{x}_i| \\qquad\\text{vs.}\\qquad \\text{LASSO: } \\sum_i (y_i - \\mathbf{w}^\\top\\mathbf{x}_i)^2 + \\lambda\\sum_j |w_j|',
    nextCalcText: 'Compare where |·| appears in the two objectives.',
    fullSolutionText: 'Laplace MLE puts |·| on the residuals (data-fit term), making the fit robust to outliers in y. LASSO keeps squared error on residuals and puts |·| on the weights wⱼ (regularisation penalty) to shrink irrelevant feature weights to exact zero.',
  },
  {
    id: 'c5',
    kind: 'conceptual',
    prompt: 'Why is the Gaussian MLE regression band ŷ_new ± 1.96 σ̂_ML a PREDICTION interval rather than a confidence interval for the mean?',
    options: [
      'Because it shrinks to width 0 as soon as N ≥ 10',
      'Because it accounts for the irreducible random noise ε ~ N(0, σ²) around a single new observation y_new, so it does NOT shrink to 0 even with infinite training data',
      'Because MLE cannot estimate σ²',
      'Because confidence intervals only exist for Laplace noise',
    ],
    correctOption: 1,
    hint1: 'Ask: if you had 10 million training points, would individual commute times all become identical, or would traffic scatter ε still exist?',
    nextCalcTex: 'y_{\\text{new}} = \\mathbf{w}^\\top\\mathbf{x}_{\\text{new}} + \\epsilon, \\qquad \\epsilon \\sim \\mathcal{N}(0, \\sigma^2)',
    nextCalcText: 'Even if w is known with 0 error, ε still has standard deviation σ.',
    fullSolutionText: 'A confidence interval bounds uncertainty in the average line E[y|x] (which shrinks to 0 as N → ∞). A prediction interval bounds where one new noisy observation y_new will land — because y_new includes fresh noise ε ~ N(0, σ²), its width stays at least ~±1.96σ even as N → ∞.',
  },

  /* ── 5 TRUE / FALSE EXAM TRAPS ── */
  {
    id: 'tf1',
    kind: 'tf',
    prompt: 'TRUE or FALSE: For a continuous distribution, p(x = 5 | μ = 5, σ = 1) = 0.3989 means there is a 39.89% probability of observing the exact value 5.000000…',
    options: ['True', 'False'],
    correctOption: 1,
    hint1: 'For any continuous random variable, what is the probability of hitting ONE exact real point?',
    nextCalcText: 'A continuous PDF height can even exceed 1 (e.g. N(0, 0.1²) has peak height ≈ 3.99!). Probabilities are AREAS ∫ p(x)dx.',
    fullSolutionText: 'FALSE! For continuous variables, P(X = exact point) = 0. The value 0.3989 is a probability DENSITY (height per unit x), not a probability. Only integrals over an interval give probabilities.',
  },
  {
    id: 'tf2',
    kind: 'tf',
    prompt: 'TRUE or FALSE: Maximising L(θ), maximising log L(θ), and minimising −log L(θ) always produce the exact same optimal parameter θ*.',
    options: ['True', 'False'],
    correctOption: 0,
    hint1: 'Is ln(z) strictly increasing on z > 0? What does negating a function do to its maximum?',
    nextCalcTex: 'a < b \\iff \\ln(a) < \\ln(b) \\iff -\\ln(a) > -\\ln(b)',
    nextCalcText: 'Strictly monotone transformations preserve the argmax.',
    fullSolutionText: 'TRUE! Because log is strictly monotonically increasing on positive numbers, it stretches the vertical axis without shifting the horizontal location θ* of the peak; negating simply flips that peak into the global minimum.',
  },
  {
    id: 'tf3',
    kind: 'tf',
    prompt: 'TRUE or FALSE: In Gaussian MLE, dividing SSE by N (MSE) versus dividing by 2N (half-MSE) changes the optimal weight vector w_ML.',
    options: ['True', 'False'],
    correctOption: 1,
    hint1: 'Does multiplying a function by a positive constant (like 1/N or 1/(2N)) move where its minimum occurs?',
    nextCalcTex: '\\arg\\min_{\\mathbf{w}}\\; c \\cdot \\text{SSE}(\\mathbf{w}) = \\arg\\min_{\\mathbf{w}}\\; \\text{SSE}(\\mathbf{w}) \\quad \\forall c > 0',
    nextCalcText: 'Positive scaling only changes the height of the curve, not where the valley sits.',
    fullSolutionText: 'FALSE! SSE, MSE = (1/N)SSE, and half-MSE = (1/2N)SSE differ only by positive constant factors, so all three have the exact same minimiser w_ML = (XᵀX)⁻¹Xᵀy.',
  },
  {
    id: 'tf4',
    kind: 'tf',
    prompt: 'TRUE or FALSE: The MLE for Gaussian variance σ²_ML divides the sum of squared residuals by (N − 1) to make it unbiased.',
    options: ['True', 'False'],
    correctOption: 1,
    hint1: 'Look at ∂LL/∂(σ²) = 0 directly: what denominator naturally pops out of the calculus?',
    nextCalcTex: '-\\frac{N}{2\\sigma^2} + \\frac{1}{2\\sigma^4}\\sum_{i=1}^N (x_i - \\mu)^2 = 0 \\implies \\hat{\\sigma}^2_{\\text{ML}} = \\frac{1}{N}\\sum_{i=1}^N (x_i - \\hat{\\mu})^2',
    nextCalcText: 'Setting the derivative of Gaussian log-likelihood to 0 gives division by N.',
    fullSolutionText: 'FALSE! The exact MLE of Gaussian variance divides by N (not N − 1). Dividing by N − 1 is Bessel’s unbiased correction, which is NOT the maximum likelihood estimate.',
  },
  {
    id: 'tf5',
    kind: 'tf',
    prompt: 'TRUE or FALSE: If we assume Laplace noise in linear regression, we can still compute the optimal weights using the closed-form normal equation (XᵀX)⁻¹Xᵀy.',
    options: ['True', 'False'],
    correctOption: 1,
    hint1: 'Is |yᵢ − wᵀxᵢ| differentiable everywhere so you can set its gradient to zero and solve linearly?',
    nextCalcTex: '\\text{Laplace NLL} \\propto \\sum_{i=1}^N |y_i - \\mathbf{w}^\\top\\mathbf{x}_i|',
    nextCalcText: 'Absolute values have sharp kinks at 0 — no closed-form matrix inverse exists!',
    fullSolutionText: 'FALSE! Laplace MLE minimises sum of absolute residuals Σ|yᵢ − wᵀxᵢ|. It has NO closed-form formula, but it is convex and can be rewritten as a Linear Program (Chapter 10) or solved via sub-gradient descent (Chapter 11).',
  },

  /* ── 3 NUMERICAL EXERCISES ── */
  {
    id: 'num1',
    kind: 'numerical',
    prompt: 'A biased coin is flipped 10 independent times, giving 7 Heads and 3 Tails. Compute the MLE p̂_ML for P(Head) = p.',
    numericAnswer: 0.7,
    numericTolerance: 0.005,
    numericPlaceholder: 'e.g. 0.7 or 7/10',
    hint1: 'Write L(p) = p⁷(1 − p)³, take ln, differentiate, and set to 0.',
    nextCalcTex: '\\text{LL}(p) = 7\\ln p + 3\\ln(1-p) \\implies \\frac{7}{p} - \\frac{3}{1-p} = 0',
    nextCalcText: 'Cross-multiply 7(1 − p) = 3p.',
    fullSolutionTex: '7 - 7p = 3p \\implies 10p = 7 \\implies \\hat{p}_{\\text{ML}} = \\frac{7}{10} = 0.7',
    fullSolutionText: 'The Bernoulli MLE is always (# successes) / (total trials) = 7/10 = 0.7.',
  },
  {
    id: 'num2',
    kind: 'numerical',
    prompt: 'Given 3 i.i.d. observations x = (2, 4, 6) from N(μ, σ²), compute the Gaussian MLE of the VARIANCE σ̂²_ML (enter fraction like 8/3 or decimal).',
    numericAnswer: 8 / 3,
    numericTolerance: 0.02,
    numericPlaceholder: 'e.g. 8/3 or 2.67',
    hint1: 'First find μ̂_ML = mean(2, 4, 6), then average the squared deviations dividing by N = 3.',
    nextCalcTex: '\\hat{\\mu}_{\\text{ML}} = \\frac{2+4+6}{3} = 4, \\qquad \\text{SSE} = (2-4)^2 + (4-4)^2 + (6-4)^2 = 4 + 0 + 4 = 8',
    nextCalcText: 'Remember: Gaussian MLE variance divides SSE by N (not N − 1)!',
    fullSolutionTex: '\\hat{\\sigma}^2_{\\text{ML}} = \\frac{1}{N}\\sum_{i=1}^3 (x_i - \\hat{\\mu})^2 = \\frac{8}{3} \\approx 2.667',
    fullSolutionText: 'Mean = 4, SSE = 8, and dividing by N = 3 yields σ̂²_ML = 8/3 ≈ 2.67.',
  },
  {
    id: 'num3',
    kind: 'numerical',
    prompt: 'Observations x = (5, 3, 2, 10) come i.i.d. from the Exponential density p(x | λ) = λ exp(−λx). Compute λ̂_ML.',
    numericAnswer: 0.2,
    numericTolerance: 0.005,
    numericPlaceholder: 'e.g. 0.2 or 1/5',
    hint1: 'From Section 6, λ̂_ML = N / Σxᵢ = 1 / x̄.',
    nextCalcTex: 'N = 4, \\qquad \\sum_{i=1}^4 x_i = 5 + 3 + 2 + 10 = 20',
    nextCalcText: 'Substitute N = 4 and Σxᵢ = 20 into N / Σxᵢ.',
    fullSolutionTex: '\\text{LL}(\\lambda) = 4\\ln\\lambda - 20\\lambda \\implies \\frac{4}{\\lambda} - 20 = 0 \\implies \\hat{\\lambda}_{\\text{ML}} = \\frac{4}{20} = 0.2',
    fullSolutionText: 'Setting dLL/dλ = 4/λ − 20 = 0 gives λ̂_ML = 4/20 = 0.2.',
  },

  /* ── 2 FULL ANALYTICAL MLE EXERCISES ── */
  {
    id: 'an1',
    kind: 'analytical',
    prompt: 'Analytical 1 (Discrete Table): A discrete variable takes values {0, 1, 2} with p(0) = θ/2, p(1) = θ/2, p(2) = 1 − θ. From 10 i.i.d. samples you observe three 0s, two 1s, and five 2s. Derive L(θ), LL(θ), and enter the final MLE θ̂_ML.',
    numericAnswer: 0.5,
    numericTolerance: 0.005,
    numericPlaceholder: 'Enter θ̂_ML (e.g. 0.5)',
    hint1: 'Multiply the probability of each observation: (θ/2)³ · (θ/2)² · (1 − θ)⁵. Notice that (1/2)⁵ does not depend on θ!',
    nextCalcTex: 'L(\\theta) = \\left(\\frac{1}{2}\\right)^5 \\theta^5 (1-\\theta)^5 \\implies \\text{LL}(\\theta) = 5\\ln\\!\\left(\\frac{1}{2}\\right) + 5\\ln\\theta + 5\\ln(1-\\theta)',
    nextCalcText: 'Drop the constant 5 ln(1/2), differentiate w.r.t. θ, and set to 0.',
    fullSolutionTex: '\\frac{d\\,\\text{LL}}{d\\theta} = \\frac{5}{\\theta} - \\frac{5}{1-\\theta} = 0 \\implies 5(1-\\theta) = 5\\theta \\implies \\hat{\\theta}_{\\text{ML}} = \\frac{5}{10} = 0.5',
    fullSolutionText: 'Notice how constants like 1/2 inside p(0) and p(1) become additive constants after taking ln and disappear when differentiating! Both X=0 and X=1 contribute a factor of θ (3 + 2 = 5 total), so θ̂_ML = 5/10 = 0.5.',
  },
  {
    id: 'an2',
    kind: 'analytical',
    prompt: 'Analytical 2 (Unfamiliar Continuous Density): Given p(x | α) = α x^(α−1) for x ∈ (0, 1) and unknown α > 0, derive the closed-form MLE α̂_ML for n i.i.d. observations. Then evaluate α̂_ML when n = 4 and Σ ln(xᵢ) = −2.',
    formulaTex: 'p(x \\mid \\alpha) = \\alpha\\, x^{\\alpha - 1}, \\qquad x \\in (0, 1),\\; \\alpha > 0',
    numericAnswer: 2,
    numericTolerance: 0.01,
    numericPlaceholder: 'Enter α̂_ML (e.g. 2)',
    hint1: 'Follow the 12-step algorithm: multiply n densities → take ln → use ln(xᵢ^(α−1)) = (α−1)ln(xᵢ) → differentiate w.r.t. α!',
    nextCalcTex: 'L(\\alpha) = \\alpha^n \\prod_{i=1}^n x_i^{\\alpha - 1} \\implies \\text{LL}(\\alpha) = n\\ln(\\alpha) + (\\alpha - 1)\\sum_{i=1}^n \\ln(x_i)',
    nextCalcText: 'Differentiate LL(α) with respect to α (remember Σ ln(xᵢ) is just a constant!).',
    fullSolutionTex: '\\frac{d\\,\\text{LL}}{d\\alpha} = \\frac{n}{\\alpha} + \\sum_{i=1}^n \\ln(x_i) = 0 \\implies \\hat{\\alpha}_{\\text{ML}} = -\\frac{n}{\\sum_{i=1}^n \\ln(x_i)} = -\\frac{4}{-2} = 2',
    fullSolutionText: 'Check max: d²LL/dα² = −n/α² < 0 (strict max!), and since xᵢ ∈ (0,1), ln(xᵢ) < 0, making α̂_ML = −n / Σln(xᵢ) > 0. Plugging n = 4 and Σln(xᵢ) = −2 gives α̂_ML = 2.',
  },
];

type MasteryStatus = 'unanswered' | 'independent' | 'with_hint' | 'needed_solution';

interface QuestionState {
  selectedOption: number | null;
  textInput: string;
  assistLevel: 0 | 1 | 2 | 3; // 0=none, 1=hint, 2=next calc, 3=full solution
  checkedCorrect: boolean | null;
  status: MasteryStatus;
}

function parseNumOrFrac(s: string): number {
  const clean = s.trim().replace(',', '.');
  if (!clean) return NaN;
  if (clean.includes('/')) {
    const [a, b] = clean.split('/').map(Number);
    return b ? a / b : NaN;
  }
  return Number(clean);
}

const KIND_LABELS: Record<QuestionKind | 'all', string> = {
  all: 'All (15)',
  conceptual: 'Conceptual (5)',
  tf: 'True/False Traps (5)',
  numerical: 'Numerical (3)',
  analytical: 'Full Analytical (2)',
};

export function Chapter09Practice() {
  const [filter, setFilter] = useState<QuestionKind | 'all'>('all');
  const [states, setStates] = useState<Record<string, QuestionState>>({});

  const getState = (id: string): QuestionState =>
    states[id] ?? {
      selectedOption: null,
      textInput: '',
      assistLevel: 0,
      checkedCorrect: null,
      status: 'unanswered',
    };

  const updateState = (id: string, patch: Partial<QuestionState>) => {
    setStates((prev) => {
      const cur = prev[id] ?? {
        selectedOption: null,
        textInput: '',
        assistLevel: 0,
        checkedCorrect: null,
        status: 'unanswered' as MasteryStatus,
      };
      return { ...prev, [id]: { ...cur, ...patch } };
    });
  };

  const openAssist = (id: string, level: 1 | 2 | 3) => {
    const cur = getState(id);
    const nextAssist = Math.max(cur.assistLevel, level) as 0 | 1 | 2 | 3;
    const nextStatus: MasteryStatus =
      cur.status === 'independent' || cur.status === 'with_hint'
        ? cur.status
        : nextAssist === 3
          ? 'needed_solution'
          : cur.status;
    updateState(id, { assistLevel: nextAssist, status: nextStatus });
  };

  const checkMcq = (item: PracticeItem, idx: number) => {
    const cur = getState(item.id);
    const isCorrect = idx === item.correctOption;
    let nextStatus = cur.status;
    if (isCorrect && cur.status === 'unanswered') {
      nextStatus = cur.assistLevel === 0 ? 'independent' : cur.assistLevel < 3 ? 'with_hint' : 'needed_solution';
    }
    updateState(item.id, {
      selectedOption: idx,
      checkedCorrect: isCorrect,
      status: nextStatus,
    });
  };

  const checkNumeric = (item: PracticeItem) => {
    const cur = getState(item.id);
    const val = parseNumOrFrac(cur.textInput);
    const isCorrect =
      !Number.isNaN(val) &&
      item.numericAnswer !== undefined &&
      Math.abs(val - item.numericAnswer) <= (item.numericTolerance ?? 0.01);
    let nextStatus = cur.status;
    if (isCorrect && cur.status === 'unanswered') {
      nextStatus = cur.assistLevel === 0 ? 'independent' : cur.assistLevel < 3 ? 'with_hint' : 'needed_solution';
    }
    updateState(item.id, { checkedCorrect: isCorrect, status: nextStatus });
  };

  const counts = PRACTICE_ITEMS.reduce(
    (acc, it) => {
      const st = getState(it.id).status;
      acc[st]++;
      return acc;
    },
    { independent: 0, with_hint: 0, needed_solution: 0, unanswered: 0 }
  );

  const visibleItems =
    filter === 'all' ? PRACTICE_ITEMS : PRACTICE_ITEMS.filter((it) => it.kind === filter);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Mastery Trainer — 15 Questions with 3-Level Progressive Hints
        </span>
        <button
          type="button"
          className="gn-link-btn"
          onClick={() => setStates({})}
        >
          Reset Progress
        </button>
      </div>

      {/* Mastery Tracker Summary Bar */}
      <div className="gn-readout" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center' }}>
        <span className="gn-green">
          <strong>Solved independently:</strong> {counts.independent}/15
        </span>
        <span style={{ color: 'var(--amber)', fontWeight: 700 }}>
          Needed hint: {counts.with_hint}
        </span>
        <span className="gn-red">
          <strong>Needed full solution:</strong> {counts.needed_solution}
        </span>
        <span style={{ color: 'var(--text-muted)' }}>
          Remaining: {counts.unanswered}
        </span>
      </div>

      {/* Category Filter Tabs */}
      <div className="gn-btn-row">
        {(['all', 'conceptual', 'tf', 'numerical', 'analytical'] as const).map((k) => (
          <button
            key={k}
            type="button"
            className={`gn-link-btn ${filter === k ? 'active' : ''}`}
            onClick={() => setFilter(k)}
          >
            {KIND_LABELS[k]}
          </button>
        ))}
      </div>

      {/* Question Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
        {visibleItems.map((item, idx) => {
          const st = getState(item.id);
          const badgeColor =
            st.status === 'independent'
              ? 'var(--gn-green)'
              : st.status === 'with_hint'
                ? 'var(--amber)'
                : st.status === 'needed_solution'
                  ? 'var(--gn-red)'
                  : 'var(--text-muted)';
          const badgeText =
            st.status === 'independent'
              ? '✓ Independent'
              : st.status === 'with_hint'
                ? '✓ With hint'
                : st.status === 'needed_solution'
                  ? 'Used full solution'
                  : 'Unanswered';

          return (
            <div
              key={item.id}
              style={{
                padding: '0.9rem 1rem',
                borderRadius: 10,
                border: '1px solid var(--gn-rule)',
                background: 'color-mix(in srgb, var(--bg-subtle) 40%, var(--surface))',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.55rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--gn-blue)' }}>
                  Q{idx + 1} · {item.kind === 'tf' ? 'True / False Trap' : item.kind}
                </span>
                <span style={{ fontSize: '0.76rem', fontWeight: 700, color: badgeColor, fontFamily: 'var(--font-mono)' }}>
                  {badgeText}
                </span>
              </div>

              <div style={{ fontSize: '0.93rem', fontWeight: 600, color: 'var(--text)', lineHeight: 1.5 }}>
                {item.prompt}
              </div>

              {item.formulaTex && (
                <div style={{ overflowX: 'auto' }}>
                  <MathFormula tex={item.formulaTex} display />
                </div>
              )}

              {/* Answer Input: MCQ/TF vs Numerical/Analytical */}
              {item.options ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {item.options.map((opt, oIdx) => {
                    const picked = st.selectedOption === oIdx;
                    const isRight = oIdx === item.correctOption;
                    let border = 'var(--gn-rule)';
                    let bg = 'var(--surface)';
                    if (picked && st.checkedCorrect === true) {
                      border = 'var(--gn-green)';
                      bg = 'var(--gn-green-soft)';
                    } else if (picked && st.checkedCorrect === false) {
                      border = 'var(--gn-red)';
                      bg = 'var(--coral-soft)';
                    } else if (st.assistLevel === 3 && isRight) {
                      border = 'var(--gn-green)';
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => checkMcq(item, oIdx)}
                        style={{
                          textAlign: 'left',
                          padding: '0.45rem 0.7rem',
                          borderRadius: 7,
                          border: `1px solid ${border}`,
                          background: bg,
                          color: 'var(--text)',
                          cursor: 'pointer',
                          fontSize: '0.86rem',
                          lineHeight: 1.45,
                        }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="gn-inline-inputs" style={{ gap: '0.5rem' }}>
                  <input
                    type="text"
                    className="gn-num"
                    style={{ width: 170 }}
                    placeholder={item.numericPlaceholder ?? 'Enter answer'}
                    value={st.textInput}
                    onChange={(e) => updateState(item.id, { textInput: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') checkNumeric(item);
                    }}
                  />
                  <button
                    type="button"
                    className="gn-link-btn active"
                    onClick={() => checkNumeric(item)}
                  >
                    Check answer
                  </button>
                  {st.checkedCorrect === true && (
                    <span className="gn-green" style={{ fontWeight: 700 }}>✓ Correct!</span>
                  )}
                  {st.checkedCorrect === false && (
                    <span className="gn-red" style={{ fontWeight: 700 }}>
                      ✗ Not quite — try a hint or check your algebra!
                    </span>
                  )}
                </div>
              )}

              {/* Feedback on MCQ wrong answer */}
              {item.options && st.checkedCorrect === false && (
                <div style={{ fontSize: '0.83rem' }} className="gn-red">
                  Not quite — try another choice or open Level 1 Hint below.
                </div>
              )}
              {item.options && st.checkedCorrect === true && (
                <div style={{ fontSize: '0.83rem' }} className="gn-green">
                  ✓ Correct! {st.assistLevel < 3 ? 'You can also open Full Solution below to confirm the reasoning.' : ''}
                </div>
              )}

              {/* 3-Level Progressive Assistance Controls */}
              <div className="gn-btn-row" style={{ marginTop: '0.15rem' }}>
                <button
                  type="button"
                  className={`gn-link-btn ${st.assistLevel >= 1 ? 'active' : ''}`}
                  onClick={() => openAssist(item.id, 1)}
                >
                  1. Small hint
                </button>
                <button
                  type="button"
                  className={`gn-link-btn ${st.assistLevel >= 2 ? 'active' : ''}`}
                  onClick={() => openAssist(item.id, 2)}
                >
                  2. Show next calculation
                </button>
                <button
                  type="button"
                  className={`gn-link-btn ${st.assistLevel >= 3 ? 'active' : ''}`}
                  onClick={() => openAssist(item.id, 3)}
                >
                  3. Full solution
                </button>
              </div>

              {st.assistLevel >= 1 && (
                <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem', lineHeight: 1.55 }}>
                  <div>
                    <strong style={{ color: 'var(--amber)' }}>Hint 1:</strong> {item.hint1}
                  </div>
                  {st.assistLevel >= 2 && (
                    <div style={{ marginTop: '0.4rem', paddingTop: '0.4rem', borderTop: '1px solid var(--gn-rule)' }}>
                      <strong className="gn-blue">Next calculation:</strong> {item.nextCalcText}
                      {item.nextCalcTex && (
                        <div style={{ overflowX: 'auto', marginTop: '0.25rem' }}>
                          <MathFormula tex={item.nextCalcTex} display />
                        </div>
                      )}
                    </div>
                  )}
                  {st.assistLevel >= 3 && (
                    <div style={{ marginTop: '0.4rem', paddingTop: '0.4rem', borderTop: '1px solid var(--gn-rule)' }}>
                      <strong className="gn-green">Full solution:</strong> {item.fullSolutionText}
                      {item.fullSolutionTex && (
                        <div style={{ overflowX: 'auto', marginTop: '0.25rem' }} className="gn-green">
                          <MathFormula tex={item.fullSolutionTex} display />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
