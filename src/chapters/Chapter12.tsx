import { MathFormula } from '../components/Math';
import { NaiveBayesAndGdaLab } from '../components/ch12_15/ClassificationAndSvmLabs';

export function Chapter12() {
  return (
    <article className="gn-sheet">
      <header className="gn-header">
        <h1 className="gn-title">Generative Models for Classification</h1>
      </header>

      <h2 className="gn-section-heading">1. Generative vs. Discriminative Classifiers</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Two strategies</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Generative (Ch. 12)</span>
                <div>
                  Learn how each class <strong>generates features</strong>{' '}
                  <MathFormula tex="p(\mathbf{x}\mid y=c)" /> plus class prior <MathFormula tex="P(y=c)" />, then
                  flip with Bayes&rsquo; rule:{' '}
                  <MathFormula tex="P(y=c\mid\mathbf{x}) \propto P(y=c)\,p(\mathbf{x}\mid y=c)" />.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Discriminative (Ch. 13)</span>
                <div>
                  Skip modelling <MathFormula tex="p(\mathbf{x})" /> and learn <MathFormula tex="P(y=c\mid\mathbf{x})" />{' '}
                  (or a boundary) directly — e.g. Logistic Regression and SVMs.
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      <h2 className="gn-section-heading">2. Naïve Bayes, Laplace Smoothing, QDA &amp; LDA</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">Naïve Bayes</div>
          <div className="gn-body">
            <p className="gn-note" style={{ marginTop: 0 }}>
              <strong>Conditional independence assumption:</strong> Given the class label <MathFormula tex="y" />,
              all features are independent — turning a giant joint table into a fast product (or sum of logs!):
            </p>
            <div className="gn-math-lg gn-blue">
              <MathFormula
                tex="\hat{y} = \arg\max_c \left[\log P(y=c) + \sum_{j=1}^D \log P(x_j \mid y=c)\right], \qquad \hat{P}(w\mid c) = \frac{\text{count}(w,c)+\alpha}{N_c + \alpha V}"
                display
              />
            </div>
            <p className="gn-note">
              <strong>Developer tip:</strong> Always sum <strong>log probabilities</strong> to avoid floating-point
              underflow, and add <strong>Laplace smoothing</strong> (<MathFormula tex="\alpha = 1" />) so one unseen
              word never multiplies your score to 0.
            </p>
          </div>
        </section>

        <section className="gn-row">
          <div className="gn-label gn-label-blue">QDA vs. LDA</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">QDA (flexible)</span>
                <div>
                  Each class <MathFormula tex="c" /> gets its own Gaussian{' '}
                  <MathFormula tex="\mathcal{N}(\boldsymbol{\mu}_c, \mathbf{\Sigma}_c)" /> → curved{' '}
                  <strong>quadratic</strong> decision boundaries (high variance when <MathFormula tex="D" /> is large).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">LDA (shared Σ)</span>
                <div>
                  Special case of QDA where all classes share ONE covariance{' '}
                  <MathFormula tex="\mathbf{\Sigma}_c = \mathbf{\Sigma}" /> → quadratic{' '}
                  <MathFormula tex="\mathbf{x}^\top\mathbf{\Sigma}^{-1}\mathbf{x}" /> cancels →{' '}
                  <strong>linear</strong> boundary! For 2 classes, <MathFormula tex="P(y=1\mid\mathbf{x})" /> reduces
                  directly to the <strong>Sigmoid function</strong>.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">Gaussian NB</span>
                <div>
                  Special case of QDA where every <MathFormula tex="\mathbf{\Sigma}_c" /> is{' '}
                  <strong>diagonal</strong> (features conditionally independent given <MathFormula tex="y" />).
                </div>
              </div>
            </div>

            <NaiveBayesAndGdaLab />
          </div>
        </section>
      </div>
    </article>
  );
}
