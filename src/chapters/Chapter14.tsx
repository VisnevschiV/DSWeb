import type { CSSProperties } from 'react';
import { QuizSection, type QuizQuestion } from '../components/ExamTools';
import { MathFormula } from '../components/Math';
import {
  MulticlassConfusionMatrixLab,
  OvOVsOvRCalculatorLab,
  RocExamExercise1Lab,
  RocQuizAndImbalanceLab,
  TramRocStepByStepLab,
} from '../components/ch14/Ch14MetricsLabs';

const CH14_SECTIONS = [
  { id: 'ch14-multi', short: '1. OvO vs OvR' },
  { id: 'ch14-metrics', short: '2. Metrics & Thresholds' },
  { id: 'ch14-roc', short: '3. Tram → ROC & AUC' },
  { id: 'ch14-quizzes', short: '4. ROC Quizzes & PR' },
  { id: 'ch14-mcmat', short: '5. Multiclass Matrix' },
  { id: 'ch14-ex1', short: '6. Exam Exercise: ROC' },
  { id: 'ch14-quiz', short: '7. Quiz' },
] as const;

const CH14_QUIZ: QuizQuestion[] = [
  {
    id: 'c14-q1',
    question: 'You have C = 5 classes. How many binary classifiers do One-vs-One (OvO) and One-vs-Rest (OvR) train, and roughly what fraction of the training set does each OvO model see (Slides 1–2)?',
    options: [
      'OvO: 5 models (100% data); OvR: 10 models (2/5 data)',
      'OvO: C(C−1)/2 = 10 models (each sees ~2/5 of data); OvR: C = 5 models (each sees 100% of data)',
      'Both train 5 models on 100% of data',
      'OvO: 25 models; OvR: 1 model',
    ],
    correctIndex: 1,
    explanation:
      'Slides 1–2: OvO trains C(C−1)/2 = 5×4/2 = 10 pairwise models, each using ~2/C = 2/5 of the dataset. OvR trains C = 5 models on 100% of data (imbalanced 1 vs C−1).',
  },
  {
    id: 'c14-q2',
    question: 'If a Logistic Regression classifier is flagging too many legitimate comments as abuse (too many False Positives), how should you adjust the threshold (Slide 3)?',
    options: [
      'Lower the threshold from 0.5 to 0.1',
      'Raise the threshold from 0.5 toward 0.9 (predict positive only when 90% sure)',
      'Keep threshold at 0.5 — thresholds never change False Positives',
      'Delete all negative examples from the test set',
    ],
    correctIndex: 1,
    explanation:
      'Slide 3: Raising the threshold (e.g. 0.5 → 0.9) requires stronger confidence before flagging positive, cutting False Positives (at the cost of catching fewer True Positives).',
  },
  {
    id: 'c14-q3',
    question: 'Given TP = 30, FP = 10, FN = 20, TN = 40, what are TPR (Recall), FPR, and Precision (Slide 4)?',
    options: [
      'TPR = 30/40, FPR = 10/30, Precision = 30/50',
      'TPR = 30/(30+20) = 0.60, FPR = 10/(10+40) = 0.20, Precision = 30/(30+10) = 0.75',
      'TPR = 30/100, FPR = 10/100, Precision = 40/100',
      'TPR = 0.75, FPR = 0.25, Precision = 0.60',
    ],
    correctIndex: 1,
    explanation:
      'Actual positives = TP+FN = 50 ⇒ TPR = 30/50 = 0.60. Actual negatives = FP+TN = 50 ⇒ FPR = 10/50 = 0.20. Predicted positives = TP+FP = 40 ⇒ Precision = 30/40 = 0.75.',
  },
  {
    id: 'c14-q4',
    question: 'On ROC Quiz 1 (Slide 10), classifier C sits at (FPR = 0.5, TPR = 0.5) and classifier D sits at (FPR = 0.8, TPR = 0.2). What is true about C and D?',
    options: [
      'C is perfect and D is slightly better than random',
      'C is equivalent to random guessing (on the diagonal), while D is worse than random (and flipping D’s predictions gives (0.2, 0.8)!)',
      'D has higher AUC than A (0.2, 0.6)',
      'Both C and D have 100% accuracy',
    ],
    correctIndex: 1,
    explanation:
      'Any point on the diagonal TPR = FPR is random guessing. Below the diagonal (like D at 0.8, 0.2) is systematically backwards — inverting its predictions reflects it across the diagonal to (0.2, 0.8)!',
  },
  {
    id: 'c14-q5',
    question: 'Why is a Precision–Recall (PR) curve preferred over an ROC curve when studying a rare disease (many more healthy people than sick people, Slide 12)?',
    options: [
      'Because Precision uses True Negatives while FPR ignores them',
      'Because Precision = TP/(TP+FP) does NOT include True Negatives (TN), so it is not masked by a massive number of easy healthy negatives!',
      'Because ROC curves cannot be drawn when negatives outnumber positives',
      'Because PR curves always have AUC = 1.0',
    ],
    correctIndex: 1,
    explanation:
      'Slide 12: With 10,000 healthy people, 500 false alarms still give a tiny FPR = 5%, making ROC look great — whereas Precision ignores TN and immediately exposes the flood of false positives!',
  },
  {
    id: 'c14-q6',
    question: 'In a C × C multiclass confusion matrix (Slide 13), what does entry N_{i,j} count, and what does a good classifier look like?',
    options: [
      'N_{i,j} = items actually of class i predicted as j; good classifier has large off-diagonal entries',
      'N_{i,j} = items actually of class j (column) predicted as class i (row); good classifier has large diagonal entries and small off-diagonal entries',
      'N_{i,j} is always symmetric (N_{i,j} = N_{j,i})',
      'N_{i,j} only counts misclassified points',
    ],
    correctIndex: 1,
    explanation:
      'Slide 13: Rows = Predictions (i), Columns = Actual Labels (j). Diagonal entries N_{i,i} are correct classifications (want large!), off-diagonal entries are confusions (want small!).',
  },
];

const TBL: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: '0.84rem',
  lineHeight: 1.48,
  background: 'var(--surface)',
  border: '1px solid var(--gn-rule)',
};

const TH: CSSProperties = {
  textAlign: 'left',
  padding: '0.46rem 0.56rem',
  borderBottom: '2px solid var(--border-strong)',
  background: 'var(--bg-subtle)',
  fontWeight: 700,
  fontSize: '0.76rem',
  textTransform: 'uppercase',
  letterSpacing: '0.03em',
  color: 'var(--text-muted)',
};

const TD: CSSProperties = {
  padding: '0.46rem 0.56rem',
  borderBottom: '1px solid var(--gn-rule)',
  verticalAlign: 'top',
};

export function Chapter14() {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <article className="gn-sheet">
      <header className="gn-header" style={{ marginBottom: '0.9rem' }}>
        <h1 className="gn-title">Multiclass Classification &amp; Measuring Performance</h1>
        <p className="gn-note" style={{ marginTop: '0.25rem' }}>
          Quick-scan visual guide to Christoph Mayer&rsquo;s official Slides 1–13 (<code>14-multiclass-performance.pdf</code>).
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.32rem',
            marginTop: '0.6rem',
            padding: '0.4rem 0.6rem',
            borderRadius: 9,
            border: '1px solid var(--gn-rule)',
            background: 'var(--surface)',
          }}
        >
          <span style={{ fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-muted)', marginRight: '0.2rem' }}>
            JUMP TO:
          </span>
          {CH14_SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              className="gn-link-btn"
              style={{ fontSize: '0.73rem', padding: '0.16rem 0.42rem' }}
              onClick={() => scrollTo(s.id)}
            >
              {s.short}
            </button>
          ))}
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════
          1. MULTICLASS CLASSIFICATION: ONE-VS-ONE VS ONE-VS-REST (Slides 1–2)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch14-multi" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">1. Turning Binary Classifiers into Multiclass (<MathFormula tex="C > 2" />, Slides 1–2)</h2>

        <div style={{ overflowX: 'auto', marginBottom: '0.85rem' }}>
          <table style={TBL}>
            <thead>
              <tr>
                <th style={TH}>Strategy</th>
                <th style={TH}>How many models?</th>
                <th style={TH}>Data per model</th>
                <th style={TH}>How it predicts new <MathFormula tex="\mathbf{x}" /></th>
                <th style={TH}>Pros &amp; Cons (Slide 2)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...TD, fontWeight: 800 }} className="gn-blue">One-vs-One (OvO)</td>
                <td style={TD}><strong><MathFormula tex="\binom{C}{2} = \frac{C(C-1)}{2}" /></strong> (every pair)</td>
                <td style={TD}>Only ~<strong><MathFormula tex="\frac{2}{C}" /></strong> of dataset!</td>
                <td style={TD}><strong>Majority vote</strong> (break ties with score <MathFormula tex="\mathbf{w}\cdot\mathbf{x}+w_0" />)</td>
                <td style={TD}>+ &ldquo;Natural&rdquo; balanced pairs; fast per model<br />− Lots of models when <MathFormula tex="C" /> is large</td>
              </tr>
              <tr>
                <td style={{ ...TD, fontWeight: 800 }} className="gn-green">One-vs-Rest (OvR)</td>
                <td style={TD}>Only <strong><MathFormula tex="C" /></strong> models (1 class vs. all others)</td>
                <td style={TD}><strong>100%</strong> of dataset</td>
                <td style={TD}>Pick class with <strong>highest probability / score</strong></td>
                <td style={TD}>+ Fewer models; great for probabilistic models<br />− Imbalanced (<MathFormula tex="\#\text{neg} \gg \#\text{pos}" />), less &ldquo;natural&rdquo;</td>
              </tr>
            </tbody>
          </table>
        </div>

        <OvOVsOvRCalculatorLab />
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          2. CONFUSION MATRIX, THRESHOLDS & ALL 5 METRICS (Slides 3–4)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch14-metrics" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">2. Measuring Binary Performance: Thresholds &amp; All 5 Formulas (Slides 3–4)</h2>

        <div
          className="gn-readout"
          style={{
            fontFamily: 'inherit',
            borderLeft: '4px solid var(--amber)',
            padding: '0.72rem 0.9rem',
            lineHeight: 1.6,
            fontSize: '0.9rem',
            marginBottom: '0.85rem',
          }}
        >
          <strong style={{ color: 'var(--amber)' }}>Why not just count mistakes? (Slide 3)</strong>{' '}
          Not all mistakes cost the same! Missing cancer (FN) is far worse than a false alarm (FP); blocking an innocent comment (FP) is annoying.<br />
          • <strong>Logistic Regression:</strong> Raise threshold from <code>0.5 → 0.9</code> to demand 90% certainty (fewer FPs).<br />
          • <strong>Generative models:</strong> Change the ratio <MathFormula tex="p(y=1\mid\mathbf{x}) / p(y=0\mid\mathbf{x})" /> away from <code>1</code>.
        </div>

        {/* All 5 Slide 4 metrics in plain English + exact formulas */}
        <div style={{ overflowX: 'auto', marginBottom: '0.85rem' }}>
          <table style={TBL}>
            <thead>
              <tr>
                <th style={TH}>Metric (Slide 4)</th>
                <th style={TH}>Plain-English question it answers</th>
                <th style={TH}>Formula (Words &amp; Symbols)</th>
                <th style={TH}>Exam note</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...TD, fontWeight: 800 }} className="gn-green">TPR / Sensitivity / Recall</td>
                <td style={TD}>Of everyone who is <strong>ACTUALLY positive</strong>, how many did we catch?</td>
                <td style={TD}><MathFormula tex="\text{TPR} = \dfrac{TP}{TP + FN}" /></td>
                <td style={TD}>y-axis of ROC curve (want close to 1!).</td>
              </tr>
              <tr>
                <td style={{ ...TD, fontWeight: 800 }} className="gn-red">FPR / Fall-out</td>
                <td style={TD}>Of everyone who is <strong>ACTUALLY negative</strong>, how many did we falsely accuse?</td>
                <td style={TD}><MathFormula tex="\text{FPR} = \dfrac{FP}{FP + TN}" /></td>
                <td style={TD}>x-axis of ROC curve (want close to 0!).</td>
              </tr>
              <tr>
                <td style={{ ...TD, fontWeight: 700 }}>TNR / Specificity</td>
                <td style={TD}>Of everyone who is <strong>ACTUALLY negative</strong>, how many did we correctly clear?</td>
                <td style={TD}><MathFormula tex="1 - \text{FPR} = \dfrac{TN}{FP + TN}" /></td>
                <td style={{ ...TD, color: 'var(--amber)' }}>Remember: <strong>FPR = 1 − Specificity</strong>!</td>
              </tr>
              <tr>
                <td style={{ ...TD, fontWeight: 800 }} className="gn-blue">Precision (<MathFormula tex="P" />)</td>
                <td style={TD}>Of everyone we <strong>FLAGGED positive</strong>, how many are truly positive?</td>
                <td style={TD}><MathFormula tex="P = \dfrac{TP}{TP + FP}" /></td>
                <td style={{ ...TD, color: 'var(--amber)' }}><strong>Does NOT use TN!</strong> (Great for rare diseases!)</td>
              </tr>
              <tr>
                <td style={{ ...TD, fontWeight: 700 }}>Accuracy (and <MathFormula tex="F_1" />)</td>
                <td style={TD}>Overall % right (and harmonic blend of Precision &amp; Recall)</td>
                <td style={TD}><MathFormula tex="\text{Acc} = \dfrac{TP+TN}{TP+TN+FP+FN},\;\; F_1 = \dfrac{2TP}{2TP+FP+FN}" /></td>
                <td style={{ ...TD, color: 'var(--amber)' }}>Accuracy lies on 99:1 imbalanced data!</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          3. ZURICH TRAM EXAMPLE → CONFUSION MATRIX → ROC & AUC (Slides 5–9)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch14-roc" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">3. Building an ROC Curve &amp; AUC Step by Step (Slides 5–9)</h2>

        <TramRocStepByStepLab />
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          4. ROC QUIZZES 1 & 2 + PRECISION-RECALL CURVES (Slides 10–12)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch14-quizzes" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">4. Reading ROC Curves (Quizzes 1–2) &amp; Why PR Beats ROC on Rare Events (Slides 10–12)</h2>

        <div style={{ overflowX: 'auto', marginBottom: '0.85rem' }}>
          <table style={TBL}>
            <thead>
              <tr>
                <th style={TH}>Curve</th>
                <th style={TH}>Axes</th>
                <th style={TH}>Perfect corner</th>
                <th style={TH}>When to prefer it (Slides 11–12)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...TD, fontWeight: 800 }} className="gn-green">ROC Curve</td>
                <td style={TD}>y = <strong>TPR</strong> vs. x = <strong>FPR</strong></td>
                <td style={TD}>Top-left <code>(0, 1)</code> · AUC = 1.0 (random = 0.5)</td>
                <td style={TD}>Balanced classes; Slide 11: curve closer to top-left (Blue over Red) = strictly better trade-off &amp; larger AUC!</td>
              </tr>
              <tr>
                <td style={{ ...TD, fontWeight: 800 }} className="gn-blue">Precision–Recall (PR)</td>
                <td style={TD}>y = <strong>Precision</strong> vs. x = <strong>Recall (TPR)</strong></td>
                <td style={TD}>Top-right <code>(1, 1)</code></td>
                <td style={{ ...TD, color: 'var(--amber)' }}><strong>Rare events / huge # of negatives!</strong> Precision ignores TN, exposing false-alarm floods ROC hides!</td>
              </tr>
            </tbody>
          </table>
        </div>

        <RocQuizAndImbalanceLab />
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          5. MULTICLASS CONFUSION MATRIX (Slide 13)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch14-mcmat" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">5. Multiclass Confusion Matrix <MathFormula tex="N_{i,j}" /> (Slide 13)</h2>

        <MulticlassConfusionMatrixLab />
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          6. EXAM-STYLE ROC EXERCISE 1 (TABLE → CURVE → AUC → THRESHOLD)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch14-ex1" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">6. Exam-Style Exercise 1 — Full ROC Table, Curve &amp; AUC</h2>

        <RocExamExercise1Lab />
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          7. SELF-CHECK QUIZ (SLIDES 1–13)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch14-quiz" style={{ scrollMarginTop: 80 }}>
        <details className="gn-details" style={{ borderTop: 'none', paddingTop: 0, marginTop: 0 }}>
          <summary>Quick self-check ({CH14_QUIZ.length} exam questions from Slides 1–13)</summary>
          <div className="gn-details-body">
            <QuizSection questions={CH14_QUIZ} />
          </div>
        </details>
      </section>
    </article>
  );
}
