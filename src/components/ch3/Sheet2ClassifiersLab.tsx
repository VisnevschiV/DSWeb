import { useState, type MouseEvent } from 'react';
import { RotateCcw } from 'lucide-react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   Exercise 2.1 (Perceptron Logic Gates) & Exercise 2.2 (k-NN Classifier)
   ══════════════════════════════════════════════════════════════════ */
type GateType = 'AND' | 'OR' | 'XOR' | 'SAME';

const GATE_TRUTH: Record<GateType, { pts: { x1: number; x2: number; target: 1 | -1 }[]; defaultW: [number, number, number]; note: string }> = {
  AND: {
    pts: [
      { x1: 0, x2: 0, target: -1 },
      { x1: 0, x2: 1, target: -1 },
      { x1: 1, x2: 0, target: -1 },
      { x1: 1, x2: 1, target: 1 },
    ],
    defaultW: [-1.5, 1, 1],
    note: 'Linearly separable! E.g. w₀ = −1.5, w₁ = 1, w₂ = 1 separates (1,1) from the other three corners.',
  },
  OR: {
    pts: [
      { x1: 0, x2: 0, target: -1 },
      { x1: 0, x2: 1, target: 1 },
      { x1: 1, x2: 0, target: 1 },
      { x1: 1, x2: 1, target: 1 },
    ],
    defaultW: [-0.5, 1, 1],
    note: 'Linearly separable! E.g. w₀ = −0.5, w₁ = 1, w₂ = 1 separates (0,0) from the other three corners.',
  },
  XOR: {
    pts: [
      { x1: 0, x2: 0, target: -1 },
      { x1: 0, x2: 1, target: 1 },
      { x1: 1, x2: 0, target: 1 },
      { x1: 1, x2: 1, target: -1 },
    ],
    defaultW: [-0.5, 1, 1],
    note: 'Impossible with 1 perceptron! Positive corners (0,1),(1,0) lie opposite negative corners (0,0),(1,1)—no single line can separate them.',
  },
  SAME: {
    pts: [
      { x1: 0, x2: 0, target: 1 },
      { x1: 0, x2: 1, target: -1 },
      { x1: 1, x2: 0, target: -1 },
      { x1: 1, x2: 1, target: 1 },
    ],
    defaultW: [-0.5, 1, 1],
    note: 'Not linearly separable by 1 line—needs a 2-layer perceptron: SAME(x₁, x₂) = OR(AND(x₁, x₂), AND(NOT x₁, NOT x₂)).',
  },
};

interface KnnPt {
  x: number;
  y: number;
  cls: 0 | 1;
}

const INIT_KNN: KnnPt[] = [
  // Non-linear ring-like cluster (shows k-NN advantage over linear perceptron!)
  { x: 0.2, y: 0.3, cls: 1 },
  { x: -0.4, y: 0.2, cls: 1 },
  { x: 0.3, y: -0.4, cls: 1 },
  { x: -0.2, y: -0.3, cls: 1 },
  { x: 0.0, y: 0.0, cls: 1 },
  { x: -1.8, y: 1.5, cls: 0 },
  { x: 1.7, y: 1.4, cls: 0 },
  { x: 1.8, y: -1.3, cls: 0 },
  { x: -1.6, y: -1.5, cls: 0 },
  { x: 0.1, y: 1.9, cls: 0 },
  { x: -0.1, y: -1.8, cls: 0 },
  { x: 2.0, y: 0.1, cls: 0 },
  { x: -2.0, y: -0.1, cls: 0 },
];

export function Sheet2ClassifiersLab() {
  const [tab, setTab] = useState<'gates' | 'knn'>('gates');

  // Gates state
  const [gate, setGate] = useState<GateType>('AND');
  const [w0, setW0] = useState(-1.5);
  const [w1, setW1] = useState(1.0);
  const [w2, setW2] = useState(1.0);
  const [scaleTanh, setScaleTanh] = useState(1);

  // k-NN state
  const [knnPts, setKnnPts] = useState<KnnPt[]>(INIT_KNN);
  const [kVal, setKVal] = useState(3);
  const [metric, setMetric] = useState<'l2' | 'cosine'>('l2');
  const [query, setQuery] = useState<{ x: number; y: number }>({ x: 0.6, y: 0.6 });

  const selectGate = (g: GateType) => {
    setGate(g);
    const [d0, d1, d2] = GATE_TRUTH[g].defaultW;
    setW0(d0);
    setW1(d1);
    setW2(d2);
  };

  // Gate SVG helpers
  const Sg = 230;
  const gx = (v: number) => 45 + v * 140;
  const gy = (v: number) => 185 - v * 140;

  // Compute decision line w0 + w1*x1 + w2*x2 = 0
  const gateSpec = GATE_TRUTH[gate];
  const gateResults = gateSpec.pts.map((p) => {
    const z = scaleTanh * (w0 + w1 * p.x1 + w2 * p.x2);
    const pred: 1 | -1 = z >= 0 ? 1 : -1;
    const th = Math.tanh(z);
    return { ...p, z, pred, th, ok: pred === p.target };
  });
  const allCorrect = gateResults.every((r) => r.ok);

  // Line endpoints for w0 + w1*x1 + w2*x2 = 0
  let linePts: [number, number, number, number] | null = null;
  if (Math.abs(w2) > 1e-4) {
    const xA = -0.3;
    const xB = 1.3;
    linePts = [xA, (-w0 - w1 * xA) / w2, xB, (-w0 - w1 * xB) / w2];
  } else if (Math.abs(w1) > 1e-4) {
    const xv = -w0 / w1;
    linePts = [xv, -0.3, xv, 1.3];
  }

  // k-NN helpers
  const Sk = 240;
  const Rk = 2.6;
  const kx = (v: number) => Sk / 2 + (v / Rk) * (Sk / 2 - 14);
  const ky = (v: number) => Sk / 2 - (v / Rk) * (Sk / 2 - 14);
  const invKx = (px: number) => ((px - Sk / 2) / (Sk / 2 - 14)) * Rk;
  const invKy = (py: number) => ((Sk / 2 - py) / (Sk / 2 - 14)) * Rk;

  const distFn = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    if (metric === 'l2') return Math.hypot(a.x - b.x, a.y - b.y);
    const na = Math.hypot(a.x, a.y);
    const nb = Math.hypot(b.x, b.y);
    if (na < 1e-6 || nb < 1e-6) return 1;
    const cos = (a.x * b.x + a.y * b.y) / (na * nb);
    return 1 - cos;
  };

  const ranked = knnPts
    .map((p, idx) => ({ ...p, idx, d: distFn(query, p) }))
    .sort((a, b) => a.d - b.d);
  const neighbours = ranked.slice(0, kVal);
  const votes1 = neighbours.filter((n) => n.cls === 1).length;
  const votes0 = kVal - votes1;
  const knnPred: 0 | 1 = votes1 >= votes0 ? 1 : 0;
  const kthRadius = metric === 'l2' ? neighbours[neighbours.length - 1]?.d ?? 0 : 0;

  const handleKnnClick = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * Sk;
    const py = ((e.clientY - rect.top) / rect.height) * Sk;
    setQuery({
      x: Number(Math.max(-2.4, Math.min(2.4, invKx(px))).toFixed(2)),
      y: Number(Math.max(-2.4, Math.min(2.4, invKy(py))).toFixed(2)),
    });
  };

  return (
    <div className="plot-card">
      <div className="plot-header">
        <div>
          <h3 className="plot-title">Interactive Lab · Exercise Sheet 2 Classifiers</h3>
          <p style={{ fontSize: '0.82rem', margin: '0.2rem 0 0' }}>
            Explore <strong>Ex. 2.1 (Perceptron Logic Gates &amp; XOR)</strong> and <strong>Ex. 2.2 ($k$-NN &amp; Distance Metrics)</strong> hands-on.
          </p>
        </div>
        <div className="tab-strip">
          <button className={`tab-btn ${tab === 'gates' ? 'active' : ''}`} onClick={() => setTab('gates')}>
            Ex. 2.1 · Logic Gates
          </button>
          <button className={`tab-btn ${tab === 'knn' ? 'active' : ''}`} onClick={() => setTab('knn')}>
            Ex. 2.2 · k-NN
          </button>
        </div>
      </div>

      {tab === 'gates' && (
        <div className="grid-2" style={{ alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.55rem' }}>
              {(['AND', 'OR', 'XOR', 'SAME'] as GateType[]).map((g) => (
                <button key={g} className={`mini-btn ${gate === g ? 'active' : ''}`} onClick={() => selectGate(g)}>
                  {g}
                </button>
              ))}
              <span className={`badge ${allCorrect ? 'teal' : 'coral'}`}>
                {allCorrect ? '4/4 Correct!' : `${gateResults.filter((r) => r.ok).length}/4 Correct`}
              </span>
            </div>

            <div className="plot-svg-wrap" style={{ maxWidth: 260, margin: '0 auto' }}>
              <svg viewBox={`0 0 ${Sg} ${Sg}`} width="100%" role="img" aria-label="Perceptron logic gate separator">
                <defs>
                  <clipPath id="gate-clip">
                    <rect x="0" y="0" width={Sg} height={Sg} />
                  </clipPath>
                </defs>
                <g clipPath="url(#gate-clip)">
                  {/* Unit square */}
                  <rect x={gx(0)} y={gy(1)} width={140} height={140} fill="none" stroke="var(--border)" strokeDasharray="3 3" />
                  {/* Separator line */}
                  {linePts && (
                    <line
                      x1={gx(linePts[0])}
                      y1={gy(linePts[1])}
                      x2={gx(linePts[2])}
                      y2={gy(linePts[3])}
                      stroke="var(--accent)"
                      strokeWidth={2.4}
                    />
                  )}
                  {/* 4 binary corners */}
                  {gateResults.map((p, i) => (
                    <g key={i}>
                      <circle
                        cx={gx(p.x1)}
                        cy={gy(p.x2)}
                        r={10}
                        fill={p.target === 1 ? 'var(--teal)' : 'var(--coral)'}
                        stroke={p.ok ? 'var(--surface)' : 'var(--amber)'}
                        strokeWidth={p.ok ? 2 : 3.2}
                      />
                      <text x={gx(p.x1)} y={gy(p.x2) + 3.5} textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="700" fontFamily="var(--font-mono)">
                        {p.target === 1 ? '+1' : '−1'}
                      </text>
                      <text
                        x={gx(p.x1)}
                        y={p.x2 === 1 ? gy(1) - 14 : gy(0) + 22}
                        textAnchor="middle"
                        fill="var(--text-muted)"
                        fontSize="9.5"
                        fontFamily="var(--font-mono)"
                      >
                        ({p.x1},{p.x2})
                      </text>
                    </g>
                  ))}
                </g>
              </svg>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            <div className="plot-controls">
              <label className="slider-label">
                <span>Bias w₀</span>
                <input type="range" min={-2.5} max={2.5} step={0.1} value={w0} onChange={(e) => setW0(Number(e.target.value))} />
                <span className="mono-val">{w0.toFixed(1)}</span>
              </label>
            </div>
            <div className="plot-controls">
              <label className="slider-label">
                <span>w₁</span>
                <input type="range" min={-2} max={2} step={0.1} value={w1} onChange={(e) => setW1(Number(e.target.value))} />
                <span className="mono-val">{w1.toFixed(1)}</span>
              </label>
              <label className="slider-label">
                <span>w₂</span>
                <input type="range" min={-2} max={2} step={0.1} value={w2} onChange={(e) => setW2(Number(e.target.value))} />
                <span className="mono-val">{w2.toFixed(1)}</span>
              </label>
            </div>
            <div className="plot-controls">
              <label className="slider-label">
                <span>Ex. 2.1d · Scale c for tanh(c·z)</span>
                <input type="range" min={1} max={10} step={1} value={scaleTanh} onChange={(e) => setScaleTanh(Number(e.target.value))} />
                <span className="mono-val">c = {scaleTanh}</span>
              </label>
            </div>
            <div className="algo-box" style={{ fontSize: '0.75rem', lineHeight: 1.65 }}>
              {gateResults.map((r, i) => (
                <div key={i}>
                  ({r.x1},{r.x2}): z = {r.z.toFixed(1)}, tanh(z) = <strong>{r.th.toFixed(3)}</strong> → {r.ok ? '✓' : '✗'}
                </div>
              ))}
            </div>
            <p style={{ fontSize: '0.81rem', margin: 0 }}>{gateSpec.note}</p>
          </div>
        </div>
      )}

      {tab === 'knn' && (
        <div className="grid-2" style={{ alignItems: 'center' }}>
          <div className="plot-svg-wrap interactive" style={{ maxWidth: 270, margin: '0 auto' }}>
            <svg viewBox={`0 0 ${Sk} ${Sk}`} width="100%" onClick={handleKnnClick} role="img" aria-label="Interactive k-NN classifier">
              <line x1={12} y1={ky(0)} x2={Sk - 12} y2={ky(0)} stroke="var(--border)" strokeDasharray="3 3" />
              <line x1={kx(0)} y1={12} x2={kx(0)} y2={Sk - 12} stroke="var(--border)" strokeDasharray="3 3" />

              {/* k-th neighbour circle for L2 */}
              {metric === 'l2' && (
                <circle
                  cx={kx(query.x)}
                  cy={ky(query.y)}
                  r={(kthRadius / Rk) * (Sk / 2 - 14)}
                  fill="var(--amber)"
                  fillOpacity={0.09}
                  stroke="var(--amber)"
                  strokeDasharray="4 3"
                  strokeWidth={1.5}
                />
              )}

              {/* Lines to k nearest neighbours */}
              {neighbours.map((n) => (
                <line
                  key={`ln-${n.idx}`}
                  x1={kx(query.x)}
                  y1={ky(query.y)}
                  x2={kx(n.x)}
                  y2={ky(n.y)}
                  stroke="var(--amber)"
                  strokeWidth={1.4}
                />
              ))}

              {/* Training points */}
              {knnPts.map((p, i) => (
                <circle
                  key={i}
                  cx={kx(p.x)}
                  cy={ky(p.y)}
                  r={4.8}
                  fill={p.cls === 1 ? 'var(--teal)' : 'var(--coral)'}
                  stroke="var(--surface)"
                  strokeWidth={1.6}
                />
              ))}

              {/* Query point x' */}
              <circle cx={kx(query.x)} cy={ky(query.y)} r={6} fill="var(--amber)" stroke="var(--text)" strokeWidth={2} />
            </svg>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div className="plot-controls">
              <label className="slider-label">
                <span>Neighbours k</span>
                <input type="range" min={1} max={9} step={2} value={kVal} onChange={(e) => setKVal(Number(e.target.value))} />
                <span className="mono-val">k = {kVal}</span>
              </label>
            </div>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              <button className={`mini-btn ${metric === 'l2' ? 'active' : ''}`} onClick={() => setMetric('l2')}>
                L₂ / Squared L₂ Distance
              </button>
              <button className={`mini-btn ${metric === 'cosine' ? 'active' : ''}`} onClick={() => setMetric('cosine')}>
                Cosine Distance
              </button>
              <button className="mini-btn" onClick={() => { setKnnPts(INIT_KNN); setQuery({ x: 0.6, y: 0.6 }); }}>
                <RotateCcw size={12} /> Reset
              </button>
            </div>
            <div className="query-bar">
              <span>Click grid to move x&apos; = ({query.x}, {query.y})</span>
              <span className="query-result">
                Votes: {votes1} vs {votes0} → Class {knnPred}
              </span>
            </div>
            <div className="algo-box" style={{ fontSize: '0.76rem', lineHeight: 1.7 }}>
              <div><strong>Non-linear boundary:</strong> handles the ring dataset a single Perceptron cannot!</div>
              <div><strong>L₂ vs Squared L₂:</strong> identical ranking (√ is monotone), squared avoids √ cost.</div>
              <div><strong>Cosine link:</strong> for unit-norm vectors, <MathFormula tex="\|\mathbf{u}-\mathbf{v}\|_2^2 = 2(1 - \cos\theta)" />.</div>
              <div><strong>Cost:</strong> 0 learned weights, <MathFormula tex="O(ND)" /> memory &amp; <MathFormula tex="O(ND)" /> per prediction.</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
