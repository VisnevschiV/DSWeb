import { MathFormula } from '../components/Math';
import { ClusteringLab } from '../components/ch16_18/DeepAndUnsupervisedLabs';

export function Chapter17() {
  return (
    <article className="gn-sheet">
      <header className="gn-header">
        <h1 className="gn-title">Clustering (Unsupervised Learning)</h1>
      </header>

      <h2 className="gn-section-heading">1. k-Means &amp; Lloyd&rsquo;s Algorithm</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">Objective</div>
          <div className="gn-body">
            <p className="gn-note" style={{ marginTop: 0 }}>
              Given <strong>unlabelled</strong> points <MathFormula tex="\mathbf{x}_1,\dots,\mathbf{x}_N" /> (no{' '}
              <MathFormula tex="y_i" />!), partition them into <MathFormula tex="K" /> clusters minimising total
              within-cluster squared distance:
            </p>
            <div className="gn-math-lg gn-blue">
              <MathFormula
                tex="J = \sum_{k=1}^K \sum_{i \in C_k} \|\mathbf{x}_i - \boldsymbol{\mu}_k\|_2^2, \qquad \text{(1) Assign to nearest } \boldsymbol{\mu}_k \;\longrightarrow\; \text{(2) Update } \boldsymbol{\mu}_k = \frac{1}{|C_k|}\sum_{i\in C_k}\mathbf{x}_i"
                display
              />
            </div>

            <ClusteringLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      <h2 className="gn-section-heading">2. Hierarchical Linkage, Dissimilarity &amp; Spectral Clustering</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">Beyond k-Means</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-red">k-Means vs. k-NN</span>
                <div>
                  <strong>k-Means</strong> = <em>unsupervised</em> clustering (learns <MathFormula tex="K" />{' '}
                  centroids, no labels <MathFormula tex="y" />). <strong>k-NN</strong> = <em>supervised</em>{' '}
                  classifier (votes among <MathFormula tex="k" /> labelled neighbours).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">Hierarchical</span>
                <div>
                  Agglomerative (bottom-up) builds a <strong>dendrogram</strong> (cut at any height to pick{' '}
                  <MathFormula tex="K" />!). Linkage distance between clusters <MathFormula tex="A, B" />:{' '}
                  <strong>Single</strong> (<MathFormula tex="\min" />, can chain), <strong>Complete</strong> (
                  <MathFormula tex="\max" />, compact spheres), <strong>Average</strong> (balanced).
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">Spectral &amp; SVD</span>
                <div>
                  When clusters are <strong>non-convex</strong> (e.g. concentric rings), build a similarity graph{' '}
                  <MathFormula tex="W" />, compute the graph Laplacian <MathFormula tex="L = D - W" />, embed points
                  using its bottom eigenvectors, and run k-Means in spectral space! (Pairwise dissimilarity matrices
                  also recover coordinates via SVD / MDS.)
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
