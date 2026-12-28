import { useMemo, useState } from 'react';
import { CheckCircle2, Flag, HelpCircle, RotateCcw, Search } from 'lucide-react';
import { MathFormula } from '../Math';
import type { Ch11ExerciseOutcome, Ch11TopicStatus } from './ch11Progress';

/* ══════════════════════════════════════════════════════════════════
   1. MISCONCEPTION-AWARE PER-TOPIC EXERCISE WIDGET
   ══════════════════════════════════════════════════════════════════ */
export interface MisconceptionTrap {
  matchNum?: number;
  matchTolerance?: number;
  matchOpt?: number;
  feedback: string;
}

export interface TopicExerciseProblem {
  prompt: string;
  formulaTex?: string;
  kind: 'numeric' | 'mcq';
  options?: string[];
  correctOpt?: number;
  numericAnswer?: number;
  tolerance?: number;
  placeholder?: string;
  hint1Concept: string;
  hint2FormulaTex: string;
  hint3SubstituteTex: string;
  fullSolutionTex: string;
  fullSolutionText: string;
  traps?: MisconceptionTrap[];
}

export interface TopicExerciseSpec {
  id: string;
  sectionId: string;
  title: string;
  primary: TopicExerciseProblem;
  alternate: TopicExerciseProblem;
}

function parseMathInput(raw: string): number {
  const s = raw.trim().replace(',', '.');
  if (!s) return NaN;
  if (s.includes('/')) {
    const [a, b] = s.split('/').map(Number);
    return b ? a / b : NaN;
  }
  return Number(s);
}

export function TopicExerciseWidget({
  spec,
  topicStatus,
  exerciseOutcome,
  onSetTopicStatus,
  onSetExerciseOutcome,
}: {
  spec: TopicExerciseSpec;
  topicStatus: Ch11TopicStatus;
  exerciseOutcome?: Ch11ExerciseOutcome;
  onSetTopicStatus: (sectionId: string, st: Ch11TopicStatus) => void;
  onSetExerciseOutcome: (exId: string, sectionId: string, out: Ch11ExerciseOutcome) => void;
}) {
  const [useAlt, setUseAlt] = useState(false);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2 | 3 | 4>(0); // 1=H1, 2=H2, 3=H3, 4=Full
  const [textVal, setTextVal] = useState('');
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; msg: string } | null>(null);

  const prob = useAlt ? spec.alternate : spec.primary;

  const swapExercise = () => {
    setUseAlt((v) => !v);
    setHintLevel(0);
    setTextVal('');
    setPickedOpt(null);
    setStatusMsg(null);
  };

  const checkAnswer = () => {
    if (prob.kind === 'numeric' && prob.numericAnswer !== undefined) {
      const val = parseMathInput(textVal);
      if (Number.isNaN(val)) {
        setStatusMsg({ ok: false, msg: 'Please enter a valid number or fraction (e.g. 1.6 or 8/5).' });
        return;
      }
      const tol = prob.tolerance ?? 0.02;
      if (Math.abs(val - prob.numericAnswer) <= tol) {
        const outcome: Ch11ExerciseOutcome = hintLevel === 0 ? 'solo' : hintLevel >= 4 ? 'revealed' : 'hinted';
        onSetExerciseOutcome(spec.id, spec.sectionId, outcome);
        setStatusMsg({
          ok: true,
          msg:
            outcome === 'solo'
              ? '✓ Spot on — solved independently!'
              : outcome === 'hinted'
                ? '✓ Correct (solved with hints — try "Try another exercise" solo!).'
                : '✓ Matches the full solution — hit "Try another exercise" to verify solo!',
        });
        return;
      }
      // Check known student misconceptions!
      const trap = prob.traps?.find(
        (t) => t.matchNum !== undefined && Math.abs(val - t.matchNum) <= (t.matchTolerance ?? 0.05)
      );
      onSetExerciseOutcome(spec.id, spec.sectionId, 'wrong');
      setStatusMsg({
        ok: false,
        msg: trap
          ? `Misconception caught: ${trap.feedback}`
          : 'Not quite — check your sign, inner derivative, or click "Give me a hint".',
      });
    } else if (prob.kind === 'mcq') {
      if (pickedOpt === null) {
        setStatusMsg({ ok: false, msg: 'Select one of the choices first.' });
        return;
      }
      if (pickedOpt === prob.correctOpt) {
        const outcome: Ch11ExerciseOutcome = hintLevel === 0 ? 'solo' : hintLevel >= 4 ? 'revealed' : 'hinted';
        onSetExerciseOutcome(spec.id, spec.sectionId, outcome);
        setStatusMsg({
          ok: true,
          msg: outcome === 'solo' ? '✓ Spot on — solved independently!' : '✓ Correct!',
        });
      } else {
        const trap = prob.traps?.find((t) => t.matchOpt === pickedOpt);
        onSetExerciseOutcome(spec.id, spec.sectionId, 'wrong');
        setStatusMsg({
          ok: false,
          msg: trap ? `Misconception caught: ${trap.feedback}` : 'Not quite — try a hint or re-check the rule above.',
        });
      }
    }
  };

  const nextHint = () => {
    setHintLevel((h) => {
      const next = Math.min(3, h + 1) as 0 | 1 | 2 | 3 | 4;
      return next;
    });
  };

  const revealFull = () => {
    setHintLevel(4);
    if (exerciseOutcome !== 'solo') {
      onSetExerciseOutcome(spec.id, spec.sectionId, 'revealed');
    }
  };

  const handleDontKnow = () => {
    setHintLevel((h) => (h < 1 ? 1 : h));
    onSetExerciseOutcome(spec.id, spec.sectionId, 'dont_know');
    setStatusMsg({
      ok: false,
      msg: 'Totally fine! Start with Hint 1 below, then step forward one hint at a time.',
    });
  };

  return (
    <div
      className="gn-lab"
      style={{
        borderLeft: `3px solid ${
          topicStatus === 'understood'
            ? 'var(--gn-green)'
            : topicStatus === 'revisit'
              ? 'var(--amber)'
              : 'var(--gn-blue)'
        }`,
      }}
    >
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Try It Yourself · {spec.title} {useAlt ? '(Variant B)' : '(Variant A)'}
        </span>
        <div className="gn-btn-row" style={{ gap: '0.3rem' }}>
          <button
            type="button"
            className={`gn-link-btn ${topicStatus === 'understood' ? 'active' : ''}`}
            style={{ fontSize: '0.74rem', padding: '0.16rem 0.45rem' }}
            onClick={() => onSetTopicStatus(spec.sectionId, 'understood')}
          >
            <CheckCircle2 size={12} style={{ marginRight: 3 }} /> Mark as understood
          </button>
          <button
            type="button"
            className={`gn-link-btn ${topicStatus === 'revisit' ? 'active' : ''}`}
            style={{
              fontSize: '0.74rem',
              padding: '0.16rem 0.45rem',
              color: topicStatus === 'revisit' ? 'var(--amber)' : undefined,
              borderColor: topicStatus === 'revisit' ? 'var(--amber)' : undefined,
            }}
            onClick={() => onSetTopicStatus(spec.sectionId, 'revisit')}
          >
            <Flag size={12} style={{ marginRight: 3 }} /> Revisit later
          </button>
        </div>
      </div>

      <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text)', lineHeight: 1.5 }}>
        {prob.prompt}
      </div>
      {prob.formulaTex && (
        <div style={{ overflowX: 'auto' }}>
          <MathFormula tex={prob.formulaTex} display />
        </div>
      )}

      {prob.kind === 'numeric' ? (
        <div className="gn-inline-inputs" style={{ gap: '0.5rem' }}>
          <input
            type="text"
            className="gn-num"
            style={{ width: 175 }}
            placeholder={prob.placeholder ?? 'Number or fraction'}
            value={textVal}
            onChange={(e) => setTextVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') checkAnswer();
            }}
          />
          <button type="button" className="gn-link-btn active" onClick={checkAnswer}>
            Check answer
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.32rem' }}>
          {prob.options?.map((opt, oi) => (
            <button
              key={oi}
              type="button"
              onClick={() => setPickedOpt(oi)}
              style={{
                textAlign: 'left',
                padding: '0.42rem 0.65rem',
                borderRadius: 7,
                border: `1.5px solid ${pickedOpt === oi ? 'var(--gn-blue)' : 'var(--gn-rule)'}`,
                background: pickedOpt === oi ? 'var(--accent-soft)' : 'var(--surface)',
                color: 'var(--text)',
                cursor: 'pointer',
                fontSize: '0.85rem',
              }}
            >
              {opt}
            </button>
          ))}
          <div>
            <button type="button" className="gn-link-btn active" onClick={checkAnswer}>
              Check answer
            </button>
          </div>
        </div>
      )}

      {statusMsg && (
        <div
          className="gn-readout"
          style={{
            fontFamily: 'inherit',
            fontSize: '0.84rem',
            borderLeft: `3px solid ${statusMsg.ok ? 'var(--gn-green)' : 'var(--gn-red)'}`,
            color: statusMsg.ok ? 'var(--gn-green)' : 'var(--gn-red)',
          }}
        >
          <strong>{statusMsg.msg}</strong>
        </div>
      )}

      {/* Action buttons */}
      <div className="gn-btn-row" style={{ gap: '0.35rem' }}>
        <button type="button" className="gn-link-btn" onClick={nextHint} disabled={hintLevel >= 3}>
          <HelpCircle size={12} style={{ marginRight: 3 }} />
          {hintLevel === 0 ? 'Give me a hint' : hintLevel < 3 ? 'Show next step' : 'All 3 hints shown'}
        </button>
        <button type="button" className="gn-link-btn" onClick={revealFull}>
          Show full solution
        </button>
        <button type="button" className="gn-link-btn" onClick={handleDontKnow}>
          I don&rsquo;t know
        </button>
        <button type="button" className="gn-link-btn" onClick={swapExercise}>
          <RotateCcw size={12} style={{ marginRight: 3 }} /> Try another exercise
        </button>
      </div>

      {hintLevel >= 1 && (
        <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem', lineHeight: 1.55, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <div>
            <strong style={{ color: 'var(--amber)' }}>Hint 1 (Concept):</strong> {prob.hint1Concept}
          </div>
          {hintLevel >= 2 && (
            <div style={{ borderTop: '1px solid var(--gn-rule)', paddingTop: '0.35rem' }}>
              <strong className="gn-blue">Hint 2 (Formula):</strong>
              <div style={{ overflowX: 'auto' }}><MathFormula tex={prob.hint2FormulaTex} display /></div>
            </div>
          )}
          {hintLevel >= 3 && (
            <div style={{ borderTop: '1px solid var(--gn-rule)', paddingTop: '0.35rem' }}>
              <strong style={{ color: 'var(--violet)' }}>Hint 3 (Substitution):</strong>
              <div style={{ overflowX: 'auto' }}><MathFormula tex={prob.hint3SubstituteTex} display /></div>
            </div>
          )}
          {hintLevel >= 4 && (
            <div style={{ borderTop: '1px solid var(--gn-rule)', paddingTop: '0.35rem' }}>
              <strong className="gn-green">Full Solution:</strong> {prob.fullSolutionText}
              <div style={{ overflowX: 'auto' }} className="gn-green"><MathFormula tex={prob.fullSolutionTex} display /></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   2. SECTION 12C: SEARCHABLE CHAPTER 11 FORMULA SHEET & DECISION TABLE
   ══════════════════════════════════════════════════════════════════ */
interface Ch11FormulaRow {
  name: string;
  tex: string;
  symbols: string;
  when: string;
  assumptions: string;
  example: string;
  mistake: string;
}

const CH11_FORMULAS: Ch11FormulaRow[] = [
  {
    name: 'Directional Derivative (Slides 3–4)',
    tex: '\\nabla_{\\mathbf{v}} f(\\mathbf{a}) = \\nabla f(\\mathbf{a})\\cdot\\mathbf{v} = \\|\\nabla f(\\mathbf{a})\\|\\|\\mathbf{v}\\|\\cos\\theta',
    symbols: 'v = unit direction (‖v‖=1), θ = angle to +∇f',
    when: 'Proving +∇f is steepest ascent and −∇f is steepest descent (⊥ contours).',
    assumptions: 'f is differentiable at a.',
    example: 'θ = 0° ⇒ cos θ = 1 (steepest up); θ = 180° ⇒ −1 (steepest down); θ = 90° ⇒ 0 (along contour).',
    mistake: 'Forgetting to require ‖v‖ = 1 when maximising over directions.',
  },
  {
    name: 'Gradient Descent Update (Slide 7)',
    tex: 'x_{t+1} = x_t - \\eta_t f\'(x_t), \\qquad \\mathbf{w}_{t+1} = \\mathbf{w}_t - \\eta_t\\nabla f(\\mathbf{w}_t)',
    symbols: 'x_t = parameter, f(x_t) = loss, f′ = slope, η_t > 0 = learning rate',
    when: 'Iterative minimisation when f′(x) = 0 has no easy closed form.',
    assumptions: 'Differentiable f; choose η small enough to avoid divergence.',
    example: 'f(x)=(4x−3)², x₀=2, η=0.01 ⇒ f′(2)=40 ⇒ x₁ = 2 − 0.4 = 1.6.',
    mistake: 'Updating f(x) instead of x, or adding +ηf′ instead of subtracting!',
  },
  {
    name: 'Least Squares Gradient (Slide 9)',
    tex: 'L_{\\text{SSE}}(\\mathbf{w}) = \\|\\mathbf{X}\\mathbf{w}-\\mathbf{y}\\|_2^2 \\implies \\nabla_{\\mathbf{w}} L = 2\\mathbf{X}^\\top(\\mathbf{X}\\mathbf{w}-\\mathbf{y})',
    symbols: 'X (N×D), w (D×1), y (N×1), e = Xw−y (N×1)',
    when: 'Iterative linear regression when inverting XᵀX is costly.',
    assumptions: 'MSE divides gradient by N; half-MSE divides by 2N.',
    example: 'X=[1,2,3]ᵀ, y=[2,4,6]ᵀ, w₀=1 ⇒ e=[−1,−2,−3]ᵀ ⇒ ∇L = 2(−14) = −28 ⇒ w₁ = 1.28.',
    mistake: 'Forgetting Xᵀ (dimensions won’t match!) or forgetting the bias column of 1s.',
  },
  {
    name: 'Regularised ML & SGD Gradient (Slides 13–15)',
    tex: '\\nabla_{\\mathbf{w}} L = \\frac{1}{N}\\sum_{i=1}^N \\nabla\\ell(\\mathbf{w};\\mathbf{x}_i,y_i) + \\lambda\\nabla R(\\mathbf{w}),\\quad \\text{Updates/epoch}=\\lceil N/B\\rceil',
    symbols: 'N = dataset size, B = mini-batch size (B=1 SGD, B=N Batch)',
    when: 'Huge N (millions of rows) where scanning all N per update is too slow.',
    assumptions: 'Uniform random sample makes E[gᵢ] unbiased for average data-loss gradient.',
    example: 'N = 1000, B = 50 ⇒ Batch: 1, Mini-batch: 20, SGD: 1000 updates/epoch.',
    mistake: 'Using constant η forever in SGD (bounces in noise ball — decay η_t!) or dropping λ∇R(w).',
  },
  {
    name: 'Subgradient Inequality (Slides 17–20)',
    tex: 'f(\\mathbf{x}) \\ge f(\\mathbf{x}_0) + \\mathbf{g}(\\mathbf{x}_0)^\\top(\\mathbf{x}-\\mathbf{x}_0)\\;\\;\\forall\\mathbf{x}',
    symbols: 'g(x₀) ∈ ∂f(x₀) = any supporting hyperplane slope at kink x₀',
    when: 'Convex non-smooth objectives like LASSO (|w|), hinge loss, or ReLU max(z, 0).',
    assumptions: 'Global inequality holds for CONVEX f; 0 ∈ ∂f(x*) ⇔ x* is global min.',
    example: '∂|0| = [−1, 1]; ∂max(0, 0) = [0, 1]; for (x−3)²+|x| at 0: ∂f(0) = [−7, −5].',
    mistake: 'Thinking an undefined derivative means we are at the minimum (false on (x−3)²+|x|!).',
  },
  {
    name: 'Projected Gradient Descent (Slides 21–22)',
    tex: '\\mathbf{z}_{t+1} = \\mathbf{w}_t - \\eta_t\\nabla f(\\mathbf{w}_t), \\qquad \\mathbf{w}_{t+1} = \\arg\\min_{\\mathbf{w}_C\\in C}\\|\\mathbf{z}_{t+1}-\\mathbf{w}_C\\|',
    symbols: 'C = convex feasible set, z_{t+1} = raw GD point, w_{t+1} = closest point in C',
    when: 'Minimising convex f subject to explicit parameter constraints w ∈ C.',
    assumptions: 'C is closed & convex (1D interval = Mathf.Clamp; 2D disk = radial scaling).',
    example: 'min (x−5)² on [0, 3]: raw z = 3.88 ⇒ clamp to 3.0.',
    mistake: 'Clamping each coordinate independently in 2D onto an ℓ₂ ball or ℓ₁ diamond (invalid!).',
  },
  {
    name: "Newton's Method 1D & High-D (Slides 24–28)",
    tex: 'x_{k+1} = x_k - \\frac{f\'(x_k)}{f\'\'(x_k)}, \\qquad H_k(\\mathbf{x}_{k+1}-\\mathbf{x}_k) = -\\mathbf{g}_k',
    symbols: 'g_k = ∇f(x_k), H_k = ∇²f(x_k) Hessian (D + C(D,2) distinct partials)',
    when: 'Twice-differentiable convex f in low/moderate D (1-step exact on quadratics!).',
    assumptions: 'Needs f″ > 0 (H ≻ 0); otherwise can jump to local MAX, saddle point, or divide by 0!',
    example: 'f(x)=(x−5)², x₀=2 ⇒ x₁ = 2 − (−6)/2 = 5 (exact in 1 step!).',
    mistake: 'Assuming Newton always finds a minimum (fails on saddle points & f″ < 0!).',
  },
];

export function Ch11FormulaReference() {
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return CH11_FORMULAS;
    return CH11_FORMULAS.filter((r) =>
      `${r.name} ${r.symbols} ${r.when} ${r.example} ${r.mistake}`.toLowerCase().includes(t)
    );
  }, [q]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.65rem', border: '1px solid var(--border-strong)', borderRadius: 8, background: 'var(--surface)' }}>
        <Search size={15} color="var(--text-muted)" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder='Filter Chapter 11 formulas (e.g. "backtracking", "subgradient", "epoch", "Hessian", "Newton")...'
          style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', color: 'var(--text)', fontSize: '0.86rem' }}
        />
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem', lineHeight: 1.45 }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border-strong)', textAlign: 'left' }}>
              <th style={{ padding: '0.42rem 0.5rem' }}>Formula &amp; Symbols</th>
              <th style={{ padding: '0.42rem 0.5rem' }}>When to use &amp; Assumptions</th>
              <th style={{ padding: '0.42rem 0.5rem' }}>Example &amp; Common Mistake</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.name} style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                <td style={{ padding: '0.48rem 0.5rem', minWidth: 220 }}>
                  <strong>{row.name}</strong>
                  <div style={{ overflowX: 'auto', margin: '0.2rem 0' }}><MathFormula tex={row.tex} /></div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{row.symbols}</div>
                </td>
                <td style={{ padding: '0.48rem 0.5rem' }}>
                  <div><strong className="gn-blue">Use:</strong> {row.when}</div>
                  <div style={{ marginTop: '0.2rem' }}><strong style={{ color: 'var(--amber)' }}>Assumes:</strong> {row.assumptions}</div>
                </td>
                <td style={{ padding: '0.48rem 0.5rem' }}>
                  <div className="gn-green"><strong>Ex:</strong> {row.example}</div>
                  <div className="gn-red" style={{ marginTop: '0.2rem' }}><strong>Trap:</strong> {row.mistake}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   3. MIXED CHAPTER 11 MOCK TEST WITH PER-TOPIC DIAGNOSTIC REPORT
   ══════════════════════════════════════════════════════════════════ */
interface Ch11MockQ {
  id: string;
  topic: string;
  sectionId: string;
  kind: 'mcq' | 'tf' | 'numeric' | 'written';
  prompt: string;
  options?: string[];
  correctOpt?: number;
  numericAnswer?: number;
  tolerance?: number;
  hint: string;
  solution: string;
  nextRec: string;
}

const MOCK_QS: Ch11MockQ[] = [
  {
    id: 'mq1',
    topic: 'Calculus & Hessian',
    sectionId: 'ch11-calc',
    kind: 'mcq',
    prompt: 'At a stationary point ∇f(w*) = 0, the Hessian has eigenvalues λ₁ = +4 and λ₂ = −1. What is w*?',
    options: ['Strict local minimum', 'Strict local maximum', 'Saddle point', 'Inconclusive'],
    correctOpt: 2,
    hint: 'Check the signs of the eigenvalues: positive in one direction, negative in another.',
    solution: 'Mixed positive and negative eigenvalues mean f curves up along v₁ and down along v₂ → saddle point (Slide 5).',
    nextRec: 'Review the Hessian eigenvalue classification table in Section 2.',
  },
  {
    id: 'mq2',
    topic: 'Gradient Descent 1D',
    sectionId: 'ch11-gd',
    kind: 'numeric',
    prompt: 'For f(x) = (3x − 2)² starting at x₀ = 2 with η = 0.05, compute x₁ after 1 Gradient Descent update (don’t forget the inner derivative ×3!).',
    numericAnswer: 0.8,
    tolerance: 0.02,
    hint: 'f′(x) = 2(3x − 2)·3 = 18x − 12; evaluate at x₀ = 2 and subtract η·f′(2) from x₀.',
    solution: 'f′(2) = 18(2) − 12 = 24 → x₁ = 2 − 0.05(24) = 2 − 1.2 = 0.8.',
    nextRec: 'Practice chain-rule derivatives + GD updates in Section 3.',
  },
  {
    id: 'mq3',
    topic: 'Least Squares GD',
    sectionId: 'ch11-ols',
    kind: 'numeric',
    prompt: 'With X = [1, 2]ᵀ, y = [3, 6]ᵀ, no bias, and w₀ = 1, compute the SSE gradient ∇L(w₀) = 2Xᵀ(Xw₀ − y).',
    numericAnswer: -20,
    tolerance: 0.05,
    hint: 'Predictions Xw₀ = [1, 2]ᵀ, errors = [−2, −4]ᵀ, then dot with X and multiply by 2.',
    solution: 'e = [1−3, 2−6]ᵀ = [−2, −4]ᵀ ⇒ Xᵀe = 1(−2) + 2(−4) = −10 ⇒ ∇L = 2(−10) = −20.',
    nextRec: 'Drill the 5-step matrix GD algorithm in Section 4.',
  },
  {
    id: 'mq4',
    topic: 'Step Size & SGD',
    sectionId: 'ch11-sgd',
    kind: 'numeric',
    prompt: 'A dataset has N = 2,000 samples and you use Mini-Batch GD with batch size B = 40. How many weight updates happen in 1 epoch?',
    numericAnswer: 50,
    tolerance: 0.01,
    hint: '1 epoch = one full pass through all N samples, processing B samples per update.',
    solution: 'Updates per epoch = N / B = 2000 / 40 = 50.',
    nextRec: 'Compare Batch, Mini-batch, and SGD updates/epoch in Section 6.',
  },
  {
    id: 'mq5',
    topic: 'Subgradients & PGD',
    sectionId: 'ch11-sub',
    kind: 'tf',
    prompt: 'TRUE or FALSE: If a convex function f(x) is not differentiable at x₀ = 0, then x₀ = 0 must be the global minimum of f.',
    options: ['True', 'False'],
    correctOpt: 1,
    hint: 'Test f(x) = (x − 3)² + |x| at x = 0!',
    solution: 'FALSE! f(x) = (x − 3)² + |x| has a kink at 0, yet ∂f(0) = [−7, −5] does NOT contain 0 — its minimum is at x* = 2.5.',
    nextRec: 'Review undefined derivative vs. 0 ∈ ∂f(x*) in Section 7.',
  },
  {
    id: 'mq6',
    topic: "Newton's Method",
    sectionId: 'ch11-newton',
    kind: 'tf',
    prompt: 'TRUE or FALSE: Newton’s method always moves in a descent direction and always converges to a local minimum on smooth non-convex functions.',
    options: ['True', 'False'],
    correctOpt: 1,
    hint: 'What happens if f″(x_k) < 0 or if the landscape has saddle points (Slide 28)?',
    solution: 'FALSE! Newton searches for stationary points f′(x) = 0; if f″ < 0 it climbs to a local MAXIMUM, and in deep neural nets it gets attracted to saddle points (Slide 28).',
    nextRec: 'Inspect the f″ < 0 and f″ ≈ 0 edge cases in Section 9’s Newton lab.',
  },
  {
    id: 'mq7',
    topic: 'Written Explanation (Backtracking & Projection)',
    sectionId: 'ch11-pgd',
    kind: 'written',
    prompt: 'Short written exam question: Explain in 2 sentences (a) how backtracking line search chooses η_t, and (b) why 2D Projected GD onto a disk ‖w‖₂ ≤ R is NOT equivalent to clamping each coordinate independently to [−R, R].',
    hint: 'Compare (a) halving η until f decreases vs. (b) checking ‖(R, R)‖₂ = R√2 > R!',
    solution: '(a) Start with a large η_t and repeatedly multiply by 0.5 until f(w_t − η_t∇f(w_t)) < f(w_t), then accept. (b) Clamping each axis to [−R, R] projects onto a SQUARE, so corners like (R, R) have Euclidean norm R√2 > R and lie OUTSIDE the disk; true projection scales radially to w·(R/‖w‖₂).',
    nextRec: 'Review Section 5 (Backtracking) and Section 8 (2D Projected GD).',
  },
];

export function Ch11MixedMockTest({
  onJumpToSection,
}: {
  onJumpToSection: (sectionId: string) => void;
}) {
  const [mcqAns, setMcqAns] = useState<Record<string, number>>({});
  const [numAns, setNumAns] = useState<Record<string, string>>({});
  const [writtenSelf, setWrittenSelf] = useState<Record<string, boolean>>({});
  const [usedHint, setUsedHint] = useState<Record<string, boolean>>({});
  const [graded, setGraded] = useState(false);

  const evalQ = (q: Ch11MockQ): boolean => {
    if (q.kind === 'mcq' || q.kind === 'tf') return mcqAns[q.id] === q.correctOpt;
    if (q.kind === 'numeric' && q.numericAnswer !== undefined) {
      const v = parseMathInput(numAns[q.id] ?? '');
      return !Number.isNaN(v) && Math.abs(v - q.numericAnswer) <= (q.tolerance ?? 0.02);
    }
    return Boolean(writtenSelf[q.id]);
  };

  const results = MOCK_QS.map((q) => ({
    q,
    correct: evalQ(q),
    hinted: Boolean(usedHint[q.id]),
  }));

  const soloCount = results.filter((r) => r.correct && !r.hinted).length;
  const hintedCount = results.filter((r) => r.correct && r.hinted).length;
  const missed = results.filter((r) => !r.correct);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Chapter 11 Mixed Mock Test (7 Questions · Conceptual, Numerical, T/F &amp; Short Written)
        </span>
        <button
          type="button"
          className="gn-link-btn"
          onClick={() => {
            setMcqAns({});
            setNumAns({});
            setWrittenSelf({});
            setUsedHint({});
            setGraded(false);
          }}
        >
          Reset Test
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {MOCK_QS.map((q, i) => (
          <div
            key={q.id}
            style={{
              padding: '0.75rem 0.9rem',
              borderRadius: 9,
              border: '1px solid var(--gn-rule)',
              background: 'var(--surface)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.45rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--gn-blue)' }}>
                Q{i + 1} · {q.topic} ({q.kind.toUpperCase()})
              </span>
              <button
                type="button"
                className="gn-link-btn"
                style={{ fontSize: '0.72rem', padding: '0.1rem 0.4rem' }}
                onClick={() => setUsedHint((p) => ({ ...p, [q.id]: true }))}
              >
                {usedHint[q.id] ? 'Hint opened' : 'Show hint'}
              </button>
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{q.prompt}</div>

            {q.options && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.28rem' }}>
                {q.options.map((opt, oi) => (
                  <button
                    key={oi}
                    type="button"
                    onClick={() => !graded && setMcqAns((p) => ({ ...p, [q.id]: oi }))}
                    style={{
                      textAlign: 'left',
                      padding: '0.38rem 0.6rem',
                      borderRadius: 7,
                      border: `1.5px solid ${mcqAns[q.id] === oi ? 'var(--gn-blue)' : 'var(--gn-rule)'}`,
                      background: mcqAns[q.id] === oi ? 'var(--accent-soft)' : 'transparent',
                      color: 'var(--text)',
                      fontSize: '0.84rem',
                      cursor: graded ? 'default' : 'pointer',
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {q.kind === 'numeric' && (
              <input
                type="text"
                className="gn-num"
                style={{ width: 165 }}
                disabled={graded}
                placeholder="Enter exact number"
                value={numAns[q.id] ?? ''}
                onChange={(e) => setNumAns((p) => ({ ...p, [q.id]: e.target.value }))}
              />
            )}

            {q.kind === 'written' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <textarea
                  rows={2}
                  disabled={graded}
                  placeholder="Write your 2-sentence explanation here before grading..."
                  style={{
                    width: '100%',
                    padding: '0.45rem 0.6rem',
                    borderRadius: 7,
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-subtle)',
                    color: 'var(--text)',
                    fontSize: '0.84rem',
                  }}
                />
                <label style={{ fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={Boolean(writtenSelf[q.id])}
                    onChange={(e) => setWrittenSelf((p) => ({ ...p, [q.id]: e.target.checked }))}
                  />
                  <span>After comparing with the solution below, my written explanation covered both points.</span>
                </label>
              </div>
            )}

            {usedHint[q.id] && (
              <div style={{ fontSize: '0.81rem', color: 'var(--amber)' }}>
                <strong>Hint:</strong> {q.hint}
              </div>
            )}

            {graded && (
              <div
                className="gn-readout"
                style={{
                  fontFamily: 'inherit',
                  fontSize: '0.82rem',
                  borderLeft: `3px solid ${evalQ(q) ? 'var(--gn-green)' : 'var(--gn-red)'}`,
                }}
              >
                <strong className={evalQ(q) ? 'gn-green' : 'gn-red'}>
                  {evalQ(q) ? (usedHint[q.id] ? '✓ Correct (with hint)' : '✓ Solved independently!') : '✗ Needs revision'}
                </strong>{' '}
                — {q.solution}
              </div>
            )}
          </div>
        ))}
      </div>

      <div>
        <button type="button" className="gn-link-btn active" onClick={() => setGraded(true)}>
          Grade Chapter 11 Mock Test
        </button>
      </div>

      {graded && (
        <div className="gn-matrix-block" style={{ borderLeftColor: 'var(--gn-green)' }}>
          <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
            Diagnostic Report — Independently solved: <span className="gn-green">{soloCount}/{MOCK_QS.length}</span> ·
            With hints: <span style={{ color: 'var(--amber)' }}>{hintedCount}</span> ·
            Needs revision: <span className="gn-red">{missed.length}</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', fontSize: '0.8rem' }}>
            {results.map((r) => (
              <button
                key={r.q.id}
                type="button"
                className="gn-link-btn"
                style={{
                  borderColor: r.correct ? (r.hinted ? 'var(--amber)' : 'var(--gn-green)') : 'var(--gn-red)',
                  color: r.correct ? (r.hinted ? 'var(--amber)' : 'var(--gn-green)') : 'var(--gn-red)',
                }}
                onClick={() => onJumpToSection(r.q.sectionId)}
              >
                {r.q.topic}: {r.correct ? (r.hinted ? '1/1 (hint)' : '1/1 solo') : '0/1 → review'}
              </button>
            ))}
          </div>

          {missed.length > 0 ? (
            <div style={{ fontSize: '0.85rem' }}>
              <strong className="gn-red">Recommended next focus:</strong> {missed[0].q.nextRec}{' '}
              <button type="button" className="gn-link-btn active" style={{ marginLeft: 6 }} onClick={() => onJumpToSection(missed[0].q.sectionId)}>
                Jump to {missed[0].q.topic} →
              </button>
            </div>
          ) : (
            <div className="gn-green" style={{ fontSize: '0.86rem', fontWeight: 700 }}>
              Every topic passed! Re-run any hint-assisted topics solo to lock in full exam independence.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
