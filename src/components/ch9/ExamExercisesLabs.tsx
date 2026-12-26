import { useState } from 'react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   SECTION 7 LAB: Revision Sheet 1, Exercise 2(b) — Discrete MLE
   Dataset (8 rows): (1,0,0), (0,1,0), (0,1,1), (1,0,0),
                     (0,0,1), (0,1,0), (1,0,1), (1,1,1)
   P(X=1)=θ₁, P(Y≠X|X)=θ₂, P(Z=0|X)=θ₃, Y ⊥ Z | X
   ══════════════════════════════════════════════════════════════════ */

interface ObsRow {
  idx: number;
  x: 0 | 1;
  y: 0 | 1;
  z: 0 | 1;
}

const REV1_DATA: ObsRow[] = [
  { idx: 1, x: 1, y: 0, z: 0 },
  { idx: 2, x: 0, y: 1, z: 0 },
  { idx: 3, x: 0, y: 1, z: 1 },
  { idx: 4, x: 1, y: 0, z: 0 },
  { idx: 5, x: 0, y: 0, z: 1 },
  { idx: 6, x: 0, y: 1, z: 0 },
  { idx: 7, x: 1, y: 0, z: 1 },
  { idx: 8, x: 1, y: 1, z: 1 },
];

function factorsForRow(r: ObsRow) {
  const f1 = r.x === 1 ? 'θ₁' : '(1−θ₁)';
  const f2 = r.y !== r.x ? 'θ₂' : '(1−θ₂)';
  const f3 = r.z === 0 ? 'θ₃' : '(1−θ₃)';
  return {
    t1: r.x === 1,
    t2: r.y !== r.x,
    t3: r.z === 0,
    f1,
    f2,
    f3,
  };
}

export function DiscreteExamMleLab() {
  const [mode, setMode] = useState<'walkthrough' | 'practice'>('walkthrough');
  const [processedCount, setProcessedCount] = useState<number>(1);
  const [showDerivStage, setShowDerivStage] = useState<number>(0);

  // Practice mode inputs (exponents + final answers)
  const [expInputs, setExpInputs] = useState({
    t1: '',
    o1: '',
    t2: '',
    o2: '',
    t3: '',
    o3: '',
  });
  const [estInputs, setEstInputs] = useState({ th1: '', th2: '', th3: '' });
  const [practiceChecked, setPracticeChecked] = useState(false);
  const [practiceRevealStage, setPracticeRevealStage] = useState(0);

  const activeRow = REV1_DATA[Math.max(0, processedCount - 1)];
  const activeFactors = factorsForRow(activeRow);

  // Live counters across rows 1..processedCount
  const counters = REV1_DATA.slice(0, processedCount).reduce(
    (acc, r) => {
      const f = factorsForRow(r);
      if (f.t1) acc.t1++; else acc.o1++;
      if (f.t2) acc.t2++; else acc.o2++;
      if (f.t3) acc.t3++; else acc.o3++;
      return acc;
    },
    { t1: 0, o1: 0, t2: 0, o2: 0, t3: 0, o3: 0 }
  );

  const parseFracOrNum = (raw: string): number => {
    const s = raw.trim();
    if (!s) return NaN;
    if (s.includes('/')) {
      const [a, b] = s.split('/').map(Number);
      return b ? a / b : NaN;
    }
    return Number(s);
  };

  const expCorrect = {
    t1: Number(expInputs.t1) === 4,
    o1: Number(expInputs.o1) === 4,
    t2: Number(expInputs.t2) === 6,
    o2: Number(expInputs.o2) === 2,
    t3: Number(expInputs.t3) === 4,
    o3: Number(expInputs.o3) === 4,
  };
  const estCorrect = {
    th1: Math.abs(parseFracOrNum(estInputs.th1) - 0.5) < 0.01,
    th2: Math.abs(parseFracOrNum(estInputs.th2) - 0.75) < 0.01,
    th3: Math.abs(parseFracOrNum(estInputs.th3) - 0.5) < 0.01,
  };

  const resetAll = () => {
    setProcessedCount(1);
    setShowDerivStage(0);
    setExpInputs({ t1: '', o1: '', t2: '', o2: '', t3: '', o3: '' });
    setEstInputs({ th1: '', th2: '', th3: '' });
    setPracticeChecked(false);
    setPracticeRevealStage(0);
  };

  const cellHighlight = (active: boolean, bg: string, border: string) => ({
    padding: '0.26rem 0.45rem',
    background: active ? bg : undefined,
    outline: active ? `2px solid ${border}` : undefined,
    borderRadius: active ? 4 : undefined,
    fontWeight: active ? 700 : 500,
    fontFamily: 'var(--font-mono)',
  });

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Revision Sheet 1, Exercise 2(b) — Turning Probability Tables into an MLE
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${mode === 'walkthrough' ? 'active' : ''}`}
            onClick={() => setMode('walkthrough')}
          >
            Visual Walkthrough
          </button>
          <button
            type="button"
            className={`gn-link-btn ${mode === 'practice' ? 'active' : ''}`}
            onClick={() => setMode('practice')}
          >
            Practice Mode (Fill In Yourself)
          </button>
          <button type="button" className="gn-link-btn" onClick={resetAll}>
            Reset
          </button>
        </div>
      </div>

      {/* The 3 Colour-Coded Probability Tables */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: '0.7rem',
        }}
      >
        {/* Table 1: X (Blue) */}
        <div style={{ border: '1px solid var(--accent-border)', borderRadius: 8, padding: '0.5rem 0.65rem', background: 'var(--surface)' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' }} className="gn-blue">
            Table 1: p(X | θ₁)
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--gn-rule)', color: 'var(--text-muted)', textAlign: 'left' }}>
                <th style={{ padding: '0.2rem 0.35rem' }}>x</th>
                <th style={{ padding: '0.2rem 0.35rem' }}>prob</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: '0.22rem 0.35rem', fontFamily: 'var(--font-mono)' }}>0</td>
                <td style={cellHighlight(mode === 'walkthrough' && activeRow.x === 0, 'var(--accent-soft)', 'var(--gn-blue)')}>1 − θ₁</td>
              </tr>
              <tr>
                <td style={{ padding: '0.22rem 0.35rem', fontFamily: 'var(--font-mono)' }}>1</td>
                <td style={cellHighlight(mode === 'walkthrough' && activeRow.x === 1, 'var(--accent-soft)', 'var(--gn-blue)')}>θ₁</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Table 2: Y | X (Green) */}
        <div style={{ border: '1px solid var(--teal-border)', borderRadius: 8, padding: '0.5rem 0.65rem', background: 'var(--surface)' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' }} className="gn-green">
            Table 2: p(Y | X, θ₂) — “Y ≠ X has prob θ₂”
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--gn-rule)', color: 'var(--text-muted)', textAlign: 'left' }}>
                <th style={{ padding: '0.2rem 0.35rem' }}>x, y</th>
                <th style={{ padding: '0.2rem 0.35rem' }}>prob</th>
              </tr>
            </thead>
            <tbody>
              {([
                [0, 0, '1 − θ₂'],
                [0, 1, 'θ₂'],
                [1, 0, 'θ₂'],
                [1, 1, '1 − θ₂'],
              ] as const).map(([x, y, expr]) => (
                <tr key={`${x}-${y}`}>
                  <td style={{ padding: '0.2rem 0.35rem', fontFamily: 'var(--font-mono)' }}>({x}, {y})</td>
                  <td
                    style={cellHighlight(
                      mode === 'walkthrough' && activeRow.x === x && activeRow.y === y,
                      'var(--gn-green-soft)',
                      'var(--gn-green)'
                    )}
                  >
                    {expr}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Table 3: Z | X (Amber) */}
        <div style={{ border: '1px solid var(--amber-border)', borderRadius: 8, padding: '0.5rem 0.65rem', background: 'var(--surface)' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem', color: 'var(--amber)' }}>
            Table 3: p(Z | X, θ₃) — “Z = 0 has prob θ₃”
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--gn-rule)', color: 'var(--text-muted)', textAlign: 'left' }}>
                <th style={{ padding: '0.2rem 0.35rem' }}>x, z</th>
                <th style={{ padding: '0.2rem 0.35rem' }}>prob</th>
              </tr>
            </thead>
            <tbody>
              {([
                [0, 0, 'θ₃'],
                [0, 1, '1 − θ₃'],
                [1, 0, 'θ₃'],
                [1, 1, '1 − θ₃'],
              ] as const).map(([x, z, expr]) => (
                <tr key={`${x}-${z}`}>
                  <td style={{ padding: '0.2rem 0.35rem', fontFamily: 'var(--font-mono)' }}>({x}, {z})</td>
                  <td
                    style={cellHighlight(
                      mode === 'walkthrough' && activeRow.x === x && activeRow.z === z,
                      'var(--amber-soft)',
                      'var(--amber)'
                    )}
                  >
                    {expr}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {mode === 'walkthrough' ? (
        <>
          {/* Stepper controls */}
          <div className="gn-action-row" style={{ flexWrap: 'wrap', gap: '0.45rem' }}>
            <div className="gn-btn-row">
              <button
                type="button"
                className={`gn-link-btn ${processedCount === 1 ? 'active' : ''}`}
                onClick={() => setProcessedCount(1)}
              >
                Step 1: Row 1 only
              </button>
              <button
                type="button"
                className={`gn-link-btn ${processedCount === 2 ? 'active' : ''}`}
                onClick={() => setProcessedCount(2)}
              >
                Step 2: Multiply 2 rows
              </button>
              <button
                type="button"
                className="gn-link-btn"
                disabled={processedCount >= 8}
                onClick={() => setProcessedCount((c) => Math.min(8, c + 1))}
              >
                + Next row ({processedCount}/8)
              </button>
              <button
                type="button"
                className={`gn-link-btn ${processedCount === 8 ? 'active' : ''}`}
                onClick={() => setProcessedCount(8)}
              >
                Process all 8 rows
              </button>
            </div>
          </div>

          {/* Explanation of current row lookup */}
          <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.84rem', lineHeight: 1.55 }}>
            <strong>Active Row #{activeRow.idx}: (X={activeRow.x}, Y={activeRow.y}, Z={activeRow.z})</strong>{' '}
            Because <MathFormula tex="Y \perp Z \mid X" />, the joint probability of this single row is simply the
            product of the three highlighted table entries:
            <div style={{ fontFamily: 'var(--font-mono)', marginTop: '0.25rem' }}>
              p({activeRow.x}, {activeRow.y}, {activeRow.z}) ={' '}
              <strong className="gn-blue">{activeFactors.f1}</strong> ×{' '}
              <strong className="gn-green">{activeFactors.f2}</strong> ×{' '}
              <strong style={{ color: 'var(--amber)' }}>{activeFactors.f3}</strong>
            </div>
          </div>

          {/* Dataset table + Live counters side-by-side */}
          <div className="gn-plots-grid" style={{ alignItems: 'start', gap: '1rem' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-strong)', color: 'var(--text-muted)', textAlign: 'left' }}>
                    <th style={{ padding: '0.28rem 0.4rem' }}>Row</th>
                    <th style={{ padding: '0.28rem 0.4rem' }}>X Y Z</th>
                    <th style={{ padding: '0.28rem 0.4rem' }}>Joint prob factor p(x,y,z | θ)</th>
                  </tr>
                </thead>
                <tbody>
                  {REV1_DATA.map((r) => {
                    const f = factorsForRow(r);
                    const done = r.idx <= processedCount;
                    const isCurrent = r.idx === processedCount;
                    return (
                      <tr
                        key={r.idx}
                        onClick={() => setProcessedCount(r.idx)}
                        style={{
                          cursor: 'pointer',
                          borderBottom: '1px solid var(--gn-rule)',
                          opacity: done ? 1 : 0.42,
                          background: isCurrent ? 'var(--gn-blue-soft)' : undefined,
                        }}
                      >
                        <td style={{ padding: '0.28rem 0.4rem' }}>#{r.idx}</td>
                        <td style={{ padding: '0.28rem 0.4rem', fontWeight: 700 }}>
                          {r.x} &nbsp;{r.y} &nbsp;{r.z}
                        </td>
                        <td style={{ padding: '0.28rem 0.4rem' }}>
                          {done ? (
                            <>
                              <span className="gn-blue">{f.f1}</span> ·{' '}
                              <span className="gn-green">{f.f2}</span> ·{' '}
                              <span style={{ color: 'var(--amber)' }}>{f.f3}</span>
                            </>
                          ) : (
                            <span style={{ color: 'var(--text-muted)' }}>click to include</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Live Exponent Counters */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text)' }}>
                Live Factor Counters (rows 1–{processedCount}) → Exponents!
              </div>
              <div className="gn-readout" style={{ lineHeight: 1.8 }}>
                <div>
                  <span className="gn-blue"><strong>θ₁</strong> count = <strong>{counters.t1}</strong></span> &nbsp;·&nbsp;{' '}
                  <span className="gn-blue">(1 − θ₁) count = <strong>{counters.o1}</strong></span>
                </div>
                <div>
                  <span className="gn-green"><strong>θ₂</strong> count = <strong>{counters.t2}</strong></span> &nbsp;·&nbsp;{' '}
                  <span className="gn-green">(1 − θ₂) count = <strong>{counters.o2}</strong></span>
                </div>
                <div>
                  <span style={{ color: 'var(--amber)', fontWeight: 700 }}>θ₃ count = {counters.t3}</span> &nbsp;·&nbsp;{' '}
                  <span style={{ color: 'var(--amber)' }}>(1 − θ₃) count = <strong>{counters.o3}</strong></span>
                </div>
              </div>

              <div
                style={{
                  padding: '0.65rem 0.75rem',
                  background: 'var(--surface)',
                  border: '1px solid var(--gn-blue)',
                  borderRadius: 8,
                  overflowX: 'auto',
                }}
              >
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                  Current Likelihood (product of first {processedCount} row{processedCount > 1 ? 's' : ''}):
                </div>
                <MathFormula
                  tex={`L(\\boldsymbol{\\theta}) = \\color{#2563eb}{\\theta_1^{${counters.t1}}(1-\\theta_1)^{${counters.o1}}}\\;\\color{#16a34a}{\\theta_2^{${counters.t2}}(1-\\theta_2)^{${counters.o2}}}\\;\\color{#b45309}{\\theta_3^{${counters.t3}}(1-\\theta_3)^{${counters.o3}}}`}
                  display
                />
              </div>

              {processedCount === 8 && (
                <div className="gn-btn-row">
                  <button
                    type="button"
                    className={`gn-link-btn ${showDerivStage >= 1 ? 'active' : ''}`}
                    onClick={() => setShowDerivStage(1)}
                  >
                    1. Take Log
                  </button>
                  <button
                    type="button"
                    className={`gn-link-btn ${showDerivStage >= 2 ? 'active' : ''}`}
                    onClick={() => setShowDerivStage(2)}
                  >
                    2. Partial Derivatives = 0
                  </button>
                  <button
                    type="button"
                    className={`gn-link-btn ${showDerivStage >= 3 ? 'active' : ''}`}
                    onClick={() => setShowDerivStage(3)}
                  >
                    3. Final MLE &amp; Counting Shortcut
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Progressive Log-Likelihood & Derivatives Reveal once all 8 rows processed */}
          {processedCount === 8 && showDerivStage >= 1 && (
            <div className="gn-matrix-block" style={{ marginTop: '0.2rem' }}>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Log-likelihood</span>
                <div>
                  <MathFormula
                    tex="\text{LL}(\boldsymbol{\theta}) = \color{#2563eb}{4\ln\theta_1 + 4\ln(1-\theta_1)} + \color{#16a34a}{6\ln\theta_2 + 2\ln(1-\theta_2)} + \color{#b45309}{4\ln\theta_3 + 4\ln(1-\theta_3)}"
                    display
                  />
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Notice how the three parameters <strong>completely decouple</strong> into three independent sums!
                  </span>
                </div>
              </div>
              {showDerivStage >= 2 && (
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag gn-green">Partials = 0</span>
                  <div>
                    <MathFormula
                      tex="\frac{\partial\text{LL}}{\partial\theta_1} = \frac{4}{\theta_1} - \frac{4}{1-\theta_1} = 0 \implies 4(1-\theta_1) = 4\theta_1 \implies \hat{\theta}_1 = \frac{4}{8} = \frac{1}{2}"
                      display
                    />
                    <MathFormula
                      tex="\frac{\partial\text{LL}}{\partial\theta_2} = \frac{6}{\theta_2} - \frac{2}{1-\theta_2} = 0 \implies 6(1-\theta_2) = 2\theta_2 \implies \hat{\theta}_2 = \frac{6}{8} = \frac{3}{4}"
                      display
                    />
                    <MathFormula
                      tex="\frac{\partial\text{LL}}{\partial\theta_3} = \frac{4}{\theta_3} - \frac{4}{1-\theta_3} = 0 \implies 4(1-\theta_3) = 4\theta_3 \implies \hat{\theta}_3 = \frac{4}{8} = \frac{1}{2}"
                      display
                    />
                  </div>
                </div>
              )}
              {showDerivStage >= 3 && (
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag gn-red">Why counting works!</span>
                  <div style={{ fontSize: '0.88rem' }}>
                    Whenever a parameter <MathFormula tex="\theta" /> appears as{' '}
                    <MathFormula tex="\theta^{a}(1-\theta)^{b}" />, setting{' '}
                    <MathFormula tex="\frac{a}{\theta} - \frac{b}{1-\theta} = 0" /> <strong>always</strong> solves to{' '}
                    <strong className="gn-green"><MathFormula tex="\hat{\theta} = \frac{a}{a + b}" /></strong>!
                    So formally taking the derivative gives the exact same answer as counting:
                    <br />• <MathFormula tex="\hat{\theta}_1" /> = fraction of rows with <MathFormula tex="X=1" /> = <strong>4/8</strong>
                    <br />• <MathFormula tex="\hat{\theta}_2" /> = fraction of rows with <MathFormula tex="Y \neq X" /> = <strong>6/8</strong>
                    <br />• <MathFormula tex="\hat{\theta}_3" /> = fraction of rows with <MathFormula tex="Z=0" /> = <strong>4/8</strong>
                    <br />
                    <em>Exam tip:</em> Use counting to check your answer in 10 seconds, and write the 3-line derivative proof to earn all 20 marks!
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        /* PRACTICE MODE: Student enters exponents & final estimates before revealing */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <p className="gn-note" style={{ margin: 0 }}>
            <strong>Try it yourself using the 3 tables above and the 8 rows</strong>{' '}
            <code>(1,0,0), (0,1,0), (0,1,1), (1,0,0), (0,0,1), (0,1,0), (1,0,1), (1,1,1)</code>:
          </p>

          <div className="gn-readout" style={{ fontFamily: 'inherit', lineHeight: 1.9 }}>
            <div>
              <strong>Part A — Fill in the 6 exponents of</strong>{' '}
              <MathFormula tex="L(\theta_1,\theta_2,\theta_3) = \theta_1^{a_1}(1-\theta_1)^{b_1}\;\theta_2^{a_2}(1-\theta_2)^{b_2}\;\theta_3^{a_3}(1-\theta_3)^{b_3}" />:
            </div>
            <div className="gn-inline-inputs" style={{ marginTop: '0.35rem', gap: '0.6rem' }}>
              {([
                ['t1', 'a₁ (θ₁)'],
                ['o1', 'b₁ (1−θ₁)'],
                ['t2', 'a₂ (θ₂)'],
                ['o2', 'b₂ (1−θ₂)'],
                ['t3', 'a₃ (θ₃)'],
                ['o3', 'b₃ (1−θ₃)'],
              ] as const).map(([key, label]) => (
                <label key={key} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}>
                  <span>{label}=</span>
                  <input
                    type="number"
                    className="gn-num"
                    style={{
                      width: 48,
                      borderColor: practiceChecked
                        ? expCorrect[key]
                          ? 'var(--gn-green)'
                          : 'var(--gn-red)'
                        : undefined,
                    }}
                    value={expInputs[key]}
                    onChange={(e) => setExpInputs((p) => ({ ...p, [key]: e.target.value }))}
                  />
                  {practiceChecked && (
                    <span className={expCorrect[key] ? 'gn-green' : 'gn-red'}>
                      {expCorrect[key] ? '✓' : '✗'}
                    </span>
                  )}
                </label>
              ))}
            </div>

            <div style={{ marginTop: '0.65rem' }}>
              <strong>Part B — Enter the final MLE estimates (fractions like <code>4/8</code> or decimals like <code>0.5</code>):</strong>
            </div>
            <div className="gn-inline-inputs" style={{ marginTop: '0.35rem', gap: '0.75rem' }}>
              {([
                ['th1', 'θ̂₁'],
                ['th2', 'θ̂₂'],
                ['th3', 'θ̂₃'],
              ] as const).map(([key, label]) => (
                <label key={key} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}>
                  <span>{label} =</span>
                  <input
                    type="text"
                    className="gn-num"
                    style={{
                      width: 66,
                      borderColor: practiceChecked
                        ? estCorrect[key]
                          ? 'var(--gn-green)'
                          : 'var(--gn-red)'
                        : undefined,
                    }}
                    placeholder="e.g. 4/8"
                    value={estInputs[key]}
                    onChange={(e) => setEstInputs((p) => ({ ...p, [key]: e.target.value }))}
                  />
                  {practiceChecked && (
                    <span className={estCorrect[key] ? 'gn-green' : 'gn-red'}>
                      {estCorrect[key] ? '✓' : '✗'}
                    </span>
                  )}
                </label>
              ))}
            </div>
          </div>

          <div className="gn-btn-row">
            <button
              type="button"
              className="gn-link-btn active"
              onClick={() => setPracticeChecked(true)}
            >
              Check my answers
            </button>
            <button
              type="button"
              className="gn-link-btn"
              onClick={() => setPracticeRevealStage((s) => Math.min(3, s + 1))}
            >
              {practiceRevealStage === 0
                ? 'Reveal Step 1 (Likelihood)'
                : practiceRevealStage === 1
                  ? 'Reveal Step 2 (Log-Likelihood & Derivatives)'
                  : 'Reveal Step 3 (Final Answers)'}
            </button>
          </div>

          {practiceRevealStage >= 1 && (
            <div className="gn-readout">
              <div>
                <strong>Step 1 (Likelihood):</strong>{' '}
                <MathFormula tex="L(\theta_1,\theta_2,\theta_3) = \theta_1^4(1-\theta_1)^4\;\theta_2^6(1-\theta_2)^2\;\theta_3^4(1-\theta_3)^4" />
              </div>
              {practiceRevealStage >= 2 && (
                <div>
                  <strong>Step 2 (Derivative = 0):</strong>{' '}
                  <MathFormula tex="\frac{4}{\theta_1}-\frac{4}{1-\theta_1}=0,\quad \frac{6}{\theta_2}-\frac{2}{1-\theta_2}=0,\quad \frac{4}{\theta_3}-\frac{4}{1-\theta_3}=0" />
                </div>
              )}
              {practiceRevealStage >= 3 && (
                <div className="gn-green">
                  <strong>Step 3 (Final MLEs):</strong>{' '}
                  <MathFormula tex="\hat{\theta}_1 = \frac{4}{8} = 0.5,\quad \hat{\theta}_2 = \frac{6}{8} = 0.75,\quad \hat{\theta}_3 = \frac{4}{8} = 0.5" />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   SECTION 8 LAB: Revision Sheet 2, Exercise 3 — Continuous MLE
   p(x | σ) = (x / σ²) exp(-x² / (2σ²)) on observations 12, 24, 12 -> σ̂ = 12
   ══════════════════════════════════════════════════════════════════ */

const RAYLEIGH_OBS = [12, 24, 12];

function rayleighPdf(x: number, sigma: number): number {
  if (x <= 0 || sigma <= 0) return 0;
  return (x / (sigma * sigma)) * Math.exp(-(x * x) / (2 * sigma * sigma));
}

export function ContinuousExamMleLab() {
  const [cp1, setCp1] = useState<string>('');
  const [cp2, setCp2] = useState<string>('');
  const [cp3, setCp3] = useState<string>('');
  const [cp4, setCp4] = useState<string>('');
  const [checked, setChecked] = useState<boolean>(false);
  const [sigmaSlider, setSigmaSlider] = useState<number>(12);

  const ok1 = cp1 === 'b'; // -2n ln(sigma)
  const ok2 = cp2 === 'c'; // + sum(x_i^2) / sigma^3
  const ok3 = Math.abs(Number(cp3) - 864) < 0.01;
  const ok4 = Math.abs(Number(cp4) - 12) < 0.01;

  // Live Rayleigh LL curve vs sigma for observations (12, 24, 12)
  const W = 480;
  const H = 185;
  const padL = 44;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const sMin = 5;
  const sMax = 28;

  const llAt = (s: number) =>
    RAYLEIGH_OBS.reduce((acc, x) => acc + Math.log(Math.max(1e-300, rayleighPdf(x, s))), 0);

  const curvePts = Array.from({ length: 100 }, (_, i) => {
    const s = sMin + ((sMax - sMin) * i) / 99;
    return { s, ll: llAt(s) };
  });
  const maxLL = Math.max(...curvePts.map((p) => p.ll));
  const minLL = Math.max(maxLL - 6, Math.min(...curvePts.map((p) => p.ll)));

  const sx = (s: number) => padL + ((s - sMin) / (sMax - sMin)) * (W - padL - padR);
  const sy = (v: number) =>
    padT + ((maxLL + 0.3 - Math.max(minLL, v)) / Math.max(1, maxLL + 0.3 - minLL)) * (H - padT - padB);
  const pathD = curvePts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.s).toFixed(1)} ${sy(p.ll).toFixed(1)}`)
    .join(' ');

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Revision Sheet 2, Exercise 3 — Interactive Checkpoints &amp; Peak Verification (x = 12, 24, 12)
        </span>
        <button
          type="button"
          className="gn-link-btn"
          onClick={() => {
            setCp1('');
            setCp2('');
            setCp3('');
            setCp4('');
            setChecked(false);
            setSigmaSlider(12);
          }}
        >
          Reset
        </button>
      </div>

      {/* 4 Intermediate Checkpoints */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.86rem' }}>
        <div className="gn-readout" style={{ fontFamily: 'inherit', lineHeight: 1.65 }}>
          <div>
            <strong>Checkpoint 1 — Logarithm of fraction:</strong> Taking <MathFormula tex="\ln" /> of{' '}
            <MathFormula tex="\prod_{i=1}^n \frac{x_i}{\sigma^2}" /> gives <MathFormula tex="\sum_{i=1}^n \ln(x_i)" />{' '}
            plus which term in <MathFormula tex="\sigma" />?
          </div>
          <div className="gn-btn-row" style={{ marginTop: '0.3rem' }}>
            {([
              ['a', '− n ln(σ)'],
              ['b', '− 2n ln(σ)'],
              ['c', '+ 2n ln(σ)'],
            ] as const).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                className={`gn-link-btn ${cp1 === val ? 'active' : ''}`}
                onClick={() => setCp1(val)}
              >
                {lbl}
              </button>
            ))}
            {checked && (
              <span className={ok1 ? 'gn-green' : 'gn-red'}>
                {ok1 ? '✓ Correct! ln(1/σ²) = −2 ln(σ), summed n times.' : '✗ Recall ln(xᵢ/σ²) = ln(xᵢ) − 2 ln(σ).'}
              </span>
            )}
          </div>
        </div>

        <div className="gn-readout" style={{ fontFamily: 'inherit', lineHeight: 1.65 }}>
          <div>
            <strong>Checkpoint 2 — Differentiating a negative power:</strong> What is{' '}
            <MathFormula tex="\frac{d}{d\sigma}\!\left(-\frac{1}{2\sigma^2}\sum_{i=1}^n x_i^2\right)" />?
            <span style={{ color: 'var(--text-muted)' }}> (Hint: rewrite <MathFormula tex="1/\sigma^2 = \sigma^{-2}" />!)</span>
          </div>
          <div className="gn-btn-row" style={{ marginTop: '0.3rem' }}>
            {([
              ['a', '− Σxᵢ² / σ³'],
              ['b', '+ Σxᵢ² / (2σ³)'],
              ['c', '+ Σxᵢ² / σ³'],
            ] as const).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                className={`gn-link-btn ${cp2 === val ? 'active' : ''}`}
                onClick={() => setCp2(val)}
              >
                {lbl}
              </button>
            ))}
            {checked && (
              <span className={ok2 ? 'gn-green' : 'gn-red'}>
                {ok2 ? '✓ Correct! (−1/2)·(−2σ⁻³) = +1·σ⁻³ = +1/σ³.' : '✗ The two minus signs cancel and the 2 cancels 1/2!'}
              </span>
            )}
          </div>
        </div>

        <div className="gn-readout" style={{ fontFamily: 'inherit', lineHeight: 1.7 }}>
          <div className="gn-inline-inputs" style={{ gap: '0.85rem' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <span><strong>Checkpoint 3:</strong> For (12, 24, 12), <MathFormula tex="\sum x_i^2" /> =</span>
              <input
                type="number"
                className="gn-num"
                style={{ width: 68 }}
                placeholder="?"
                value={cp3}
                onChange={(e) => setCp3(e.target.value)}
              />
              {checked && (
                <span className={ok3 ? 'gn-green' : 'gn-red'}>
                  {ok3 ? '✓ (144 + 576 + 144)' : '✗ 12² + 24² + 12² = 864'}
                </span>
              )}
            </label>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <span><strong>Checkpoint 4:</strong> <MathFormula tex="\hat{\sigma}_{\text{ML}} = \sqrt{\frac{\sum x_i^2}{2n}}" /> =</span>
              <input
                type="number"
                className="gn-num"
                style={{ width: 60 }}
                placeholder="?"
                value={cp4}
                onChange={(e) => setCp4(e.target.value)}
              />
              {checked && (
                <span className={ok4 ? 'gn-green' : 'gn-red'}>
                  {ok4 ? '✓ √(864/6) = √144 = 12!' : '✗ 2n = 6, so √(864 / 6) = 12'}
                </span>
              )}
            </label>
          </div>
        </div>

        <div className="gn-btn-row">
          <button type="button" className="gn-link-btn active" onClick={() => setChecked(true)}>
            Check all 4 checkpoints
          </button>
        </div>
      </div>

      {/* Interactive LL(sigma) verification curve */}
      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Test σ</span>
          <input
            type="range"
            min={6}
            max={26}
            step={0.5}
            value={sigmaSlider}
            onChange={(e) => setSigmaSlider(Number(e.target.value))}
          />
          <span className="gn-slider-val">σ = {sigmaSlider.toFixed(1)}</span>
        </label>
      </div>

      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Log-likelihood curve LL(sigma) peaking at sigma = 12">
          {[6, 12, 18, 24].map((gs) => (
            <g key={gs}>
              <line x1={sx(gs)} y1={padT} x2={sx(gs)} y2={H - padB} stroke="var(--gn-rule)" strokeDasharray="3 4" />
              <text x={sx(gs)} y={H - 10} fontSize="10" fill="var(--text-muted)" textAnchor="middle">σ={gs}</text>
            </g>
          ))}
          <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--text-muted)" />
          <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--text-muted)" />
          <line x1={sx(12)} y1={padT} x2={sx(12)} y2={H - padB} stroke="var(--gn-green)" strokeDasharray="4 3" strokeWidth="1.6" />
          <text x={sx(12) + 6} y={padT + 11} fontSize="10" fontWeight="700" fill="var(--gn-green)">
            Peak σ̂_ML = 12 (LL = {llAt(12).toFixed(3)})
          </text>
          <path d={pathD} fill="none" stroke="var(--gn-blue)" strokeWidth="2.5" />
          <circle cx={sx(sigmaSlider)} cy={sy(llAt(sigmaSlider))} r="5" fill="var(--gn-red)" stroke="var(--surface)" strokeWidth="1.8" />
        </svg>
      </div>

      <div className="gn-readout">
        At σ = {sigmaSlider.toFixed(1)}: <strong>LL(σ) = {llAt(sigmaSlider).toFixed(3)}</strong>{' '}
        (maximum at <strong className="gn-green">σ̂_ML = 12.0</strong>).{' '}
        <span style={{ color: 'var(--text-muted)' }}>
          Bonus Part (d) check for σ = 120: p(40|120) ≈ 0.00263 vs. p(140|120) ≈ <strong>0.00492</strong> → failing near 140 weeks is more likely!
        </span>
      </div>
    </div>
  );
}
