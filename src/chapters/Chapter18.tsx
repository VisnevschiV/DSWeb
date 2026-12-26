import { MathFormula } from '../components/Math';
import { PcaProjectionLab } from '../components/ch16_18/DeepAndUnsupervisedLabs';

export function Chapter18() {
  return (
    <article className="gn-sheet">
      <header className="gn-header">
        <h1 className="gn-title">Principal Component Analysis (PCA)</h1>
      </header>

      <h2 className="gn-section-heading">1. Maximum Variance = Minimum Reconstruction Error</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">Two views, 1 answer</div>
          <div className="gn-body">
            <p className="gn-note" style={{ marginTop: 0 }}>
              <strong>Step 0 (Mandatory!):</strong> Always <strong>centre</strong> your data{' '}
              <MathFormula tex="\tilde{\mathbf{x}}_i = \mathbf{x}_i - \bar{\mathbf{x}}" /> first! Then finding the
              unit direction <MathFormula tex="\mathbf{u}" /> (<MathFormula tex="\|\mathbf{u}\|_2=1" />) that{' '}
              <strong className="gn-green">maximises projected variance</strong> is mathematically{' '}
              <strong>identical</strong> to <strong className="gn-red">minimising squared reconstruction error</strong>{' '}
              because Pythagoras locks their sum to a constant!
            </p>
            <div className="gn-math-lg gn-blue">
              <MathFormula
                tex="\mathbf{S} = \frac{1}{N}\tilde{\mathbf{X}}^\top\tilde{\mathbf{X}}, \qquad \mathbf{S}\mathbf{v}_j = \lambda_j\mathbf{v}_j \;\;(\lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_D \ge 0)"
                display
              />
            </div>

            <PcaProjectionLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      <h2 className="gn-section-heading">2. Computing PCA via SVD, Choosing k &amp; Applications</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">SVD &amp; Choosing k</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">PCA via SVD</span>
                <div>
                  Factor centred <MathFormula tex="\tilde{\mathbf{X}} = U\Sigma V^\top" />. Then{' '}
                  <MathFormula tex="\mathbf{S} = \frac{1}{N}V\Sigma^2 V^\top" /> — the columns of{' '}
                  <MathFormula tex="V" /> are the exact principal directions <MathFormula tex="\mathbf{v}_j" /> with
                  eigenvalues <MathFormula tex="\lambda_j = \sigma_j^2 / N" />, without ever building{' '}
                  <MathFormula tex="D\times D" /> matrix <MathFormula tex="\mathbf{S}" />!
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Choosing k</span>
                <div>
                  Keep top <MathFormula tex="k" /> components reaching e.g. 90–95% of total variance:{' '}
                  <MathFormula tex="\dfrac{\sum_{j=1}^k \lambda_j}{\sum_{j=1}^D \lambda_j}" />. The exact mean
                  squared reconstruction error you pay is simply the sum of the dropped eigenvalues{' '}
                  <MathFormula tex="\sum_{j=k+1}^D \lambda_j" />!
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">Applications</span>
                <div>
                  <strong>Eigenfaces</strong> (compressing face images onto top principal face templates),{' '}
                  <strong>Latent Semantic Analysis (LSA)</strong> on text document matrices, visualisation, and
                  noise filtering.
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
