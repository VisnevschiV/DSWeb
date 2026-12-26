import { MathFormula } from '../components/Math';
import { LogisticRegressionLab } from '../components/ch12_15/ClassificationAndSvmLabs';

export function Chapter13() {
  return (
    <article className="gn-sheet">
      <header className="gn-header">
        <h1 className="gn-title">Logistic Regression</h1>
      </header>

      <h2 className="gn-section-heading">1. Sigmoid, Log-Odds &amp; Linear Contours</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Model</div>
          <div className="gn-body">
            <p className="gn-note" style={{ marginTop: 0 }}>
              Take a linear score <MathFormula tex="z = \mathbf{w}^\top\mathbf{x}" /> (which ranges over{' '}
              <MathFormula tex="(-\infty, +\infty)" />) and squash it cleanly into a valid probability{' '}
              <MathFormula tex="(0, 1)" /> with the <strong>sigmoid</strong>:
            </p>
            <div className="gn-math-lg gn-green">
              <MathFormula
                tex="P(y=1\mid\mathbf{x}) = \sigma(\mathbf{w}^\top\mathbf{x}) = \frac{1}{1 + e^{-\mathbf{w}^\top\mathbf{x}}}, \qquad \ln\frac{p}{1-p} = \mathbf{w}^\top\mathbf{x}"
                display
              />
            </div>
            <p className="gn-note">
              Every parallel hyperplane <MathFormula tex="\mathbf{w}^\top\mathbf{x} = c" /> is a constant-probability
              contour line, and the default 50/50 decision boundary is simply{' '}
              <strong className="gn-green"><MathFormula tex="\mathbf{w}^\top\mathbf{x} = 0" /></strong>.
            </p>

            <LogisticRegressionLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      <h2 className="gn-section-heading">2. Cross-Entropy Loss, Newton (IRLS) &amp; Softmax</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-red">Cross-Entropy NLL</div>
          <div className="gn-body">
            <div className="gn-math-lg gn-red">
              <MathFormula
                tex="\text{NLL}(\mathbf{w}) = -\sum_{i=1}^N \Big[y_i\ln\hat{p}_i + (1-y_i)\ln(1-\hat{p}_i)\Big], \qquad \nabla_{\mathbf{w}}\text{NLL} = \mathbf{X}^\top(\hat{\mathbf{p}} - \mathbf{y})"
                display
              />
            </div>
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Convex, no closed form</span>
                <div>
                  Cross-entropy is strictly convex (with regularisation) — no bad local traps, but no matrix-inverse
                  closed form. Train with <strong>GD/SGD</strong> (Ch. 11) or <strong>Newton&rsquo;s method</strong>!
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">IRLS (Newton)</span>
                <div>
                  Hessian <MathFormula tex="H = \mathbf{X}^\top R \mathbf{X}" /> where{' '}
                  <MathFormula tex="R_{ii} = \hat{p}_i(1-\hat{p}_i)" />. Each Newton update is literally a{' '}
                  <strong>Weighted Least Squares</strong> solve (Iteratively Re-Weighted Least Squares)!
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">Multi-class Softmax</span>
                <div>
                  For <MathFormula tex="K" /> classes:{' '}
                  <MathFormula tex="P(y=k\mid\mathbf{x}) = \dfrac{e^{\mathbf{w}_k^\top\mathbf{x}}}{\sum_{j=1}^K e^{\mathbf{w}_j^\top\mathbf{x}}}" />{' '}
                  — probabilities sum to 1 and pairwise boundaries remain linear!
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
