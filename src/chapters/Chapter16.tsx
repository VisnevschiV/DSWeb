import { MathFormula } from '../components/Math';
import { BackpropAndCnnLab } from '../components/ch16_18/DeepAndUnsupervisedLabs';

export function Chapter16() {
  return (
    <article className="gn-sheet">
      <header className="gn-header">
        <h1 className="gn-title">Neural Networks &amp; Convolutional Neural Networks</h1>
      </header>

      <h2 className="gn-section-heading">1. MLPs, Activations &amp; Backpropagation</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Forward &amp; Backprop</div>
          <div className="gn-body">
            <p className="gn-note" style={{ marginTop: 0 }}>
              A Multilayer Perceptron stacks linear maps + <strong>non-linear activation functions</strong>{' '}
              <MathFormula tex="\phi" /> (without <MathFormula tex="\phi" />,{' '}
              <MathFormula tex="W_2(W_1\mathbf{x}) = (W_2W_1)\mathbf{x}" /> collapses into one plain linear layer!).
              Backpropagation is simply the <strong>multivariable chain rule</strong> cached right-to-left:
            </p>
            <div className="gn-math-lg gn-green">
              <MathFormula
                tex="\mathbf{z}^{(l)} = W^{(l)}\mathbf{a}^{(l-1)} + \mathbf{b}^{(l)},\quad \mathbf{a}^{(l)} = \phi(\mathbf{z}^{(l)}),\qquad \boldsymbol{\delta}^{(l)} = \bigl(W^{(l+1)\top}\boldsymbol{\delta}^{(l+1)}\bigr) \odot \phi'(\mathbf{z}^{(l)})"
                display
              />
            </div>

            <BackpropAndCnnLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      <h2 className="gn-section-heading">2. Vanishing Gradients, Regularisation &amp; CNNs</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">Key concepts</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">ReLU vs. Sigmoid</span>
                <div>
                  Sigmoid&rsquo;s derivative peaks at <MathFormula tex="0.25" /> and flattens to{' '}
                  <MathFormula tex="\approx 0" /> in the tails → deep gradients vanish!{' '}
                  <strong>ReLU</strong> <MathFormula tex="\max(0, z)" /> keeps derivative{' '}
                  <MathFormula tex="1" /> for <MathFormula tex="z > 0" />.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Regularisation</span>
                <div>
                  <strong>Early stopping</strong> (halt when validation loss turns upward),{' '}
                  <strong>Weight decay (L2)</strong>, <strong>Bagging</strong>, and <strong>Dropout</strong>{' '}
                  (randomly zero hidden activations during training so neurons cannot co-adapt!).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">CNNs (CV view)</span>
                <div>
                  Exactly like image-processing convolution shaders: small <MathFormula tex="K\times K" /> learned
                  filters slide across the image with <strong>shared weights</strong>, producing feature maps of size{' '}
                  <MathFormula tex="\lfloor(W - K + 2P)/S\rfloor + 1" />, followed by pooling for spatial invariance.
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
