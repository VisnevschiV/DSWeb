import { useStudy } from '../context/StudyContext';
import { MathFormula } from '../components/Math';
import {
  GaussianRegressionMleLab,
  GaussianVsLaplaceComparisonLab,
  LikelihoodExplorerLab,
  LogarithmTransformLab,
  UniversalMleProcedureLab,
} from '../components/ch9/MaximumLikelihoodLabs';
import {
  ContinuousExamMleLab,
  DiscreteExamMleLab,
} from '../components/ch9/ExamExercisesLabs';
import { Chapter09Practice } from '../components/ch9/Chapter09Practice';

export function Chapter09() {
  const { mode, setMode } = useStudy();

  const showLearn = mode === 'learn';
  const showRevise = mode === 'revise';
  const showPractise = mode === 'practise';

  return (
    <article className="gn-sheet">
      {/* ── Prominent Blue Title & Mode Switcher ── */}
      <header className="gn-header">
        <h1 className="gn-title">Maximum Likelihood Estimation (MLE)</h1>
        <div className="gn-legend" aria-label="Color legend">
          <span className="gn-legend-item gn-blue">
            <span className="gn-swatch-dot" />
            Observed data &amp; log-likelihood (<MathFormula tex="x_i,\, y_i,\, \text{LL}" />)
          </span>
          <span className="gn-legend-item gn-green">
            <span className="gn-swatch-line" />
            Fitted model, MLE peak &amp; Laplace fit (<MathFormula tex="\hat{\theta}_{\text{ML}},\, \hat{\mathbf{w}}" />)
          </span>
          <span className="gn-legend-item gn-red">
            <span className="gn-swatch-gap" />
            Density bars, residuals, NLL &amp; outlier pull
          </span>
        </div>

        {/* 3 Study Modes: LEARN · REVISE · PRACTISE */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
            marginTop: '0.9rem',
            padding: '0.55rem 0.75rem',
            background: 'var(--surface)',
            border: '1px solid var(--gn-rule)',
            borderRadius: 10,
          }}
        >
          <div className="gn-btn-row" role="tablist" aria-label="Chapter study mode">
            <button
              type="button"
              role="tab"
              aria-selected={showLearn}
              className={`gn-link-btn ${showLearn ? 'active' : ''}`}
              onClick={() => setMode('learn')}
            >
              LEARN · Full Guided Walkthrough
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={showRevise}
              className={`gn-link-btn ${showRevise ? 'active' : ''}`}
              onClick={() => setMode('revise')}
            >
              REVISE · Formulas, Tables &amp; A4 Cheat Sheet
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={showPractise}
              className={`gn-link-btn ${showPractise ? 'active' : ''}`}
              onClick={() => setMode('practise')}
            >
              PRACTISE · Exam Exercises &amp; 15-Q Trainer
            </button>
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {showLearn
              ? 'Sections 1–11 in pedagogical order'
              : showRevise
                ? 'High-density exam revision & A4 summary'
                : 'Revision Sheets 1 & 2 + Mastery Trainer'}
          </span>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════
          0. 3-SECOND VISUAL SCAN TABLE (GAUSSIAN VS LAPLACE + PROB VS LIKELIHOOD)
          ═══════════════════════════════════════════════════════════ */}
      {(showLearn || showRevise) && (
        <div style={{ marginBottom: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-green)', padding: '0.7rem 0.9rem', fontSize: '0.92rem', lineHeight: 1.6 }}>
            <strong className="gn-green">Discrete MLE shortcut (Plain English):</strong>{' '}
            Whenever a table counts <strong>a</strong> hits and <strong>b</strong> misses (<MathFormula tex="\theta^a(1-\theta)^b" />),
            the best guess is always:{' '}
            <strong className="gn-blue">Probability (<MathFormula tex="\hat{\theta}" />) = Hits (a) ÷ Total (a + b)</strong>!
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', lineHeight: 1.48, background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.45rem 0.55rem' }}>Noise model</th>
                  <th style={{ padding: '0.45rem 0.55rem' }}>Turns into Loss</th>
                  <th style={{ padding: '0.45rem 0.55rem' }}>Best 1-number guess</th>
                  <th style={{ padding: '0.45rem 0.55rem' }}>Regression solver</th>
                  <th style={{ padding: '0.45rem 0.55rem' }}>Outlier reaction</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                  <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-blue">Gaussian (Bell curve)</td>
                  <td style={{ padding: '0.45rem 0.55rem' }}>Squared error <MathFormula tex="\sum (y_i - \hat{y}_i)^2" /></td>
                  <td style={{ padding: '0.45rem 0.55rem' }}><strong>Mean</strong> (e.g. 4,5,7 → <strong>5.33</strong>)</td>
                  <td style={{ padding: '0.45rem 0.55rem' }}>Plain OLS (Normal equations)</td>
                  <td style={{ padding: '0.45rem 0.55rem' }} className="gn-red">Pulled hard by outliers!</td>
                </tr>
                <tr>
                  <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">Laplace (Pointy tent)</td>
                  <td style={{ padding: '0.45rem 0.55rem' }}>Absolute error <MathFormula tex="\sum |y_i - \hat{y}_i|" /></td>
                  <td style={{ padding: '0.45rem 0.55rem' }}><strong>Median</strong> (e.g. 4,5,7 → <strong>5</strong>)</td>
                  <td style={{ padding: '0.45rem 0.55rem' }}>Linear Program (Ch. 10)</td>
                  <td style={{ padding: '0.45rem 0.55rem' }} className="gn-green">Ignores wild outliers!</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          1. WHAT PROBLEM ARE WE SOLVING?
          ═══════════════════════════════════════════════════════════ */}
      {(showLearn || showRevise) && (
        <>
          <h2 className="gn-section-heading">1. What Problem Are We Solving?</h2>

          <div className="gn-flow">
            <section className="gn-row">
              <div className="gn-label gn-label-blue">Concrete setup</div>
              <div className="gn-body">
                <p className="gn-note" style={{ marginTop: 0 }}>
                  Suppose you weigh the <strong>exact same object</strong> three times on a slightly noisy scale
                  and get:
                </p>
                <div className="gn-math-lg gn-blue">
                  <MathFormula tex="x_1 = 4,\qquad x_2 = 5,\qquad x_3 = 7" display />
                </div>
                <div className="gn-matrix-block">
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-blue">Given (data)</span>
                    <div>
                      The three observed numbers <MathFormula tex="4, 5, 7" /> (fixed once measured).
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-green">Want to find</span>
                    <div>
                      The single unknown true weight <MathFormula tex="\mu" /> (we use the generic symbol{' '}
                      <MathFormula tex="\theta" /> for <em>any</em> unknown parameter — whether a mean{' '}
                      <MathFormula tex="\mu" />, standard deviation <MathFormula tex="\sigma" />, coin bias{' '}
                      <MathFormula tex="p" />, or regression weight vector <MathFormula tex="\mathbf{w}" />!).
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-red">Assumption</span>
                    <div>
                      Each measurement equals <MathFormula tex="\text{true weight} + \text{independent random noise}" />{' '}
                      (<MathFormula tex="x_i = \mu + \epsilon_i" />), drawn from a chosen noise distribution (e.g.
                      Gaussian or Laplace).
                    </div>
                  </div>
                </div>

                <p className="gn-note">
                  <strong>Plain-English purpose of MLE:</strong> Pick a probability model for how noisy data is
                  generated, then find the parameter value <MathFormula tex="\hat{\theta}" /> that makes the data
                  we actually observed <strong>as unsurprising (high-density) as possible</strong>.
                </p>
              </div>
            </section>

            <section className="gn-row">
              <div className="gn-label gn-label-green">Immediate payoff</div>
              <div className="gn-body">
                <div className="gn-matrix-block">
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-blue">Gaussian noise</span>
                    <div>
                      Minimise squared errors <MathFormula tex="\sum(x_i - \mu)^2" /> →{' '}
                      <strong className="gn-blue">mean</strong> = <MathFormula tex="(4+5+7)/3 = \mathbf{5.33}" />
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-green">Laplace noise</span>
                    <div>
                      Minimise absolute errors <MathFormula tex="\sum|x_i - \mu|" /> →{' '}
                      <strong className="gn-green">median</strong> = <MathFormula tex="\mathbf{5}" />
                    </div>
                  </div>
                </div>

                <p className="gn-note">
                  <strong>Wait — if I already know how to take an average, why do I need MLE?</strong>
                  <br />
                  Because &ldquo;take the average&rdquo; is only a shortcut for <em>one specific special case</em>{' '}
                  (estimating a single location parameter under Gaussian noise). The median shortcut only applies to
                  a single location parameter under Laplace noise. <strong>MLE is the general recipe</strong> that
                  automatically derives the right estimator for <em>any</em> problem:
                </p>
                <p className="gn-note">
                  • <strong>Linear regression across different <MathFormula tex="x" /> values:</strong> Instead of
                  one constant <MathFormula tex="\mu" />, the mean depends on <MathFormula tex="x" />:{' '}
                  <MathFormula tex="y_i = \mathbf{w}^\top\mathbf{x}_i + \epsilon_i" />. Multiple noisy{' '}
                  <MathFormula tex="y" /> values at the same <MathFormula tex="x" /> are modelled as a vertical
                  distribution <MathFormula tex="p(y \mid \mathbf{x}, \mathbf{w}, \sigma)" /> — giving us{' '}
                  <em>both</em> one optimal prediction <MathFormula tex="\hat{y}" /> <em>and</em> the noise spread{' '}
                  <MathFormula tex="\hat{\sigma}_{\text{ML}}" /> around it!
                  <br />• <strong>Unfamiliar exam distributions &amp; probability tables:</strong> When the exam
                  hands you a discrete table (Section 7) or a weird density like{' '}
                  <MathFormula tex="(x/\sigma^2)e^{-x^2/(2\sigma^2)}" /> (Section 8), &ldquo;take the average&rdquo;
                  is <strong>wrong</strong> — MLE tells you the exact closed-form formula.
                </p>
              </div>
            </section>
          </div>

          <hr className="gn-divider" />
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════
          2. WHAT IS LIKELIHOOD?
          ═══════════════════════════════════════════════════════════ */}
      {showLearn && (
        <>
          <h2 className="gn-section-heading">2. What Is Likelihood?</h2>

          <div className="gn-flow">
            <section className="gn-row">
              <div className="gn-label gn-label-green">Key idea</div>
              <div className="gn-body">
                <p className="gn-note" style={{ marginTop: 0 }}>
                  <strong>Why do we draw multiple Gaussian curves over the same observations (4, 5, 7)?</strong>{' '}
                  Because we do <em>not</em> know the true weight <MathFormula tex="\mu" /> yet! Each curve is a{' '}
                  <strong>candidate hypothesis</strong> (e.g. &ldquo;what if <MathFormula tex="\mu = 5" />?&rdquo;
                  vs. &ldquo;what if <MathFormula tex="\mu = 6" />?&rdquo;). The bell shape is our{' '}
                  <strong>assumption</strong>; the fixed data <MathFormula tex="4, 5, 7" /> decides which{' '}
                  <MathFormula tex="\mu" /> fits best.
                </p>

                <div className="gn-matrix-block">
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-red">Density ≠ Prob</span>
                    <div>
                      For continuous data, the height <MathFormula tex="p(x=5 \mid \mu=5, \sigma=1) = 0.3989" /> is
                      a <strong>probability density</strong>, NOT the probability of hitting exact{' '}
                      <MathFormula tex="5.0000\dots" /> (which is 0). Density measures how tightly probability is
                      packed near <MathFormula tex="x" />.
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-blue">Likelihood ≠ P(θ)</span>
                    <div>
                      <MathFormula tex="L(\mu) = p(4\mid\mu)\cdot p(5\mid\mu)\cdot p(7\mid\mu)" /> is{' '}
                      <strong>NOT</strong> the probability that <MathFormula tex="\mu" /> is correct (it doesn&rsquo;t
                      even integrate to 1 over <MathFormula tex="\mu" />). It is a{' '}
                      <strong>compatibility score</strong> asking: <em>how well does this candidate μ explain our fixed data?</em>
                    </div>
                  </div>
                </div>

                <LikelihoodExplorerLab />
              </div>
            </section>
          </div>

          <hr className="gn-divider" />
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════
          3. TERMINOLOGY I NEED TO REMEMBER
          ═══════════════════════════════════════════════════════════ */}
      {(showLearn || showRevise) && (
        <>
          <h2 className="gn-section-heading">3. Terminology I Need to Remember</h2>

          <div className="gn-flow">
            <section className="gn-row">
              <div className="gn-label gn-label-blue">12 core terms</div>
              <div className="gn-body">
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', lineHeight: 1.45 }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid var(--border-strong)', textAlign: 'left' }}>
                        <th style={{ padding: '0.45rem 0.55rem' }}>Term</th>
                        <th style={{ padding: '0.45rem 0.55rem' }}>Notation</th>
                        <th style={{ padding: '0.45rem 0.55rem' }}>Plain-English meaning</th>
                        <th style={{ padding: '0.45rem 0.55rem' }}>In our (4, 5, 7) example</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['Observation', 'x_i', 'One measured data point (fixed once collected).', 'x₁ = 4, x₂ = 5, x₃ = 7'],
                        ['Parameter', '\\theta,\\; \\mu,\\; \\sigma,\\; \\mathbf{w}', 'Unknown number(s) controlling the model (same role as weights!).', 'Unknown true weight μ (with σ = 1)'],
                        ['Probability', 'P(X = x)', 'Chance of an exact discrete outcome (or continuous interval area).', 'For a coin: P(H) = p; for continuous exact 5: P = 0'],
                        ['Probability density', 'p(x \\mid \\theta)', 'Curve height of a continuous distribution at x (can exceed 1; area = 1).', 'p(5 | μ=5, σ=1) = 0.3989'],
                        ['Likelihood', 'L(\\theta) = \\prod_i p(x_i \\mid \\theta)', 'Joint density/prob of fixed data viewed as a function of θ.', 'L(5) = p(4|5)p(5|5)p(7|5) = 0.00521'],
                        ['ML principle', '\\arg\\max_{\\theta} L(\\theta)', 'The rule: choose θ that makes our observed data most likely.', 'Slide μ until L(μ) hits its peak'],
                        ['ML estimator', '\\hat{\\theta}_{\\text{ML}}(x_1,\\dots,x_N)', 'The general formula/function mapping any dataset to θ.', 'μ̂ = (1/N) Σ xᵢ (the recipe)'],
                        ['ML estimate', '\\hat{\\theta}_{\\text{ML}}', 'The concrete number after plugging in actual observations.', 'μ̂ = (4 + 5 + 7) / 3 = 5.33'],
                        ['Log-likelihood', '\\text{LL}(\\theta) = \\ln L(\\theta)', 'Natural log of L(θ); turns products into sums with the same peak.', 'LL(5.33) = −5.090 (highest!)'],
                        ['Negative log-likelihood', '\\text{NLL}(\\theta) = -\\ln L(\\theta)', 'Flipped log-likelihood so maximising becomes minimising a loss.', 'NLL(5.33) = +5.090 (lowest!)'],
                        ['Residual', 'r_i = x_i - \\hat{\\mu}', 'Gap between observed value and model prediction.', 'At μ=5.33: (−1.33, −0.33, +1.67)'],
                        ['Noise model', '\\epsilon_i \\sim \\mathcal{N}(0,\\sigma^2)\\text{ or }\\operatorname{Lap}(0,b)', 'Assumed distribution of random measurement errors.', 'Gaussian → mean 5.33; Laplace → median 5'],
                      ].map(([term, tex, plain, ex]) => (
                        <tr key={term} style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                          <td style={{ padding: '0.42rem 0.55rem', fontWeight: 700 }}>{term}</td>
                          <td style={{ padding: '0.42rem 0.55rem', whiteSpace: 'nowrap' }}>
                            <MathFormula tex={tex} />
                          </td>
                          <td style={{ padding: '0.42rem 0.55rem' }}>{plain}</td>
                          <td style={{ padding: '0.42rem 0.55rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                            {ex}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>

          <hr className="gn-divider" />
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════
          4. WHY LOGARITHMS?
          ═══════════════════════════════════════════════════════════ */}
      {(showLearn || showRevise) && (
        <>
          <h2 className="gn-section-heading">4. Why Logarithms?</h2>

          <div className="gn-flow">
            <section className="gn-row">
              <div className="gn-label gn-label-green">Coin: H, H, T</div>
              <div className="gn-body">
                <p className="gn-note" style={{ marginTop: 0 }}>
                  Flip a coin with unknown Heads probability <MathFormula tex="p" /> and observe{' '}
                  <strong>H, H, T</strong>. Watch how one transformation line turns a product into a clean sum:
                </p>

                <div className="gn-matrix-block gn-math-lg">
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-blue">1. Multiply obs</span>
                    <div className="gn-blue">
                      <MathFormula tex="L(p) = p \times p \times (1 - p)" />
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-blue">2. Simplify</span>
                    <div className="gn-blue">
                      <MathFormula tex="L(p) = p^2(1 - p)" />
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-green">3. Take ln</span>
                    <div className="gn-green">
                      <MathFormula tex="\text{LL}(p) = 2\log(p) + \log(1 - p)" />
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-red">4. Negate (loss)</span>
                    <div className="gn-red">
                      <MathFormula tex="\text{NLL}(p) = -2\log(p) - \log(1 - p)" />
                    </div>
                  </div>
                </div>

                <p className="gn-note">
                  Because <MathFormula tex="\log(z)" /> is strictly increasing on <MathFormula tex="z > 0" />, all
                  three optimisation problems give the <strong>exact same optimum</strong>{' '}
                  <MathFormula tex="p^* = \frac{2}{3}" />:
                  <br />
                  <span className="gn-blue"><strong>Maximise L(p)</strong></span>{' '}
                  <MathFormula tex="\iff" /> <span className="gn-green"><strong>Maximise LL(p)</strong></span>{' '}
                  <MathFormula tex="\iff" /> <span className="gn-red"><strong>Minimise NLL(p)</strong></span>.
                  <br />
                  <strong>Two practical reasons we always take logs:</strong> (1) <em>Numerical underflow</em> —
                  multiplying 1,000 probabilities like <MathFormula tex="0.1^{1000}" /> rounds straight to{' '}
                  <code>0.0</code> in floating-point arithmetic, while summing logs stays accurate; (2){' '}
                  <em>Easy derivatives</em> — differentiating a sum term-by-term beats applying the product rule 1,000 times!
                </p>

                {showLearn && <LogarithmTransformLab />}
              </div>
            </section>
          </div>

          <hr className="gn-divider" />
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════
          5. GAUSSIAN VS LAPLACE VS LEAST SQUARES
          ═══════════════════════════════════════════════════════════ */}
      {(showLearn || showRevise) && (
        <>
          <h2 className="gn-section-heading">5. Gaussian vs. Laplace vs. Least Squares</h2>

          <div className="gn-flow">
            <section className="gn-row">
              <div className="gn-label gn-label-red">Outlier lab</div>
              <div className="gn-body">
                {showLearn && <GaussianVsLaplaceComparisonLab />}

                {/* Side-by-side comparison table */}
                <div style={{ overflowX: 'auto', marginTop: '0.25rem' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', lineHeight: 1.45 }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid var(--border-strong)', textAlign: 'left' }}>
                        <th style={{ padding: '0.45rem 0.55rem' }}>Noise model</th>
                        <th style={{ padding: '0.45rem 0.55rem' }}>Loss minimised</th>
                        <th style={{ padding: '0.45rem 0.55rem' }}>Optimal constant (4,5,7)</th>
                        <th style={{ padding: '0.45rem 0.55rem' }}>Regression method</th>
                        <th style={{ padding: '0.45rem 0.55rem' }}>Outlier sensitivity</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                        <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-red">
                          Gaussian <MathFormula tex="\mathcal{N}(0,\sigma^2)" />
                        </td>
                        <td style={{ padding: '0.45rem 0.55rem' }}>
                          Squared error <MathFormula tex="\sum (y_i - \hat{y}_i)^2" />
                        </td>
                        <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }}>Mean = 5.33</td>
                        <td style={{ padding: '0.45rem 0.55rem' }}>
                          OLS: closed form <MathFormula tex="(\mathbf{X}^\top\mathbf{X})^{-1}\mathbf{X}^\top\mathbf{y}" />
                        </td>
                        <td style={{ padding: '0.45rem 0.55rem' }} className="gn-red">
                          <strong>High</strong> (thin tails; squared error explodes!)
                        </td>
                      </tr>
                      <tr>
                        <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">
                          Laplace <MathFormula tex="\operatorname{Lap}(0, b)" />
                        </td>
                        <td style={{ padding: '0.45rem 0.55rem' }}>
                          Absolute error <MathFormula tex="\sum |y_i - \hat{y}_i|" />
                        </td>
                        <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }}>Median = 5</td>
                        <td style={{ padding: '0.45rem 0.55rem' }}>
                          L1 regression (no closed form → Linear Program, Ch. 10)
                        </td>
                        <td style={{ padding: '0.45rem 0.55rem' }} className="gn-green">
                          <strong>Low / robust</strong> (heavy tails; linear penalty)
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Crucial Exam Disambiguation: Residual Losses vs Weight Regularisers + SSE/MSE/half-MSE */}
            <section className="gn-row">
              <div className="gn-label gn-label-blue">Don&rsquo;t confuse!</div>
              <div className="gn-body">
                <p className="gn-note" style={{ marginTop: 0 }}>
                  <strong>Residuals vs. Weights — the 4 concepts students mix up most:</strong>
                </p>
                <div className="gn-matrix-block">
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-green">L1 loss (residuals)</span>
                    <div>
                      <MathFormula tex="\sum_i |y_i - \mathbf{w}^\top\mathbf{x}_i|" /> — comes from{' '}
                      <strong>Laplace noise MLE</strong>. Protects against <strong>outliers in y</strong>.
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-blue">L2 loss (residuals)</span>
                    <div>
                      <MathFormula tex="\sum_i (y_i - \mathbf{w}^\top\mathbf{x}_i)^2" /> — comes from{' '}
                      <strong>Gaussian noise MLE (OLS)</strong>. Penalises large prediction errors quadratically.
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-red">LASSO (weights!)</span>
                    <div>
                      <MathFormula tex="\text{L2 loss} + \lambda\sum_j |w_j|" /> — puts L1 on the{' '}
                      <strong>model weights wⱼ</strong> (Ch. 6) to force irrelevant features to exact zero.{' '}
                      <em>Not</em> Laplace residual loss!
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-red">Ridge (weights!)</span>
                    <div>
                      <MathFormula tex="\text{L2 loss} + \lambda\sum_j w_j^2" /> — puts L2 on the{' '}
                      <strong>model weights wⱼ</strong> (Ch. 6) to shrink large weights and combat overfitting.
                    </div>
                  </div>
                </div>

                {/* SSE vs MSE vs half-MSE */}
                <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.86rem', lineHeight: 1.6 }}>
                  <strong>SSE vs. MSE vs. half-MSE — why different formulas give the EXACT same weights:</strong>
                  <div style={{ overflowX: 'auto', marginTop: '0.25rem' }}>
                    <MathFormula
                      tex="\text{SSE} = \sum_{i=1}^N r_i^2, \qquad \text{MSE} = \frac{1}{N}\sum_{i=1}^N r_i^2, \qquad \tfrac{1}{2}\text{MSE} = \frac{1}{2N}\sum_{i=1}^N r_i^2"
                      display
                    />
                  </div>
                  They differ only by positive constant scaling factors (<MathFormula tex="1,\; 1/N,\; 1/(2N)" />).
                  Multiplying an objective by a positive constant never moves its minimiser — lectures use{' '}
                  <MathFormula tex="\frac{1}{2N}" /> simply so the factor <MathFormula tex="2" /> cancels cleanly
                  when differentiating <MathFormula tex="r_i^2" />!
                </div>

                {/* Expandable derivations */}
                <details className="gn-details">
                  <summary>Derivation: Gaussian MLE → Least Squares &amp; Laplace MLE → Absolute Errors</summary>
                  <div className="gn-details-body">
                    <p className="gn-note" style={{ marginTop: 0 }}>
                      <strong>1. Gaussian noise</strong> <MathFormula tex="y_i \sim \mathcal{N}(\mathbf{w}^\top\mathbf{x}_i, \sigma^2)" />:
                    </p>
                    <MathFormula
                      tex="\text{LL}(\mathbf{w},\sigma) = \sum_{i=1}^N \ln\!\left(\frac{1}{\sqrt{2\pi}\sigma}\exp\!\left(-\frac{(y_i - \mathbf{w}^\top\mathbf{x}_i)^2}{2\sigma^2}\right)\right) = -\frac{N}{2}\ln(2\pi\sigma^2) - \frac{1}{2\sigma^2}\sum_{i=1}^N (y_i - \mathbf{w}^\top\mathbf{x}_i)^2"
                      display
                    />
                    <MathFormula
                      tex="\arg\max_{\mathbf{w}}\text{LL}(\mathbf{w},\sigma) = \arg\min_{\mathbf{w}}\text{NLL} = \arg\min_{\mathbf{w}} \sum_{i=1}^N (y_i - \mathbf{w}^\top\mathbf{x}_i)^2 \quad (\text{exact OLS!})"
                      display
                    />
                    <p className="gn-note">
                      <strong>2. Laplace noise</strong> <MathFormula tex="y_i \sim \operatorname{Lap}(\mathbf{w}^\top\mathbf{x}_i, b)" />:
                    </p>
                    <MathFormula
                      tex="\text{LL}(\mathbf{w}, b) = \sum_{i=1}^N \ln\!\left(\frac{1}{2b}\exp\!\left(-\frac{|y_i - \mathbf{w}^\top\mathbf{x}_i|}{b}\right)\right) = -N\ln(2b) - \frac{1}{b}\sum_{i=1}^N |y_i - \mathbf{w}^\top\mathbf{x}_i|"
                      display
                    />
                    <MathFormula
                      tex="\arg\max_{\mathbf{w}}\text{LL}(\mathbf{w}, b) = \arg\min_{\mathbf{w}} \sum_{i=1}^N |y_i - \mathbf{w}^\top\mathbf{x}_i| \quad (\text{L1 / absolute loss!})"
                      display
                    />
                  </div>
                </details>
              </div>
            </section>
          </div>

          <hr className="gn-divider" />
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════
          6. THE UNIVERSAL MLE EXAM PROCEDURE
          ═══════════════════════════════════════════════════════════ */}
      {(showLearn || showRevise) && (
        <>
          <h2 className="gn-section-heading">6. The Universal 12-Step MLE Exam Procedure</h2>

          <div className="gn-flow">
            <section className="gn-row">
              <div className="gn-label gn-label-green">Reusable recipe</div>
              <div className="gn-body">
                <p className="gn-note" style={{ marginTop: 0 }}>
                  Whenever an exam hands you an <strong>unfamiliar probability distribution</strong> and asks for
                  the MLE, follow these exact 12 mechanical steps — click any step to see the algebra live on an
                  Exponential example:
                </p>
                <UniversalMleProcedureLab />
              </div>
            </section>
          </div>

          <hr className="gn-divider" />
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════
          7. ACTUAL EXAM-STYLE EXERCISE — DISCRETE MLE (Rev Sheet 1, Ex 2b)
          ═══════════════════════════════════════════════════════════ */}
      {(showLearn || showPractise) && (
        <>
          <h2 className="gn-section-heading">7. Exam Exercise — Discrete MLE (Revision Sheet 1, Ex. 2b)</h2>

          <div className="gn-flow">
            <section className="gn-row">
              <div className="gn-label gn-label-blue">Tables → Likelihood</div>
              <div className="gn-body">
                <p className="gn-note" style={{ marginTop: 0 }}>
                  <strong>How do you turn probability tables into a likelihood function?</strong> For each row{' '}
                  <MathFormula tex="(x_i, y_i, z_i)" /> in the dataset, conditional independence{' '}
                  <MathFormula tex="Y \perp Z \mid X" /> means its joint probability is just the product of 3
                  table lookups:
                </p>
                <div className="gn-math-lg gn-blue">
                  <MathFormula
                    tex="p(X=x, Y=y, Z=z \mid \theta_1,\theta_2,\theta_3) = p(X=x\mid\theta_1)\cdot p(Y=y\mid X=x,\theta_2)\cdot p(Z=z\mid X=x,\theta_3)"
                    display
                  />
                </div>
                <p className="gn-note">
                  Then multiply all 8 i.i.d. rows together — each occurrence of a factor simply increments its
                  exponent! Walk through Row 1 → Row 2 → all 8 rows below, then switch to{' '}
                  <strong>Practice Mode</strong> and fill it in yourself.
                </p>

                <DiscreteExamMleLab />

                <details className="gn-details">
                  <summary>Bonus: Revision Sheet 1 Part (a) joint table &amp; Part (c) numerical evaluation</summary>
                  <div className="gn-details-body">
                    <p className="gn-note" style={{ marginTop: 0 }}>
                      <strong>Part (a):</strong> Each of the 8 binary triples <MathFormula tex="(x,y,z)" /> simply
                      multiplies the 3 matching table cells, e.g.{' '}
                      <MathFormula tex="p(0,0,0)=(1-\theta_1)(1-\theta_2)\theta_3" /> and{' '}
                      <MathFormula tex="p(1,0,0)=\theta_1\theta_2\theta_3" />.
                    </p>
                    <p className="gn-note">
                      <strong>Part (c):</strong> If given <MathFormula tex="\hat{\theta}_1=\frac{1}{3},\;\hat{\theta}_2=\frac{1}{2},\;\hat{\theta}_3=\frac{2}{3}" />, plug straight into the simplified likelihood:
                    </p>
                    <MathFormula
                      tex="p(D\mid\hat{\boldsymbol{\theta}}) = \left(\frac{1}{3}\right)^4\left(\frac{2}{3}\right)^4\left(\frac{1}{2}\right)^6\left(\frac{1}{2}\right)^2\left(\frac{2}{3}\right)^4\left(\frac{1}{3}\right)^4 = \frac{2^8}{2^8 \cdot 3^{16}} = \frac{1}{3^{16}} \approx 2.32\times 10^{-8}"
                      display
                    />
                  </div>
                </details>
              </div>
            </section>
          </div>

          <hr className="gn-divider" />
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════
          8. ACTUAL EXAM-STYLE EXERCISE — CONTINUOUS MLE (Rev Sheet 2, Ex 3)
          ═══════════════════════════════════════════════════════════ */}
      {(showLearn || showPractise) && (
        <>
          <h2 className="gn-section-heading">8. Exam Exercise — Continuous MLE (Revision Sheet 2, Ex. 3)</h2>

          <div className="gn-flow">
            <section className="gn-row">
              <div className="gn-label gn-label-green">Unfamiliar PDF</div>
              <div className="gn-body">
                <p className="gn-note" style={{ marginTop: 0 }}>
                  You don&rsquo;t need to recognise the name of this distribution (it happens to be the Rayleigh
                  distribution). You are handed this formula for component lifetimes <MathFormula tex="x > 0" />{' '}
                  with unknown scale <MathFormula tex="\sigma > 0" />, and observations{' '}
                  <strong><MathFormula tex="x_1 = 12,\; x_2 = 24,\; x_3 = 12" /></strong>:
                </p>
                <div className="gn-math-lg gn-blue">
                  <MathFormula tex="p(x \mid \sigma) = \frac{x}{\sigma^2}\exp\!\left(-\frac{x^2}{2\sigma^2}\right)" display />
                </div>

                {/* Algebra Demystifier Box */}
                <div className="gn-matrix-block">
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-blue">What is exp(a)?</span>
                    <div>
                      <MathFormula tex="\exp(a)" /> literally just means <MathFormula tex="e^a" /> (Euler&rsquo;s
                      number raised to <MathFormula tex="a" />). Its inverse is <MathFormula tex="\ln" />: so{' '}
                      <strong className="gn-green"><MathFormula tex="\ln(\exp(a)) = a" /></strong>!
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag">What is unknown?</span>
                    <div>
                      Only <MathFormula tex="\sigma" /> is unknown. Every <MathFormula tex="x_i" /> is fixed
                      data (treat <MathFormula tex="\sum x_i^2" /> like a plain constant number!).
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-green">Log of fraction</span>
                    <div>
                      <MathFormula tex="\ln\!\left(\frac{x_i}{\sigma^2}\right) = \ln(x_i) - \ln(\sigma^2) = \ln(x_i) - 2\ln(\sigma)" />.
                      Summing over <MathFormula tex="i=1\dots n" /> gives{' '}
                      <MathFormula tex="\sum \ln(x_i) - 2n\ln(\sigma)" />.
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-red">Negative power!</span>
                    <div>
                      To differentiate <MathFormula tex="-\frac{1}{2\sigma^2}" />, rewrite it as{' '}
                      <MathFormula tex="-\frac{1}{2}\sigma^{-2}" />. By power rule{' '}
                      <MathFormula tex="\frac{d}{d\sigma}(\sigma^{-2}) = -2\sigma^{-3}" />, the two minuses and
                      the 2 cancel:{' '}
                      <strong className="gn-green"><MathFormula tex="-\frac{1}{2}(-2\sigma^{-3}) = +\frac{1}{\sigma^3}" /></strong>!
                    </div>
                  </div>
                </div>

                <ContinuousExamMleLab />

                <details className="gn-details">
                  <summary>Show full step-by-step written exam solution (Parts a, b, c &amp; max check)</summary>
                  <div className="gn-details-body">
                    <MathFormula
                      tex="\text{(a) } L(\sigma) = \prod_{i=1}^n \frac{x_i}{\sigma^2}\exp\!\left(-\frac{x_i^2}{2\sigma^2}\right) = \left(\prod_{i=1}^n x_i\right)\sigma^{-2n}\exp\!\left(-\frac{1}{2\sigma^2}\sum_{i=1}^n x_i^2\right)"
                      display
                    />
                    <MathFormula
                      tex="\text{LL}(\sigma) = \sum_{i=1}^n \ln(x_i) - 2n\ln(\sigma) - \frac{1}{2\sigma^2}\sum_{i=1}^n x_i^2"
                      display
                    />
                    <MathFormula
                      tex="\text{(b) } \frac{\partial\,\text{LL}}{\partial \sigma} = -\frac{2n}{\sigma} + \frac{1}{\sigma^3}\sum_{i=1}^n x_i^2 = 0 \;\xrightarrow{\times\,\sigma^3}\; -2n\sigma^2 + \sum_{i=1}^n x_i^2 = 0 \;\implies\; \hat{\sigma}_{\text{ML}} = \sqrt{\frac{1}{2n}\sum_{i=1}^n x_i^2}"
                      display
                    />
                    <MathFormula
                      tex="\text{Verify max: } \frac{\partial^2\,\text{LL}}{\partial \sigma^2}\Big|_{\hat{\sigma}} = \frac{2n}{\hat{\sigma}^2} - \frac{3}{\hat{\sigma}^4}(2n\hat{\sigma}^2) = -\frac{4n}{\hat{\sigma}^2} < 0 \quad (\text{strict maximum!})"
                      display
                    />
                    <MathFormula
                      tex="\text{(c) For } (12, 24, 12),\; n=3:\quad \hat{\sigma}_{\text{ML}} = \sqrt{\frac{12^2 + 24^2 + 12^2}{2 \cdot 3}} = \sqrt{\frac{144 + 576 + 144}{6}} = \sqrt{\frac{864}{6}} = \sqrt{144} = 12"
                      display
                    />
                  </div>
                </details>
              </div>
            </section>
          </div>

          <hr className="gn-divider" />
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════
          9. GAUSSIAN MLE FOR REGRESSION (CONNECTS TO CHAPTER 3!)
          ═══════════════════════════════════════════════════════════ */}
      {(showLearn || showRevise) && (
        <>
          <h2 className="gn-section-heading">9. Gaussian MLE for Regression (Connection to Chapter 3)</h2>

          <div className="gn-flow">
            <section className="gn-row">
              <div className="gn-label gn-label-blue">OLS = Gaussian MLE</div>
              <div className="gn-body">
                <p className="gn-note" style={{ marginTop: 0 }}>
                  In Chapter 3 we chose squared error by hand. In Chapter 9 we model{' '}
                  <MathFormula tex="y_i = \mathbf{w}^\top\mathbf{x}_i + \epsilon_i" /> with i.i.d. Gaussian noise{' '}
                  <MathFormula tex="\epsilon_i \sim \mathcal{N}(0, \sigma^2)" /> (<strong>discriminative framework:</strong>{' '}
                  <MathFormula tex="\mathbf{X}" /> is fixed; we only model <MathFormula tex="p(\mathbf{y}\mid\mathbf{X},\mathbf{w},\sigma)" />).
                  Adding a <strong>column of 1s</strong> to the design matrix <MathFormula tex="\mathbf{X}" /> lets
                  one matrix equation estimate the intercept <MathFormula tex="w_0" /> and slope <MathFormula tex="w_1" />{' '}
                  together:
                </p>

                <div className="gn-matrix-block gn-math-lg">
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag">Design matrix</span>
                    <div>
                      <MathFormula tex="\mathbf{X} = \begin{bmatrix}1 & x_1 \\ 1 & x_2 \\ \vdots & \vdots \\ 1 & x_N\end{bmatrix} = \begin{bmatrix}1 & 1 \\ 1 & 2 \\ 1 & 3 \\ 1 & 4\end{bmatrix}, \qquad \mathbf{y} = \begin{bmatrix}3.8 \\ 5.4 \\ 6.1 \\ 8.7\end{bmatrix}" />
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-green">Normal eq.</span>
                    <div className="gn-green">
                      <MathFormula tex="\hat{\mathbf{w}}_{\text{ML}} = (\mathbf{X}^\top\mathbf{X})^{-1}\mathbf{X}^\top\mathbf{y} = \hat{\mathbf{w}}_{\text{OLS}} = \begin{bmatrix}2.15 \\ 1.54\end{bmatrix}" />
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-blue">Noise MLE (÷ N!)</span>
                    <div className="gn-blue">
                      <MathFormula tex="\hat{\sigma}_{\text{ML}}^2 = \frac{1}{N}\|\mathbf{X}\hat{\mathbf{w}}_{\text{ML}} - \mathbf{y}\|_2^2 = \frac{1}{4}\sum_{i=1}^4 (y_i - \hat{y}_i)^2 = 0.1605 \;\;(\hat{\sigma}_{\text{ML}} \approx 0.401)" />
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag">New input</span>
                    <div>
                      <MathFormula tex="\hat{y}_{\text{new}} = \mathbf{x}_{\text{new}}^\top\hat{\mathbf{w}}_{\text{ML}}, \qquad y_{\text{new}} \sim \mathcal{N}\!\left(\hat{y}_{\text{new}},\; \hat{\sigma}_{\text{ML}}^2\right)" />
                    </div>
                  </div>
                </div>

                {/* Explicit CI vs PI correction */}
                <div className="gn-matrix-block" style={{ borderLeftColor: 'var(--gn-red)' }}>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-blue">Confidence Interval</span>
                    <div>
                      Uncertainty about where the <strong>estimated average line</strong>{' '}
                      <MathFormula tex="\mathbb{E}[y \mid \mathbf{x}_{\text{new}}]" /> lies. Gets narrower as{' '}
                      <MathFormula tex="N \to \infty" /> (shrinks toward 0).
                    </div>
                  </div>
                  <div className="gn-matrix-line">
                    <span className="gn-matrix-tag gn-red">Prediction Interval</span>
                    <div>
                      Where a <strong>single new noisy observation</strong> <MathFormula tex="y_{\text{new}}" /> will
                      land (<MathFormula tex="\hat{y}_{\text{new}} \pm 1.96\,\hat{\sigma}_{\text{ML}}" />).{' '}
                      <strong>Never shrinks to 0</strong> even with infinite data because fresh measurement noise{' '}
                      <MathFormula tex="\epsilon \sim \mathcal{N}(0, \sigma^2)" /> is always present!
                    </div>
                  </div>
                </div>

                {showLearn && <GaussianRegressionMleLab />}
              </div>
            </section>
          </div>

          <hr className="gn-divider" />
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════
          10. EXAM CHEAT SHEET (DOUBLE-SIDED A4 READY)
          ═══════════════════════════════════════════════════════════ */}
      {(showLearn || showRevise) && (
        <>
          <h2 className="gn-section-heading">10. Exam Cheat Sheet (Copy to A4 Notes)</h2>

          <div className="gn-flow">
            <section className="gn-row">
              <div className="gn-label gn-label-green">Quick lookup</div>
              <div className="gn-body">
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', lineHeight: 1.45 }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid var(--border-strong)', textAlign: 'left' }}>
                        <th style={{ padding: '0.45rem 0.5rem' }}>If the question asks</th>
                        <th style={{ padding: '0.45rem 0.5rem' }}>Formula</th>
                        <th style={{ padding: '0.45rem 0.5rem' }}>Steps</th>
                        <th style={{ padding: '0.45rem 0.5rem' }}>Common mistake</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        [
                          'Likelihood & Log-likelihood',
                          'L(\\theta)=\\prod_{i=1}^N p(x_i|\\theta),\\; \\text{LL}=\\sum_{i=1}^N\\ln p(x_i|\\theta)',
                          'Multiply i.i.d. terms → take ln → drop constants without θ.',
                          'Adding probabilities instead of multiplying before taking ln.',
                        ],
                        [
                          'Bernoulli / Coin MLE',
                          'L(p)=p^k(1-p)^{N-k} \\implies \\hat{p}_{\\text{ML}} = \\frac{k}{N}',
                          'k/p − (N−k)/(1−p) = 0 → solve for p.',
                          'Forgetting the minus sign from chain rule on ln(1−p)!',
                        ],
                        [
                          'Gaussian 1D Mean & Variance MLE',
                          '\\hat{\\mu}=\\frac{1}{N}\\sum x_i,\\quad \\hat{\\sigma}^2_{\\text{ML}}=\\frac{1}{N}\\sum(x_i-\\hat{\\mu})^2',
                          'Set ∂LL/∂μ = 0, then ∂LL/∂σ = 0.',
                          'Dividing σ²_ML by (N − 1) instead of N!',
                        ],
                        [
                          'Gaussian Regression MLE',
                          '\\hat{\\mathbf{w}}=(\\mathbf{X}^\\top\\mathbf{X})^{-1}\\mathbf{X}^\\top\\mathbf{y},\\; \\hat{\\sigma}^2=\\frac{1}{N}\\|\\mathbf{X}\\hat{\\mathbf{w}}-\\mathbf{y}\\|_2^2',
                          'Add column of 1s to X → solve normal eq. → compute residual variance ÷ N.',
                          'Calling ŷ ± 1.96σ̂ a confidence interval for the mean (it is a prediction interval!).',
                        ],
                        [
                          'Laplace Noise MLE',
                          '\\text{NLL} = \\frac{1}{b}\\sum|y_i - \\mathbf{w}^\\top\\mathbf{x}_i| + N\\ln(2b)',
                          '1D constant → median; regression → Linear Program (Ch. 10).',
                          'Confusing L1 residual loss with LASSO (L1 on weights w)!',
                        ],
                        [
                          'Logarithm Identities',
                          '\\ln(ab)=\\ln a+\\ln b,\\; \\ln(a/b)=\\ln a-\\ln b,\\; \\ln(a^k)=k\\ln a,\\; \\ln(e^u)=u',
                          'Always simplify ln() fully BEFORE differentiating.',
                          'Writing ln(a + b) = ln a + ln b (FALSE!).',
                        ],
                        [
                          'Key Derivative Rules',
                          '(\\ln\\theta)\'=\\frac{1}{\\theta},\\; (\\ln(1-\\theta))\'=-\\frac{1}{1-\\theta},\\; (\\sigma^{-2})\'=-2\\sigma^{-3}',
                          'Rewrite 1/σ² as σ⁻² before applying power rule.',
                          'Missing the minus sign when differentiating 1/σ² or ln(1 − θ).',
                        ],
                        [
                          'MLE from Frequency / Prob Tables',
                          'L \\propto \\theta^a(1-\\theta)^b \\implies \\hat{\\theta}_{\\text{ML}} = \\frac{a}{a+b}',
                          'Look up each row’s factors → count exponents → take ln → set partials to 0.',
                          'Keeping constant multipliers (like 2/3) inside derivative instead of dropping them.',
                        ],
                        [
                          'Unknown Continuous PDF',
                          '\\text{Multiply } n \\text{ PDFs} \\to \\ln \\to \\frac{d\\,\\text{LL}}{d\\theta}=0 \\to \\text{LL}\'\'<0',
                          'Follow the 12-step algorithm (Section 6); verify domain & concavity.',
                          'Differentiating w.r.t. x instead of the unknown parameter θ!',
                        ],
                      ].map(([asks, tex, steps, mistake]) => (
                        <tr key={asks} style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                          <td style={{ padding: '0.42rem 0.5rem', fontWeight: 700 }}>{asks}</td>
                          <td style={{ padding: '0.42rem 0.5rem' }}>
                            <MathFormula tex={tex} />
                          </td>
                          <td style={{ padding: '0.42rem 0.5rem' }}>{steps}</td>
                          <td style={{ padding: '0.42rem 0.5rem' }} className="gn-red">
                            {mistake}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>

          <hr className="gn-divider" />
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════
          11. TEST MY UNDERSTANDING (15 QUESTIONS + 3-LEVEL HINTS)
          ═══════════════════════════════════════════════════════════ */}
      {(showLearn || showPractise) && (
        <>
          <h2 className="gn-section-heading">11. Test My Understanding</h2>

          <div className="gn-flow">
            <section className="gn-row">
              <div className="gn-label gn-label-blue">15-Q Trainer</div>
              <div className="gn-body">
                <p className="gn-note" style={{ marginTop: 0 }}>
                  Try every question independently first. Use the 3 progressive help buttons only when stuck — the
                  tracker records whether you solved each problem solo, with a hint, or with the full solution.
                </p>
                <Chapter09Practice />
              </div>
            </section>
          </div>
        </>
      )}
    </article>
  );
}
