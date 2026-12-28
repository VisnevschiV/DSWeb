import type { CSSProperties } from 'react';
import { QuizSection, type QuizQuestion } from '../components/ExamTools';
import { MathFormula } from '../components/Math';
import {
  NaiveBayesMissingAndParamsLab,
  QdaVsLdaInteractiveLab,
  SoftmaxAndSigmoidLab,
} from '../components/ch12/Ch12GenerativeLabs';

const CH12_SECTIONS = [
  { id: 'ch12-gen', short: '1. Direct vs Generative' },
  { id: 'ch12-prior', short: '2. Initial Prob (π)' },
  { id: 'ch12-nb', short: '3. Bayes & Naïve Bayes' },
  { id: 'ch12-qda-lda', short: '4. QDA vs LDA vs NB' },
  { id: 'ch12-soft-sig', short: '5. Softmax & Sigmoid' },
  { id: 'ch12-overfit', short: '6. QDA Overfit Fixes' },
  { id: 'ch12-quiz', short: '7. Quiz' },
] as const;

const CH12_QUIZ: QuizQuestion[] = [
  {
    id: 'c12-q1',
    question:
      'In a generative classification model p(x, y | θ, π) = p(y | π)p(x | y, θ), how do we derive the MLE π̂_c = N_c / N for the class priors (Slides 8–11)?',
    options: [
      'Take the derivative of Σ N_c log π_c without any constraint',
      'Maximise Σ N_c log π_c subject to Σ π_c = 1 using a Lagrange multiplier Λ(π, λ) = Σ N_c log π_c − λ(Σ π_c − 1), which gives π_c = N_c / λ and λ = N',
      'Invert the covariance matrix Σ',
      'Set all π_c = 1/C regardless of the dataset',
    ],
    correctIndex: 1,
    explanation:
      'Setting ∂Λ/∂π_c = N_c/π_c − λ = 0 gives π_c = N_c/λ. Plugging into Σπ_c = 1 gives λ = N, so π̂_c = N_c/N (simply count in class c divided by total N).',
  },
  {
    id: 'c12-q2',
    question:
      'For D binary features x_j ∈ {0, 1} and C target classes, how many class-conditional parameters does Naïve Bayes need vs. a full joint model WITHOUT conditional independence (Slide 16)?',
    options: [
      'Both need C · D parameters',
      'Naïve Bayes needs at most C · D parameters; without conditional independence we need C · 2ᴰ parameters!',
      'Naïve Bayes needs C · D² parameters; full model needs C · D',
      'Naïve Bayes needs 2ᴰ parameters',
    ],
    correctIndex: 1,
    explanation:
      'Conditional independence models each of the D binary columns separately (C·D params) instead of every possible combination of 0/1s (C·2ᴰ params).',
  },
  {
    id: 'c12-q3',
    question:
      'In Naïve Bayes training (Slide 18), among Deenice voters 103 voted previously, 54 did not, and 25 did not answer. What is θ̂ = P(Voted = Y | Deenice)?',
    options: [
      '103 / (103 + 54 + 25) = 103 / 182',
      '103 / (103 + 54) = 103 / 157 ≈ 0.656 (skip missing entries!)',
      '103 / 54',
      'We must delete the entire training row from all other features too',
    ],
    correctIndex: 1,
    explanation:
      'Because features are modelled independently given y, missing cells are simply skipped when counting that column: 103 / (103 + 54). At test time, missing features are skipped from the product too.',
  },
  {
    id: 'c12-q4',
    question:
      'Why does LDA produce LINEAR decision boundaries while QDA produces QUADRATIC boundaries (Slides 22, 25–26)?',
    options: [
      'Because LDA uses a Perceptron instead of Gaussians',
      'Because LDA shares ONE covariance Σ across all classes, so the quadratic term −½ xᵀΣ⁻¹x is identical for every class and cancels out!',
      'Because QDA does not use Bayes’ rule',
      'Because LDA sets all class means μ_c equal',
    ],
    correctIndex: 1,
    explanation:
      'With one shared Σ across classes, both |2πΣ|⁻¹/² and exp(−½xᵀΣ⁻¹x) are identical for every class and cancel out, leaving a purely linear score in x.',
  },
  {
    id: 'c12-q5',
    question: 'Which statement about Softmax (Slide 27) is TRUE?',
    options: [
      'Softmax is a smooth approximation of max(z) and is scale invariant',
      'Softmax is a smooth approximation of argmax(z), IS translation invariant (adding +c doesn’t change output), and is NOT scale invariant (multiplying changes spikiness)',
      'Softmax is neither translation nor scale invariant',
      'Softmax outputs can be negative',
    ],
    correctIndex: 1,
    explanation:
      'softmax([1,2,3]) ≈ [0.090, 0.245, 0.665] while softmax([10,20,30]) ≈ [2e−9, 4e−5, 1] (NOT scale invariant). Adding +c cancels out completely (translation invariant).',
  },
  {
    id: 'c12-q6',
    question:
      'QDA has roughly C · D² parameters and can overfit in high dimensions (Slide 31). Which of the following is NOT one of the three lecture remedies?',
    options: [
      'Restrict covariances Σ_c to be diagonal (= Gaussian Naïve Bayes)',
      'Share/tie a single covariance Σ across all classes (= LDA)',
      'Use a discriminative classifier (+ regularisation if needed)',
      'Add polynomial basis expansion of degree 10 to every feature',
    ],
    correctIndex: 3,
    explanation:
      'Slide 31 remedies: (1) diagonal covariances (Gaussian NB), (2) shared covariance (LDA), or (3) switch to a discriminative model + regularisation.',
  },
];

/* ── Tiny Visual SVG 1: Direct (Border) vs. Generative (Class Shapes) ── */
function DirectVsGenerativeDiagram() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.75rem', marginBottom: '0.85rem' }}>
      {/* Direct / Discriminative */}
      <div style={{ border: '1px solid var(--gn-rule)', borderRadius: 10, padding: '0.6rem 0.75rem', background: 'var(--surface)' }}>
        <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--gn-blue)', marginBottom: '0.3rem' }}>
          Direct (Discriminative) → Draws the BORDER
        </div>
        <svg viewBox="0 0 220 115" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect x="0" y="0" width="220" height="115" rx="6" fill="var(--bg-subtle)" />
          {/* Class A dots */}
          {[
            [36, 30], [52, 46], [42, 68], [66, 36], [62, 60], [32, 82],
          ].map(([x, y], i) => (
            <circle key={`da-${i}`} cx={x} cy={y} r="4.5" fill="#2563eb" />
          ))}
          {/* Class B dots */}
          {[
            [154, 34], [172, 52], [148, 74], [182, 70], [164, 88], [188, 38],
          ].map(([x, y], i) => (
            <circle key={`db-${i}`} cx={x} cy={y} r="4.5" fill="#d97706" />
          ))}
          {/* Single dividing line */}
          <line x1="126" y1="10" x2="94" y2="105" stroke="#16a34a" strokeWidth="3" />
          <text x="110" y="108" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#16a34a">
            Only learns where to cut!
          </text>
        </svg>
      </div>

      {/* Generative */}
      <div style={{ border: '1px solid var(--gn-rule)', borderRadius: 10, padding: '0.6rem 0.75rem', background: 'var(--surface)' }}>
        <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--gn-green)', marginBottom: '0.3rem' }}>
          Generative → Models EACH CLASS shape
        </div>
        <svg viewBox="0 0 220 115" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect x="0" y="0" width="220" height="115" rx="6" fill="var(--bg-subtle)" />
          {/* Class A contour bubbles */}
          <ellipse cx="50" cy="54" rx="34" ry="38" fill="rgba(37,99,235,0.12)" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="3 2" />
          <ellipse cx="50" cy="54" rx="18" ry="20" fill="rgba(37,99,235,0.16)" stroke="#2563eb" strokeWidth="1.2" />
          {/* Class B contour bubbles */}
          <ellipse cx="168" cy="58" rx="34" ry="36" fill="rgba(217,119,6,0.14)" stroke="#d97706" strokeWidth="1.5" strokeDasharray="3 2" />
          <ellipse cx="168" cy="58" rx="18" ry="19" fill="rgba(217,119,6,0.18)" stroke="#d97706" strokeWidth="1.2" />
          {/* Dots */}
          {[
            [36, 30], [52, 46], [42, 68], [66, 36], [62, 60], [32, 82],
          ].map(([x, y], i) => (
            <circle key={`ga-${i}`} cx={x} cy={y} r="4.2" fill="#2563eb" />
          ))}
          {[
            [154, 34], [172, 52], [148, 74], [182, 70], [164, 88], [188, 38],
          ].map(([x, y], i) => (
            <circle key={`gb-${i}`} cx={x} cy={y} r="4.2" fill="#d97706" />
          ))}
          <text x="110" y="108" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#16a34a">
            Learns both bubbles → compares fit!
          </text>
        </svg>
      </div>
    </div>
  );
}

/* ── Tiny Visual SVG 2: Gaussian NB vs. LDA vs. QDA ── */
function GaussianFamilyMiniVisual() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '0.65rem', marginBottom: '0.85rem' }}>
      {/* Gaussian NB */}
      <div style={{ border: '1px solid var(--gn-rule)', borderRadius: 9, padding: '0.5rem 0.65rem', background: 'var(--surface)' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--gn-blue)', marginBottom: '0.25rem' }}>
          Gaussian Naïve Bayes
        </div>
        <svg viewBox="0 0 180 95" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect width="180" height="95" rx="6" fill="var(--bg-subtle)" />
          <ellipse cx="52" cy="48" rx="22" ry="30" fill="rgba(37,99,235,0.16)" stroke="#2563eb" strokeWidth="1.6" />
          <ellipse cx="128" cy="48" rx="28" ry="18" fill="rgba(217,119,6,0.16)" stroke="#d97706" strokeWidth="1.6" />
          <path d="M 94 6 Q 82 48 94 90" fill="none" stroke="#16a34a" strokeWidth="2.4" />
          <text x="90" y="90" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--text-secondary)">
            Upright ovals (no tilt)
          </text>
        </svg>
      </div>

      {/* LDA */}
      <div style={{ border: '1px solid var(--gn-rule)', borderRadius: 9, padding: '0.5rem 0.65rem', background: 'var(--surface)' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--gn-green)', marginBottom: '0.25rem' }}>
          LDA (Shared oval Σ)
        </div>
        <svg viewBox="0 0 180 95" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect width="180" height="95" rx="6" fill="var(--bg-subtle)" />
          <ellipse cx="54" cy="48" rx="28" ry="14" transform="rotate(-32 54 48)" fill="rgba(37,99,235,0.16)" stroke="#2563eb" strokeWidth="1.6" />
          <ellipse cx="126" cy="48" rx="28" ry="14" transform="rotate(-32 126 48)" fill="rgba(217,119,6,0.16)" stroke="#d97706" strokeWidth="1.6" />
          <line x1="104" y1="6" x2="76" y2="86" stroke="#16a34a" strokeWidth="2.6" />
          <text x="90" y="90" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#16a34a">
            Same oval → STRAIGHT line
          </text>
        </svg>
      </div>

      {/* QDA */}
      <div style={{ border: '1px solid var(--gn-rule)', borderRadius: 9, padding: '0.5rem 0.65rem', background: 'var(--surface)' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--gn-red)', marginBottom: '0.25rem' }}>
          QDA (Own oval Σ_c each)
        </div>
        <svg viewBox="0 0 180 95" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect width="180" height="95" rx="6" fill="var(--bg-subtle)" />
          <ellipse cx="52" cy="52" rx="16" ry="26" transform="rotate(20 52 52)" fill="rgba(37,99,235,0.16)" stroke="#2563eb" strokeWidth="1.6" />
          <ellipse cx="124" cy="46" rx="34" ry="13" transform="rotate(-25 124 46)" fill="rgba(217,119,6,0.16)" stroke="#d97706" strokeWidth="1.6" />
          <path d="M 78 6 Q 108 50 68 88" fill="none" stroke="#16a34a" strokeWidth="2.6" />
          <text x="90" y="90" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--gn-red)">
            Different ovals → CURVED line
          </text>
        </svg>
      </div>
    </div>
  );
}

const TBL_STYLE: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: '0.85rem',
  lineHeight: 1.48,
  background: 'var(--surface)',
  border: '1px solid var(--gn-rule)',
  borderRadius: 8,
};

const TH_STYLE: CSSProperties = {
  textAlign: 'left',
  padding: '0.5rem 0.6rem',
  borderBottom: '2px solid var(--border-strong)',
  background: 'var(--bg-subtle)',
  fontWeight: 700,
  fontSize: '0.79rem',
  textTransform: 'uppercase',
  letterSpacing: '0.03em',
  color: 'var(--text-muted)',
};

const TD_STYLE: CSSProperties = {
  padding: '0.5rem 0.6rem',
  borderBottom: '1px solid var(--gn-rule)',
  verticalAlign: 'top',
};

export function Chapter12() {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <article className="gn-sheet">
      <header className="gn-header" style={{ marginBottom: '0.9rem' }}>
        <h1 className="gn-title">Generative Models for Classification</h1>
        <p className="gn-note" style={{ marginTop: '0.25rem' }}>
          Quick-scan visual guide to Prof. Dan Olteanu&rsquo;s Slides 1–31 (<code>12-generative-models-classification.pdf</code>).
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
          {CH12_SECTIONS.map((s) => (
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
          1. DIRECT (DISCRIMINATIVE) VS GENERATIVE — VISUAL + TABLE
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch12-gen" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">1. Direct (Discriminative) vs. Generative (Slides 1–6)</h2>

        <DirectVsGenerativeDiagram />

        <div style={{ overflowX: 'auto', marginBottom: '0.85rem' }}>
          <table style={TBL_STYLE}>
            <thead>
              <tr>
                <th style={TH_STYLE}>Approach</th>
                <th style={TH_STYLE}>Main idea</th>
                <th style={TH_STYLE}>Pros</th>
                <th style={TH_STYLE}>Cons</th>
                <th style={TH_STYLE}>Formula</th>
                <th style={TH_STYLE}>Exam note</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 800 }} className="gn-blue">
                  Direct (Discriminative)
                  <div style={{ fontSize: '0.76rem', fontWeight: 500, color: 'var(--text-muted)' }}>e.g. Logistic Reg (Ch. 13), SVM</div>
                </td>
                <td style={TD_STYLE}>Shapes the <strong>border/difference</strong> between classes directly.</td>
                <td style={TD_STYLE}>Fewer assumptions about how <MathFormula tex="\mathbf{x}" /> looks; often higher accuracy with lots of data.</td>
                <td style={TD_STYLE}>Can&rsquo;t generate fake examples; harder to handle missing columns cleanly.</td>
                <td style={TD_STYLE}>Learns <MathFormula tex="p(y \mid \mathbf{x})" /> directly</td>
                <td style={{ ...TD_STYLE, color: 'var(--amber)' }}>Skips modelling <MathFormula tex="p(\mathbf{x})" /> completely.</td>
              </tr>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 800 }} className="gn-green">
                  Generative (This chapter)
                  <div style={{ fontSize: '0.76rem', fontWeight: 500, color: 'var(--text-muted)' }}>e.g. Naïve Bayes, LDA, QDA</div>
                </td>
                <td style={TD_STYLE}>Shapes <strong>each class separately</strong> (what typical points in class <MathFormula tex="c" /> look like), then picks the best match.</td>
                <td style={TD_STYLE}>Handles missing data easily; can generate synthetic examples; fast closed-form MLE!</td>
                <td style={TD_STYLE}>Strong assumptions (e.g. Gaussian ovals or independent columns) can hurt if wrong.</td>
                <td style={TD_STYLE}>
                  <MathFormula tex="p(\mathbf{x}, y) = \pi_c \cdot p(\mathbf{x}\mid y=c)" />
                </td>
                <td style={{ ...TD_STYLE, color: 'var(--amber)' }}>Uses <strong>Bayes&rsquo; rule</strong> to predict!</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Plain-words prediction formula */}
        <div className="gn-matrix-block" style={{ borderLeftColor: 'var(--gn-green)' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--gn-green)', textTransform: 'uppercase' }}>
            How Generative predicts a new point (Plain English)
          </div>
          <div style={{ fontSize: '0.94rem', lineHeight: 1.65 }}>
            <strong>Score for class c</strong> ={' '}
            <span className="gn-blue"><strong>Initial class probability</strong> (<MathFormula tex="\pi_c" />)</span>{' '}
            ×{' '}
            <span className="gn-green"><strong>How well x fits class c&rsquo;s shape</strong> (<MathFormula tex="p(\mathbf{x}\mid y=c)" />)</span>
          </div>
          <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
            → Pick the class with the <strong>highest score</strong>! (Only divide by the sum of all class scores if the exam specifically asks for exact % probabilities.)
          </div>
        </div>
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          2. INITIAL CLASS PROBABILITY (π̂_c) — PLAIN & SIMPLE (Slides 7–12)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch12-prior" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">2. Initial Class Probability (<MathFormula tex="\hat{\pi}_c" />) (Slides 7–12)</h2>

        <div
          className="gn-readout"
          style={{
            fontFamily: 'inherit',
            borderLeft: '4px solid var(--gn-blue)',
            padding: '0.85rem 1rem',
            lineHeight: 1.65,
            fontSize: '0.95rem',
            marginBottom: '0.65rem',
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>
            <span className="gn-blue">Initial probability of class c (<MathFormula tex="\hat{\pi}_c" />)</span>{' '}
            ={' '}
            <span className="gn-green">Number of mentions of class c (<MathFormula tex="N_c" />)</span>{' '}
            ÷{' '}
            <strong>Total rows (<MathFormula tex="N" />)</strong>
          </div>
          <div style={{ marginTop: '0.35rem', fontSize: '0.87rem', color: 'var(--text-secondary)' }}>
            <strong>Example:</strong> Out of <strong>100</strong> voters (<MathFormula tex="N=100" />),{' '}
            <strong className="gn-green">60</strong> voted for Candidate A (<MathFormula tex="N_A=60" />) →{' '}
            <strong className="gn-blue">Initial probability (<MathFormula tex="\hat{\pi}_A" />) = 60 / 100 = 0.60</strong>.
          </div>
        </div>

        <details className="gn-details">
          <summary>Optional exam derivation: Why MLE gives N_c / N (Lagrange multiplier, Slides 8–11)</summary>
          <div className="gn-details-body">
            <p className="gn-note" style={{ marginTop: 0 }}>
              Maximise <MathFormula tex="\sum N_c \log \pi_c" /> subject to <MathFormula tex="\sum \pi_c = 1" />:
            </p>
            <MathFormula tex="\Lambda(\boldsymbol{\pi}, \lambda) = \sum_{c=1}^C N_c \log \pi_c - \lambda\left(\sum_{c=1}^C \pi_c - 1\right)" display />
            <MathFormula tex="\frac{\partial \Lambda}{\partial \pi_c} = \frac{N_c}{\pi_c} - \lambda = 0 \implies \pi_c = \frac{N_c}{\lambda}, \qquad \sum \frac{N_c}{\lambda} = 1 \implies \lambda = N \implies \hat{\pi}_c = \frac{N_c}{N}" display />
          </div>
        </details>
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          3. BAYES & NAÏVE BAYES — QUICK-SCAN TABLES (Slides 13–18)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch12-nb" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">3. Bayes&rsquo; Rule &amp; Naïve Bayes (Slides 13–18)</h2>

        {/* Plain-words Bayes' Rule box */}
        <div
          className="gn-readout"
          style={{
            fontFamily: 'inherit',
            borderLeft: '4px solid var(--gn-blue)',
            padding: '0.8rem 0.95rem',
            lineHeight: 1.65,
            fontSize: '0.94rem',
            marginBottom: '0.8rem',
          }}
        >
          <div style={{ fontSize: '0.77rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--gn-blue)', marginBottom: '0.2rem' }}>
            First: What is Bayes&rsquo; Rule? (Plain English)
          </div>
          <div style={{ fontWeight: 700 }}>
            <span className="gn-green">Chance of class c given your clues (<MathFormula tex="P(y=c \mid \mathbf{x})" />)</span>{' '}
            = [{' '}
            <span className="gn-blue">Initial class prob (<MathFormula tex="\pi_c" />)</span>{' '}
            ×{' '}
            <strong>How likely those clues are in class c (<MathFormula tex="P(\mathbf{x} \mid y=c)" />)</strong> ] ÷{' '}
            <span style={{ color: 'var(--text-secondary)' }}>Overall chance of clues (<MathFormula tex="P(\mathbf{x})" />)</span>
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            <strong>Rule of thumb:</strong> Since the bottom <MathFormula tex="P(\mathbf{x})" /> is the exact same for every class, just compare{' '}
            <strong className="gn-blue"><MathFormula tex="\pi_c" /></strong> × <strong><MathFormula tex="P(\mathbf{x}\mid y=c)" /></strong> and pick the biggest!
          </div>
        </div>

        {/* Full Bayes vs. Naïve Bayes comparison table */}
        <div style={{ overflowX: 'auto', marginBottom: '0.85rem' }}>
          <table style={TBL_STYLE}>
            <thead>
              <tr>
                <th style={TH_STYLE}>Classifier</th>
                <th style={TH_STYLE}>How it computes <MathFormula tex="P(\mathbf{x} \mid y=c)" /></th>
                <th style={TH_STYLE}>Params (D binary cols)</th>
                <th style={TH_STYLE}>Pros</th>
                <th style={TH_STYLE}>Cons</th>
                <th style={TH_STYLE}>Exam note</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 800 }} className="gn-red">Full Bayes (no shortcut)</td>
                <td style={TD_STYLE}>Needs exact probability for <strong>every full combo</strong> of columns together</td>
                <td style={TD_STYLE}><strong className="gn-red"><MathFormula tex="C \cdot 2^D" /></strong> (explodes!)</td>
                <td style={TD_STYLE}>Captures every interaction between columns</td>
                <td style={TD_STYLE}>Impossible to estimate for big <MathFormula tex="D" /> (curse of dimensionality)</td>
                <td style={{ ...TD_STYLE, color: 'var(--amber)' }}>D = 20, C = 2 → <strong>2 million+</strong> numbers!</td>
              </tr>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 800 }} className="gn-green">Naïve Bayes (independent cols)</td>
                <td style={TD_STYLE}>Pretends columns are independent inside class <MathFormula tex="c" /> → just <strong>multiplies each column separately</strong> (<MathFormula tex="\prod_{j=1}^D P(x_j \mid y=c)" />)</td>
                <td style={TD_STYLE}><strong className="gn-green"><MathFormula tex="C \cdot D" /></strong> (tiny!)</td>
                <td style={TD_STYLE}>Super fast, works with tiny datasets, skips missing values cleanly</td>
                <td style={TD_STYLE}>Ignores correlations between columns</td>
                <td style={{ ...TD_STYLE, color: 'var(--amber)' }}>D = 20, C = 2 → only <strong>40</strong> numbers!</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ overflowX: 'auto', marginBottom: '0.9rem' }}>
          <table style={TBL_STYLE}>
            <thead>
              <tr>
                <th style={TH_STYLE}>Situation / Column type</th>
                <th style={TH_STYLE}>What Naïve Bayes does</th>
                <th style={TH_STYLE}>Quick example</th>
                <th style={TH_STYLE}>Exam-important note</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 700 }} className="gn-blue">Number column (Continuous)</td>
                <td style={TD_STYLE}>Fits a 1D bell curve (mean <MathFormula tex="\mu_{jc}" />, variance <MathFormula tex="\sigma_{jc}^2" />) per class</td>
                <td style={TD_STYLE}>Annual Income → Gaussian curve</td>
                <td style={TD_STYLE}>2 parameters per class per column</td>
              </tr>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 700 }} className="gn-blue">Category column</td>
                <td style={TD_STYLE}>Simple fraction table (Multinoulli)</td>
                <td style={TD_STYLE}>State ∈ {'{NY, CA, TX}'}</td>
                <td style={{ ...TD_STYLE, color: 'var(--amber)' }}><strong>No one-hot encoding needed!</strong></td>
              </tr>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 700 }} className="gn-green">Parameter count (D binary cols)</td>
                <td style={TD_STYLE}>Models each column separately instead of all combos</td>
                <td style={TD_STYLE}>D = 20, C = 2 → <strong>40</strong> vs. <strong>2,097,152</strong>!</td>
                <td style={{ ...TD_STYLE, color: 'var(--amber)' }}><strong><MathFormula tex="C\cdot D" /></strong> params vs. <strong className="gn-red"><MathFormula tex="C\cdot 2^D" /></strong> without independence (Slide 16)!</td>
              </tr>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 700 }} className="gn-red">Missing value (?) at TEST time</td>
                <td style={TD_STYLE}>Just <strong>skip</strong> that column in the product!</td>
                <td style={TD_STYLE}><code>(?, 100K, NY)</code> → only multiply Income &amp; State</td>
                <td style={{ ...TD_STYLE, color: 'var(--amber)' }}>Works cleanly because columns are independent (Slide 17).</td>
              </tr>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 700 }} className="gn-red">Missing value (?) at TRAIN time</td>
                <td style={TD_STYLE}><strong>Ignore blanks</strong> when counting that column (keep the row for other columns!)</td>
                <td style={TD_STYLE}>103 Yes, 54 No, 25 blank → <code>103 / (103 + 54) ≈ 0.656</code></td>
                <td style={{ ...TD_STYLE, color: 'var(--amber)' }}><strong>Don&rsquo;t divide by 182</strong> (Slide 18 trap)!</td>
              </tr>
            </tbody>
          </table>
        </div>

        <NaiveBayesMissingAndParamsLab />
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          4. QDA VS LDA VS GAUSSIAN NB — VISUAL + 3-WAY TABLE (Slides 19–26)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch12-qda-lda" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">4. QDA vs. LDA vs. Gaussian Naïve Bayes (Slides 19–26)</h2>

        <GaussianFamilyMiniVisual />

        <div style={{ overflowX: 'auto', marginBottom: '0.85rem' }}>
          <table style={TBL_STYLE}>
            <thead>
              <tr>
                <th style={TH_STYLE}>Model</th>
                <th style={TH_STYLE}>Class oval shape (<MathFormula tex="\Sigma" />)</th>
                <th style={TH_STYLE}>Decision boundary</th>
                <th style={TH_STYLE}>Params</th>
                <th style={TH_STYLE}>Pros &amp; Cons</th>
                <th style={TH_STYLE}>Exam-important note</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 800 }} className="gn-red">QDA</td>
                <td style={TD_STYLE}>Each class gets its <strong>own tilted oval</strong> (<MathFormula tex="\Sigma_c" />)</td>
                <td style={TD_STYLE}><strong>Curved</strong> (quadratic: parabola, ellipse, hyperbola)</td>
                <td style={TD_STYLE}><strong className="gn-red">~<MathFormula tex="C \cdot D^2" /></strong> (most)</td>
                <td style={TD_STYLE}>+ Captures correlations (e.g. Zebra height &amp; weight)<br />− Overfits fast when <MathFormula tex="D" /> is large</td>
                <td style={{ ...TD_STYLE, color: 'var(--amber)' }}>Still a <strong>generative</strong> model! Most general of the 3.</td>
              </tr>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 800 }} className="gn-green">LDA</td>
                <td style={TD_STYLE}>All classes <strong>share ONE oval</strong> (<MathFormula tex="\Sigma_c = \Sigma" />)</td>
                <td style={TD_STYLE}><strong>Straight line</strong> (linear!)</td>
                <td style={TD_STYLE}>~<MathFormula tex="D^2 + CD" /> (medium)</td>
                <td style={TD_STYLE}>+ Less overfitting than QDA; still handles correlation<br />− Can&rsquo;t draw curved borders</td>
                <td style={{ ...TD_STYLE, color: 'var(--amber)' }}>Special case of QDA! Shared <MathFormula tex="\Sigma" /> cancels <MathFormula tex="\mathbf{x}^\top\Sigma^{-1}\mathbf{x}" />!</td>
              </tr>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 800 }} className="gn-blue">Gaussian NB</td>
                <td style={TD_STYLE}><strong>Upright ovals</strong> (diagonal <MathFormula tex="\Sigma_c" />, 0 correlation)</td>
                <td style={TD_STYLE}>Curved if variances differ; straight if shared</td>
                <td style={TD_STYLE}><strong className="gn-green">~<MathFormula tex="C \cdot D" /></strong> (fewest!)</td>
                <td style={TD_STYLE}>+ Fastest &amp; least overfitting in high <MathFormula tex="D" /><br />− Blind to correlated columns</td>
                <td style={{ ...TD_STYLE, color: 'var(--amber)' }}>Special case of QDA (<strong>NOT</strong> a special case of LDA!).</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Plain-words MLE estimates box */}
        <div className="gn-matrix-block" style={{ marginBottom: '0.85rem' }}>
          <div className="gn-matrix-line">
            <span className="gn-matrix-tag gn-blue">Class centre (μ̂_c)</span>
            <div>Average of all points in class <MathFormula tex="c" />: <MathFormula tex="\hat{\boldsymbol{\mu}}_c = \frac{1}{N_c}\sum_{i:y_i=c}\mathbf{x}_i" /></div>
          </div>
          <div className="gn-matrix-line">
            <span className="gn-matrix-tag gn-green">Class oval (Σ̂_c)</span>
            <div>Sample covariance of points in class <MathFormula tex="c" />: <MathFormula tex="\hat{\mathbf{\Sigma}}_c = \frac{1}{N_c}\sum_{i:y_i=c}(\mathbf{x}_i-\hat{\boldsymbol{\mu}}_c)(\mathbf{x}_i-\hat{\boldsymbol{\mu}}_c)^\top" /></div>
          </div>
        </div>

        <details className="gn-details" style={{ marginBottom: '0.85rem' }}>
          <summary>Optional math: Exact QDA quadratic boundary &amp; LDA linear Softmax weights (Slides 22 &amp; 26)</summary>
          <div className="gn-details-body">
            <p className="gn-note" style={{ marginTop: 0 }}><strong>QDA boundary (Slide 22):</strong></p>
            <MathFormula
              tex="\frac{1}{2}\Big((\mathbf{x}-\boldsymbol{\mu}_{c_2})^\top\mathbf{\Sigma}_{c_2}^{-1}(\mathbf{x}-\boldsymbol{\mu}_{c_2}) - (\mathbf{x}-\boldsymbol{\mu}_{c_1})^\top\mathbf{\Sigma}_{c_1}^{-1}(\mathbf{x}-\boldsymbol{\mu}_{c_1})\Big) = \log\!\left(\frac{\pi_{c_2}|2\pi\mathbf{\Sigma}_{c_2}|^{-1/2}}{\pi_{c_1}|2\pi\mathbf{\Sigma}_{c_1}|^{-1/2}}\right)"
              display
            />
            <p className="gn-note"><strong>LDA weights after <MathFormula tex="\mathbf{x}^\top\Sigma^{-1}\mathbf{x}" /> cancels (Slide 26):</strong></p>
            <MathFormula
              tex="\boldsymbol{\beta}_c = \mathbf{\Sigma}^{-1}\boldsymbol{\mu}_c, \quad \gamma_c = -\frac{1}{2}\boldsymbol{\mu}_c^\top\mathbf{\Sigma}^{-1}\boldsymbol{\mu}_c + \log\pi_c \;\implies\; p(y=c\mid\mathbf{x}) = \operatorname{softmax}(\boldsymbol{\beta}_c^\top\mathbf{x} + \gamma_c)"
              display
            />
          </div>
        </details>

        <QdaVsLdaInteractiveLab />
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          5. SOFTMAX VS SIGMOID — QUICK-SCAN TABLE (Slides 27–30)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch12-soft-sig" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">5. Softmax vs. Sigmoid Cheat Table (Slides 27–30)</h2>

        <div style={{ overflowX: 'auto', marginBottom: '0.85rem' }}>
          <table style={TBL_STYLE}>
            <thead>
              <tr>
                <th style={TH_STYLE}>Function</th>
                <th style={TH_STYLE}>When used</th>
                <th style={TH_STYLE}>Formula (plain + math)</th>
                <th style={TH_STYLE}>Must-know exam properties</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 800 }} className="gn-blue">Softmax</td>
                <td style={TD_STYLE}><strong>3+ classes</strong> (Multi-class LDA)</td>
                <td style={TD_STYLE}>
                  <code>e^(my score) ÷ sum of e^(all scores)</code>
                  <div style={{ marginTop: 4 }}><MathFormula tex="\operatorname{softmax}(\mathbf{z})_i = \dfrac{e^{z_i}}{\sum_j e^{z_j}}" /></div>
                </td>
                <td style={TD_STYLE}>
                  • Smooth <strong>argmax</strong> (NOT max!)<br />
                  • <strong>Shift invariant:</strong> adding <code>+c</code> to all scores changes <strong>nothing</strong><br />
                  • <strong className="gn-red">NOT scale invariant:</strong> <code>[1,2,3] → [0.09, 0.25, 0.67]</code> vs <code>[10,20,30] → [0, 0, 1]</code>
                </td>
              </tr>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 800 }} className="gn-green">Sigmoid</td>
                <td style={TD_STYLE}><strong>2 classes</strong> (Binary LDA → Ch. 13 Logistic Reg!)</td>
                <td style={TD_STYLE}>
                  <code>1 ÷ (1 + e^(-score))</code>
                  <div style={{ marginTop: 4 }}><MathFormula tex="\sigma(t) = \dfrac{1}{1 + e^{-t}}" /></div>
                </td>
                <td style={TD_STYLE}>
                  • Special 2-class case of Softmax (<MathFormula tex="\sigma(0) = 0.5" />)<br />
                  • Smooth, always increasing (derivative ≥ 0)<br />
                  • <strong style={{ color: 'var(--amber)' }}>Convex for <MathFormula tex="t < 0" />, Concave for <MathFormula tex="t > 0" /></strong> (Slide 30!)
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <SoftmaxAndSigmoidLab />
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          6. PREVENTING QDA OVERFITTING (Slide 31)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch12-overfit" style={{ scrollMarginTop: 80 }}>
        <h2 className="gn-section-heading">6. QDA Has Too Many Parameters (~<MathFormula tex="C\cdot D^2" />): 3 Exam Fixes (Slide 31)</h2>

        <div style={{ overflowX: 'auto', marginBottom: '0.85rem' }}>
          <table style={TBL_STYLE}>
            <thead>
              <tr>
                <th style={TH_STYLE}>Fix</th>
                <th style={TH_STYLE}>What you simplify</th>
                <th style={TH_STYLE}>What model it becomes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 700 }} className="gn-blue">1. Diagonal covariances</td>
                <td style={TD_STYLE}>Set all off-diagonal correlations in <MathFormula tex="\Sigma_c" /> to 0</td>
                <td style={{ ...TD_STYLE, fontWeight: 700 }}>Gaussian Naïve Bayes (<MathFormula tex="O(CD)" /> params)</td>
              </tr>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 700 }} className="gn-green">2. Weight tying (share Σ)</td>
                <td style={TD_STYLE}>Force every class to share ONE covariance matrix <MathFormula tex="\Sigma" /></td>
                <td style={{ ...TD_STYLE, fontWeight: 700 }}>LDA (<MathFormula tex="O(D^2 + CD)" /> params)</td>
              </tr>
              <tr>
                <td style={{ ...TD_STYLE, fontWeight: 700 }}>3. Go Discriminative</td>
                <td style={TD_STYLE}>Stop modelling <MathFormula tex="p(\mathbf{x})" /> completely; fit <MathFormula tex="p(y\mid\mathbf{x})" /> + regularisation</td>
                <td style={{ ...TD_STYLE, fontWeight: 700 }}>Logistic Regression (Chapter 13!)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          7. SELF-CHECK QUIZ (SLIDES 1–31)
          ═══════════════════════════════════════════════════════════ */}
      <section id="ch12-quiz" style={{ scrollMarginTop: 80 }}>
        <details className="gn-details" style={{ borderTop: 'none', paddingTop: 0, marginTop: 0 }}>
          <summary>Quick self-check ({CH12_QUIZ.length} exam questions from Slides 1–31)</summary>
          <div className="gn-details-body">
            <QuizSection questions={CH12_QUIZ} />
          </div>
        </details>
      </section>
    </article>
  );
}
