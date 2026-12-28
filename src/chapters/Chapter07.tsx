import { QuizSection, type QuizQuestion } from '../components/ExamTools';
import { MathFormula } from '../components/Math';
import {
  GridSearchHeatmapLab,
  KFoldAnimatorLab,
  ValidationUCurveLab,
} from '../components/ch7/ValidationLabs';

const CH7_QUIZ: QuizQuestion[] = [
  {
    id: 'c7-q1',
    question:
      'Why can’t we pick the Ridge/LASSO hyperparameter λ by choosing the value with the lowest training error, or by tuning it directly on the test set?',
    options: [
      'Training error always picks the smallest λ (overfitting), and tuning on the test set leaks unseen data so it can no longer measure true generalisation',
      'Training error is always higher than validation error',
      'The test set is always empty during training',
      'Training error is U-shaped while validation error decreases monotonically',
    ],
    correctIndex: 0,
    explanation:
      'Minimising training error always prefers less regularisation (e.g., λ = 10⁻⁵ → overfitting). We use a separate validation set to choose λ while keeping the test set untouched for final evaluation.',
  },
  {
    id: 'c7-q2',
    question:
      'After choosing the best hyperparameter λ* that minimises validation error on an 80% / 20% train/validation split, what is the final step before testing?',
    options: [
      'Throw away the 20% validation data permanently',
      'Retrain the model on Training + Validation combined (100%) using the chosen λ*',
      'Set λ* = 0 and retrain',
      'Train the final model on the test set',
    ],
    correctIndex: 1,
    explanation:
      'Once λ* is locked in, combining training + validation gives the final model 100% of the available non-test data to learn better weights w.',
  },
  {
    id: 'c7-q3',
    question:
      'On a plot of Training Error and Validation Error vs. log₁₀(λ), what do the LEFT end (tiny λ) and RIGHT end (huge λ) of the U-shaped validation curve correspond to?',
    options: [
      'Left = underfitting; Right = overfitting',
      'Left = overfitting (low train error, high val error); Right = underfitting (high train error AND high val error)',
      'Both ends are overfitting',
      'Left is always the optimal choice',
    ],
    correctIndex: 1,
    explanation:
      'Tiny λ allows wild weights (low train error, high validation error = overfitting). Huge λ crushes weights toward 0 (high train AND high validation error = underfitting). Pick λ* at the bottom of the U.',
  },
  {
    id: 'c7-q4',
    question: 'What is LOOCV (Leave-One-Out Cross-Validation), and how many model trainings does it run for one hyperparameter setting on N data points?',
    options: [
      'K-Fold CV with K = 1; runs 1 time',
      'K-Fold CV with K = N (each run trains on N − 1 points and validates on 1 point); runs N times and averages the N errors',
      'Dropping one random feature per run; runs D times',
      'Keeping 50% of data for validation; runs 2 times',
    ],
    correctIndex: 1,
    explanation:
      'LOOCV is the extreme case K = N of K-Fold CV. It uses almost all data (N − 1) in every fold, at the cost of training N separate models per hyperparameter value.',
  },
  {
    id: 'c7-q5',
    question:
      'You tune 3 hyperparameters using Grid Search, each with 4 candidate values, using 5-fold cross-validation. How many total model trainings are required?',
    options: [
      '4 + 4 + 4 + 5 = 17',
      '4 × 3 × 5 = 60',
      '4³ × 5 = 320',
      '5³ × 4 = 500',
    ],
    correctIndex: 2,
    explanation:
      'Grid Search tests every combination in D₁ × D₂ × D₃ (4 × 4 × 4 = 64 combinations), and each combination runs 5-fold CV → 64 × 5 = 320 trainings.',
  },
];

export function Chapter07() {
  return (
    <article className="gn-sheet">
      {/* ── Prominent Blue Title & Quiet Color Key ── */}
      <header className="gn-header">
        <h1 className="gn-title">Validation &amp; Cross-Validation</h1>
        <div className="gn-legend" aria-label="Color legend">
          <span className="gn-legend-item gn-blue">
            <span className="gn-swatch-dot" />
            Training set &amp; training error
          </span>
          <span className="gn-legend-item gn-green">
            <span className="gn-swatch-line" />
            Validation curve, best <MathFormula tex="\lambda^*" /> &amp; CV average
          </span>
          <span className="gn-legend-item gn-red">
            <span className="gn-swatch-gap" />
            Active validation fold &amp; over-/underfitting regions
          </span>
        </div>
      </header>

      {/* ── 3-Second Visual Scan: Train / Validation / Test Bar + Comparison Tables ── */}
      <div style={{ border: '1px solid var(--gn-rule)', borderRadius: 10, padding: '0.65rem 0.8rem', background: 'var(--surface)', marginBottom: '0.85rem' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
          How your dataset is sliced (Never touch the red vault until the very end!)
        </div>
        <svg viewBox="0 0 540 48" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect x="0" y="4" width="324" height="36" rx="6" fill="rgba(37,99,235,0.18)" stroke="#2563eb" strokeWidth="1.6" />
          <text x="162" y="26" textAnchor="middle" fontSize="12" fontWeight="700" fill="#2563eb">TRAIN (60–70%) → learns weights w</text>
          <rect x="330" y="4" width="110" height="36" rx="6" fill="rgba(22,163,74,0.18)" stroke="#16a34a" strokeWidth="1.6" />
          <text x="385" y="26" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#16a34a">VAL → picks λ, γ</text>
          <rect x="446" y="4" width="94" height="36" rx="6" fill="rgba(220,38,38,0.16)" stroke="#dc2626" strokeWidth="1.6" />
          <text x="493" y="26" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#dc2626">TEST (1× ONLY!)</text>
        </svg>
      </div>

      <div style={{ overflowX: 'auto', marginBottom: '1rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', lineHeight: 1.48, background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.45rem 0.55rem' }}>Validation method</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>How it works</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Pros &amp; Cons</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Runs per setting</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Exam note</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-blue">Single 80/20 split</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Train on 80%, score on 20%</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>+ Fast<br />− Noisy on small data, wastes 20%</td>
              <td style={{ padding: '0.45rem 0.55rem' }}><strong>1</strong></td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Always <strong>retrain on 100%</strong> after picking <MathFormula tex="\lambda^*" />!</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">K-Fold CV (K = 5 or 10)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Rotate which 1/K slice is Val, then average all K scores</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>+ Reliable, uses every point<br />− K× slower</td>
              <td style={{ padding: '0.45rem 0.55rem' }}><strong>K</strong></td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>CV score = <strong>average of K fold errors</strong>!</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-red">LOOCV (K = N)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Train on N−1 points, check on 1 point, repeat N times</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>+ Uses max training data<br />− Very slow (N trainings!)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}><strong>N</strong></td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Just K-Fold with <MathFormula tex="K = N" />.</td>
            </tr>
            <tr>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }}>Grid Search + K-Fold</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Test every combo of 2+ settings (e.g. C × γ)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>+ Finds best pair<br />− Explodes exponentially with # knobs!</td>
              <td style={{ padding: '0.45rem 0.55rem' }}><strong>(|D₁|×|D₂|×…) × K</strong></td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>e.g. 4 C × 3 γ × 5 folds = <strong>60 fits</strong>!</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          1. THE PROBLEM: CHOOSING HYPERPARAMETERS
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">1. The Problem: How Do We Pick Hyperparameters?</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Params vs. hyperparams</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Parameters w</span>
                <div>
                  Learned automatically from training data (e.g., via normal equations or coordinate
                  descent).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Hyperparameters</span>
                <div>
                  Must be chosen <strong>before</strong> training: penalty{' '}
                  <MathFormula tex="\lambda" /> (Ridge / LASSO), kernel width{' '}
                  <MathFormula tex="\gamma" /> (RBF), polynomial degree <MathFormula tex="d" />.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">Why not train/test?</span>
                <div>
                  • Picking by <strong>training error</strong> always chooses the most complex model (
                  <span className="gn-red">overfits</span>!).
                  <br />• Picking by <strong>test error</strong> leaks the test set — you can no longer
                  measure true unseen performance!
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          2. VALIDATION SPLIT & U-SHAPED VALIDATION CURVE
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">2. Validation Split &amp; U-Shaped Validation Curve</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">4-step recipe</div>
          <div className="gn-body">
            <p className="gn-note">
              Keep the <strong>test set</strong> completely separate. Divide the remaining data into{' '}
              <span className="gn-blue">Training (typically 80%)</span> and{' '}
              <span className="gn-green">Validation (typically 20%)</span>:
            </p>
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">Step 1 · Train</span>
                <div>
                  For each candidate <MathFormula tex="\lambda" />, fit <MathFormula tex="\mathbf{w}" />{' '}
                  on the <span className="gn-blue">training set</span> only.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">Step 2 · Validate</span>
                <div>
                  Measure prediction error on the held-out <span className="gn-green">validation set</span>.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Step 3 · Pick λ*</span>
                <div>
                  Choose <MathFormula tex="\lambda^*" /> at the{' '}
                  <strong className="gn-green">bottom of the U-shaped validation curve</strong> (lowest
                  validation error).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Step 4 · Retrain</span>
                <div>
                  Train the final model on <strong>Training + Validation combined (100%)</strong> using{' '}
                  <MathFormula tex="\lambda^*" />, then evaluate once on the untouched test set.
                </div>
              </div>
            </div>

            <ValidationUCurveLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          3. K-FOLD CROSS-VALIDATION & LOOCV
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">3. <MathFormula tex="K" />-Fold Cross-Validation &amp; LOOCV</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-red">When data is scarce</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-green">
              <MathFormula
                tex="\text{CV}_K(\lambda) = \frac{1}{K}\sum_{j=1}^{K} E_{\text{val}}^{(j)}(\lambda)"
                display
              />
            </div>
            <p className="gn-note">
              On small datasets, a single 80/20 split wastes 20% of training data and gives a noisy
              validation score. Instead, divide the non-test data into <MathFormula tex="K" /> equal{' '}
              <strong>folds</strong>:
            </p>
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Each run (1…K)</span>
                <div>
                  Train on <MathFormula tex="K - 1" /> folds and validate on the remaining{' '}
                  <span className="gn-red">1 fold</span>. Average the <MathFormula tex="K" /> validation
                  errors.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Common K</span>
                <div>
                  Typically <MathFormula tex="K = 5" /> or <MathFormula tex="K = 10" />.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">LOOCV (K = N)</span>
                <div>
                  <strong>Leave-One-Out Cross-Validation:</strong> set <MathFormula tex="K = N" /> (each
                  run trains on <MathFormula tex="N - 1" /> points and validates on 1 point — maximally
                  data-efficient, but trains <MathFormula tex="N" /> models per hyperparameter!).
                </div>
              </div>
            </div>

            <KFoldAnimatorLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          4. MULTIPLE HYPERPARAMETERS: GRID SEARCH
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">4. Tuning Multiple Settings at Once: Grid Search</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Try every combo</div>
          <div className="gn-body">
            <div className="gn-math-lg gn-blue">
              <MathFormula
                tex="\text{Test every pair/combo in } D_1 \times D_2 \times \cdots \times D_k"
                display
              />
            </div>
            <p className="gn-note">
              Need to pick 2 or more settings at the same time (like RBF width <MathFormula tex="\gamma" />{' '}
              <strong>and</strong> Ridge tax <MathFormula tex="\lambda" />)? Write down a small list of
              candidate values for each, build a grid of every combination, run Cross-Validation on every
              box in the grid, and pick the winning box! (Just watch out: the total number of runs multiplies
              fast!)
            </p>
            <GridSearchHeatmapLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ── Expandable Exam Self-Check ── */}
      <details className="gn-details">
        <summary>Quick self-check ({CH7_QUIZ.length} exam questions)</summary>
        <div className="gn-details-body">
          <QuizSection questions={CH7_QUIZ} />
        </div>
      </details>
    </article>
  );
}
