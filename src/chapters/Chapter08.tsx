import { QuizSection, type QuizQuestion } from '../components/ExamTools';
import { MathFormula } from '../components/Math';
import {
  CorrVsMutualInfoLab,
  ForwardStepwiseAnimatorLab,
  MutualInfoCalculatorLab,
} from '../components/ch8/FeatureSelectionLabs';

const CH8_QUIZ: QuizQuestion[] = [
  {
    id: 'c8-q1',
    question:
      'Can a feature that is individually relevant to predicting y still be redundant and safe to drop?',
    options: [
      'No — every relevant feature must always be kept',
      'Yes — if another selected relevant feature is strongly correlated with it, it carries no extra information',
      'Only if its Pearson correlation with y is 0',
      'Only in LASSO, never in wrapper methods',
    ],
    correctIndex: 1,
    explanation:
      'Slide 1 premise: a relevant feature may become redundant in the presence of another strongly correlated relevant feature; removing redundant or irrelevant features reduces overfitting and speeds up training without losing information.',
  },
  {
    id: 'c8-q2',
    question: 'Which pairing correctly matches the three feature selection families to their examples?',
    options: [
      'Wrapper = LASSO; Filter = Forward Stepwise; Embedded = Mutual Information',
      'Wrapper = Forward Stepwise Selection; Filter = Mutual Information & Pearson Correlation; Embedded = LASSO & Elastic Net',
      'Wrapper = Pearson Correlation; Filter = Elastic Net; Embedded = Grid Search',
      'All three families train a separate model for every feature subset',
    ],
    correctIndex: 1,
    explanation:
      'Wrappers train a model per subset (Forward Stepwise); Filters use fast model-free proxy scores (Mutual Information, Pearson correlation); Embedded methods select features while fitting the model (LASSO, Elastic Net).',
  },
  {
    id: 'c8-q3',
    question:
      'With n candidate features, how many models do exhaustive subset search vs. general Forward Stepwise Selection train, and what is special about linear regression?',
    options: [
      'Exhaustive: O(n²); Forward Stepwise: 2ⁿ',
      'Exhaustive: 2ⁿ subsets; Forward Stepwise: O(n²) models (n(n+1)/2) — and for linear regression it has the same complexity as building ONE model (Efroymson 1960)',
      'Both train exactly n models',
      'Forward Stepwise trains O(log n) models',
    ],
    correctIndex: 1,
    explanation:
      'At step i, Forward Stepwise tests n − i + 1 candidates, summing to n(n+1)/2 = O(n²). For linear regression, incremental updates make it cost the same as fitting one single model.',
  },
  {
    id: 'c8-q4',
    question:
      'How do we compute empirical Mutual Information I(X, Y) from a training set when X and Y are continuous variables?',
    options: [
      'We cannot use Mutual Information on continuous variables',
      'First discretise (bin) their domains, estimate p(x), p(y), p(x,y) as sample fractions, rank features by I(X,Y), and choose the cut-off via cross-validation',
      'Replace log with covariance directly',
      'Standardise X and take I(X,Y) = corr(X,Y)',
    ],
    correctIndex: 1,
    explanation:
      'Slide 5: probabilities are estimated empirically as fractions of samples; continuous domains are discretised first, and the top-k cut-off is picked with cross-validation.',
  },
  {
    id: 'c8-q5',
    question: 'Which statement about independence and Pearson correlation corr(X, Y) is TRUE?',
    options: [
      'corr(X, Y) = 0 guarantees that X and Y are independent',
      'Independent variables always have corr(X, Y) = 0, but corr(X, Y) = 0 does NOT imply independence (e.g., an X-shape or parabola)',
      'corr(X, Y) can be larger than +1 when variance is large',
      'Mutual Information is also 0 for an X-shaped dependency',
    ],
    correctIndex: 1,
    explanation:
      'Pearson correlation only measures linear trends — symmetric non-linear patterns like an X-shape give corr = 0 even though Y strongly depends on X. Mutual Information I(X, Y) detects both linear and non-linear dependence.',
  },
];

export function Chapter08() {
  return (
    <article className="gn-sheet">
      {/* ── Prominent Blue Title & Quiet Color Key ── */}
      <header className="gn-header">
        <h1 className="gn-title">Feature Selection</h1>
        <div className="gn-legend" aria-label="Color legend">
          <span className="gn-legend-item gn-blue">
            <span className="gn-swatch-dot" />
            Relevant features, training counts &amp; linear correlation
          </span>
          <span className="gn-legend-item gn-green">
            <span className="gn-swatch-line" />
            Selected subset, lowest validation error &amp; high Mutual Information
          </span>
          <span className="gn-legend-item gn-red">
            <span className="gn-swatch-gap" />
            Irrelevant / redundant features, <MathFormula tex="2^n" /> blow-up &amp; zero-correlation trap
          </span>
        </div>
      </header>

      {/* ── 3-Second Visual Scan: Pearson Correlation vs. Mutual Information ── */}
      <div style={{ overflowX: 'auto', marginBottom: '1rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', lineHeight: 1.48, background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.45rem 0.55rem' }}>Filter score</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>What pattern it catches</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Range</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>On U-shape / X-shape</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Exam trap</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-blue">Pearson Correlation</td>
              <td style={{ padding: '0.45rem 0.55rem' }}><strong>Straight-line trends ONLY</strong></td>
              <td style={{ padding: '0.45rem 0.55rem' }}><MathFormula tex="[-1, +1]" /></td>
              <td style={{ padding: '0.45rem 0.55rem' }} className="gn-red"><strong>0 (fooled!)</strong></td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}><strong>corr = 0 does NOT mean independent!</strong></td>
            </tr>
            <tr>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">Mutual Information <MathFormula tex="I(X,Y)" /></td>
              <td style={{ padding: '0.45rem 0.55rem' }}><strong>ANY dependency</strong> (straight OR curved!)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}><MathFormula tex="\ge 0" /></td>
              <td style={{ padding: '0.45rem 0.55rem' }} className="gn-green"><strong>&gt; 0 (catches it!)</strong></td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Bin continuous columns first; I = 0 ⇔ truly independent!</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          1. THE PROBLEM, PREMISE & WHY WE NEED IT
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">1. Goal, Premise &amp; Why Feature Selection?</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Goal &amp; premise</div>
          <div className="gn-body">
            <p className="gn-note">
              <strong>Goal:</strong> Given <MathFormula tex="n" /> candidate features, keep only the
              subset relevant to the model we want to learn.
            </p>
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">Irrelevant / redundant</span>
                <div>
                  Real data contains pure-noise features <em>and</em>{' '}
                  <strong>strongly correlated redundant features</strong> (relevant alone, yet useless
                  once their twin is already included). Removing them incurs no loss of information.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">4 key benefits</span>
                <div>
                  1) Better generalisation (less overfitting) · 2) Avoids the curse of dimensionality ·
                  3) Shorter training times · 4) Simpler, more interpretable models.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">Why not try all?</span>
                <div>
                  Exhaustive subset search must check <strong className="gn-red"><MathFormula tex="2^n" /></strong>{' '}
                  subsets — completely infeasible even for moderate <MathFormula tex="n" />!
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label">3 method families</div>
          <div className="gn-body">
            <p className="gn-note">
              Every feature selection method combines <strong>(1) a subset search technique</strong> and{' '}
              <strong>(2) an evaluation measure</strong> — they fall into three families:
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '0.86rem',
                  background: 'var(--surface)',
                  border: '1px solid var(--gn-rule)',
                }}
              >
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)', color: 'var(--text-muted)' }}>
                    <th style={{ textAlign: 'left', padding: '0.45rem 0.6rem' }}>Family</th>
                    <th style={{ textAlign: 'left', padding: '0.45rem 0.6rem' }}>How it scores</th>
                    <th style={{ textAlign: 'left', padding: '0.45rem 0.6rem' }}>Examples</th>
                    <th style={{ textAlign: 'left', padding: '0.45rem 0.6rem' }}>Tradeoff</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.45rem 0.6rem', fontWeight: 700 }} className="gn-green">
                      1. Wrapper
                    </td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>
                      Trains a new model per subset; scores on hold-out validation set.
                    </td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>Forward stepwise selection</td>
                    <td style={{ padding: '0.45rem 0.6rem', color: 'var(--text-secondary)' }}>
                      Expensive, yet usually best performing for that model.
                    </td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.45rem 0.6rem', fontWeight: 700 }} className="gn-blue">
                      2. Filter
                    </td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>
                      Fast statistical proxy score instead of training a model.
                    </td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>Mutual information, Pearson corr</td>
                    <td style={{ padding: '0.45rem 0.6rem', color: 'var(--text-secondary)' }}>
                      Fast &amp; exposes feature relationships, but not tuned to one model type.
                    </td>
                  </tr>
                  <tr>
                    <td style={{ padding: '0.45rem 0.6rem', fontWeight: 700 }} className="gn-red">
                      3. Embedded
                    </td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>
                      Selects features <em>while</em> training the model.
                    </td>
                    <td style={{ padding: '0.45rem 0.6rem' }}>
                      LASSO (<MathFormula tex="\ell_1" />), Elastic Net (<MathFormula tex="\ell_1+\ell_2" />)
                    </td>
                    <td style={{ padding: '0.45rem 0.6rem', color: 'var(--text-secondary)' }}>
                      Built directly into optimisation (exact zero weights).
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          2. WRAPPER METHOD: FORWARD STEPWISE SELECTION
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">2. Wrapper: Forward Stepwise Selection</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">Greedy recipe</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Q₁</span>
                <div>
                  Try all <MathFormula tex="n" /> single-feature models → keep best feature{' '}
                  <MathFormula tex="f_1" />.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Qᵢ (step i)</span>
                <div>
                  Keeping <MathFormula tex="f_1, \dots, f_{i-1}" />, test adding each of the{' '}
                  <MathFormula tex="n - i + 1" /> remaining features → pick best <MathFormula tex="f_i" />.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Cost</span>
                <div>
                  Total models trained:{' '}
                  <strong className="gn-green">
                    <MathFormula tex="\sum_{i=1}^{n}(n-i+1) = \frac{n(n+1)}{2} = O(n^2)" />
                  </strong>{' '}
                  instead of <span className="gn-red"><MathFormula tex="2^n" /></span> — and for{' '}
                  <strong>linear regression</strong>, Efroymson (1960) achieves the{' '}
                  <strong>same complexity as building ONE model</strong>!
                </div>
              </div>
            </div>
            <ForwardStepwiseAnimatorLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          3. FILTER METHODS: MUTUAL INFORMATION & CORRELATION
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">3. Filters: Mutual Information vs. Pearson Correlation</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">Mutual Information</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-green">
              <MathFormula
                tex="I(X, Y) = \sum_{x}\sum_{y} p(X=x, Y=y)\cdot\log\frac{p(X=x, Y=y)}{p(X=x)\cdot p(Y=y)}"
                display
              />
            </div>
            <p className="gn-note">
              <strong>Plain English:</strong> <MathFormula tex="I(X, Y)" /> asks &ldquo;how much less
              surprised am I about <MathFormula tex="Y" /> once you tell me <MathFormula tex="X" />?&rdquo;
              If <MathFormula tex="X" /> and <MathFormula tex="Y" /> have nothing to do with each other,{' '}
              <MathFormula tex="p(x,y) = p(x)p(y) \Rightarrow \log(1) = 0 \Rightarrow I(X,Y) = 0" />. You
              score every column, sort them from best to worst, and pick how many top columns to keep with
              cross-validation. (If a column is continuous numbers, bucket it into bins first!)
            </p>
            <MutualInfoCalculatorLab />
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-blue">Cov vs. Corr</div>
          <div className="gn-body gn-math-lg">
            <div className="gn-blue">
              <MathFormula
                tex="\operatorname{cov}(X, Y) = \mathbb{E}\big[(X - \mathbb{E}[X])(Y - \mathbb{E}[Y])\big]"
                display
              />
              <MathFormula
                tex="\operatorname{corr}(X, Y) = \frac{\operatorname{cov}(X, Y)}{\sqrt{\operatorname{cov}(X, X)\cdot\operatorname{cov}(Y, Y)}} \in [-1, +1]"
                display
              />
            </div>
            <p className="gn-note">
              Pearson correlation rescales covariance into a clean <MathFormula tex="[-1, +1]" /> score
              (so units like metres vs. km don&rsquo;t matter) —{' '}
              <strong className="gn-red">but it ONLY sees straight-line trends!</strong>{' '}
              <strong>Independent ⇒ Correlation is 0, but Correlation = 0 does NOT mean independent!</strong>{' '}
              Click <strong>X-shape</strong> or <strong>U-shape</strong> below: Pearson gets completely fooled
              (0.00), while Mutual Information catches the real pattern immediately:
            </p>
            <CorrVsMutualInfoLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ── Expandable Exam Self-Check ── */}
      <details className="gn-details">
        <summary>Quick self-check ({CH8_QUIZ.length} exam questions)</summary>
        <div className="gn-details-body">
          <QuizSection questions={CH8_QUIZ} />
        </div>
      </details>
    </article>
  );
}
