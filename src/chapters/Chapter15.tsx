import { MathFormula } from '../components/Math';
import { SvmMarginLab } from '../components/ch12_15/ClassificationAndSvmLabs';

export function Chapter15() {
  return (
    <article className="gn-sheet">
      <header className="gn-header">
        <h1 className="gn-title">Support Vector Machines (SVMs)</h1>
      </header>

      <h2 className="gn-section-heading">1. Maximum Margin Geometry &amp; Support Vectors</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">Geometry</div>
          <div className="gn-body">
            <p className="gn-note" style={{ marginTop: 0 }}>
              Among all hyperplanes separating <MathFormula tex="y_i \in \{-1, +1\}" />, SVM picks the one with the{' '}
              <strong>widest empty street (margin)</strong> between the two classes. The vector{' '}
              <MathFormula tex="\mathbf{w}" /> is strictly <strong>orthogonal</strong> to the decision boundary{' '}
              <MathFormula tex="\mathbf{w}^\top\mathbf{x} + w_0 = 0" />, and the total width between the{' '}
              <MathFormula tex="+1" /> and <MathFormula tex="-1" /> gutters is{' '}
              <strong className="gn-green"><MathFormula tex="\text{margin} = \frac{2}{\|\mathbf{w}\|_2}" /></strong>!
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

      <h2 className="gn-section-heading">2. Soft Margin, Hinge Loss, Dual &amp; Mercer Kernels</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Soft &amp; Dual</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">Soft-margin slack</span>
                <div>
                  When data isn&rsquo;t linearly separable, allow violations{' '}
                  <MathFormula tex="\xi_i \ge 0" />:{' '}
                  <MathFormula tex="\min \frac{1}{2}\|\mathbf{w}\|_2^2 + C\sum_{i=1}^N \xi_i" /> s.t.{' '}
                  <MathFormula tex="y_i(\mathbf{w}^\top\mathbf{x}_i + w_0) \ge 1 - \xi_i" />. Equivalent to
                  minimising <strong>Hinge Loss</strong> <MathFormula tex="\max(0,\; 1 - y_i f(\mathbf{x}_i))" />{' '}
                  plus L2 penalty!
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Dual &amp; Kernels</span>
                <div>
                  Via Lagrange multipliers <MathFormula tex="\alpha_i \ge 0" /> and KKT conditions,{' '}
                  <MathFormula tex="\mathbf{w} = \sum_i \alpha_i y_i \mathbf{x}_i" /> where{' '}
                  <strong><MathFormula tex="\alpha_i > 0" /> ONLY for Support Vectors</strong>! Predictions use only
                  dot products <MathFormula tex="\mathbf{x}_i^\top\mathbf{x}_{\text{new}}" /> — swap in any{' '}
                  <strong>Mercer kernel</strong> <MathFormula tex="\kappa(\mathbf{x}_i, \mathbf{x}_{\text{new}})" />{' '}
                  (symmetric PSD Gram matrix) for curved boundaries!
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
