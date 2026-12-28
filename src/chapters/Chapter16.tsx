import { MathFormula } from '../components/Math';
import { BackpropAndCnnLab } from '../components/ch16_18/DeepAndUnsupervisedLabs';

export function Chapter16() {
  return (
    <article className="gn-sheet">
      <header className="gn-header">
        <h1 className="gn-title">Neural Networks &amp; Convolutional Neural Networks</h1>
      </header>

      {/* ── 3-Second Visual Scan: Activations + MLP vs CNN + Plain CNN Formula ── */}
      <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-green)', padding: '0.68rem 0.9rem', marginBottom: '0.85rem', fontSize: '0.91rem', lineHeight: 1.6 }}>
        <strong className="gn-green">CNN Output Size (Plain English):</strong>{' '}
        <strong>Output width</strong> = <code>floor((Input W − Filter K + 2×Padding P) ÷ Stride S) + 1</code>
        {' · '}<em>Example: 32×32 image, 5×5 filter, P=0, S=1 → (32−5)/1 + 1 = <strong>28×28</strong>.</em>
      </div>

      <div style={{ overflowX: 'auto', marginBottom: '1rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', lineHeight: 1.48, background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.45rem 0.55rem' }}>Piece</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Formula / Idea</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Pros</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Cons / Exam trap</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-red">Sigmoid <MathFormula tex="\sigma(z)" /></td>
              <td style={{ padding: '0.45rem 0.55rem' }}><MathFormula tex="1/(1+e^{-z})" /> (squashes to 0–1)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Great for binary probability output</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Max slope 0.25 → <strong>vanishing gradients</strong> in deep layers!</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">ReLU</td>
              <td style={{ padding: '0.45rem 0.55rem' }}><MathFormula tex="\max(0, z)" /></td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Slope = 1 for <MathFormula tex="z>0" /> (fast, no vanishing!)</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Slope = 0 for <MathFormula tex="z<0" /> (&ldquo;dead ReLU&rdquo;).</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-blue">Dense MLP vs. CNN</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>MLP connects every pixel to every neuron; CNN slides small shared <MathFormula tex="K\times K" /> filters</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>CNN uses far fewer weights &amp; spots shapes anywhere</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>CNN weight count depends on <MathFormula tex="K\times K\times C_{\text{in}}\times C_{\text{out}}" />, NOT image width W!</td>
            </tr>
            <tr>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }}>Dropout</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Randomly mute neurons during training</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Stops overfitting / neuron co-adaptation</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Turn Dropout <strong>OFF at test time</strong>!</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="gn-section-heading">1. Stacking Layers &amp; Backpropagation (Chain Rule)</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">How a net learns</div>
          <div className="gn-body">
            <p className="gn-note" style={{ marginTop: 0 }}>
              A Neural Network (MLP) is just stacked layers of weighted sums + a <strong>bendy switch</strong>{' '}
              <MathFormula tex="\phi" /> (like ReLU). Why do we NEED <MathFormula tex="\phi" />? Because without
              it, multiplying two weight matrices <MathFormula tex="W_2(W_1\mathbf{x}) = (W_2W_1)\mathbf{x}" />{' '}
              just collapses into ONE plain straight line! To train the weights, <strong>Backpropagation</strong>{' '}
              walks backwards from the error using the chain rule so we know how to nudge every weight:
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

      <h2 className="gn-section-heading">2. Training Glitches, Regularisation &amp; CNNs for Images</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">Practical tricks</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">Why ReLU beats Sigmoid</span>
                <div>
                  Sigmoid&rsquo;s slope is at most <MathFormula tex="0.25" /> (and basically <MathFormula tex="0" />{' '}
                  at the ends). Multiply <MathFormula tex="0.25" /> across 10 layers and your gradient shrinks to
                  nothing (<em>vanishing gradient</em>)! <strong>ReLU</strong> <MathFormula tex="\max(0, z)" />{' '}
                  keeps a clean slope of <MathFormula tex="1" /> for positive values.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Stopping overfitting</span>
                <div>
                  <strong>Early stopping</strong> (stop training as soon as validation error starts climbing),{' '}
                  <strong>Weight decay (L2)</strong>, <strong>Bagging</strong>, and <strong>Dropout</strong>{' '}
                  (randomly mute some neurons during training so the net can&rsquo;t over-rely on any single one).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">CNNs (Image shaders!)</span>
                <div>
                  Think of a CNN layer like a 2D image filter/shader: a tiny <MathFormula tex="K\times K" />{' '}
                  patch of weights slides across the image using the <strong>exact same weights</strong> at every
                  pixel, giving output size <MathFormula tex="\lfloor(W - K + 2P)/S\rfloor + 1" />.
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
