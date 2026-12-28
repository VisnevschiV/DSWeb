import { MathFormula } from '../components/Math';
import { SvmMarginLab } from '../components/ch12_15/ClassificationAndSvmLabs';

export function Chapter15() {
  return (
    <article className="gn-sheet">
      <header className="gn-header">
        <h1 className="gn-title">Support Vector Machines (SVMs)</h1>
      </header>

      {/* ── Quick-Scan Table: Hard vs. Soft vs. Kernel SVM ── */}
      <div style={{ overflowX: 'auto', marginBottom: '0.95rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', lineHeight: 1.48, background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.45rem 0.55rem' }}>SVM Version</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>When to use</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Objective (what it minimises)</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Pros &amp; Cons</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Exam note</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-blue">Hard-Margin</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Cleanly separable data (no overlap)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}><MathFormula tex="\min \frac{1}{2}\|\mathbf{w}\|_2^2" /> s.t. <MathFormula tex="y_i(\mathbf{w}^\top\mathbf{x}_i+w_0)\ge 1" /></td>
              <td style={{ padding: '0.45rem 0.55rem' }}>+ Widest street (<MathFormula tex="2/\|\mathbf{w}\|_2" />)<br />− Fails if 1 single outlier crosses over!</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Adding features can only keep or SHRINK <MathFormula tex="\|\mathbf{w}\|_2" /> (RS2 Ex. 5f)!</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-red">Soft-Margin</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Noisy / overlapping classes</td>
              <td style={{ padding: '0.45rem 0.55rem' }}><MathFormula tex="\min \frac{1}{2}\|\mathbf{w}\|_2^2 + C\sum\xi_i" /> (= Hinge + L2)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>+ Tolerates outliers<br />− Must tune knob <MathFormula tex="C" /> (big C = strict)</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Slack <MathFormula tex="\xi_i>0" /> only for points violating the ±1 gutter.</td>
            </tr>
            <tr>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">Dual / Kernel SVM</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Curved non-linear borders</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Uses <MathFormula tex="\kappa(\mathbf{x}_i, \mathbf{x}_j)" /> instead of <MathFormula tex="\mathbf{x}_i^\top\mathbf{x}_j" /></td>
              <td style={{ padding: '0.45rem 0.55rem' }}>+ Curved borders via RBF/Poly kernel<br />− Slow on huge <MathFormula tex="N" /></td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>ONLY Support Vectors have <MathFormula tex="\alpha_i > 0" />!</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-green)', padding: '0.65rem 0.85rem', marginBottom: '0.9rem', fontSize: '0.92rem' }}>
        <strong className="gn-green">Street width (Margin)</strong> = <strong>2</strong> ÷ <strong>Length of weight arrow (<MathFormula tex="\|\mathbf{w}\|_2" />)</strong>
        {' · '}Smaller <MathFormula tex="\|\mathbf{w}\|_2" /> = <strong>Wider, safer street!</strong>
      </div>

      <h2 className="gn-section-heading">1. Pick the Line with the Widest Empty Street</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">The street idea</div>
          <div className="gn-body">
            <p className="gn-note" style={{ marginTop: 0 }}>
              If two groups of dots (<MathFormula tex="+1" /> and <MathFormula tex="-1" />) can be separated by
              a line, there are infinitely many valid lines! An SVM picks the <strong>safest</strong> one: the
              line with the <strong>widest empty street (margin)</strong> between the two classes. The weight
              arrow <MathFormula tex="\mathbf{w}" /> always points at a <strong>90° angle</strong> to the line,
              and the width of the street is{' '}
              <strong className="gn-green"><MathFormula tex="\text{margin} = \frac{2}{\|\mathbf{w}\|_2}" /></strong>{' '}
              — so making the street as wide as possible is the exact same as making{' '}
              <MathFormula tex="\frac{1}{2}\|\mathbf{w}\|_2^2" /> as small as possible!
            </p>
            <div className="gn-math-lg gn-blue">
              <MathFormula
                tex="\text{Hard-margin Primal:}\quad \min_{\mathbf{w}, w_0}\; \frac{1}{2}\|\mathbf{w}\|_2^2 \qquad \text{s.t.}\quad y_i(\mathbf{w}^\top\mathbf{x}_i + w_0) \ge 1 \;\;\forall i"
                display
              />
            </div>

            <SvmMarginLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      <h2 className="gn-section-heading">2. Overlapping Dots (Soft Margin) &amp; Curved Borders (Kernels)</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Real-world SVMs</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">Soft margin (allow errors)</span>
                <div>
                  Real data overlaps! Give each point a &ldquo;fudge allowance&rdquo;{' '}
                  <MathFormula tex="\xi_i \ge 0" /> to cross into the street, and charge a fine{' '}
                  <MathFormula tex="C\sum \xi_i" />:{' '}
                  <MathFormula tex="\min \frac{1}{2}\|\mathbf{w}\|_2^2 + C\sum_{i=1}^N \xi_i" /> s.t.{' '}
                  <MathFormula tex="y_i(\mathbf{w}^\top\mathbf{x}_i + w_0) \ge 1 - \xi_i" />. Same math as
                  minimising <strong>Hinge Loss</strong> <MathFormula tex="\max(0,\; 1 - y_i f(\mathbf{x}_i))" />{' '}
                  + L2 penalty!
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Support Vectors &amp; Kernels</span>
                <div>
                  Rewriting with Lagrange multipliers <MathFormula tex="\alpha_i \ge 0" /> gives{' '}
                  <MathFormula tex="\mathbf{w} = \sum_i \alpha_i y_i \mathbf{x}_i" />, where{' '}
                  <strong>ONLY the border points (Support Vectors) have <MathFormula tex="\alpha_i > 0" /></strong>!
                  Even cooler: predictions only use dot products <MathFormula tex="\mathbf{x}_i^\top\mathbf{x}_{\text{new}}" />,
                  so swap in an RBF or Polynomial <strong>Mercer kernel</strong>{' '}
                  <MathFormula tex="\kappa(\mathbf{x}_i, \mathbf{x}_{\text{new}})" /> to draw curved boundaries!
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
