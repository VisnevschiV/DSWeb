import { MathFormula } from '../components/Math';
import { RocPrConfusionLab } from '../components/ch12_15/ClassificationAndSvmLabs';

export function Chapter14() {
  return (
    <article className="gn-sheet">
      <header className="gn-header">
        <h1 className="gn-title">Multi-Class Classification &amp; Performance Metrics</h1>
      </header>

      {/* ── 3-Second Visual Scan: Metric Cheat Table + Accuracy vs ROC vs PR ── */}
      <div style={{ overflowX: 'auto', marginBottom: '1rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', lineHeight: 1.48, background: 'var(--surface)', border: '1px solid var(--gn-rule)' }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '2px solid var(--border-strong)', textAlign: 'left', fontSize: '0.76rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.45rem 0.55rem' }}>Scorecard</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Plain question it answers</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Best when</th>
              <th style={{ padding: '0.45rem 0.55rem' }}>Watch out (Exam trap!)</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-red">Plain Accuracy</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>% of all guesses that were right</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Balanced classes (50/50)</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Lies on 99:1 data (always guessing 0 gets 99%!).</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-blue">Precision vs. Recall</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Prec = &ldquo;alarms that are real&rdquo;; Rec = &ldquo;real cases caught&rdquo;</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>False alarms vs. missed detections have different costs</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Use <MathFormula tex="F_1 = \frac{2TP}{2TP+FP+FN}" /> for one combined score!</td>
            </tr>
            <tr style={{ borderBottom: '1px solid var(--gn-rule)' }}>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">ROC Curve (TPR vs. FPR)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Trade-off across ALL thresholds <MathFormula tex="\tau" /></td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Comparing overall ranking quality</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Monotone up; AUC = 0.5 is random; can look rosy on rare positives!</td>
            </tr>
            <tr>
              <td style={{ padding: '0.45rem 0.55rem', fontWeight: 700 }} className="gn-green">PR Curve (Prec vs. Rec)</td>
              <td style={{ padding: '0.45rem 0.55rem' }}>Focuses strictly on the rare positive class</td>
              <td style={{ padding: '0.45rem 0.55rem' }}><strong>Severe class imbalance</strong> (e.g. 1% fraud)</td>
              <td style={{ padding: '0.45rem 0.55rem', color: 'var(--amber)' }}>Ignores TN completely — exposes false-alarm floods!</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="gn-section-heading">1. Honest Scorecards: Precision, Recall, F1 &amp; ROC</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-blue">The 4 numbers</div>
          <div className="gn-body">
            <div className="gn-formula-group gn-math-lg">
              <div className="gn-formula-item">
                <span className="gn-blue"><MathFormula tex="\text{Precision} = \frac{TP}{TP + FP}" /></span>
                <span className="gn-formula-live">When we raise an alarm, how often is it actually real?</span>
              </div>
              <div className="gn-formula-item">
                <span className="gn-green"><MathFormula tex="\text{Recall (TPR)} = \frac{TP}{TP + FN}" /></span>
                <span className="gn-formula-live">Out of all real positives out there, how many did we catch?</span>
              </div>
              <div className="gn-formula-item">
                <MathFormula tex="F_1 = \frac{2\cdot\text{Prec}\cdot\text{Rec}}{\text{Prec}+\text{Rec}} = \frac{2\,TP}{2\,TP + FP + FN}" />
                <span className="gn-formula-live">One combined score (stays low if EITHER Precision or Recall is bad)</span>
              </div>
              <div className="gn-formula-item">
                <span className="gn-red"><MathFormula tex="\text{FPR} = \frac{FP}{FP + TN}" /></span>
                <span className="gn-formula-live">False-alarm rate (the x-axis of the ROC curve)</span>
              </div>
            </div>

            <RocPrConfusionLab />
          </div>
        </section>
      </div>

      <hr className="gn-divider" />

      <h2 className="gn-section-heading">2. 3+ Classes &amp; ROC Curve Rules to Remember</h2>
      <div className="gn-flow">
        <section className="gn-row">
          <div className="gn-label gn-label-green">Quick rules</div>
          <div className="gn-body">
            <div className="gn-matrix-block">
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-blue">One-vs-Rest (OvR)</span>
                <div>
                  Train <MathFormula tex="K" /> yes/no classifiers (one for each class vs. everyone else), then
                  pick whichever class gives the highest confidence.
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag gn-green">One-vs-One (OvO)</span>
                <div>
                  Train a mini head-to-head match for every pair of classes (<MathFormula tex="\frac{K(K-1)}{2}" />{' '}
                  models total) and take a majority vote!
                </div>
              </div>
              <div className="gn-matrix-line">
                <span className="gn-matrix-tag" style={{ color: 'var(--amber)' }}>ROC Facts (RS2)</span>
                <div>
                  Sweeping the alarm threshold <MathFormula tex="\tau" /> from <MathFormula tex="1 \to 0" />{' '}
                  always draws a curve from <MathFormula tex="(0,0)" /> to <MathFormula tex="(1,1)" /> that{' '}
                  <strong>never goes downward</strong>, and <MathFormula tex="\text{AUC} = 0.5" /> is just a
                  random coin flip.
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
