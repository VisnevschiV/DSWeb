import { useState } from 'react';
import { QuizSection, type QuizQuestion } from '../components/ExamTools';
import { MathFormula } from '../components/Math';
import {
  AbsoluteLossToLpLab,
  ConvexSetAndFunctionLab,
  LocalEqualsGlobalLab,
} from '../components/ch10/ConvexOptLabs';

const CH10_QUIZ: QuizQuestion[] = [
  {
    id: 'c10-q1',
    question:
      'In a standard convex optimisation problem min f(x) s.t. gᵢ(x) ≤ 0 and hⱼ(x) = 0, what must be true about f, gᵢ, and hⱼ?',
    options: [
      'f, gᵢ, and hⱼ can all be arbitrary convex functions',
      'f and g₁,…,g_m must be convex, and the equality constraints h₁,…,h_n must be AFFINE',
      'Only f needs to be convex; constraints can be anything',
      'f must be linear and gᵢ must be quadratic',
    ],
    correctIndex: 1,
    explanation:
      'Slide 10: A convex optimisation problem requires convex f, convex inequality constraints gᵢ(x) ≤ 0, and AFFINE equality constraints hⱼ(x) = 0 (a non-affine curved equality constraint is not a convex set!).',
  },
  {
    id: 'c10-q2',
    question:
      'Which of the following is NOT guaranteed to be convex?',
    options: [
      'The intersection of two convex sets C₁ ∩ C₂',
      'The set of positive semidefinite matrices S_+^D',
      'The ℓ₀ “norm” ‖x‖₀ (p = 0)',
      'A polyhedron {x : Ax ≤ b}',
    ],
    correctIndex: 2,
    explanation:
      'Slide 9 explicitly warns: all p-norms ‖·‖_p are convex EXCEPT p = 0! Intersections, polyhedra, norm balls (p ≥ 1), and the PSD cone S_+^D are all convex.',
  },
  {
    id: 'c10-q3',
    question: 'In convex optimisation, what optimal value v* is assigned to an INFEASIBLE problem vs. an UNBOUNDED problem?',
    options: [
      'Infeasible: v* = 0; Unbounded: v* = +∞',
      'Infeasible: v* = +∞; Unbounded: v* = −∞',
      'Infeasible: v* = −∞; Unbounded: v* = +∞',
      'Both have v* = 0',
    ],
    correctIndex: 1,
    explanation:
      'Slide 10 convention: when no point satisfies the constraints (infeasible), v* := +∞; when feasible objective values drop without lower bound (unbounded), v* := −∞.',
  },
  {
    id: 'c10-q4',
    question: 'Why does the “local minimum ⇒ global minimum” proof by contradiction work for convex problems?',
    options: [
      'Because every convex function has a unique derivative everywhere',
      'If a better feasible point y existed with f(y) < f(x*), then by set convexity z = (1−λ)x* + λy stays feasible inside any small B-ball around x*, and by function convexity f(z) ≤ (1−λ)f(x*) + λf(y) < f(x*), contradicting local optimality!',
      'Because convex functions have no constraints',
      'Because every convex problem has a closed-form matrix inverse',
    ],
    correctIndex: 1,
    explanation:
      'Slide 12 proof: convexity of the feasible set C keeps the entire segment inside C, and convexity of f guarantees every interior point z along the segment is strictly lower than f(x*).',
  },
  {
    id: 'c10-q5',
    question:
      'How do we rewrite minimising the absolute (Laplace) loss Σ_{i=1}^N |wᵀxᵢ − yᵢ| as a Linear Program (LP)?',
    options: [
      'Square every term so it becomes a quadratic program',
      'Introduce N slack variables ζ₁,…,ζ_N and minimise Σ ζᵢ subject to wᵀxᵢ − yᵢ ≤ ζᵢ and yᵢ − wᵀxᵢ ≤ ζᵢ for all i ∈ [N]',
      'Drop all negative residuals',
      'It cannot be written as an LP because |·| is non-linear',
    ],
    correctIndex: 1,
    explanation:
      'Slides 16–17: Both linear inequalities together enforce |wᵀxᵢ − yᵢ| ≤ ζᵢ. Minimising Σ ζᵢ pushes every ζᵢ down to exact |wᵀxᵢ − yᵢ|, giving an LP in D + N variables with optimal value P* = L*.',
  },
  {
    id: 'c10-q6',
    question: 'How are Gaussian NLL (OLS) and LASSO classified as convex optimisation problems?',
    options: [
      'Both are Linear Programs (LPs)',
      'Gaussian NLL is an unconstrained convex Quadratic Program (QP); LASSO cannot be an LP (due to its quadratic term) and has no closed form, but can be framed as a QP',
      'Neither is convex',
      'LASSO is an LP while Gaussian NLL is non-convex',
    ],
    correctIndex: 1,
    explanation:
      'Slides 19–20: Gaussian NLL expands to wᵀ(XᵀX)w − 2yᵀXw + const with PSD matrix XᵀX (unconstrained convex QP). LASSO adds λΣ|wᵢ| to that quadratic loss, so it can be rephrased as a QP (or solved iteratively).',
  },
];

const LINF_PTS = [
  { x: 1, y: 2.0 },
  { x: 2, y: 4.5 },
  { x: 3, y: 3.5 },
  { x: 4, y: 6.0 },
];

function L1VsLinfLpVisual() {
  const [slope, setSlope] = useState(1.1);
  const [intercept, setIntercept] = useState(1.2);
  const [mode, setMode] = useState<'l1' | 'linf'>('linf');

  const res = LINF_PTS.map((p) => Math.abs(intercept + slope * p.x - p.y));
  const l1Sum = res.reduce((a, b) => a + b, 0);
  const lInfMax = Math.max(...res);

  const W = 480;
  const H = 200;
  const sx = (x: number) => 42 + ((x - 0.5) / 4.0) * (W - 60);
  const sy = (y: number) => 16 + ((7.5 - y) / 7.0) * (H - 42);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          RS1 Exercise 3(c) Visual: Why <MathFormula tex="L_1" /> uses N separate <MathFormula tex="\zeta_i" /> while <MathFormula tex="L_\infty" /> uses ONE shared <MathFormula tex="\zeta" />
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${mode === 'linf' ? 'active' : ''}`}
            onClick={() => setMode('linf')}
          >
            L∞ Max (ONE shared ζ)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${mode === 'l1' ? 'active' : ''}`}
            onClick={() => setMode('l1')}
          >
            L1 Sum (N individual ζᵢ)
          </button>
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => {
              setSlope(1.1);
              setIntercept(1.2);
            }}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Comparing L1 individual slack bounds vs L-infinity single shared bound tube">
          {[1, 2, 3, 4].map((gx) => (
            <g key={gx}>
              <line x1={sx(gx)} y1={16} x2={sx(gx)} y2={H - 26} stroke="var(--gn-rule)" strokeDasharray="3 4" />
              <text x={sx(gx)} y={H - 10} fontSize="9.5" fill="var(--text-muted)" textAnchor="middle">x={gx}</text>
            </g>
          ))}
          <line x1={42} y1={H - 26} x2={W - 18} y2={H - 26} stroke="var(--text-muted)" />
          <line x1={42} y1={16} x2={42} y2={H - 26} stroke="var(--text-muted)" />

          {/* In L-infinity mode, draw the SINGLE shared corridor ±ζ around the line! */}
          {mode === 'linf' && (
            <polygon
              points={`${sx(0.6)},${sy(intercept + slope * 0.6 + lInfMax)} ${sx(4.4)},${sy(intercept + slope * 4.4 + lInfMax)} ${sx(4.4)},${sy(intercept + slope * 4.4 - lInfMax)} ${sx(0.6)},${sy(intercept + slope * 0.6 - lInfMax)}`}
              fill="var(--gn-green)"
              fillOpacity={0.13}
              stroke="var(--gn-green)"
              strokeDasharray="4 3"
              strokeWidth={1.4}
            />
          )}

          {/* Fitted line */}
          <line
            x1={sx(0.6)}
            y1={sy(intercept + slope * 0.6)}
            x2={sx(4.4)}
            y2={sy(intercept + slope * 4.4)}
            stroke="var(--gn-green)"
            strokeWidth={2.4}
          />

          {/* Data points & individual vertical bars */}
          {LINF_PTS.map((p, i) => {
            const pred = intercept + slope * p.x;
            const isWorst = Math.abs(res[i] - lInfMax) < 1e-6;
            return (
              <g key={i}>
                <line
                  x1={sx(p.x)}
                  y1={sy(p.y)}
                  x2={sx(p.x)}
                  y2={sy(pred)}
                  stroke={mode === 'linf' && isWorst ? 'var(--gn-red)' : 'var(--gn-blue)'}
                  strokeWidth={mode === 'linf' && isWorst ? 3 : 2}
                />
                <circle cx={sx(p.x)} cy={sy(p.y)} r={4.5} fill={mode === 'linf' && isWorst ? 'var(--gn-red)' : 'var(--gn-blue)'} />
                <text x={sx(p.x) + 7} y={sy((p.y + pred) / 2)} fontSize="9.2" fontFamily="var(--font-mono)" fill={mode === 'linf' && isWorst ? 'var(--gn-red)' : 'var(--text-secondary)'}>
                  {mode === 'l1' ? `ζ${i + 1}=${res[i].toFixed(2)}` : isWorst ? `MAX ζ=${res[i].toFixed(2)}` : `${res[i].toFixed(2)}≤ζ`}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Slope w₁</span>
          <input type="range" min={0.4} max={2.0} step={0.05} value={slope} onChange={(e) => setSlope(Number(e.target.value))} />
          <span className="gn-slider-val">w₁ = {slope.toFixed(2)}</span>
        </label>
        <label className="gn-slider-row">
          <span>Bias w₀</span>
          <input type="range" min={0.0} max={2.5} step={0.05} value={intercept} onChange={(e) => setIntercept(Number(e.target.value))} />
          <span className="gn-slider-val">w₀ = {intercept.toFixed(2)}</span>
        </label>
      </div>

      <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem', lineHeight: 1.55 }}>
        {mode === 'linf' ? (
          <>
            <strong className="gn-green">L∞ Minimax LP (RS1 Ex. 3c):</strong> Minimise <strong>ONE shared corridor half-width ζ = {lInfMax.toFixed(2)}</strong>{' '}
            so EVERY point sits inside the green tube <MathFormula tex="\mathbf{w}^\top\mathbf{x}_i - y_i \le \zeta" /> and{' '}
            <MathFormula tex="y_i - \mathbf{w}^\top\mathbf{x}_i \le \zeta" />. Only <strong>D + 1</strong> variables!
          </>
        ) : (
          <>
            <strong className="gn-blue">L1 Sum LP:</strong> Each point gets its own vertical bar <MathFormula tex="\zeta_i" />,
            and the LP minimises their total length <MathFormula tex="\sum \zeta_i = " /> <strong>{l1Sum.toFixed(2)}</strong>. Needs{' '}
            <strong>D + N</strong> variables!
          </>
        )}
      </div>
    </div>
  );
}

export function Chapter10() {
  return (
    <article className="gn-sheet">
      {/* ── Prominent Blue Title & Quiet Color Key ── */}
      <header className="gn-header">
        <h1 className="gn-title">Convex Optimisation</h1>
        <div className="gn-legend" aria-label="Color legend">
          <span className="gn-legend-item gn-blue">
            <span className="gn-swatch-dot" />
            Points, constraints &amp; problem classes (<MathFormula tex="\mathbf{x},\, \mathbf{y},\, \text{LP/QP}" />)
          </span>
          <span className="gn-legend-item gn-green">
            <span className="gn-swatch-line" />
            Convex sets, curves &amp; global optima (<MathFormula tex="C,\, f,\, v^*" />)
          </span>
          <span className="gn-legend-item gn-red">
            <span className="gn-swatch-gap" />
            Chords, non-convex traps &amp; contradiction point (<MathFormula tex="z,\, B" />)
          </span>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════
          1. WHY CONVEX OPTIMISATION?
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">1. Beyond Closed-Form Solutions</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Why we need this</div>
          <div className="gn-body">
            <p className="gn-note">
              Plain Linear Regression and Ridge have neat one-shot formulas, so you just plug in numbers and
              you&rsquo;re done. But LASSO, Absolute Error (<MathFormula tex="|y - \hat{y}|" />), and SVMs{' '}
              <strong>don&rsquo;t have a one-shot formula</strong>. So we have two ways to solve them:
            </p>
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">1. Convex solvers (Ch. 10)</span>
                <div>
                  Rewrite the problem into a standard bowl-shaped format (like a Linear Program) and hand it
                  to a solver — it is <strong>guaranteed</strong> to find the true global best answer!
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">2. Walk downhill step-by-step (Ch. 11)</span>
                <div>
                  Use Gradient Descent / SGD — great for giant datasets, though you have to tune the step
                  size yourself.
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          2. CONVEX SETS & CONVEX FUNCTIONS
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">2. Convex Sets &amp; Convex Functions</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">Convex sets</div>
          <div className="gn-body">
            <div className="gn-math-lg gn-green">
              <MathFormula
                tex="C \subseteq \mathbb{R}^D \text{ is convex} \;\iff\; \forall \mathbf{x},\mathbf{y}\in C,\; \forall \lambda \in [0, 1]:\;\; \lambda\mathbf{x} + (1-\lambda)\mathbf{y} \in C"
                display
              />
            </div>
            <p className="gn-note">
              <strong>In plain words:</strong> a shape is <strong>convex</strong> if it has no dents or
              holes — draw a straight line between ANY two points inside it, and the whole line stays inside!
            </p>
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">5 key convex sets</span>
                <div>
                  1) <MathFormula tex="\mathbb{R}^D" /> · 2) <strong>Intersections</strong>{' '}
                  <MathFormula tex="\bigcap_{i=1}^n C_i" /> · 3) <strong>Norm balls</strong>{' '}
                  <MathFormula tex="\{\mathbf{x} : \|\mathbf{x}\| \le 1\}" /> · 4){' '}
                  <strong>Polyhedra</strong> <MathFormula tex="\{\mathbf{x} : \mathbf{A}\mathbf{x} \le \mathbf{b}\}" />{' '}
                  · 5) <strong>PSD cone</strong> <MathFormula tex="\mathbb{S}_+^D" />.
                </div>
              </div>
            </div>

            <details className="gn-details">
              <summary>Lecture proofs: PSD cone, Norm balls &amp; Polyhedra are convex (Slides 5–7)</summary>
              <div className="gn-details-body">
                <p className="gn-note">
                  <strong>1. PSD cone <MathFormula tex="\mathbb{S}_+^D" />:</strong> Given{' '}
                  <MathFormula tex="\mathbf{A},\mathbf{B}\in\mathbb{S}_+^D" /> and{' '}
                  <MathFormula tex="\lambda\in[0,1]" />, for any <MathFormula tex="\mathbf{x}\in\mathbb{R}^D" />:
                </p>
                <MathFormula
                  tex="\mathbf{x}^\top\big(\lambda\mathbf{A} + (1-\lambda)\mathbf{B}\big)\mathbf{x} = \underbrace{\lambda}_{\ge 0}\underbrace{\mathbf{x}^\top\mathbf{A}\mathbf{x}}_{\ge 0} + \underbrace{(1-\lambda)}_{\ge 0}\underbrace{\mathbf{x}^\top\mathbf{B}\mathbf{x}}_{\ge 0} \ge 0 \;\implies\; \lambda\mathbf{A}+(1-\lambda)\mathbf{B}\in\mathbb{S}_+^D"
                  display
                />
                <p className="gn-note">
                  <strong>2. Norm ball <MathFormula tex="\|\mathbf{x}\|\le 1" /> (triangle inequality):</strong>
                </p>
                <MathFormula
                  tex="\|\lambda\mathbf{x}+(1-\lambda)\mathbf{y}\| \le \|\lambda\mathbf{x}\| + \|(1-\lambda)\mathbf{y}\| = \lambda\|\mathbf{x}\| + (1-\lambda)\|\mathbf{y}\| \le \lambda\cdot 1 + (1-\lambda)\cdot 1 = 1"
                  display
                />
                <p className="gn-note">
                  <strong>3. Polyhedron <MathFormula tex="\mathbf{A}\mathbf{x}\le\mathbf{b}" /> (linearity):</strong>
                </p>
                <MathFormula
                  tex="\mathbf{A}\big(\lambda\mathbf{x}+(1-\lambda)\mathbf{y}\big) = \lambda\underbrace{\mathbf{A}\mathbf{x}}_{\le\mathbf{b}} + (1-\lambda)\underbrace{\mathbf{A}\mathbf{y}}_{\le\mathbf{b}} \le \lambda\mathbf{b} + (1-\lambda)\mathbf{b} = \mathbf{b}"
                  display
                />
              </div>
            </details>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-green">Convex functions</div>
          <div className="gn-body">
            <div className="gn-math-lg gn-green">
              <MathFormula
                tex="f(\lambda\mathbf{x} + (1-\lambda)\mathbf{y}) \;\le\; \lambda f(\mathbf{x}) + (1-\lambda)f(\mathbf{y}) \qquad \forall \lambda \in [0, 1]"
                display
              />
            </div>
            <p className="gn-note">
              <strong>In plain words:</strong> a function is <strong>convex</strong> if it is shaped like a
              bowl — connect any two points on the curve with a straight ruler, and the curve always sits{' '}
              <strong>below or on</strong> the ruler!
            </p>
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">4 key examples</span>
                <div>
                  1) <strong>Affine:</strong> <MathFormula tex="\mathbf{b}^\top\mathbf{x}+c" /> · 2){' '}
                  <strong>Quadratic:</strong>{' '}
                  <MathFormula tex="\frac{1}{2}\mathbf{x}^\top\mathbf{A}\mathbf{x} + \mathbf{b}^\top\mathbf{x} + c" />{' '}
                  with symmetric <strong>PSD</strong> <MathFormula tex="\mathbf{A}" /> · 3){' '}
                  <strong>Nonnegative weighted sums</strong>{' '}
                  <MathFormula tex="\sum w_i f_i(\mathbf{x})\;(w_i\ge 0)" /> · 4){' '}
                  <strong>Norms</strong> <MathFormula tex="\|\cdot\|_p" />{' '}
                  <span className="gn-red"><strong>except p = 0</strong></span>!
                </div>
              </div>
            </div>
            <ConvexSetAndFunctionLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          3. CONVEX OPTIMISATION PROBLEMS & LOCAL = GLOBAL THEOREM
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">3. Convex Optimisation &amp; Why Local = Global</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Standard form</div>
          <div className="gn-body">
            <div className="gn-math-lg gn-blue">
              <MathFormula
                tex="\min_{\mathbf{x}}\; f(\mathbf{x}) \qquad \text{subject to}\quad g_i(\mathbf{x}) \le 0\;\;(i\in[m]),\qquad h_j(\mathbf{x}) = 0\;\;(j\in[n])"
                display
              />
            </div>
            <p className="gn-note">
              <strong>Checklist for a valid convex problem:</strong> your goal <MathFormula tex="f" /> and
              your <MathFormula tex="\le 0" /> fences <MathFormula tex="g_i" /> must be <strong>convex</strong>,
              while any <MathFormula tex="= 0" /> constraints <MathFormula tex="h_j" /> must be{' '}
              <strong>flat straight lines (affine)</strong>! Edge-case conventions: impossible constraints
              (infeasible) <MathFormula tex="\implies v^* = +\infty" />; drops forever (unbounded){' '}
              <MathFormula tex="\implies v^* = -\infty" />.
            </p>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-green">Why convex is magic</div>
          <div className="gn-body">
            <p className="gn-note">
              <strong className="gn-green">The #1 superpower (Slide 11):</strong>{' '}
              In a convex problem, <strong>you can NEVER get stuck in a fake local valley</strong> — any
              bottom you find is automatically the best bottom in the entire world!
            </p>
            <LocalEqualsGlobalLab />

            <details className="gn-details">
              <summary>Proof by contradiction (Slide 12)</summary>
              <div className="gn-details-body">
                <p className="gn-note">
                  Suppose <MathFormula tex="\mathbf{x}^*\in C" /> is locally optimal (so{' '}
                  <MathFormula tex="\exists B > 0" /> with{' '}
                  <MathFormula tex="f(\mathbf{z}) \ge f(\mathbf{x}^*)" /> whenever{' '}
                  <MathFormula tex="\|\mathbf{z}-\mathbf{x}^*\|_2 \le B" />), yet <em>not</em> globally
                  optimal — i.e., there exists feasible <MathFormula tex="\mathbf{y}\in C" /> with{' '}
                  <MathFormula tex="f(\mathbf{y}) < f(\mathbf{x}^*)" />.
                </p>
                <p className="gn-note">
                  1) By convexity of <MathFormula tex="C" />, pick small{' '}
                  <MathFormula tex="\lambda \in (0, 1]" /> so{' '}
                  <MathFormula tex="\mathbf{z} = (1-\lambda)\mathbf{x}^* + \lambda\mathbf{y}" /> lies
                  inside <MathFormula tex="C" /> <em>and</em> inside the <MathFormula tex="B" />-ball
                  around <MathFormula tex="\mathbf{x}^*" />.
                </p>
                <p className="gn-note">
                  2) By convexity of <MathFormula tex="f" />:
                </p>
                <MathFormula
                  tex="f(\mathbf{z}) \;\le\; (1-\lambda)f(\mathbf{x}^*) + \lambda f(\mathbf{y}) \;<\; (1-\lambda)f(\mathbf{x}^*) + \lambda f(\mathbf{x}^*) \;=\; f(\mathbf{x}^*)"
                  display
                />
                <p className="gn-note">
                  <strong className="gn-red">Contradiction</strong> with{' '}
                  <MathFormula tex="f(\mathbf{z}) \ge f(\mathbf{x}^*)" /> inside the{' '}
                  <MathFormula tex="B" />-ball! Hence <MathFormula tex="\mathbf{x}^*" /> must be globally
                  optimal.
                </p>
              </div>
            </details>
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ═══════════════════════════════════════════════════════════
          4. CLASSES OF CONVEX PROBLEMS & ML OBJECTIVES
          ═══════════════════════════════════════════════════════════ */}
      <h2 className="gn-section-heading">4. LP, QCQP, SDP &amp; Transforming ML Losses</h2>

      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label">LP vs QP vs SDP</div>
          <div className="gn-body">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', lineHeight: 1.48, background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '0.45rem 0.55rem' }}>Class</th>
                    <th style={{ padding: '0.45rem 0.55rem' }}>Goal + Fences</th>
                    <th style={{ padding: '0.45rem 0.55rem' }}>ML example</th>
                    <th style={{ padding: '0.45rem 0.55rem' }}>Exam note</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-blue">LP (Linear)</td>
                    <td style={{ padding: '0.45rem 0.55rem' }}>Straight goal <MathFormula tex="\mathbf{c}^\top\mathbf{x}+d" />, straight fences <MathFormula tex="\mathbf{A}\mathbf{x}\le\mathbf{e}" /></td>
                    <td style={{ padding: '0.45rem 0.55rem' }}>Laplace <MathFormula tex="L_1" /> loss &amp; Minimax <MathFormula tex="L_\infty" /> loss</td>
                    <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>No closed form, but fast solvers handle 10k+ vars!</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">QP / QCQP</td>
                    <td style={{ padding: '0.45rem 0.55rem' }}>Quadratic bowl <MathFormula tex="\frac{1}{2}\mathbf{x}^\top\mathbf{B}\mathbf{x}+\mathbf{c}^\top\mathbf{x}+d" /> (PSD <MathFormula tex="\mathbf{B}" />)</td>
                    <td style={{ padding: '0.45rem 0.55rem' }}>OLS, Ridge, LASSO, SVM</td>
                    <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Matrix <MathFormula tex="\mathbf{B}" /> must be PSD for convexity!</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }}>SDP</td>
                    <td style={{ padding: '0.45rem 0.55rem' }}>Optimise over PSD matrices <MathFormula tex="\mathbf{X}\succeq 0" /></td>
                    <td style={{ padding: '0.45rem 0.55rem' }}>Matrix / kernel learning</td>
                    <td style={{ padding: '0.45rem 0.55rem' }}>Most general of the 3: LP ⊂ QP ⊂ SDP.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Side-by-side L1 vs L∞ LP cheat table (RS1 Ex. 3c!) */}
            <div style={{ overflowX: 'auto', marginTop: '0.75rem' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', lineHeight: 1.48, background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '0.45rem 0.55rem' }}>Problem</th>
                    <th style={{ padding: '0.45rem 0.55rem' }}>Helper variables</th>
                    <th style={{ padding: '0.45rem 0.55rem' }}>LP Objective</th>
                    <th style={{ padding: '0.45rem 0.55rem' }}>LP Constraints (for every i)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">Sum of |errors| (<MathFormula tex="L_1" />)</td>
                    <td style={{ padding: '0.45rem 0.55rem' }}><strong>N separate</strong> <MathFormula tex="\zeta_1,\dots,\zeta_N" /> (total <MathFormula tex="D+N" /> vars)</td>
                    <td style={{ padding: '0.45rem 0.55rem' }}><MathFormula tex="\min \sum_{i=1}^N \zeta_i" /></td>
                    <td style={{ padding: '0.45rem 0.55rem' }}><MathFormula tex="\pm(\mathbf{w}^\top\mathbf{x}_i - y_i) \le \zeta_i" /></td>
                  </tr>
                  <tr>
                    <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-blue">Max |error| (<MathFormula tex="L_\infty" />, RS1 3c)</td>
                    <td style={{ padding: '0.45rem 0.55rem' }}><strong>ONE shared</strong> <MathFormula tex="\zeta" /> (total <MathFormula tex="D+1" /> vars)</td>
                    <td style={{ padding: '0.45rem 0.55rem' }}><MathFormula tex="\min \zeta" /></td>
                    <td style={{ padding: '0.45rem 0.55rem' }}><MathFormula tex="\pm(\mathbf{w}^\top\mathbf{x}_i - y_i) \le \zeta" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-green">Absolute loss → LP</div>
          <div className="gn-body">
            <p className="gn-note">
              <strong>How to kill ugly absolute values <MathFormula tex="|\cdot|" /> for an LP solver:</strong>{' '}
              An LP solver only understands straight inequalities — it hates <MathFormula tex="|\cdot|" />.
              So for each data point <MathFormula tex="i" />, invent a helper ceiling{' '}
              <MathFormula tex="\zeta_i" /> and say &ldquo;the error is at most <MathFormula tex="\zeta_i" />{' '}
              in BOTH the + and − directions&rdquo;. Minimising <MathFormula tex="\sum \zeta_i" /> pushes
              every ceiling tightly down to the exact error!
            </p>
            <div className="gn-math-lg gn-green">
              <MathFormula
                tex="\min_{\mathbf{w},\boldsymbol{\zeta}} \sum_{i=1}^{N}\zeta_i \qquad \text{s.t.}\quad \mathbf{w}^\top\mathbf{x}_i - y_i \le \zeta_i \;\;\text{and}\;\; y_i - \mathbf{w}^\top\mathbf{x}_i \le \zeta_i \quad \forall i\in[N]"
                display
              />
            </div>

            <AbsoluteLossToLpLab />

            <p className="gn-note" style={{ marginTop: '0.4rem' }}>
              <strong>Revision Sheet 1, Exercise 3(c) — Minimax <MathFormula tex="L_\infty" /> Loss as LP:</strong>{' '}
              To minimise the <em>maximum</em> absolute error{' '}
              <MathFormula tex="L_\infty(\mathbf{w}) = \max_{i\in[N]} |\mathbf{x}_i^\top\mathbf{w} - y_i|" />,
              replace the <MathFormula tex="N" /> individual variables with <strong>one single shared ceiling <MathFormula tex="\zeta" /></strong>:
            </p>
            <div className="gn-math-lg gn-blue">
              <MathFormula
                tex="\min_{\mathbf{w},\,\zeta}\; \zeta \qquad \text{s.t.}\quad \mathbf{w}^\top\mathbf{x}_i - y_i \le \zeta \;\;\text{and}\;\; y_i - \mathbf{w}^\top\mathbf{x}_i \le \zeta \quad \forall i\in[N]"
                display
              />
            </div>

            <L1VsLinfLpVisual />

            <details className="gn-details">
              <summary>Equivalence proof: L* = P* (Slide 17)</summary>
              <div className="gn-details-body">
                <p className="gn-note">
                  <strong>1) Show <MathFormula tex="L^* \ge P^*" />:</strong> Let{' '}
                  <MathFormula tex="\mathbf{w}^L" /> minimise <MathFormula tex="\mathcal{L}" /> and set{' '}
                  <MathFormula tex="\zeta_i = |(\mathbf{w}^L)^\top\mathbf{x}_i - y_i|" />. Then{' '}
                  <MathFormula tex="(\mathbf{w}^L, \boldsymbol{\zeta})" /> is feasible for the LP, so{' '}
                  <MathFormula tex="L^* = \sum_i \zeta_i \ge P^*" />.
                </p>
                <p className="gn-note">
                  <strong>2) Show <MathFormula tex="L^* \le P^*" />:</strong> Let{' '}
                  <MathFormula tex="(\mathbf{w}^P, \boldsymbol{\zeta}^P)" /> minimise the LP. Both
                  constraints enforce{' '}
                  <MathFormula tex="|(\mathbf{w}^P)^\top\mathbf{x}_i - y_i| \le \zeta_i^P" />, so{' '}
                  <MathFormula tex="L^* \le \mathcal{L}(\mathbf{w}^P) = \sum_i |(\mathbf{w}^P)^\top\mathbf{x}_i - y_i| \le \sum_i \zeta_i^P = P^*" />.
                </p>
                <p className="gn-note">
                  Combining (1) and (2): <strong className="gn-green"><MathFormula tex="L^* = P^*" /></strong>,
                  so <MathFormula tex="\mathbf{w}^P" /> minimises <MathFormula tex="\mathcal{L}(\mathbf{w})" />!
                </p>
              </div>
            </details>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-blue">OLS &amp; LASSO</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Gaussian NLL / OLS</span>
                <div>
                  <MathFormula tex="\mathbf{w}^\top(\mathbf{X}^\top\mathbf{X})\mathbf{w} - 2\mathbf{y}^\top\mathbf{X}\mathbf{w} + \text{const}" />{' '}
                  → <strong>unconstrained convex QP</strong> (since{' '}
                  <MathFormula tex="\mathbf{X}^\top\mathbf{X}" /> is PSD).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">LASSO (ℓ₁)</span>
                <div>
                  <MathFormula tex="\mathbf{w}^\top\mathbf{X}^\top\mathbf{X}\mathbf{w} - 2\mathbf{y}^\top\mathbf{X}\mathbf{w} + \mathbf{y}^\top\mathbf{y} + \lambda\sum|w_i|" />{' '}
                  → cannot be LP (quadratic term), no closed form, <strong>can be framed as a QP</strong>{' '}
                  (or solved via Ch. 11 general optimisation methods).
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      {/* ── Expandable Exam Self-Check ── */}
      <details className="gn-details">
        <summary>Quick self-check ({CH10_QUIZ.length} exam questions)</summary>
        <div className="gn-details-body">
          <QuizSection questions={CH10_QUIZ} />
        </div>
      </details>
    </article>
  );
}
