import { Compass, Sparkles } from 'lucide-react';
import {
  FlashcardDeck,
  QuizSection,
  type FlashcardItem,
  type QuizQuestion,
} from '../components/ExamTools';
import { MathFormula } from '../components/Math';
import { PerceptronLab, PerceptronLogicGatesLab } from '../components/PerceptronLab';
import { RegressionGallery } from '../components/RegressionGallery';

const CH1_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-1',
    tag: 'Models (1.5)',
    term: 'Is Logistic Regression a regression or classification model?',
    answer:
      'Classification! Despite its name, it predicts class probabilities between 0 and 1 to separate categories.',
  },
  {
    id: 'fc-2',
    tag: 'Two Cultures (1.1)',
    term: 'Data Modeling vs. Algorithmic Modeling (Breiman, 2001)?',
    answer:
      'Data Modeling assumes a true stochastic model generates the data and infers its structure. Algorithmic Modeling focuses purely on predictive accuracy across datasets without assuming a known generative mechanism.',
  },
  {
    id: 'fc-3',
    tag: 'CTF (1.1)',
    term: 'What are the 3 elements of the Common Task Framework (CTF)?',
    answer:
      '(1) Publicly available training data with features & labels, (2) competitors inferring a prediction rule, and (3) a scoring referee evaluating rules on a hidden (sequestered) test set.',
  },
  {
    id: 'fc-4',
    tag: 'Learning (1.3)',
    term: 'Domingos’ 3 components of learning — and why not optimise training error fully?',
    answer:
      'Learning = Representation (hypothesis space) + Evaluation (objective/scoring function) + Optimisation (search for parameters). Training error is only a surrogate/proxy for the true objective, so optimising it completely is unnecessary.',
  },
  {
    id: 'fc-5',
    tag: 'Perceptron (1.4.2)',
    term: 'Perceptron update rule & Convergence Bound (Theorem 1.1)?',
    answer:
      'On a mistake (sign(w·xₜ) ≠ yₜ), update w ← w + yₜ xₜ. If linearly separable with margin γ and ‖xₜ‖ ≤ R, it makes at most R² / γ² updates.',
  },
  {
    id: 'fc-6',
    tag: 'Paradigms (1.7)',
    term: 'Self-Supervised vs. Semi-Supervised vs. Active Learning?',
    answer:
      'Self-supervised: generates pseudo-labels from unlabelled data (e.g. image rotation). Semi-supervised: mixes limited labelled data + lots of unlabelled data. Active learning: asks a human teacher/oracle to label the most useful unlabelled samples.',
  },
];

const CH1_QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    question:
      'Which statement accurately distinguishes Regression from Classification in supervised learning?',
    options: [
      'Regression uses unlabelled data; Classification uses labelled data',
      'Regression predicts a continuous real-valued output; Classification predicts a discrete category',
      'Regression only works in 1D; Classification works in higher dimensions',
      'Classification always uses neural networks; Regression uses linear models',
    ],
    correctIndex: 1,
    explanation:
      'Both are supervised learning (given inputs x and targets y). Regression outputs a real number (e.g., house price), while classification outputs a category (binary or multi-class).',
  },
  {
    id: 'q2',
    question:
      'In the Common Task Framework (CTF), what makes evaluation objective?',
    options: [
      'All competitors share the test labels publicly',
      'A scoring referee automatically tests submitted rules on a sequestered (hidden) test set',
      'Models must be trained with unsupervised clustering',
      'Every competitor must use the same algorithm',
    ],
    correctIndex: 1,
    explanation:
      'The scoring referee evaluates each submitted prediction rule against a sequestered test set behind a wall and objectively reports the score.',
  },
  {
    id: 'q3',
    question:
      'According to Theorem 1.1 (Perceptron Convergence), if the separating margin γ is halved while R stays constant, how does the maximum number of updates change?',
    options: [
      'It stays the same',
      'It doubles (2×)',
      'It quadruples (4×)',
      'It drops by half',
    ],
    correctIndex: 2,
    explanation:
      'The convergence bound is R² / γ². Halving γ divides γ² by 4, multiplying the upper bound on updates by 4.',
  },
  {
    id: 'q4',
    question:
      'An algorithm takes unlabelled images, rotates them by 0°, 90°, 180°, or 270°, and trains a model to predict the rotation angle. Which paradigm is this?',
    options: [
      'Active Learning',
      'Reinforcement Learning',
      'Self-Supervised Learning',
      'Hierarchical Clustering',
    ],
    correctIndex: 2,
    explanation:
      'Self-supervised learning generates automatic pseudo-labels (here, rotation angles) from unlabelled data to learn useful representations.',
  },
  {
    id: 'q5',
    question:
      'How does Deep Learning differ from classical Machine Learning in Chapter 1.3?',
    options: [
      'Classical ML separates manual feature engineering from classification, whereas Deep Learning learns representations and classification in one step',
      'Deep Learning never needs training data',
      'Classical ML cannot perform classification',
      'Deep Learning only applies to reinforcement learning',
    ],
    correctIndex: 0,
    explanation:
      'Classical ML relies on manual feature engineering before classification; Deep Learning automates feature extraction via representation learning.',
  },
];

const PARADIGMS = [
  {
    title: 'Supervised · Regression & Classification',
    badge: 'blue',
    tag: 'Labelled (x, y)',
    desc: 'Given inputs x and targets y. Regression predicts real numbers (e.g., house price); Classification predicts categories (binary or multi-class).',
  },
  {
    title: 'Unsupervised Learning',
    badge: 'teal',
    tag: 'Unlabelled',
    desc: 'Finds hidden structure: Clustering (minimise intra-cluster, maximise inter-cluster distance) and Dimensionality Reduction (PCA, addressing the curse of dimensionality).',
  },
  {
    title: 'Self-Supervised Learning',
    badge: 'violet',
    tag: 'Pseudo-Labels',
    desc: 'Generates labels automatically from unlabelled data via simple rules (e.g., predict image rotation 0°/90°/180°/270°).',
  },
  {
    title: 'Semi-Supervised Learning',
    badge: 'violet',
    tag: 'Few Labels + Unlabelled',
    desc: 'Combines a small labelled dataset with a large unlabelled dataset to train more effectively.',
  },
  {
    title: 'Active Learning',
    badge: 'amber',
    tag: 'Queries Oracle',
    desc: 'Starts with unlabelled data and selectively queries a human teacher/oracle to label the most useful points.',
  },
  {
    title: 'Reinforcement & Adversarial',
    badge: 'coral',
    tag: 'Dynamic / Shift',
    desc: 'RL makes sequential decisions using reward functions (e.g., chess, robotics). Adversarial training handles adversaries trying to break classifiers when future data shifts.',
  },
];

export function Chapter01() {
  return (
    <div>
      {/* Hero */}
      <header className="chapter-hero">
        <div className="chapter-kicker">
          <Sparkles size={14} />
          <span>Part I · Foundations · Chapter 1</span>
        </div>
        <h1 className="chapter-title">Chapter 1 · Introduction</h1>
        <p className="chapter-lead">
          Interactive playgrounds for the regression &amp; model families introduced in Chapter 1
          (add your own points and query any <MathFormula tex="x \mapsto \hat{y}" />), plus concise summaries of
          every exam-relevant concept in the chapter.
        </p>

        <div className="jump-pills">
          {[
            ['regression-visuals', '1. Interactive Model Playgrounds'],
            ['concepts', '2. Key Concepts'],
            ['paradigms', '3. Learning Paradigms'],
            ['perceptron', '4. Perceptron Lab'],
            ['exam-prep', '5. Quick Check'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              className="jump-pill"
              style={{ cursor: 'pointer' }}
              onClick={() =>
                document
                  .getElementById(id)
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* ── 3-Second Visual Scan: ML Paradigms + Perceptron Logic Gates ── */}
      <section className="study-section" style={{ marginTop: '0.5rem' }}>
        <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-blue)', padding: '0.7rem 0.9rem', marginBottom: '0.85rem', fontSize: '0.92rem', lineHeight: 1.6 }}>
          <strong className="gn-blue">Perceptron rule (Plain English):</strong>{' '}
          <code>Score = shift (w₀) + weight₁·x₁ + weight₂·x₂</code> → if <strong>Score ≥ 0</strong> predict{' '}
          <strong className="gn-green">+1</strong>, else predict <strong className="gn-red">−1</strong>.{' '}
          <span style={{ color: 'var(--amber)' }}>(Always a weighted SUM — never multiply x₁·x₂!)</span>
        </div>

        <div style={{ overflowX: 'auto', marginBottom: '0.9rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', lineHeight: 1.48, background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.45rem 0.55rem' }}>ML Type</th>
                <th style={{ padding: '0.45rem 0.55rem' }}>Has answer labels y?</th>
                <th style={{ padding: '0.45rem 0.55rem' }}>Main goal</th>
                <th style={{ padding: '0.45rem 0.55rem' }}>Quick example</th>
                <th style={{ padding: '0.45rem 0.55rem' }}>Exam note</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-blue">Regression (Supervised)</td>
                <td style={{ padding: '0.45rem 0.55rem' }}><strong>Yes</strong> (numbers)</td>
                <td style={{ padding: '0.45rem 0.55rem' }}>Predict a real number</td>
                <td style={{ padding: '0.45rem 0.55rem' }}>House price (CHF)</td>
                <td style={{ padding: '0.45rem 0.55rem' }}>Chapters 3–6, 9</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">Classification (Supervised)</td>
                <td style={{ padding: '0.45rem 0.55rem' }}><strong>Yes</strong> (categories)</td>
                <td style={{ padding: '0.45rem 0.55rem' }}>Pick a class label</td>
                <td style={{ padding: '0.45rem 0.55rem' }}>Spam vs. Ham</td>
                <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}><strong>Logistic Regression is classification!</strong></td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }}>Unsupervised</td>
                <td style={{ padding: '0.45rem 0.55rem' }}><strong>No</strong></td>
                <td style={{ padding: '0.45rem 0.55rem' }}>Find groups or compress axes</td>
                <td style={{ padding: '0.45rem 0.55rem' }}>k-Means (Ch. 17), PCA (Ch. 18)</td>
                <td style={{ padding: '0.45rem 0.55rem' }}>No target column y at all.</td>
              </tr>
              <tr>
                <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }}>Self- / Semi- / Active</td>
                <td style={{ padding: '0.45rem 0.55rem' }}>Auto / Few / On-demand</td>
                <td style={{ padding: '0.45rem 0.55rem' }}>Learn cheaply without labelling everything</td>
                <td style={{ padding: '0.45rem 0.55rem' }}>Predict image rotation (Self-Sup)</td>
                <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Active = asks human oracle for hardest points.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', lineHeight: 1.48, background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.45rem 0.55rem' }}>Logic Gate</th>
                <th style={{ padding: '0.45rem 0.55rem' }}>1-Perceptron weights</th>
                <th style={{ padding: '0.45rem 0.55rem' }}>Linearly separable?</th>
                <th style={{ padding: '0.45rem 0.55rem' }}>Exam note</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">AND</td>
                <td style={{ padding: '0.45rem 0.55rem' }}><code>w₀ = −2, w₁ = 1, w₂ = 1</code></td>
                <td style={{ padding: '0.45rem 0.55rem' }} className="gn-green"><strong>Yes</strong></td>
                <td style={{ padding: '0.45rem 0.55rem' }}>Only (1,1) reaches −2 + 1 + 1 = 0 ≥ 0.</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">OR</td>
                <td style={{ padding: '0.45rem 0.55rem' }}><code>w₀ = −1, w₁ = 1, w₂ = 1</code></td>
                <td style={{ padding: '0.45rem 0.55rem' }} className="gn-green"><strong>Yes</strong></td>
                <td style={{ padding: '0.45rem 0.55rem' }}>Only (0,0) stays negative (−1 &lt; 0).</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">NOT</td>
                <td style={{ padding: '0.45rem 0.55rem' }}><code>w₀ = 0.5, w₁ = −1</code></td>
                <td style={{ padding: '0.45rem 0.55rem' }} className="gn-green"><strong>Yes</strong></td>
                <td style={{ padding: '0.45rem 0.55rem' }}>Negative weight flips 0 → +1 and 1 → −1.</td>
              </tr>
              <tr>
                <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-red">XOR</td>
                <td style={{ padding: '0.45rem 0.55rem' }} className="gn-red"><strong>Impossible with 1 line!</strong></td>
                <td style={{ padding: '0.45rem 0.55rem' }} className="gn-red"><strong>NO</strong></td>
                <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Diagonals cross → needs a 2-layer network (AND + OR + NOT)!</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 1: Playable Regression Visualisations (Strictly Ch 1.5 Models) */}
      <section id="regression-visuals" className="study-section">
        <div className="section-header">
          <h2 className="section-title">
            1. Interactive Regression Playgrounds
            <span className="section-tag">Section 1.5 · Hands-on</span>
          </h2>
        </div>
        <p className="section-desc">
          The regression and related predictive models previewed in Section 1.5. Click anywhere on a plot
          to add points, click a point to delete it, and test any <MathFormula tex="x" /> to inspect the predicted{' '}
          <MathFormula tex="\hat{y}" />.
        </p>

        <RegressionGallery />
      </section>

      {/* Section 2: Concise Chapter 1 Concepts */}
      <section id="concepts" className="study-section">
        <div className="section-header">
          <h2 className="section-title">
            2. Core Chapter 1 Concepts
            <span className="section-tag">Sections 1.1–1.3</span>
          </h2>
        </div>

        <div className="grid-2">
          <div className="card">
            <h3 style={{ fontSize: '0.98rem', marginBottom: '0.45rem' }}>
              Breiman&apos;s Two Cultures (2001)
            </h3>
            <p style={{ fontSize: '0.86rem' }}>
              <strong>Data Modeling:</strong> Assumes a true stochastic model generates the data and infers its structure.{' '}
              <strong>Algorithmic Modeling (ML):</strong> Focuses purely on predictive accuracy across datasets.
            </p>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '0.98rem', marginBottom: '0.45rem' }}>
              Common Task Framework (CTF)
            </h3>
            <p style={{ fontSize: '0.86rem' }}>
              (1) Public training dataset, (2) competitors inferring prediction rules, and (3) a scoring referee
              evaluating submissions objectively on a <em>sequestered test set</em>.
            </p>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '0.98rem', marginBottom: '0.45rem' }}>
              Domingos&apos; Learning Equation
            </h3>
            <div className="plot-formula" style={{ marginBottom: '0.5rem' }}>
              <MathFormula tex="\text{Learning} = \text{Representation} + \text{Evaluation} + \text{Optimisation}" />
            </div>
            <p style={{ fontSize: '0.84rem' }}>
              Training error is only a <strong>surrogate</strong> for the true objective—there is no need to optimise it completely.
            </p>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '0.98rem', marginBottom: '0.45rem' }}>
              ML vs. Deep Learning
            </h3>
            <p style={{ fontSize: '0.86rem' }}>
              <strong>ML:</strong> Manual <em>feature engineering</em> followed by classification/regression.{' '}
              <strong>Deep Learning:</strong> Learns features and classification jointly (<em>representation learning</em>).
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: ML Paradigms */}
      <section id="paradigms" className="study-section">
        <div className="section-header">
          <h2 className="section-title">
            3. Machine Learning Paradigms
            <span className="section-tag">Sections 1.6–1.7</span>
          </h2>
        </div>

        <div className="grid-2">
          {PARADIGMS.map((p) => (
            <div key={p.title} className="card" style={{ padding: '0.95rem 1.1rem' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '0.4rem',
                  flexWrap: 'wrap',
                }}
              >
                <strong style={{ fontSize: '0.92rem' }}>{p.title}</strong>
                <span className={`badge ${p.badge}`}>{p.tag}</span>
              </div>
              <p style={{ fontSize: '0.84rem', margin: 0 }}>{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Playable Perceptron Lab */}
      <section id="perceptron" className="study-section">
        <div className="section-header">
          <h2 className="section-title">
            4. Rosenblatt&apos;s Perceptron
            <span className="section-tag">Section 1.4.2 · Interactive</span>
          </h2>
        </div>
        <p className="section-desc">
          Click on the grid to add <MathFormula tex="+1" /> or <MathFormula tex="-1" /> points (click an existing point to remove it),
          step through updates, and enter any <MathFormula tex="\mathbf{x}=(x_1,x_2)" /> to check <MathFormula tex="\text{sign}(\mathbf{w}\cdot\mathbf{x})" />.
        </p>

        <PerceptronLab />
        <PerceptronLogicGatesLab />
      </section>

      {/* Section 5: Quick Self-Check */}
      <section id="exam-prep" className="study-section">
        <div className="section-header">
          <h2 className="section-title">
            5. Chapter 1 Quick Check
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
          <FlashcardDeck cards={CH1_FLASHCARDS} />
        </div>

        <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Practice Questions</h3>
        <QuizSection questions={CH1_QUIZ} />
      </section>
    </div>
  );
}
