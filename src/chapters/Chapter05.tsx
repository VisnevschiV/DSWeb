import { QuizSection, type QuizQuestion } from '../components/ExamTools';
import { MathFormula } from '../components/Math';
import {
  BiasVarianceEnsembleLab,
  FittingNoiseLab,
  LearningCurveDiagnosticLab,
} from '../components/ch5/LearningCurvesLabs';

const CH5_QUIZ: QuizQuestion[] = [
  {
    id: 'c5-q1',
    question: 'What does Wolpert’s “No Free Lunch” theorem state, and why does ML still succeed in practice?',
    options: [
      'No learner can beat random guessing averaged over ALL mathematically possible functions; ML works because real-world functions are structured (not drawn uniformly at random)',
      'Every model eventually achieves zero test error with enough data',
      'Linear models always beat non-linear models on unseen data',
      'Data alone is always sufficient without any model assumptions',
    ],
    correctIndex: 0,
    explanation:
      'Data alone is not enough — every learner encodes assumptions (similar inputs have similar outputs, limited complexity). Real-world tasks share structure rather than being arbitrary random mappings.',
  },
  {
    id: 'c5-q2',
    question: 'Which statement correctly matches Bias and Variance to Underfitting and Overfitting?',
    options: [
      'High bias = overfitting (fits noise); high variance = underfitting (misses signal)',
      'High bias = underfitting (consistently learns the same wrong thing); high variance = overfitting (learns random noise, changes wildly across training sets)',
      'High bias means low training error and high test error',
      'More complex models always have lower generalisation error',
    ],
    correctIndex: 1,
    explanation:
      'Generalisation error = bias + variance. High bias stems from overly restrictive assumptions (underfitting); high variance stems from excessive flexibility fitting random training noise (overfitting).',
  },
  {
    id: 'c5-q3',
    question:
      'In Example 5.3, we draw 5 separate 14-point datasets from a noisy quadratic and average the 5 fitted models. What happens to the linear model vs. the high-degree polynomial?',
    options: [
      'Averaging fixes the linear model’s curve, but makes the polynomial worse',
      'Averaging does not fix the linear model (still biased/straight), while averaging the high-variance polynomials cancels noise and closely tracks the true quadratic',
      'Averaging makes both models worse',
      'Averaging eliminates both bias and variance completely',
    ],
    correctIndex: 1,
    explanation:
      'All 5 linear fits make the exact same systematic mistake (bias), so their average is still straight. The 5 high-degree fits err in random directions (variance), so averaging cancels the noise — the idea behind ensemble models like Random Forests.',
  },
  {
    id: 'c5-q4',
    question:
      'On a learning curve (MSE vs. % of training data), both Train Error and Test Error converge quickly by 20% of the data and plateau together at a HIGH error. What is the diagnosis and best next step?',
    options: [
      'High variance (overfitting) → collect much more training data',
      'High bias (underfitting) → more data will NOT help; increase model capacity (add features / basis expansion / narrower kernel)',
      'Good fit → stop immediately',
      'High bias → add stronger regularisation to shrink the weights',
    ],
    correctIndex: 1,
    explanation:
      'When train and test curves meet early at a high error level, the model cannot fit even the training data (high bias). Collecting more data wastes time and money — make the model more expressive instead.',
  },
  {
    id: 'c5-q5',
    question:
      'On a learning curve, Train Error starts near 0 and slowly rises, while Test Error stays much higher and decreases steadily with a clear gap at 100% of data. What does this indicate?',
    options: [
      'High bias (underfitting) — more data is useless',
      'High variance (overfitting) — more training data WOULD help, or simplify/regularise the model',
      'The test set was accidentally leaked into training',
      'The loss function is non-convex',
    ],
    correctIndex: 1,
    explanation:
      'A persistent gap with low train error and high, still-falling test error is the hallmark of high variance. More data narrows the gap (approaching convergence as N → ∞); reducing parameters or adding regularisation also helps.',
  },
  {
    id: 'c5-q6',
    question:
      'In Example 5.4 (N = 100, D = 100, yᵢ = xᵢ,₁ + noise, features 2…100 are pure random noise), what happens as we include more features k from 1 up to 100?',
    options: [
      'Both train error and test error decrease to 0',
      'Train error drops to 0, test error climbs, and irrelevant noise features gain increasingly large non-zero weights while w₁ degrades',
      'All noise weights stay exactly 0 because OLS ignores irrelevant features',
      'Train error increases while test error decreases',
    ],
    correctIndex: 1,
    explanation:
      'Without regularisation, extra irrelevant features give the model enough degrees of freedom to memorise the random noise in yᵢ, driving train MSE → 0 while destroying unseen test performance.',
  },
];

export function Chapter05() {
  return (
    <article className="gn-sheet">
      {/* ── Prominent Blue Title & Quiet Color Key ── */}
      <header className="gn-header">
        <h1 className="gn-title">Learning Curves, Overfitting &amp; Underfitting</h1>
        <div className="gn-legend" aria-label="Color legend">
          <span className="gn-legend-item gn-blue">
            <span className="gn-swatch-dot" />
            Training error &amp; true signal (<MathFormula tex="w_1" />)
          </span>
          <span className="gn-legend-item gn-green">
            <span className="gn-swatch-line" />
            Good generalisation &amp; model average
          </span>
          <span className="gn-legend-item gn-red">
            <span className="gn-swatch-gap" />
            High bias / high variance, test error gap &amp; noise weights
          </span>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════
          5.1 · GENERALISATION & BIAS-VARIANCE TRADEOFF
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">1. Generalisation &amp; the Bias–Variance Tradeoff</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">Core goal</div>
          <div className="gn-body">
            <p className="gn-note">
              The fundamental goal of machine learning is to{' '}
              <strong className="gn-green">generalise beyond the training set</strong> to unseen{' '}
              <strong>test data</strong> (kept strictly hidden during training).
            </p>
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">No Free Lunch</span>
                <div>
                  <strong>Data alone is not enough.</strong> Wolpert&rsquo;s theorem proves no learner
                  beats random guessing across <em>all</em> mathematically possible functions.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Why ML works</span>
                <div>
                  Real-world functions are not uniform noise — reasonable assumptions hold (similar
                  inputs share similar outputs, limited dependencies, or limited complexity).
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-red">Decomposition</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-red">
              <MathFormula tex="\text{Generalisation error} \;=\; \text{Bias} \;+\; \text{Variance}" display />
            </div>

            <div className="gn-formula-group">
              <div className="gn-formula-item">
                <strong className="gn-red">High Bias ↔ Underfitting</strong>
                <span className="gn-note">
                  Tendency to <strong>consistently learn the same wrong thing</strong> due to overly
                  simple model assumptions (e.g., fitting a straight line to curved data, or a hyperplane
                  to a curved boundary). Poor on <em>both</em> train and test sets.
                </span>
              </div>
              <div className="gn-formula-item">
                <strong className="gn-red">High Variance ↔ Overfitting</strong>
                <span className="gn-note">
                  Tendency to <strong>learn random noise regardless of true signal</strong> (e.g.,
                  high-degree polynomials or decision trees). Changes wildly across training sets; great
                  on train, poor on test.
                </span>
              </div>
            </div>

            <p className="gn-note">
              <strong>Takeaway:</strong> More powerful learners (higher capacity) are{' '}
              <em>not</em> necessarily better than simpler ones — we must balance bias against variance.
            </p>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-blue">Repeated samples</div>
          <div className="gn-body">
            <p className="gn-note">
              Draw 5 separate 14-point datasets from the same noisy quadratic. Click individual samples (
              <strong>S1–S5</strong>) or overlay <strong>All 5 + Average</strong> to see why averaging
              high-variance models recovers the curve while averaging high-bias models changes nothing:
            </p>
            <BiasVarianceEnsembleLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          5.2 · LEARNING CURVES
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">2. Learning Curves (Diagnosing Your Model)</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label">How to build</div>
          <div className="gn-body">
            <p className="gn-note">
              When predictions are poor, should you <strong>add features</strong>,{' '}
              <strong>simplify the model</strong>, or <strong>pay to collect more data</strong>? Split
              your data into train and held-out test sets (e.g., 50% / 50%), train on increasing
              fractions (10%, 20%, …, 100%), and plot{' '}
              <span className="gn-blue">Train Error (MSE)</span> and{' '}
              <span className="gn-red">Test Error (MSE)</span> vs. training size:
            </p>

            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">High Bias</span>
                <div>
                  Curves meet early and <strong>plateau HIGH together</strong> (small gap).{' '}
                  <strong className="gn-red">More data is NOT useful</strong> → add features / basis
                  expansion / narrower kernel.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Good Fit</span>
                <div>
                  Curves meet early and <strong>plateau LOW together</strong> → fits data and generalises
                  well.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">High Variance</span>
                <div>
                  Train starts near 0 and rises; Test stays much higher with a{' '}
                  <strong>persistent gap</strong>.{' '}
                  <strong className="gn-green">More data WOULD help</strong> (curves meet as{' '}
                  <MathFormula tex="N\to\infty" />), or simplify / regularise.
                </div>
              </div>
            </div>

            <LearningCurveDiagnosticLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          5.2.1 & 5.2.2 · HOW OVERFITTING OCCURS & HOW TO COMBAT IT
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">3. How Overfitting Happens &amp; How to Combat It</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-red">Fitting noise</div>
          <div className="gn-body">
            <p className="gn-note">
              Overfitting strikes whenever parameter count rivals or exceeds data size — e.g.,{' '}
              <MathFormula tex="D = 100" /> inputs with degree-10 polynomial expansion gives{' '}
              <span className="gn-red">
                <MathFormula tex="\approx 10^{20}" /> parameters
              </span>
              . As von Neumann quipped (recounted by Fermi):{' '}
              <em>
                &ldquo;With four parameters I can fit an elephant, and with five I can make him wiggle
                his trunk.&rdquo;
              </em>
            </p>
            <p className="gn-note">
              Slide <strong>Features k</strong> below to reproduce <strong>Example 5.4</strong>: only{' '}
              <span className="gn-blue">feature 1</span> affects <MathFormula tex="y_i" />, yet adding
              pure-noise features drives <span className="gn-blue">Train MSE → 0</span> while blowing up{' '}
              <span className="gn-red">Test MSE</span> and corrupting the learned weights:
            </p>
            <FittingNoiseLab />
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-green">Combating variance</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Regularisation</span>
                <div>
                  Add a penalty term to the loss function to penalise complex models and favour smaller
                  weights with less room to overfit (<strong>Chapter 6</strong>).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Cross-validation</span>
                <div>
                  Select optimal hyperparameters (such as regularisation strength or kernel width)
                  reliably without peeking at the test set (<strong>Chapter 7</strong>).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">Significance tests</span>
                <div>
                  Statistical tests (e.g., chi-square) to check whether adding extra structure genuinely
                  changes predictions (mentioned, not covered in depth in this course).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">Watch out!</span>
                <div className="gn-red">
                  Pushing too hard to eliminate overfitting (high variance) can tip the model into{' '}
                  <strong>high bias (underfitting)</strong>.
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ── Expandable Exam Self-Check ── */}
      <details className="gn-details">
        <summary>Quick self-check ({CH5_QUIZ.length} exam questions)</summary>
        <div className="gn-details-body">
          <QuizSection questions={CH5_QUIZ} />
        </div>
      </details>
    </article>
  );
}
