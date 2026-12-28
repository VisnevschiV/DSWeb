import { MathFormula } from '../components/Math';
import { PcaProjectionLab } from '../components/ch16_18/DeepAndUnsupervisedLabs';

export function Chapter18() {
  return (
    <article className="gn-sheet">
      <header className="gn-header">
        <h1 className="gn-title">Principal Component Analysis (PCA)</h1>
      </header>

      {/* ── Plain-Words PCA Cheat Box + Comparison Table ── */}
      <div className="gn-readout" style={{ fontFamily: 'inherit', borderLeft: '4px solid var(--gn-blue)', padding: '0.7rem 0.9rem', marginBottom: '0.9rem', fontSize: '0.92rem', lineHeight: 1.6 }}>
        <div>
          <strong className="gn-green">% of spread kept (Explained Variance)</strong> ={' '}
          <strong>Sum of top k eigenvalues</strong> (<MathFormula tex="\sum_{j=1}^k \lambda_j" />) ÷{' '}
          <strong>Sum of ALL eigenvalues</strong> (<MathFormula tex="\sum_{j=1}^D \lambda_j" />)
        </div>
        <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
          <strong className="gn-red">Exact error lost (Reconstruction MSE)</strong> = <strong>Sum of the dropped eigenvalues</strong> (<MathFormula tex="\sum_{j=k+1}^D \lambda_j" />) ·{' '}
          <strong style={{ color: 'var(--amber)' }}>Step 0: ALWAYS subtract column means first!</strong>
        </div>
      </div>

      <div style={{ overflowX: 'auto', marginBottom: '1rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', lineHeight: 1.48, background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.45rem 0.55rem' }}>Method</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Uses labels y?</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>What it creates</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Exam distinction</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">PCA (Ch. 18)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}><strong>NO</strong> (unsupervised)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>New tilted combined axes maximising spread</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Widest spread doesn&rsquo;t always separate classes best!</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-blue">Feature Selection (Ch. 8)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}><strong>YES</strong> (supervised)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Keeps a subset of the ORIGINAL columns</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Easier to interpret than PCA&rsquo;s mixed axes.</td>
            </tr>
            <tr>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }}>LDA (Ch. 12)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}><strong>YES</strong> (supervised)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Directions separating known classes</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Uses labels <MathFormula tex="y" /> to maximise class separation.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="gn-section-heading">1. Widest Spread = Smallest Flattening Error</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">Same best axis!</div>
          <div className="gn-body">
            <p className="gn-note" style={{ marginTop: 0 }}>
              <strong>Step 0 (Never skip!):</strong> subtract each column&rsquo;s average first (
              <MathFormula tex="\tilde{\mathbf{x}}_i = \mathbf{x}_i - \bar{\mathbf{x}}" />) so your data cloud sits
              right around zero. Now imagine projecting your 2D cloud onto a 1D line: by Pythagoras, the angle that
              keeps the <strong className="gn-green">widest spread (variance)</strong> is ALWAYS the exact same
              angle that leaves the <strong className="gn-red">shortest red error drops (reconstruction error)</strong>!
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

      <h2 className="gn-section-heading">2. Fast Shortcut (SVD), How Many Axes k to Keep &amp; Uses</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">How to use it</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">SVD shortcut</span>
                <div>
                  Run SVD directly on the centred table <MathFormula tex="\tilde{\mathbf{X}} = U\Sigma V^\top" />.
                  The columns of <MathFormula tex="V" /> are your exact PCA axes <MathFormula tex="\mathbf{v}_j" />{' '}
                  with eigenvalues <MathFormula tex="\lambda_j = \sigma_j^2 / N" /> — no need to build a giant{' '}
                  <MathFormula tex="D\times D" /> covariance matrix <MathFormula tex="\mathbf{S}" />!
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">How many axes k?</span>
                <div>
                  Keep the top <MathFormula tex="k" /> axes until you keep ~90–95% of total spread:{' '}
                  <MathFormula tex="\dfrac{\sum_{j=1}^k \lambda_j}{\sum_{j=1}^D \lambda_j}" />. Bonus exam fact:
                  the exact squared error you lose is literally the sum of the dropped eigenvalues{' '}
                  <MathFormula tex="\sum_{j=k+1}^D \lambda_j" />!
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag">Cool real uses</span>
                <div>
                  <strong>Eigenfaces</strong> (compressing face photos into a mix of top &ldquo;average face
                  building blocks&rdquo;), <strong>LSA</strong> for text documents, plotting high-D data in 2D,
                  and stripping noise.
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
