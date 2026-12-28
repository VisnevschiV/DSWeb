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
          <div className="gn-label gn-label-green">The real goal</div>
          <div className="gn-body">
            <p className="gn-note">
              Anyone can memorise the training set (just like memorising past exam answers word-for-word).
              The real goal is <strong className="gn-green">generalisation</strong>: doing well on{' '}
              <strong>brand-new test data</strong> that your model never saw while training.
            </p>
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">No Free Lunch</span>
                <div>
                  <strong>Data alone isn&rsquo;t magic.</strong> If the world were pure random chaos, no
                  algorithm could beat a coin flip on unseen points (Wolpert&rsquo;s &ldquo;No Free Lunch&rdquo;
                  theorem).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Why ML works anyway</span>
                <div>
                  Real-world data has patterns — similar inputs tend to have similar outputs, and models
                  succeed because we build sensible assumptions into them.
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-red">2 ways to fail</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-red">
              <MathFormula tex="\text{Generalisation error} \;=\; \text{Bias} \;+\; \text{Variance}" display />
            </div>

            <div className="gn-formula-group">
              <div className="gn-formula-item">
                <strong className="gn-red">High Bias = Underfitting (Too simple)</strong>
                <span className="gn-note">
                  Your model is too stiff to capture the real shape — like forcing a straight line onto a
                  curved road. It gets the <strong>same thing wrong every time</strong>, scoring badly on{' '}
                  <em>both</em> train and test data.
                </span>
              </div>
              <div className="gn-formula-item">
                <strong className="gn-red">High Variance = Overfitting (Memorising noise)</strong>
                <span className="gn-note">
                  Your model is so flexible (e.g. a degree-10 curve) that it chases random glitches in your
                  training set. Give it a slightly different sample and the curve swings wildly. Great on
                  train, terrible on test!
                </span>
              </div>
            </div>

            <p className="gn-note">
              <strong>Bottom line:</strong> a fancier, more complex model is <em>not</em> automatically
              better. You want the sweet spot right between too stiff (bias) and too wiggly (variance).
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
      <h2 className="gn-section-heading">2. Learning Curves: 3-Second Visual Diagnosis</h2>

      {/* 3-panel mini visual X-ray */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '0.65rem', marginBottom: '0.85rem' }}>
        <div style={{ border: '1px solid var(--gn-rule)', borderRadius: 9, padding: '0.5rem 0.65rem', background: 'var(--surface)' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--gn-red)', marginBottom: '0.25rem' }}>
            High Bias (Underfit)
          </div>
          <svg viewBox="0 0 180 90" style={{ width: '100%', height: 'auto', display: 'block' }}>
            <rect width="180" height="90" rx="6" fill="var(--bg-subtle)" />
            <path d="M 15 18 Q 45 30 165 32" fill="none" stroke="#dc2626" strokeWidth="2.4" />
            <path d="M 15 48 Q 45 36 165 36" fill="none" stroke="#2563eb" strokeWidth="2.4" />
            <text x="90" y="78" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#dc2626">
              Both stuck HIGH → more data useless!
            </text>
          </svg>
        </div>

        <div style={{ border: '1px solid var(--gn-rule)', borderRadius: 9, padding: '0.5rem 0.65rem', background: 'var(--surface)' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--gn-green)', marginBottom: '0.25rem' }}>
            Good Fit
          </div>
          <svg viewBox="0 0 180 90" style={{ width: '100%', height: 'auto', display: 'block' }}>
            <rect width="180" height="90" rx="6" fill="var(--bg-subtle)" />
            <path d="M 15 20 Q 55 58 165 62" fill="none" stroke="#dc2626" strokeWidth="2.4" />
            <path d="M 15 72 Q 55 66 165 65" fill="none" stroke="#2563eb" strokeWidth="2.4" />
            <text x="90" y="84" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#16a34a">
              Both meet LOW → great model!
            </text>
          </svg>
        </div>

        <div style={{ border: '1px solid var(--gn-rule)', borderRadius: 9, padding: '0.5rem 0.65rem', background: 'var(--surface)' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--gn-red)', marginBottom: '0.25rem' }}>
            High Variance (Overfit)
          </div>
          <svg viewBox="0 0 180 90" style={{ width: '100%', height: 'auto', display: 'block' }}>
            <rect width="180" height="90" rx="6" fill="var(--bg-subtle)" />
            <path d="M 15 16 Q 75 26 165 38" fill="none" stroke="#dc2626" strokeWidth="2.4" />
            <path d="M 15 74 Q 75 70 165 66" fill="none" stroke="#2563eb" strokeWidth="2.4" />
            <text x="90" y="84" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#16a34a">
              Big gap → more data / regularise helps!
            </text>
          </svg>
        </div>
      </div>

      <div style={{ overflowX: 'auto', marginBottom: '0.9rem' }}>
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
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.48rem 0.55rem' }}>Diagnosis</th>
              <th style={{ padding: '0.48rem 0.55rem' }}>Train error (Blue)</th>
              <th style={{ padding: '0.48rem 0.55rem' }}>Test error (Red)</th>
              <th style={{ padding: '0.48rem 0.55rem' }}>More data helps?</th>
              <th style={{ padding: '0.48rem 0.55rem' }}>What to do on the exam</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.48rem 0.55rem', fontWeight: 700 }} className="gn-red">High Bias (Underfitting)</td>
              <td style={{ padding: '0.48rem 0.55rem' }}>HIGH</td>
              <td style={{ padding: '0.48rem 0.55rem' }}>HIGH (tiny gap)</td>
              <td style={{ padding: '0.48rem 0.55rem', fontWeight: 700 }} className="gn-red">NO!</td>
              <td style={{ padding: '0.48rem 0.55rem' }}>Make model richer: add features, polynomial/RBF expansion, or lower <MathFormula tex="\lambda" />.</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.48rem 0.55rem', fontWeight: 700 }} className="gn-green">Good Fit</td>
              <td style={{ padding: '0.48rem 0.55rem' }}>LOW</td>
              <td style={{ padding: '0.48rem 0.55rem' }}>LOW (meet early)</td>
              <td style={{ padding: '0.48rem 0.55rem' }}>Slightly</td>
              <td style={{ padding: '0.48rem 0.55rem' }}>Keep it! Model generalises cleanly.</td>
            </tr>
            <tr>
              <td style={{ padding: '0.48rem 0.55rem', fontWeight: 700 }} className="gn-red">High Variance (Overfitting)</td>
              <td style={{ padding: '0.48rem 0.55rem' }}>VERY LOW (~0)</td>
              <td style={{ padding: '0.48rem 0.55rem' }}>HIGH (wide gap)</td>
              <td style={{ padding: '0.48rem 0.55rem', fontWeight: 700 }} className="gn-green">YES!</td>
              <td style={{ padding: '0.48rem 0.55rem' }}>Collect more data, add Ridge/LASSO (<MathFormula tex="\lambda" />), drop noisy features, or lower degree/<MathFormula tex="\gamma" />.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label">Try it live</div>
          <div className="gn-body">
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
          <div className="gn-label gn-label-green">How to fix overfitting</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">1. Regularisation</span>
                <div>
                  Put a &ldquo;tax&rdquo; on huge weights so the model can&rsquo;t chase random noise (
                  <strong>Chapter 6</strong>).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">2. Cross-validation</span>
                <div>
                  Pick the right model complexity (degree, <MathFormula tex="\lambda" />, <MathFormula tex="\gamma" />)
                  using a held-out validation slice instead of guessing (<strong>Chapter 7</strong>).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">3. Significance tests</span>
                <div>
                  Check statistically whether adding an extra feature actually helps (briefly mentioned in
                  class, not tested deeply).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">Don’t over-correct!</span>
                <div className="gn-red">
                  If you simplify or penalise <em>too</em> hard, you flip straight into{' '}
                  <strong>underfitting (high bias)</strong>.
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
