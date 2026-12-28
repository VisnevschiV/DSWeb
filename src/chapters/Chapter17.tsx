import { MathFormula } from '../components/Math';
import { ClusteringLab } from '../components/ch16_18/DeepAndUnsupervisedLabs';

export function Chapter17() {
  return (
    <article className="gn-sheet">
      <header className="gn-header">
        <h1 className="gn-title">Clustering (Unsupervised Learning)</h1>
      </header>

      {/* ── Quick-Scan Comparison Table: k-Means vs. Hierarchical vs. Spectral ── */}
      <div style={{ overflowX: 'auto', marginBottom: '1rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', lineHeight: 1.48, background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.45rem 0.55rem' }}>Method</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Main idea</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Pros</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Cons</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Exam note</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-blue">k-Means (Lloyd)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Assign dots to nearest centre → move centre to average → repeat</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Super fast, simple, scales well</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Only finds round blobs; sensitive to random start</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Non-convex! Pick K with Elbow plot (never just min J!).</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-blue">Hierarchical</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Merge closest pairs bottom-up into a tree (dendrogram)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Don&rsquo;t need K upfront — slice tree anywhere!</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Slower (<MathFormula tex="O(N^2\text{–}N^3)" />); Single linkage chains</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Single = min dist; Complete = max dist (compact); Avg = middle.</td>
            </tr>
            <tr>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">Spectral</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Build neighbour graph → take Laplacian <MathFormula tex="L=D-W" /> eigenvectors → k-Means</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Nails weird shapes (rings, moons)!</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Heavier matrix eigendecomposition</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>First choice whenever clusters aren&rsquo;t round blobs!</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="gn-section-heading">1. k-Means: Repeat Two Simple Steps</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">The loop</div>
          <div className="gn-body">
            <p className="gn-note" style={{ marginTop: 0 }}>
              You have raw dots <MathFormula tex="\mathbf{x}_1,\dots,\mathbf{x}_N" /> with{' '}
              <strong>no answer labels <MathFormula tex="y_i" /></strong>. Pick how many groups{' '}
              <MathFormula tex="K" /> you want, drop <MathFormula tex="K" /> starting centres, and repeat two
              easy steps until nothing changes (minimising total squared distance <MathFormula tex="J" />):
            </p>
            <div className="gn-math-lg gn-blue">
              <MathFormula
                tex="J = \sum_{k=1}^K \sum_{i \in C_k} \|\mathbf{x}_i - \boldsymbol{\mu}_k\|_2^2, \qquad \text{(1) Join closest centre } \boldsymbol{\mu}_k \;\longrightarrow\; \text{(2) Move } \boldsymbol{\mu}_k \text{ to group average}"
                display
              />
            </div>

            <ClusteringLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      <h2 className="gn-section-heading">2. Beyond k-Means: Trees (Hierarchical) &amp; Rings (Spectral)</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">Other methods</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">Don’t mix these up!</span>
                <div>
                  <strong>k-Means</strong> = <em>NO labels</em> (groups dots around <MathFormula tex="K" /> centres).{' '}
                  <strong>k-NN</strong> = <em>HAS labels</em> (classifies a new dot by asking its{' '}
                  <MathFormula tex="k" /> closest labelled neighbours to vote).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Hierarchical (Tree)</span>
                <div>
                  Start with every dot in its own mini-group and keep merging the two closest groups into a
                  family tree (<strong>dendrogram</strong>) — slice the tree at any height to get{' '}
                  <MathFormula tex="K" /> groups! Distance rules: <strong>Single</strong> (closest pair, can make
                  long chains), <strong>Complete</strong> (farthest pair, makes round balls),{' '}
                  <strong>Average</strong> (in between).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Spectral (for rings!)</span>
                <div>
                  k-Means fails on weird shapes like concentric rings. <strong>Spectral Clustering</strong>{' '}
                  connects nearby dots into a graph, finds the bottom eigenvectors of the graph Laplacian{' '}
                  <MathFormula tex="L = D - W" />, and runs k-Means there instead!
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
