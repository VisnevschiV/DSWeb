import { useState, type ReactNode } from 'react';
import { BookOpen, CheckCircle2, Flag, HelpCircle, RotateCcw } from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { CHAPTER_PEDAGOGY, type ChapterPedagogy, type GuidedExerciseSpec, type WorkedExampleSpec } from '../data/chapterMetadata';
import { FORMULA_LIBRARY } from '../data/formulaLibrary';
import { MathFormula } from './Math';

/* ══════════════════════════════════════════════════════════════════
   1. INTERACTIVE FORMULA EXPLORER (Click tokens to inspect!)
   ══════════════════════════════════════════════════════════════════ */
export interface FormulaToken {
  label: string;
  tex: string;
  role: 'data' | 'param' | 'result' | 'error' | 'trap';
  meaning: string;
  dims: string;
  valueExample: string;
  howComputed: string;
}

const ROLE_COLORS: Record<FormulaToken['role'], { color: string; bg: string; tag: string }> = {
  data: { color: 'var(--gn-blue)', bg: 'var(--accent-soft)', tag: 'Data / Input' },
  result: { color: 'var(--gn-green)', bg: 'var(--gn-green-soft)', tag: 'Result / Output' },
  error: { color: 'var(--gn-red)', bg: 'var(--coral-soft)', tag: 'Error / Residual' },
  param: { color: 'var(--violet)', bg: 'var(--violet-soft)', tag: 'Parameter' },
  trap: { color: 'var(--amber)', bg: 'var(--amber-soft)', tag: 'Assumption / Hyperparam' },
};

export function FormulaExplorer({
  title,
  fullTex,
  tokens,
}: {
  title: string;
  fullTex: string;
  tokens: FormulaToken[];
}) {
  const [selected, setSelected] = useState<number>(0);
  const active = tokens[selected] ?? tokens[0];
  const st = ROLE_COLORS[active.role];

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">Interactive Formula Explorer · {title}</span>
        <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
          Click any symbol below to inspect its meaning, dimensions &amp; value
        </span>
      </div>
      <div style={{ overflowX: 'auto', padding: '0.35rem 0.6rem', background: 'var(--bg-subtle)', borderRadius: 8 }}>
        <MathFormula tex={fullTex} display />
      </div>
      <div className="gn-btn-row" style={{ gap: '0.4rem' }}>
        {tokens.map((tok, i) => {
          const rc = ROLE_COLORS[tok.role];
          const isSel = i === selected;
          return (
            <button
              key={tok.label}
              type="button"
              onClick={() => setSelected(i)}
              style={{
                padding: '0.32rem 0.65rem',
                borderRadius: 8,
                border: `1.5px solid ${isSel ? rc.color : 'var(--border-strong)'}`,
                background: isSel ? rc.bg : 'var(--surface)',
                color: rc.color,
                fontWeight: 700,
                fontSize: '0.84rem',
                cursor: 'pointer',
              }}
            >
              <MathFormula tex={tok.tex} />
            </button>
          );
        })}
      </div>
      <div
        className="gn-readout"
        style={{
          fontFamily: 'inherit',
          borderLeft: `3px solid ${st.color}`,
          lineHeight: 1.6,
          fontSize: '0.86rem',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center', marginBottom: '0.2rem' }}>
          <strong style={{ color: st.color }}>
            {active.label} ({st.tag})
          </strong>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Dimensions: {active.dims}
          </span>
        </div>
        <div>
          <strong>What it means:</strong> {active.meaning}
        </div>
        <div>
          <strong>Current numerical example:</strong> <code>{active.valueExample}</code>
        </div>
        <div>
          <strong>How it is calculated:</strong> {active.howComputed}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   2. WORKED EXAMPLE EXERCISE BOX (Problem -> Show Formulas -> Show Results)
   ══════════════════════════════════════════════════════════════════ */
export function WorkedExampleBox({ example }: { example: WorkedExampleSpec }) {
  // 0 = Exercise only (Given + Compute), 1 = Show Formulas, 2 = Show Results & Steps
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [compact, setCompact] = useState(false);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">Try It Yourself · {example.title}</span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${stage >= 1 ? 'active' : ''}`}
            onClick={() => setStage((s) => (s < 1 ? 1 : s))}
          >
            {stage >= 1 ? '✓ Formulas Shown' : '1. Show Formulas'}
          </button>
          <button
            type="button"
            className={`gn-link-btn ${stage >= 2 ? 'active' : ''}`}
            onClick={() => setStage(2)}
          >
            {stage >= 2 ? '✓ Results Shown' : '2. Show Steps & Results'}
          </button>
          {stage >= 2 && (
            <button
              type="button"
              className={`gn-link-btn ${compact ? 'active' : ''}`}
              onClick={() => setCompact((c) => !c)}
            >
              {compact ? 'Full Steps' : 'Compact Exam Answer'}
            </button>
          )}
          {stage > 0 && (
            <button
              type="button"
              className="gn-link-btn"
              onClick={() => {
                setStage(0);
                setCompact(false);
              }}
            >
              Hide / Retry
            </button>
          )}
        </div>
      </div>

      {/* Always visible: GIVEN + WHAT TO COMPUTE (Exercise prompt) */}
      <div className="gn-matrix-block" style={{ marginBottom: stage > 0 ? '0.65rem' : 0 }}>
        <div className="gn-matrix-line">
          <span className="gn-matrix-tag gn-blue">GIVEN</span>
          <div style={{ fontWeight: 600 }}>{example.given}</div>
        </div>
        <div className="gn-matrix-line">
          <span className="gn-matrix-tag" style={{ color: 'var(--violet)' }}>COMPUTE</span>
          <div style={{ fontWeight: 600 }}>{example.find}</div>
        </div>
      </div>

      {stage === 0 && (
        <p className="gn-note" style={{ margin: '0.45rem 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          Work this out on scratch paper first — then click <strong>1. Show Formulas</strong> if you need a nudge, or <strong>2. Show Steps &amp; Results</strong> to check your answers.
        </p>
      )}

      {/* Stage 1+: Formulas & Recognition */}
      {stage >= 1 && (
        <div className="gn-matrix-block" style={{ borderLeftColor: 'var(--gn-blue)', marginBottom: stage >= 2 ? '0.65rem' : 0 }}>
          <div className="gn-matrix-line">
            <span className="gn-matrix-tag" style={{ color: 'var(--amber)' }}>HINT / TIP</span>
            <div>{example.recognise}</div>
          </div>
          <div className="gn-matrix-line">
            <span className="gn-matrix-tag gn-blue">FORMULAS</span>
            <div style={{ overflowX: 'auto' }}><MathFormula tex={example.formulaTex} display /></div>
          </div>
        </div>
      )}

      {/* Stage 2: Full Steps & Results (or Compact Exam Answer) */}
      {stage >= 2 && (
        compact ? (
          <div className="gn-matrix-block" style={{ borderLeftColor: 'var(--gn-green)' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--gn-green)', textTransform: 'uppercase' }}>
              Write this on your exam paper (no calculator)
            </div>
            <div style={{ overflowX: 'auto' }}>
              <MathFormula tex={example.examAnswerTex} display />
            </div>
            <p className="gn-note" style={{ margin: 0, fontSize: '0.86rem' }}>
              {example.examAnswerNote}
            </p>
          </div>
        ) : (
          <div className="gn-matrix-block" style={{ borderLeftColor: 'var(--gn-green)' }}>
            <div className="gn-matrix-line">
              <span className="gn-matrix-tag">SUBSTITUTE</span>
              <div style={{ overflowX: 'auto' }}><MathFormula tex={example.substituteTex} display /></div>
            </div>
            <div className="gn-matrix-line">
              <span className="gn-matrix-tag">CALCULATE</span>
              <div style={{ overflowX: 'auto' }}>
                <MathFormula tex={example.calculateTex} display />
                {example.calculateNote && (
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                    {example.calculateNote}
                  </div>
                )}
              </div>
            </div>
            <div className="gn-matrix-line">
              <span className="gn-matrix-tag gn-green">RESULT</span>
              <div className="gn-green"><strong>{example.result}</strong></div>
            </div>
            <div className="gn-matrix-line">
              <span className="gn-matrix-tag">INTERPRET</span>
              <div>{example.interpret}</div>
            </div>
            <div className="gn-matrix-line">
              <span className="gn-matrix-tag gn-green">VERIFY</span>
              <div>{example.verify}</div>
            </div>
          </div>
        )
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   3. 6-LEVEL INTERACTIVE EXERCISE SOLVER (Level 0 -> Level 5)
   ══════════════════════════════════════════════════════════════════ */
function parseFractionOrNumber(raw: string): number {
  const s = raw.trim().replace(',', '.');
  if (!s) return NaN;
  if (s.includes('/')) {
    const [a, b] = s.split('/').map(Number);
    return b ? a / b : NaN;
  }
  return Number(s);
}

export function GuidedExerciseList({
  chapterId,
  exercises,
}: {
  chapterId: number;
  exercises: GuidedExerciseSpec[];
}) {
  const { progress, recordExercise } = useStudy();
  const [hintLevels, setHintLevels] = useState<Record<string, number>>({});
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [pickedOpt, setPickedOpt] = useState<Record<string, number | null>>({});
  const [feedback, setFeedback] = useState<Record<string, 'correct' | 'wrong' | null>>({});
  const [variantIdx, setVariantIdx] = useState<Record<string, number>>({});

  const bumpHint = (ex: GuidedExerciseSpec, lvl: number) => {
    const cur = hintLevels[ex.id] ?? 0;
    const next = Math.max(cur, lvl);
    setHintLevels((p) => ({ ...p, [ex.id]: next }));
    if (next >= 5) {
      recordExercise(ex.id, chapterId, ex.title, 'revealed', 5);
    }
  };

  const checkNumeric = (ex: GuidedExerciseSpec, targetAnswer: number) => {
    const val = parseFractionOrNumber(inputs[ex.id] ?? '');
    const ok = !Number.isNaN(val) && Math.abs(val - targetAnswer) <= (ex.tolerance ?? 0.02);
    setFeedback((p) => ({ ...p, [ex.id]: ok ? 'correct' : 'wrong' }));
    const used = hintLevels[ex.id] ?? 0;
    if (ok) {
      const outcome = used === 0 ? 'independent' : used >= 5 ? 'revealed' : 'assisted';
      recordExercise(ex.id, chapterId, ex.title, outcome, used);
    } else {
      recordExercise(ex.id, chapterId, ex.title, 'failed', used);
    }
  };

  const checkMcq = (ex: GuidedExerciseSpec, idx: number) => {
    setPickedOpt((p) => ({ ...p, [ex.id]: idx }));
    const ok = idx === ex.correctOption;
    setFeedback((p) => ({ ...p, [ex.id]: ok ? 'correct' : 'wrong' }));
    const used = hintLevels[ex.id] ?? 0;
    if (ok) {
      const outcome = used === 0 ? 'independent' : used >= 5 ? 'revealed' : 'assisted';
      recordExercise(ex.id, chapterId, ex.title, outcome, used);
    } else {
      recordExercise(ex.id, chapterId, ex.title, 'failed', used);
    }
  };

  const markProofSelf = (ex: GuidedExerciseSpec, solved: boolean) => {
    const used = hintLevels[ex.id] ?? 0;
    setFeedback((p) => ({ ...p, [ex.id]: solved ? 'correct' : 'wrong' }));
    if (solved) {
      const outcome = used === 0 ? 'independent' : used >= 5 ? 'revealed' : 'assisted';
      recordExercise(ex.id, chapterId, ex.title, outcome, used);
    } else {
      recordExercise(ex.id, chapterId, ex.title, 'failed', used);
    }
  };

  const retryWithVariant = (ex: GuidedExerciseSpec) => {
    const count = (ex.variants?.length ?? 0) + 1;
    setVariantIdx((p) => ({ ...p, [ex.id]: ((p[ex.id] ?? 0) + 1) % count }));
    setInputs((p) => ({ ...p, [ex.id]: '' }));
    setPickedOpt((p) => ({ ...p, [ex.id]: null }));
    setFeedback((p) => ({ ...p, [ex.id]: null }));
    setHintLevels((p) => ({ ...p, [ex.id]: 0 }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
      {exercises.map((ex, i) => {
        const vIdx = variantIdx[ex.id] ?? 0;
        const activeVariant = vIdx > 0 && ex.variants ? ex.variants[vIdx - 1] : null;
        const prompt = activeVariant?.prompt ?? ex.prompt;
        const answerNum = activeVariant?.numericAnswer ?? ex.numericAnswer;
        const subTex = activeVariant?.level3SubstituteTex ?? ex.level3SubstituteTex;
        const calcTex = activeVariant?.level4NextCalcTex ?? ex.level4NextCalcTex;
        const fullTex = activeVariant?.level5FullTex ?? ex.level5FullTex;
        const fullText = activeVariant?.level5FullText ?? ex.level5FullText;

        const lvl = hintLevels[ex.id] ?? 0;
        const rec = progress.exercises[ex.id];
        const fb = feedback[ex.id];

        const statusLabel = rec
          ? rec.outcome === 'independent'
            ? '✓ Solved independently'
            : rec.outcome === 'assisted'
              ? `✓ Solved with hint (L${rec.maxHintLevel})`
              : rec.outcome === 'revealed'
                ? 'Solution revealed (retry solo!)'
                : 'Needs retry'
          : 'Not attempted';
        const statusColor = rec
          ? rec.outcome === 'independent'
            ? 'var(--gn-green)'
            : rec.outcome === 'assisted'
              ? 'var(--amber)'
              : 'var(--gn-red)'
          : 'var(--text-muted)';

        return (
          <div
            key={ex.id}
            className="gn-lab"
            style={{
              background: 'color-mix(in srgb, var(--bg-subtle) 35%, var(--surface))',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--gn-blue)', textTransform: 'uppercase' }}>
                Exercise {i + 1} · {ex.kind.toUpperCase()} — {ex.title}
              </span>
              <span style={{ fontSize: '0.76rem', fontWeight: 700, color: statusColor, fontFamily: 'var(--font-mono)' }}>
                {statusLabel}
              </span>
            </div>

            <div style={{ fontSize: '0.94rem', fontWeight: 600, color: 'var(--text)', lineHeight: 1.5 }}>
              {prompt}
            </div>
            {ex.promptTex && (
              <div style={{ overflowX: 'auto' }}>
                <MathFormula tex={ex.promptTex} display />
              </div>
            )}

            {/* Answer Controls */}
            {ex.kind === 'mcq' || ex.kind === 'tf' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {ex.options?.map((opt, oi) => {
                  const picked = pickedOpt[ex.id] === oi;
                  const isRight = oi === ex.correctOption;
                  let border = 'var(--gn-rule)';
                  let bg = 'var(--surface)';
                  if (picked && fb === 'correct') {
                    border = 'var(--gn-green)';
                    bg = 'var(--gn-green-soft)';
                  } else if (picked && fb === 'wrong') {
                    border = 'var(--gn-red)';
                    bg = 'var(--coral-soft)';
                  } else if (lvl >= 5 && isRight) {
                    border = 'var(--gn-green)';
                  }
                  return (
                    <button
                      key={oi}
                      type="button"
                      onClick={() => checkMcq(ex, oi)}
                      style={{
                        textAlign: 'left',
                        padding: '0.45rem 0.7rem',
                        borderRadius: 7,
                        border: `1px solid ${border}`,
                        background: bg,
                        color: 'var(--text)',
                        cursor: 'pointer',
                        fontSize: '0.86rem',
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            ) : ex.kind === 'numeric' ? (
              <div className="gn-inline-inputs" style={{ gap: '0.5rem' }}>
                <input
                  type="text"
                  className="gn-num"
                  style={{ width: 170 }}
                  placeholder={ex.placeholder ?? 'Number or fraction (e.g. 3/4)'}
                  value={inputs[ex.id] ?? ''}
                  onChange={(e) => setInputs((p) => ({ ...p, [ex.id]: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && answerNum !== undefined) checkNumeric(ex, answerNum);
                  }}
                />
                <button
                  type="button"
                  className="gn-link-btn active"
                  onClick={() => answerNum !== undefined && checkNumeric(ex, answerNum)}
                >
                  Check answer
                </button>
                {fb === 'correct' && <span className="gn-green" style={{ fontWeight: 700 }}>✓ Correct!</span>}
                {fb === 'wrong' && <span className="gn-red" style={{ fontWeight: 700 }}>✗ Not quite — try a hint below!</span>}
              </div>
            ) : (
              /* Proof / Open-ended self-assessment */
              <div className="gn-btn-row">
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Work this out on paper, then compare against Level 5 and self-grade:
                </span>
                <button
                  type="button"
                  className="gn-link-btn active"
                  onClick={() => markProofSelf(ex, true)}
                >
                  ✓ My derivation matches
                </button>
                <button
                  type="button"
                  className="gn-link-btn"
                  onClick={() => markProofSelf(ex, false)}
                >
                  ✗ Missed a step (flag for retry)
                </button>
              </div>
            )}

            {/* Progressive 5-level Assistance Ladder */}
            <div className="gn-btn-row" style={{ gap: '0.35rem', marginTop: '0.1rem' }}>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                <HelpCircle size={12} /> Help:
              </span>
              {([
                [1, 'L1 Concept'],
                [2, 'L2 Formula'],
                [3, 'L3 Substitution'],
                [4, 'L4 Next step'],
                [5, 'L5 Full solution'],
              ] as const).map(([n, lbl]) => (
                <button
                  key={n}
                  type="button"
                  className={`gn-link-btn ${lvl >= n ? 'active' : ''}`}
                  style={{ fontSize: '0.75rem', padding: '0.18rem 0.45rem' }}
                  onClick={() => bumpHint(ex, n)}
                >
                  {lbl}
                </button>
              ))}
              {ex.variants && ex.variants.length > 0 && (
                <button
                  type="button"
                  className="gn-link-btn"
                  style={{ fontSize: '0.75rem', padding: '0.18rem 0.45rem' }}
                  onClick={() => retryWithVariant(ex)}
                >
                  <RotateCcw size={11} style={{ marginRight: 3 }} />
                  New numbers
                </button>
              )}
            </div>

            {lvl >= 1 && (
              <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem', lineHeight: 1.55, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <div>
                  <strong style={{ color: 'var(--amber)' }}>Level 1 (Concept):</strong> {ex.level1Concept}
                </div>
                {lvl >= 2 && (
                  <div style={{ borderTop: '1px solid var(--gn-rule)', paddingTop: '0.35rem' }}>
                    <strong className="gn-blue">Level 2 (Formula):</strong>
                    <div style={{ overflowX: 'auto' }}><MathFormula tex={ex.level2FormulaTex} display /></div>
                  </div>
                )}
                {lvl >= 3 && (
                  <div style={{ borderTop: '1px solid var(--gn-rule)', paddingTop: '0.35rem' }}>
                    <strong style={{ color: 'var(--violet)' }}>Level 3 (First substitution):</strong>
                    <div style={{ overflowX: 'auto' }}><MathFormula tex={subTex} display /></div>
                  </div>
                )}
                {lvl >= 4 && (
                  <div style={{ borderTop: '1px solid var(--gn-rule)', paddingTop: '0.35rem' }}>
                    <strong>Level 4 (Next calculation):</strong>
                    <div style={{ overflowX: 'auto' }}><MathFormula tex={calcTex} display /></div>
                  </div>
                )}
                {lvl >= 5 && (
                  <div style={{ borderTop: '1px solid var(--gn-rule)', paddingTop: '0.35rem' }}>
                    <strong className="gn-green">Level 5 (Complete worked solution):</strong> {fullText}
                    {fullTex && (
                      <div style={{ overflowX: 'auto' }} className="gn-green">
                        <MathFormula tex={fullTex} display />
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
  );
}

/* ══════════════════════════════════════════════════════════════════
   4. STANDARDISED CHAPTER FRAME (Wraps ALL 18 Chapters!)
   Provides Overview + Big Picture Pipeline + 5-Color Key +
   Mode Switching (LEARN / REVISE / PRACTISE) + Exam Decision Table +
   Worked Example + End-of-Chapter Summary + 6-Level Exercises
   ══════════════════════════════════════════════════════════════════ */
const SPOTLIGHT_STYLES = {
  blue: { color: 'var(--gn-blue)', bg: 'var(--accent-soft)' },
  green: { color: 'var(--gn-green)', bg: 'var(--gn-green-soft)' },
  red: { color: 'var(--gn-red)', bg: 'var(--coral-soft)' },
  purple: { color: 'var(--violet)', bg: 'var(--violet-soft)' },
  amber: { color: 'var(--amber)', bg: 'var(--amber-soft)' },
} as const;
const SUPERVISED_PIPELINE = [
  'Data',
  'Features',
  'Model',
  'Prediction',
  'Loss',
  'Optimisation',
  'Evaluation',
  'Generalisation',
];

const UNSUPERVISED_PIPELINE = [
  'Unlabelled Data',
  'Centring / Scaling',
  'Similarity / Structure',
  'Objective',
  'Algorithm (Lloyd / SVD)',
  'Clusters / Components',
  'Reconstruction / Eval',
];

export function ChapterFrame({
  chapterId,
  children,
  suppressInnerOnPractise = true,
  suppressInnerOnRevise = false,
}: {
  chapterId: number;
  children: ReactNode;
  suppressInnerOnPractise?: boolean;
  suppressInnerOnRevise?: boolean;
}) {
  const { mode, setMode, navigateToChapter, openFormulaModal, progress, setChapterStatus } = useStudy();
  const meta: ChapterPedagogy | undefined = CHAPTER_PEDAGOGY[chapterId];

  if (!meta) return <>{children}</>;

  const pipeline = meta.unsupervised ? UNSUPERVISED_PIPELINE : SUPERVISED_PIPELINE;
  const chapterFormulas = FORMULA_LIBRARY.filter((f) => f.chapterId === chapterId);
  const currentStatus = progress.chapterStatuses[chapterId] ?? 'visited';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      {/* ── A. PLAIN-ENGLISH CHAPTER BRIEFING (Easy to follow!) ── */}
      <section className="gn-sheet" style={{ padding: '1.25rem 1.45rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.7rem' }}>
          <div style={{ flex: '1 1 320px' }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--gn-blue)' }}>
              Chapter {chapterId} · {mode.toUpperCase()} MODE · In Plain Words
            </div>
            <p className="gn-note" style={{ margin: '0.3rem 0 0', fontSize: '1.01rem', color: 'var(--text)', lineHeight: 1.55, fontWeight: 500 }}>
              {meta.plainSummary ?? meta.teaches}
            </p>
          </div>
          <div className="gn-btn-row">
            <button
              type="button"
              className="gn-link-btn"
              onClick={() => openFormulaModal('formulas')}
              title="Open Global Formula Finder (Ctrl/Cmd + K)"
            >
              Formula Finder (Ctrl+K)
            </button>
            <button
              type="button"
              className="gn-link-btn"
              onClick={() => openFormulaModal('refresher')}
            >
              Math Refresher
            </button>
          </div>
        </div>

        {/* ── HIGH-VISIBILITY SPOTLIGHT CARDS: IMPORTANT NOTES & REAL EXAMPLES ── */}
        {meta.spotlights && meta.spotlights.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(215px, 1fr))',
              gap: '0.6rem',
              marginBottom: '0.85rem',
            }}
          >
            {meta.spotlights.map((card) => {
              const st = SPOTLIGHT_STYLES[card.tone];
              return (
                <div
                  key={card.tag + card.headline}
                  style={{
                    padding: '0.62rem 0.78rem',
                    borderRadius: 10,
                    border: `1.6px solid ${st.color}`,
                    background: st.bg,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.24rem',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: st.color,
                    }}
                  >
                    {card.tag}
                  </span>
                  <div style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--text)', lineHeight: 1.3 }}>
                    {card.headline}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.48 }}>
                    {card.detail}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Scary lecture words → Plain English translator (compact & scannable) */}
        {meta.jargonDecoder && meta.jargonDecoder.length > 0 && (
          <details
            open={mode === 'learn'}
            style={{
              padding: '0.5rem 0.72rem',
              borderRadius: 8,
              background: 'var(--bg-subtle)',
              border: '1px solid var(--gn-rule)',
              marginBottom: '0.65rem',
              fontSize: '0.83rem',
              lineHeight: 1.5,
            }}
          >
            <summary style={{ cursor: 'pointer', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--gn-green)' }}>
              Word Translator &amp; 4-Step Path (click to fold/unfold)
            </summary>
            <div style={{ marginTop: '0.45rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.35rem 0.9rem' }}>
              {meta.jargonDecoder.map((item) => (
                <div key={item.term}>
                  <strong>{item.term}</strong> = {item.plain}
                </div>
              ))}
            </div>
            {meta.storySteps && meta.storySteps.length > 0 && (
              <div style={{ marginTop: '0.5rem', paddingTop: '0.45rem', borderTop: '1px solid var(--gn-rule)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.35rem 0.8rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {meta.storySteps.map((step, idx) => (
                  <div key={idx}>
                    <strong className="gn-blue">{idx + 1}.</strong> {step}
                  </div>
                ))}
              </div>
            )}
          </details>
        )}

        {/* Collapsible Pipeline & Color Legend so the top stays clean and uncluttered */}
        <details style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', borderTop: '1px solid var(--gn-rule)', paddingTop: '0.45rem' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--text-muted)' }}>
            Where this fits in the course ({meta.dependsOn} → {meta.appearsLater}) &amp; Color key
          </summary>
          <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.3rem' }}>
              <span style={{ fontWeight: 700, color: 'var(--text-muted)', marginRight: '0.2rem' }}>
                ML FLOW:
              </span>
              {pipeline.map((stage, idx) => {
                const active = meta.pipelineStages.includes(stage);
                return (
                  <span key={stage} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}>
                    <span
                      style={{
                        fontSize: '0.74rem',
                        fontWeight: active ? 700 : 500,
                        padding: '0.14rem 0.46rem',
                        borderRadius: 99,
                        border: `1px solid ${active ? 'var(--gn-blue)' : 'var(--gn-rule)'}`,
                        background: active ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                        color: active ? 'var(--gn-blue)' : 'var(--text-muted)',
                      }}
                    >
                      {stage}
                    </span>
                    {idx < pipeline.length - 1 && (
                      <span style={{ color: 'var(--text-muted)' }}>→</span>
                    )}
                  </span>
                );
              })}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              <span><strong className="gn-blue">Blue</strong> = Your data / inputs</span>
              <span><strong className="gn-green">Green</strong> = Predictions / best answer</span>
              <span><strong className="gn-red">Red</strong> = Mistakes / errors</span>
              <span><strong style={{ color: 'var(--violet)' }}>Purple</strong> = Settings / weights</span>
              <span><strong style={{ color: 'var(--amber)' }}>Orange</strong> = Exam traps / rules</span>
            </div>
          </div>
        </details>

        {meta.materialNote && (
          <div
            style={{
              marginTop: '0.6rem',
              padding: '0.42rem 0.65rem',
              borderRadius: 7,
              background: 'var(--amber-soft)',
              border: '1px solid var(--amber-border)',
              fontSize: '0.79rem',
              color: 'var(--amber)',
            }}
          >
            <strong>Note:</strong> {meta.materialNote}
          </div>
        )}
      </section>

      {/* ── MAIN CONTENT AREA (Mode-aware) ── */}
      {mode === 'learn' && (
        <>
          {children}
          {meta.formulaExplorer && (
            <section className="gn-sheet" style={{ padding: '1.35rem 1.5rem' }}>
              <FormulaExplorer
                title={meta.formulaExplorer.title}
                fullTex={meta.formulaExplorer.fullTex}
                tokens={meta.formulaExplorer.tokens}
              />
            </section>
          )}
          {meta.workedExample && (
            <section className="gn-sheet" style={{ padding: '1.35rem 1.5rem' }}>
              <WorkedExampleBox example={meta.workedExample} />
            </section>
          )}
        </>
      )}

      {mode === 'revise' && (
        suppressInnerOnRevise ? (
          <>{children}</>
        ) : (
        <section className="gn-sheet" style={{ padding: '1.4rem 1.55rem' }}>
          <h2 className="gn-section-heading" style={{ marginBottom: '0.9rem' }}>
            Rapid Revision Sheet · Chapter {chapterId}
          </h2>
          {chapterFormulas.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', marginBottom: '1.2rem' }}>
              {chapterFormulas.map((f) => (
                <div key={f.id} className="gn-matrix-block">
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{f.name}</div>
                  <div style={{ overflowX: 'auto' }}><MathFormula tex={f.tex} display /></div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    <strong>Use when:</strong> {f.whenToUse} ·{' '}
                    <strong style={{ color: 'var(--amber)' }}>Trap:</strong> {f.commonMistake}
                  </div>
                </div>
              ))}
            </div>
          )}
          {meta.workedExample && (
            <div style={{ marginBottom: '1.2rem' }}>
              <WorkedExampleBox example={meta.workedExample} />
            </div>
          )}
          <div style={{ marginTop: '0.5rem' }}>
            <button type="button" className="gn-link-btn" onClick={() => setMode('learn')}>
              <BookOpen size={13} style={{ marginRight: 4 }} />
              Need full explanation &amp; interactive graphs? Switch to LEARN mode
            </button>
          </div>
        </section>
        )
      )}

      {mode === 'practise' && !suppressInnerOnPractise && children}

      {/* ── "IF YOU SEE THIS, DO THIS" EXAM DECISION TABLE (LEARN & REVISE) ── */}
      {(mode === 'learn' || mode === 'revise') && meta.decisionTable.length > 0 && (
        <section className="gn-sheet" style={{ padding: '1.35rem 1.5rem' }}>
          <h2 className="gn-section-heading" style={{ marginBottom: '0.8rem' }}>
            Exam Cheat Guide: If You See This → Do This
          </h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', lineHeight: 1.48 }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-strong)', textAlign: 'left' }}>
                  <th style={{ padding: '0.45rem 0.55rem' }}>If the question asks…</th>
                  <th style={{ padding: '0.45rem 0.55rem' }}>Just do this</th>
                  <th style={{ padding: '0.45rem 0.55rem' }}>Common trap to avoid</th>
                </tr>
              </thead>
              <tbody>
                {meta.decisionTable.map((row) => (
                  <tr key={row.ifYouSee} style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                    <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-blue">{row.ifYouSee}</td>
                    <td style={{ padding: '0.45rem 0.55rem' }}>{row.doThis}</td>
                    <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>{row.watchOut}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ── END-OF-CHAPTER SUMMARY (LEARN & REVISE) ── */}
      {(mode === 'learn' || mode === 'revise') && (
        <section className="gn-sheet" style={{ padding: '1.35rem 1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.8rem' }}>
            <h2 className="gn-section-heading" style={{ margin: 0 }}>
              Quick Wrap-Up &amp; Check-Off
            </h2>
            <div className="gn-btn-row">
              <button
                type="button"
                className={`gn-link-btn ${currentStatus === 'theory' || currentStatus === 'independent' ? 'active' : ''}`}
                onClick={() => setChapterStatus(chapterId, 'theory')}
              >
                <CheckCircle2 size={13} style={{ marginRight: 4 }} />
                Makes sense to me
              </button>
              <button
                type="button"
                className={`gn-link-btn ${currentStatus === 'needs_revision' ? 'active' : ''}`}
                style={{ borderColor: currentStatus === 'needs_revision' ? 'var(--amber)' : undefined, color: currentStatus === 'needs_revision' ? 'var(--amber)' : undefined }}
                onClick={() => setChapterStatus(chapterId, 'needs_revision')}
              >
                <Flag size={13} style={{ marginRight: 4 }} />
                Come back to this later
              </button>
            </div>
          </div>

          <div className="gn-matrix-block">
            <div className="gn-matrix-line">
              <span className="gn-matrix-tag gn-green">Main takeaway</span>
              <div>{meta.summary.mustRemember}</div>
            </div>
            <div className="gn-matrix-line">
              <span className="gn-matrix-tag gn-blue">Do by hand</span>
              <div>{meta.summary.byHand}</div>
            </div>
            <div className="gn-matrix-line">
              <span className="gn-matrix-tag" style={{ color: 'var(--violet)' }}>The &ldquo;why&rdquo;</span>
              <div>{meta.summary.conceptual}</div>
            </div>
            <div className="gn-matrix-line">
              <span className="gn-matrix-tag" style={{ color: 'var(--amber)' }}>Proofs to know</span>
              <div>{meta.summary.derivations}</div>
            </div>
            <div className="gn-matrix-line">
              <span className="gn-matrix-tag">Up next</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <span>{meta.summary.nextConnection}</span>
                {chapterId < 18 && (
                  <button
                    type="button"
                    className="gn-link-btn active"
                    onClick={() => navigateToChapter(chapterId + 1)}
                  >
                    Go to Chapter {chapterId + 1} →
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── CHAPTER ASSESSMENT (6-LEVEL INTERACTIVE EXERCISE SOLVER) ── */}
      {(mode === 'learn' || mode === 'practise') && meta.exercises.length > 0 && (
        <section className="gn-sheet" style={{ padding: '1.35rem 1.5rem' }}>
          <h2 className="gn-section-heading" style={{ marginBottom: '0.4rem' }}>
            Practice Questions · Chapter {chapterId} (Step-by-Step Hints)
          </h2>
          <p className="gn-note" style={{ marginBottom: '0.9rem' }}>
            Try solving it yourself first. Stuck? Reveal one small hint at a time (L1 → L5) instead of jumping straight to the answer.
          </p>
          <GuidedExerciseList chapterId={chapterId} exercises={meta.exercises} />
        </section>
      )}
    </div>
  );
}
