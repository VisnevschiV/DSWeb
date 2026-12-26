import { useState, type MouseEvent } from 'react';
import { FastForward, Play, RotateCcw } from 'lucide-react';
import { MathFormula } from './Math';

interface Point {
  x1: number;
  x2: number;
  y: 1 | -1;
}

const INITIAL_DATASET: Point[] = [
  { x1: 1.5, x2: 1.8, y: 1 },
  { x1: -1.7, x2: 1.4, y: -1 },
  { x1: 2.2, x2: 0.5, y: 1 },
  { x1: -1.4, x2: -0.9, y: -1 },
  { x1: 0.9, x2: 2.1, y: 1 },
  { x1: -2.1, x2: 0.4, y: -1 },
  { x1: 1.9, x2: -0.5, y: 1 },
  { x1: -0.6, x2: -1.9, y: -1 },
];

function predict(w: [number, number], x1: number, x2: number): 1 | -1 {
  return w[0] * x1 + w[1] * x2 >= 0 ? 1 : -1;
}

export function PerceptronLab() {
  const [pts, setPts] = useState<Point[]>(INITIAL_DATASET);
  const [addLabel, setAddLabel] = useState<1 | -1>(1);
  const [w, setW] = useState<[number, number]>([0, 0]);
  const [cursor, setCursor] = useState(0);
  const [updates, setUpdates] = useState(0);
  const [cleanPassCount, setCleanPassCount] = useState(0);
  const [queryPt, setQueryPt] = useState<{ x1: number; x2: number }>({ x1: 1.0, x2: -0.4 });
  const [lastAction, setLastAction] = useState(
    'Initialised w = (0, 0). Click "Step" or click the grid to add your own points.'
  );
  const [lastHighlight, setLastHighlight] = useState<'init' | 'match' | 'update' | 'done'>('init');

  const converged = cleanPassCount >= pts.length && updates > 0;
  const activeIdx = pts.length > 0 ? cursor % pts.length : 0;

  const doStep = () => {
    if (converged || pts.length === 0) return;
    const pt = pts[activeIdx];
    const yhat = predict(w, pt.x1, pt.x2);

    if (yhat !== pt.y) {
      const nextW: [number, number] = [
        Number((w[0] + pt.y * pt.x1).toFixed(3)),
        Number((w[1] + pt.y * pt.x2).toFixed(3)),
      ];
      setW(nextW);
      setUpdates((u) => u + 1);
      setCleanPassCount(0);
      setLastHighlight('update');
      setLastAction(
        `Point #${activeIdx + 1} (${pt.x1}, ${pt.x2}), y=${pt.y > 0 ? '+1' : '-1'}: wrong → w updated to (${nextW[0].toFixed(2)}, ${nextW[1].toFixed(2)}).`
      );
    } else {
      const nextClean = cleanPassCount + 1;
      setCleanPassCount(nextClean);
      if (nextClean >= pts.length) {
        setLastHighlight('done');
        setLastAction(`Converged after ${updates} updates! All ${pts.length} points separated.`);
      } else {
        setLastHighlight('match');
        setLastAction(
          `Point #${activeIdx + 1}: correct → w unchanged (${nextClean}/${pts.length} clean).`
        );
      }
    }
    setCursor((c) => c + 1);
  };

  const runToConvergence = () => {
    if (pts.length === 0) return;
    let curW: [number, number] = [...w];
    let curCursor = cursor;
    let curUpdates = updates;
    let curClean = cleanPassCount;
    let guard = 0;

    while (curClean < pts.length && guard < 300) {
      guard++;
      const pt = pts[curCursor % pts.length];
      const yhat = predict(curW, pt.x1, pt.x2);
      if (yhat !== pt.y) {
        curW = [
          Number((curW[0] + pt.y * pt.x1).toFixed(3)),
          Number((curW[1] + pt.y * pt.x2).toFixed(3)),
        ];
        curUpdates++;
        curClean = 0;
      } else {
        curClean++;
      }
      curCursor++;
    }

    setW(curW);
    setCursor(curCursor);
    setUpdates(curUpdates);
    setCleanPassCount(curClean);
    if (curClean >= pts.length) {
      setLastHighlight('done');
      setLastAction(
        `Converged in ${curUpdates} updates! w = (${curW[0].toFixed(2)}, ${curW[1].toFixed(2)}).`
      );
    } else {
      setLastHighlight('update');
      setLastAction(
        `Stopped after 300 steps — data may not be linearly separable through the origin!`
      );
    }
  };

  const resetWeights = (newPts = pts) => {
    setPts(newPts);
    setW([0, 0]);
    setCursor(0);
    setUpdates(0);
    setCleanPassCount(0);
    setLastHighlight('init');
    setLastAction('Reset w = (0, 0). Click "Step" or "Converge".');
  };

  const S = 260;
  const Wp = 320;
  const sx = (x: number) => Wp / 2 + (x / 3) * (Wp / 2 - 20);
  const sy = (y: number) => S / 2 - (y / 3) * (S / 2 - 18);
  const invX = (px: number) => ((px - Wp / 2) / (Wp / 2 - 20)) * 3;
  const invY = (py: number) => ((S / 2 - py) / (S / 2 - 18)) * 3;

  const handleSvgClick = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * Wp;
    const py = ((e.clientY - rect.top) / rect.height) * S;

    const hitIdx = pts.findIndex(
      (p) => Math.hypot(sx(p.x1) - px, sy(p.x2) - py) < 10
    );
    if (hitIdx !== -1 && pts.length > 2) {
      const next = pts.filter((_, i) => i !== hitIdx);
      setPts(next);
      setCleanPassCount(0);
      return;
    }

    const nx1 = Number(Math.max(-2.8, Math.min(2.8, invX(px))).toFixed(2));
    const nx2 = Number(Math.max(-2.8, Math.min(2.8, invY(py))).toFixed(2));
    setPts((prev) => [...prev, { x1: nx1, x2: nx2, y: addLabel }]);
    setCleanPassCount(0);
    setLastAction(`Added (${nx1}, ${nx2}) with label ${addLabel > 0 ? '+1' : '-1'}. Click Step or Converge!`);
  };

  const normW = Math.hypot(w[0], w[1]);
  const dir = normW > 1e-6 ? [-w[1] / normW, w[0] / normW] : null;
  const unitW = normW > 1e-6 ? [w[0] / normW, w[1] / normW] : null;

  let posPoly = '';
  if (dir && unitW) {
    const L = 10;
    const p1 = [dir[0] * L, dir[1] * L];
    const p2 = [-dir[0] * L, -dir[1] * L];
    const p3 = [p2[0] + unitW[0] * L, p2[1] + unitW[1] * L];
    const p4 = [p1[0] + unitW[0] * L, p1[1] + unitW[1] * L];
    posPoly = [p1, p2, p3, p4]
      .map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`)
      .join(' ');
  }

  const qDot = w[0] * queryPt.x1 + w[1] * queryPt.x2;
  const qPred = qDot >= 0 ? '+1' : '−1';

  return (
    <div className="card">
      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Interactive 2D space */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div className="plot-svg-wrap interactive">
            <svg
              viewBox={`0 0 ${Wp} ${S}`}
              width="100%"
              onClick={handleSvgClick}
              role="img"
              aria-label="Interactive 2D Perceptron Plot"
            >
              <defs>
                <clipPath id="perc-clip">
                  <rect x="0" y="0" width={Wp} height={S} />
                </clipPath>
                <marker
                  id="w-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
                </marker>
              </defs>

              <g clipPath="url(#perc-clip)">
                {posPoly && <polygon points={posPoly} fill="var(--teal)" opacity={0.11} />}
                <line x1={0} y1={sy(0)} x2={Wp} y2={sy(0)} stroke="var(--border)" strokeDasharray="3 3" />
                <line x1={sx(0)} y1={0} x2={sx(0)} y2={S} stroke="var(--border)" strokeDasharray="3 3" />

                {dir && (
                  <line
                    x1={sx(dir[0] * 5)}
                    y1={sy(dir[1] * 5)}
                    x2={sx(-dir[0] * 5)}
                    y2={sy(-dir[1] * 5)}
                    stroke="var(--accent)"
                    strokeWidth={2.2}
                  />
                )}
                {unitW && (
                  <>
                    <line
                      x1={sx(0)}
                      y1={sy(0)}
                      x2={sx(unitW[0] * 1.4)}
                      y2={sy(unitW[1] * 1.4)}
                      stroke="var(--accent)"
                      strokeWidth={2}
                      markerEnd="url(#w-arrow)"
                    />
                    <text
                      x={sx(unitW[0] * 1.65)}
                      y={sy(unitW[1] * 1.65)}
                      fill="var(--accent)"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="var(--font-mono)"
                    >
                      w
                    </text>
                  </>
                )}

                {/* Query point */}
                <circle
                  cx={sx(queryPt.x1)}
                  cy={sy(queryPt.x2)}
                  r={6}
                  fill="var(--amber)"
                  stroke="var(--surface)"
                  strokeWidth={2}
                />

                {pts.map((p, i) => {
                  const isNext = !converged && i === activeIdx;
                  const wrong = predict(w, p.x1, p.x2) !== p.y;
                  return (
                    <g key={i}>
                      {isNext && (
                        <circle
                          cx={sx(p.x1)}
                          cy={sy(p.x2)}
                          r={10}
                          fill="none"
                          stroke="var(--amber)"
                          strokeWidth={1.8}
                          strokeDasharray="3 2"
                        />
                      )}
                      {p.y === 1 ? (
                        <circle
                          cx={sx(p.x1)}
                          cy={sy(p.x2)}
                          r={5}
                          fill="var(--teal)"
                          stroke={wrong ? 'var(--amber)' : 'var(--surface)'}
                          strokeWidth={wrong ? 2.2 : 1.5}
                        />
                      ) : (
                        <g stroke="var(--coral)" strokeWidth={2.3}>
                          <line x1={sx(p.x1) - 4.5} y1={sy(p.x2) - 4.5} x2={sx(p.x1) + 4.5} y2={sy(p.x2) + 4.5} />
                          <line x1={sx(p.x1) + 4.5} y1={sy(p.x2) - 4.5} x2={sx(p.x1) - 4.5} y2={sy(p.x2) + 4.5} />
                        </g>
                      )}
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

          {/* Query x -> get y */}
          <div className="query-bar">
            <div className="query-input-group">
              <span>Test x = (</span>
              <input
                type="number"
                className="num-input"
                style={{ width: 54 }}
                min={-3}
                max={3}
                step={0.2}
                value={queryPt.x1}
                onChange={(e) =>
                  setQueryPt((q) => ({ ...q, x1: Number(e.target.value) || 0 }))
                }
              />
              <span>,</span>
              <input
                type="number"
                className="num-input"
                style={{ width: 54 }}
                min={-3}
                max={3}
                step={0.2}
                value={queryPt.x2}
                onChange={(e) =>
                  setQueryPt((q) => ({ ...q, x2: Number(e.target.value) || 0 }))
                }
              />
              <span>)</span>
            </div>
            <span className="query-result">
              w·x = {qDot.toFixed(2)} → y = {qPred}
            </span>
          </div>

          <div className="plot-controls">
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <button className="icon-btn primary" onClick={doStep} disabled={converged}>
                <Play size={14} /> Step
              </button>
              <button className="icon-btn" onClick={runToConvergence} disabled={converged}>
                <FastForward size={14} /> Converge
              </button>
              <button className="icon-btn" onClick={() => resetWeights(INITIAL_DATASET)}>
                <RotateCcw size={14} /> Reset
              </button>
            </div>
            <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
              <button
                className={`mini-btn ${addLabel === 1 ? 'active' : ''}`}
                onClick={() => setAddLabel(1)}
              >
                +1 ●
              </button>
              <button
                className={`mini-btn ${addLabel === -1 ? 'active' : ''}`}
                onClick={() => setAddLabel(-1)}
              >
                −1 ✕
              </button>
            </div>
          </div>
        </div>

        {/* Right: Algorithm + Live Status + Theorem 1.1 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="algo-box">
            <div className={`algo-line ${lastHighlight === 'init' ? 'active' : ''}`}>
              w ← 0
            </div>
            <div className="algo-line">repeat until no mistakes in a full pass:</div>
            <div className="algo-line" style={{ paddingLeft: '1rem' }}>
              for t = 1, ..., n:
            </div>
            <div className={`algo-line ${lastHighlight === 'match' ? 'active' : ''}`} style={{ paddingLeft: '2rem' }}>
              y&apos; = sign(w · xₜ)  (+1 if ≥ 0, else −1)
            </div>
            <div className={`algo-line ${lastHighlight === 'update' ? 'active' : ''}`} style={{ paddingLeft: '2rem' }}>
              if y&apos; ≠ yₜ:  w ← w + yₜ xₜ
            </div>
          </div>

          <div
            style={{
              padding: '0.7rem 0.85rem',
              borderRadius: 'var(--radius-sm)',
              background: converged ? 'var(--teal-soft)' : 'var(--bg-subtle)',
              border: `1px solid ${converged ? 'var(--teal-border)' : 'var(--border)'}`,
              fontSize: '0.83rem',
              color: 'var(--text-secondary)',
            }}
          >
            <strong style={{ color: 'var(--text)' }}>Status (Updates: {updates}):</strong> {lastAction}
          </div>

          <div
            style={{
              padding: '0.85rem 1rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--accent-border)',
              background: 'var(--accent-soft)',
              fontSize: '0.84rem',
            }}
          >
            <div style={{ fontWeight: 700, color: 'var(--accent)', marginBottom: '0.3rem' }}>
              Theorem 1.1 · Perceptron Convergence
            </div>
            <p style={{ marginBottom: '0.35rem', fontSize: '0.83rem' }}>
              If <MathFormula tex="\exists \mathbf{w}', \gamma > 0" /> with{' '}
              <MathFormula tex="y_t(\mathbf{w}'\cdot\mathbf{x}_t)\ge\gamma" /> and{' '}
              <MathFormula tex="\|\mathbf{x}_t\|\le R" />, the perceptron converges in at most{' '}
              <MathFormula tex="R^2 / \gamma^2" /> updates.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   PERCEPTRON LOGIC GATES: AND, OR, NOT (solvable) vs XOR (impossible!)
   ══════════════════════════════════════════════════════════════════ */

type LogicGate = 'AND' | 'OR' | 'NOT' | 'XOR';

interface GateRow {
  x1: number;
  x2?: number;
  target: 0 | 1;
}

const LOGIC_GATES: Record<
  LogicGate,
  {
    title: string;
    rows: GateRow[];
    defaultW: [number, number, number];
    solvable: boolean;
    summary: string;
  }
> = {
  AND: {
    title: 'AND Gate (Linearly Separable)',
    rows: [
      { x1: 0, x2: 0, target: 0 },
      { x1: 0, x2: 1, target: 0 },
      { x1: 1, x2: 0, target: 0 },
      { x1: 1, x2: 1, target: 1 },
    ],
    defaultW: [-1.5, 1, 1],
    solvable: true,
    summary:
      'Outputs 1 only when BOTH x₁ = 1 and x₂ = 1. A single straight line (e.g. −1.5 + x₁ + x₂ = 0) cleanly separates (1, 1) from the other three points.',
  },
  OR: {
    title: 'OR Gate (Linearly Separable)',
    rows: [
      { x1: 0, x2: 0, target: 0 },
      { x1: 0, x2: 1, target: 1 },
      { x1: 1, x2: 0, target: 1 },
      { x1: 1, x2: 1, target: 1 },
    ],
    defaultW: [-0.5, 1, 1],
    solvable: true,
    summary:
      'Outputs 1 when AT LEAST ONE input is 1. Shifting the bias from −1.5 to −0.5 (−0.5 + x₁ + x₂ = 0) separates (0, 0) from the other three points.',
  },
  NOT: {
    title: 'NOT Gate (1D · Negative Weight)',
    rows: [
      { x1: 0, target: 1 },
      { x1: 1, target: 0 },
    ],
    defaultW: [0.5, -1, 0],
    solvable: true,
    summary:
      'Single input x₁ ∈ {0, 1}: flips 0 → 1 and 1 → 0 using a negative slope w₁ = −1 and positive bias w₀ = +0.5 (threshold at x₁ = 0.5).',
  },
  XOR: {
    title: 'XOR Gate (NOT Linearly Separable!)',
    rows: [
      { x1: 0, x2: 0, target: 0 },
      { x1: 0, x2: 1, target: 1 },
      { x1: 1, x2: 0, target: 1 },
      { x1: 1, x2: 1, target: 0 },
    ],
    defaultW: [-0.5, 1, 1],
    solvable: false,
    summary:
      'Outputs 1 when inputs DIFFER. Because the 1-points (0, 1) and (1, 0) lie on opposite diagonals from the 0-points (0, 0) and (1, 1), NO single straight line can separate them — you need a 2-layer network combining OR, NOT, and AND!',
  },
};

export function PerceptronLogicGatesLab() {
  const [gate, setGate] = useState<LogicGate>('AND');
  const [w0, setW0] = useState(-1.5);
  const [w1, setW1] = useState(1.0);
  const [w2, setW2] = useState(1.0);
  const [showXor2Layer, setShowXor2Layer] = useState(false);
  const [testX1, setTestX1] = useState<0 | 1>(1);
  const [testX2, setTestX2] = useState<0 | 1>(1);

  const spec = LOGIC_GATES[gate];

  const selectGate = (g: LogicGate) => {
    setGate(g);
    const [d0, d1, d2] = LOGIC_GATES[g].defaultW;
    setW0(d0);
    setW1(d1);
    setW2(d2);
    if (g !== 'XOR') setShowXor2Layer(false);
  };

  const evalRows = spec.rows.map((r) => {
    if (gate === 'XOR' && showXor2Layer) {
      const hOr = r.x1 + (r.x2 ?? 0) - 0.5 >= 0 ? 1 : 0;
      const hNand = -(r.x1 + (r.x2 ?? 0)) + 1.5 >= 0 ? 1 : 0;
      const pred: 0 | 1 = hOr + hNand - 1.5 >= 0 ? 1 : 0;
      return { ...r, z: hOr + hNand - 1.5, pred, ok: pred === r.target, hOr, hNand };
    }
    const z = w0 + w1 * r.x1 + (r.x2 !== undefined ? w2 * r.x2 : 0);
    const pred: 0 | 1 = z >= 0 ? 1 : 0;
    return { ...r, z, pred, ok: pred === r.target, hOr: 0, hNand: 0 };
  });

  // Live neuron evaluation for the clickable diagram inputs (testX1, testX2)
  const liveZ = w0 + w1 * testX1 + (gate !== 'NOT' ? w2 * testX2 : 0);
  const liveSign: 1 | -1 = liveZ >= 0 ? 1 : -1;
  const liveH1 = testX1 + testX2 - 0.5 >= 0 ? 1 : 0;
  const liveH2 = -(testX1 + testX2) + 1.5 >= 0 ? 1 : 0;
  const liveXorZ = liveH1 + liveH2 - 1.5;
  const liveXorSign: 1 | -1 = liveXorZ >= 0 ? 1 : -1;

  const correctCount = evalRows.filter((r) => r.ok).length;
  const allOk = correctCount === evalRows.length;

  // 2D SVG coordinates for AND / OR / XOR
  const S = 240;
  const pad = 42;
  const sx = (v: number) => pad + ((v + 0.25) / 1.5) * (S - 2 * pad);
  const sy = (v: number) => S - pad - ((v + 0.25) / 1.5) * (S - 2 * pad);

  // Single decision line w0 + w1*x1 + w2*x2 = 0
  let lineCoords: [number, number, number, number] | null = null;
  if (gate !== 'NOT') {
    if (Math.abs(w2) > 1e-4) {
      const xA = -0.25;
      const xB = 1.25;
      lineCoords = [xA, (-w0 - w1 * xA) / w2, xB, (-w0 - w1 * xB) / w2];
    } else if (Math.abs(w1) > 1e-4) {
      const xCut = -w0 / w1;
      lineCoords = [xCut, -0.25, xCut, 1.25];
    }
  }

  // 1D threshold for NOT: w0 + w1*x1 = 0 => x1 = -w0 / w1
  const notThresh = Math.abs(w1) > 1e-4 ? -w0 / w1 : 0.5;

  return (
    <div className="card" style={{ marginTop: '1.25rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.6rem',
          marginBottom: '0.75rem',
        }}
      >
        <div>
          <h3 style={{ fontSize: '1.02rem', margin: 0 }}>
            Perceptron Neuron Diagrams &amp; Logic Gates: AND, OR, NOT &amp; XOR
          </h3>
          <p style={{ fontSize: '0.83rem', margin: '0.2rem 0 0', color: 'var(--text-secondary)' }}>
            Slide 12 rule:{' '}
            <MathFormula tex="\operatorname{sign}(w_0 + w_1 x_1 + w_2 x_2) = +1 \text{ if } \mathbf{w}\cdot\mathbf{x} \ge 0,\; -1 \text{ otherwise}" />{' '}
            (representing True / False). Click the input circles below to flip 0 ↔ 1!
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
          {(['AND', 'OR', 'NOT', 'XOR'] as LogicGate[]).map((g) => (
            <button
              key={g}
              type="button"
              className={`gn-link-btn ${gate === g ? 'active' : ''}`}
              onClick={() => selectGate(g)}
            >
              {g} {g === 'XOR' ? '(✗ 1 layer)' : '(✓)'}
            </button>
          ))}
        </div>
      </div>

      {/* Slide-12-style Interactive Neuron Diagram (Single Perceptron OR 2-Layer XOR Network) */}
      <div className="gn-plot-frame" style={{ marginBottom: '1rem', padding: '0.45rem 0.5rem' }}>
        {gate === 'XOR' && showXor2Layer ? (
          <svg viewBox="0 0 520 225" role="img" aria-label="2-layer perceptron diagram solving XOR">
            <defs>
              <marker id="p-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-secondary)" />
              </marker>
            </defs>

            {/* Input nodes x1, x2 (clickable!) */}
            <g onClick={() => setTestX1((v) => (v === 1 ? 0 : 1))} style={{ cursor: 'pointer' }}>
              <circle cx="170" cy="30" r="20" fill="var(--bg-subtle)" stroke="var(--gn-blue)" strokeWidth="2.2" />
              <text x="170" y="27" fontSize="10.5" fontWeight="700" fill="var(--text)" textAnchor="middle">x₁</text>
              <text x="170" y="40" fontSize="11" fontWeight="700" fill="var(--gn-blue)" textAnchor="middle">{testX1}</text>
            </g>
            <g onClick={() => setTestX2((v) => (v === 1 ? 0 : 1))} style={{ cursor: 'pointer' }}>
              <circle cx="350" cy="30" r="20" fill="var(--bg-subtle)" stroke="var(--gn-blue)" strokeWidth="2.2" />
              <text x="350" y="27" fontSize="10.5" fontWeight="700" fill="var(--text)" textAnchor="middle">x₂</text>
              <text x="350" y="40" fontSize="11" fontWeight="700" fill="var(--gn-blue)" textAnchor="middle">{testX2}</text>
            </g>

            {/* Wires: Inputs -> Hidden layer (h1 = OR, h2 = NAND) */}
            <line x1="168" y1="50" x2="152" y2="90" stroke="var(--text-secondary)" strokeWidth="1.6" markerEnd="url(#p-arrow)" />
            <text x="142" y="74" fontSize="9.5" fill="var(--gn-green)" fontWeight="700">+1</text>

            <line x1="335" y1="44" x2="170" y2="94" stroke="var(--text-secondary)" strokeWidth="1.6" markerEnd="url(#p-arrow)" />
            <text x="225" y="72" fontSize="9.5" fill="var(--gn-green)" fontWeight="700">+1</text>

            <line x1="185" y1="44" x2="350" y2="94" stroke="var(--text-secondary)" strokeWidth="1.6" markerEnd="url(#p-arrow)" />
            <text x="292" y="72" fontSize="9.5" fill="var(--gn-red)" fontWeight="700">−1</text>

            <line x1="352" y1="50" x2="368" y2="90" stroke="var(--text-secondary)" strokeWidth="1.6" markerEnd="url(#p-arrow)" />
            <text x="374" y="74" fontSize="9.5" fill="var(--gn-red)" fontWeight="700">−1</text>

            {/* Hidden Neuron 1: OR (w0 = -0.5) */}
            <circle cx="150" cy="112" r="20" fill="#fbcfe8" stroke="#be185d" strokeWidth="2" />
            <text x="150" y="109" fontSize="9.5" fontWeight="700" fill="#831843" textAnchor="middle">h₁: OR</text>
            <text x="150" y="122" fontSize="10" fontWeight="700" fill="#831843" textAnchor="middle">= {liveH1}</text>
            <text x="86" y="116" fontSize="9" fill="var(--text-muted)" textAnchor="middle">w₀ = −0.5</text>

            {/* Hidden Neuron 2: NAND (w0 = +1.5) */}
            <circle cx="370" cy="112" r="20" fill="#fbcfe8" stroke="#be185d" strokeWidth="2" />
            <text x="370" y="109" fontSize="9" fontWeight="700" fill="#831843" textAnchor="middle">h₂: NAND</text>
            <text x="370" y="122" fontSize="10" fontWeight="700" fill="#831843" textAnchor="middle">= {liveH2}</text>
            <text x="434" y="116" fontSize="9" fill="var(--text-muted)" textAnchor="middle">w₀ = +1.5</text>

            {/* Wires: Hidden -> Output AND neuron */}
            <line x1="166" y1="126" x2="242" y2="162" stroke="var(--text-secondary)" strokeWidth="1.7" markerEnd="url(#p-arrow)" />
            <text x="195" y="152" fontSize="9.5" fill="var(--gn-green)" fontWeight="700">+1</text>

            <line x1="354" y1="126" x2="278" y2="162" stroke="var(--text-secondary)" strokeWidth="1.7" markerEnd="url(#p-arrow)" />
            <text x="325" y="152" fontSize="9.5" fill="var(--gn-green)" fontWeight="700">+1</text>

            {/* Output Neuron: AND (w0 = -1.5) */}
            <circle cx="260" cy="174" r="19" fill="#fbcfe8" stroke="#be185d" strokeWidth="2" />
            <text x="260" y="177" fontSize="9.5" fontWeight="700" fill="#831843" textAnchor="middle">AND</text>
            <text x="324" y="178" fontSize="9" fill="var(--text-muted)">w₀ = −1.5</text>

            {/* Output label */}
            <text
              x="260"
              y="214"
              fontSize="12"
              fontWeight="700"
              fill={liveXorSign > 0 ? 'var(--gn-green)' : 'var(--gn-red)'}
              textAnchor="middle"
            >
              sign({liveXorZ.toFixed(1)}) = {liveXorSign > 0 ? '+1 (True · 1)' : '−1 (False · 0)'}
            </text>
          </svg>
        ) : (
          <svg viewBox="0 0 520 205" role="img" aria-label={`Slide 12 perceptron neuron diagram for ${gate}`}>
            <defs>
              <marker id="p-arrow-single" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-secondary)" />
              </marker>
            </defs>

            {/* Top Input Circles: Bias 1, x1, (and x2 for 2-input gates) */}
            {(() => {
              const nodes =
                gate === 'NOT'
                  ? [
                      { cx: 185, label: '1', sub: 'bias', w: w0, clickable: false, toggle: () => {} },
                      { cx: 335, label: 'x₁', sub: String(testX1), w: w1, clickable: true, toggle: () => setTestX1((v) => (v === 1 ? 0 : 1)) },
                    ]
                  : [
                      { cx: 135, label: '1', sub: 'bias', w: w0, clickable: false, toggle: () => {} },
                      { cx: 260, label: 'x₁', sub: String(testX1), w: w1, clickable: true, toggle: () => setTestX1((v) => (v === 1 ? 0 : 1)) },
                      { cx: 385, label: 'x₂', sub: String(testX2), w: w2, clickable: true, toggle: () => setTestX2((v) => (v === 1 ? 0 : 1)) },
                    ];

              return nodes.map((nd, idx) => {
                const midX = (nd.cx + 260) / 2 + (nd.cx < 260 ? -18 : nd.cx > 260 ? 18 : 16);
                const midY = 82;
                return (
                  <g key={nd.label}>
                    <line
                      x1={nd.cx}
                      y1="52"
                      x2={260 + (nd.cx - 260) * 0.12}
                      y2="104"
                      stroke="var(--text-secondary)"
                      strokeWidth="1.8"
                      markerEnd="url(#p-arrow-single)"
                    />
                    <text
                      x={midX}
                      y={midY}
                      fontSize="10.5"
                      fontWeight="700"
                      fill={nd.w >= 0 ? 'var(--gn-green)' : 'var(--gn-red)'}
                      textAnchor="middle"
                    >
                      w{idx} = {nd.w >= 0 ? `+${nd.w.toFixed(1)}` : nd.w.toFixed(1)}
                    </text>
                    <g onClick={nd.toggle} style={{ cursor: nd.clickable ? 'pointer' : 'default' }}>
                      <circle
                        cx={nd.cx}
                        cy="32"
                        r="20"
                        fill="var(--bg-subtle)"
                        stroke={nd.clickable ? 'var(--gn-blue)' : 'var(--text-muted)'}
                        strokeWidth={nd.clickable ? 2.2 : 1.6}
                      />
                      <text x={nd.cx} y="29" fontSize="11" fontWeight="700" fill="var(--text)" textAnchor="middle">
                        {nd.label}
                      </text>
                      <text
                        x={nd.cx}
                        y="42"
                        fontSize="10"
                        fontWeight="700"
                        fill={nd.clickable ? 'var(--gn-blue)' : 'var(--text-muted)'}
                        textAnchor="middle"
                      >
                        {nd.sub}
                      </text>
                    </g>
                  </g>
                );
              });
            })()}

            {/* Pink Neuron Node (matching Slide 12!) */}
            <circle cx="260" cy="126" r="19" fill="#fbcfe8" stroke="#be185d" strokeWidth="2" />
            <text x="260" y="130" fontSize="10.5" fontWeight="700" fill="#831843" textAnchor="middle">
              Σ
            </text>

            {/* Output Arrow */}
            <line x1="260" y1="145" x2="260" y2="173" stroke="var(--text-secondary)" strokeWidth="1.8" markerEnd="url(#p-arrow-single)" />

            {/* Live sign(w·x) expression right below arrow */}
            <text
              x="260"
              y="194"
              fontSize="11.5"
              fontWeight="700"
              fill={liveSign > 0 ? 'var(--gn-green)' : 'var(--gn-red)'}
              textAnchor="middle"
            >
              sign({w0.toFixed(1)} + ({w1.toFixed(1)})·{testX1}
              {gate !== 'NOT' ? ` + (${w2.toFixed(1)})·${testX2}` : ''}) = sign({liveZ.toFixed(1)}) ={' '}
              {liveSign > 0 ? '+1 (True · 1)' : '−1 (False · 0)'}
            </text>
          </svg>
        )}
      </div>

      {/* Quick overview strip of all 4 gates */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '0.5rem',
          marginBottom: '0.9rem',
          fontSize: '0.8rem',
        }}
      >
        <div className="gn-readout" style={{ padding: '0.45rem 0.6rem' }}>
          <strong className="gn-green">AND ✓</strong>
          <div>w₀ = −1.5, w₁ = 1, w₂ = 1</div>
        </div>
        <div className="gn-readout" style={{ padding: '0.45rem 0.6rem' }}>
          <strong className="gn-green">OR ✓</strong>
          <div>w₀ = −0.5, w₁ = 1, w₂ = 1</div>
        </div>
        <div className="gn-readout" style={{ padding: '0.45rem 0.6rem' }}>
          <strong className="gn-green">NOT ✓</strong>
          <div>w₀ = +0.5, w₁ = −1</div>
        </div>
        <div className="gn-readout" style={{ padding: '0.45rem 0.6rem' }}>
          <strong className="gn-red">XOR ✗ (1 layer)</strong>
          <div>Needs 2 layers: OR + NAND → AND</div>
        </div>
      </div>

      <div className="gn-plots-grid" style={{ alignItems: 'start', gap: '1.25rem' }}>
        {/* Left: Geometry plot (1D line for NOT, 2D square for AND / OR / XOR) */}
        <div className="gn-plot-col">
          <div className="gn-plot-heading">
            <h2>{spec.title}</h2>
            {gate === 'XOR' && (
              <button
                type="button"
                className={`gn-link-btn ${showXor2Layer ? 'active' : ''}`}
                onClick={() => setShowXor2Layer((s) => !s)}
              >
                {showXor2Layer ? 'Back to 1 perceptron (fails)' : 'Show 2-layer XOR fix ✓'}
              </button>
            )}
          </div>

          <div className="gn-plot-frame">
            {gate === 'NOT' ? (
              <svg viewBox="0 0 280 140" role="img" aria-label="NOT perceptron 1D decision boundary">
                {/* Positive & negative shaded regions on 1D number line */}
                {(() => {
                  const tx = 45 + Math.max(-0.2, Math.min(1.2, notThresh)) * 190;
                  const leftIsOne = w0 + w1 * -0.1 >= 0;
                  return (
                    <>
                      <rect
                        x="20"
                        y="28"
                        width={Math.max(0, tx - 20)}
                        height="66"
                        fill={leftIsOne ? 'var(--gn-green)' : 'var(--gn-red)'}
                        fillOpacity="0.1"
                      />
                      <rect
                        x={tx}
                        y="28"
                        width={Math.max(0, 260 - tx)}
                        height="66"
                        fill={leftIsOne ? 'var(--gn-red)' : 'var(--gn-green)'}
                        fillOpacity="0.1"
                      />
                      <line x1={tx} y1="22" x2={tx} y2="100" stroke="var(--gn-green)" strokeWidth="2.4" strokeDasharray="4 3" />
                      <text x={tx} y="16" fontSize="9.5" fontWeight="700" fill="var(--gn-green)" textAnchor="middle">
                        x₁ = {notThresh.toFixed(2)}
                      </text>
                    </>
                  );
                })()}
                <line x1="25" y1="62" x2="255" y2="62" stroke="var(--text-muted)" strokeWidth="1.5" />
                {evalRows.map((r) => {
                  const cx = 45 + r.x1 * 190;
                  return (
                    <g key={r.x1}>
                      <circle
                        cx={cx}
                        cy={62}
                        r="9"
                        fill={r.target === 1 ? 'var(--gn-green)' : 'var(--gn-red)'}
                        stroke={r.ok ? 'var(--surface)' : '#f59e0b'}
                        strokeWidth={r.ok ? 2 : 3}
                      />
                      <text x={cx} y={66} fontSize="10" fontWeight="700" fill="#fff" textAnchor="middle">
                        {r.target}
                      </text>
                      <text x={cx} y={114} fontSize="10.5" fill="var(--text)" textAnchor="middle">
                        x₁ = {r.x1} → {r.target}
                      </text>
                    </g>
                  );
                })}
              </svg>
            ) : (
              <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label={`${gate} perceptron decision boundary`}>
                <defs>
                  <clipPath id="ch1-gate-clip">
                    <rect x={pad} y={pad} width={S - 2 * pad} height={S - 2 * pad} />
                  </clipPath>
                </defs>

                {[0, 1].map((v) => (
                  <g key={v}>
                    <line x1={sx(v)} y1={pad} x2={sx(v)} y2={S - pad} stroke="var(--gn-rule)" strokeDasharray="3 3" />
                    <line x1={pad} y1={sy(v)} x2={S - pad} y2={sy(v)} stroke="var(--gn-rule)" strokeDasharray="3 3" />
                    <text x={sx(v)} y={S - pad + 16} fontSize="10.5" fill="var(--text-muted)" textAnchor="middle">
                      {v}
                    </text>
                    <text x={pad - 12} y={sy(v) + 4} fontSize="10.5" fill="var(--text-muted)" textAnchor="end">
                      {v}
                    </text>
                  </g>
                ))}
                <text x={S - pad + 10} y={S - pad + 4} fontSize="10.5" fill="var(--text-muted)">
                  x₁
                </text>
                <text x={pad} y={pad - 10} fontSize="10.5" fill="var(--text-muted)" textAnchor="middle">
                  x₂
                </text>

                <g clipPath="url(#ch1-gate-clip)">
                  {/* Two parallel lines when showing 2-layer XOR solution */}
                  {gate === 'XOR' && showXor2Layer ? (
                    <>
                      <polygon
                        points={`${sx(-0.25)},${sy(0.75)} ${sx(0.75)},${sy(-0.25)} ${sx(1.25)},${sy(
                          0.25
                        )} ${sx(0.25)},${sy(1.25)}`}
                        fill="var(--gn-green)"
                        fillOpacity="0.16"
                      />
                      <line
                        x1={sx(-0.25)}
                        y1={sy(0.75)}
                        x2={sx(0.75)}
                        y2={sy(-0.25)}
                        stroke="var(--gn-green)"
                        strokeWidth="2.2"
                      />
                      <line
                        x1={sx(0.25)}
                        y1={sy(1.25)}
                        x2={sx(1.25)}
                        y2={sy(0.25)}
                        stroke="var(--gn-blue)"
                        strokeWidth="2.2"
                      />
                    </>
                  ) : (
                    lineCoords && (
                      <line
                        x1={sx(lineCoords[0])}
                        y1={sy(lineCoords[1])}
                        x2={sx(lineCoords[2])}
                        y2={sy(lineCoords[3])}
                        stroke={allOk ? 'var(--gn-green)' : 'var(--gn-red)'}
                        strokeWidth="2.5"
                      />
                    )
                  )}
                </g>

                {/* 4 Boolean corner points */}
                {evalRows.map((r) => (
                  <g key={`${r.x1}-${r.x2}`}>
                    <circle
                      cx={sx(r.x1)}
                      cy={sy(r.x2 ?? 0)}
                      r="10"
                      fill={r.target === 1 ? 'var(--gn-green)' : 'var(--gn-red)'}
                      stroke={r.ok ? 'var(--surface)' : '#f59e0b'}
                      strokeWidth={r.ok ? 2 : 3.2}
                    />
                    <text
                      x={sx(r.x1)}
                      y={sy(r.x2 ?? 0) + 3.5}
                      fontSize="10.5"
                      fontWeight="700"
                      fill="#fff"
                      textAnchor="middle"
                    >
                      {r.target}
                    </text>
                  </g>
                ))}
              </svg>
            )}
          </div>
          <p className="gn-note" style={{ fontSize: '0.82rem' }}>
            Green circle = target <strong>1</strong> · Red circle = target <strong>0</strong> · Amber
            ring = misclassified.
          </p>
        </div>

        {/* Right: Sliders, Live Truth Table & XOR Proof */}
        <div className="gn-body">
          {!(gate === 'XOR' && showXor2Layer) && (
            <div className="gn-controls-quiet">
              <label className="gn-slider-row">
                <span>Bias w₀</span>
                <input type="range" min={-2.5} max={2.5} step={0.1} value={w0} onChange={(e) => setW0(Number(e.target.value))} />
                <span className="gn-slider-val">{w0.toFixed(1)}</span>
              </label>
              <label className="gn-slider-row">
                <span>Weight w₁</span>
                <input type="range" min={-2.5} max={2.5} step={0.1} value={w1} onChange={(e) => setW1(Number(e.target.value))} />
                <span className="gn-slider-val">{w1.toFixed(1)}</span>
              </label>
              {gate !== 'NOT' && (
                <label className="gn-slider-row">
                  <span>Weight w₂</span>
                  <input type="range" min={-2.5} max={2.5} step={0.1} value={w2} onChange={(e) => setW2(Number(e.target.value))} />
                  <span className="gn-slider-val">{w2.toFixed(1)}</span>
                </label>
              )}
            </div>
          )}

          {/* Live Truth Table */}
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '0.8rem',
                fontFamily: 'var(--font-mono)',
              }}
            >
              <thead>
                <tr style={{ borderBottom: '1px solid var(--gn-rule)', color: 'var(--text-muted)' }}>
                  <th style={{ textAlign: 'center', padding: '0.28rem' }}>x₁</th>
                  {gate !== 'NOT' && <th style={{ textAlign: 'center', padding: '0.28rem' }}>x₂</th>}
                  {gate === 'XOR' && showXor2Layer ? (
                    <>
                      <th style={{ textAlign: 'center', padding: '0.28rem' }} className="gn-green">h₁=OR</th>
                      <th style={{ textAlign: 'center', padding: '0.28rem' }} className="gn-blue">h₂=NAND</th>
                    </>
                  ) : (
                    <th style={{ textAlign: 'right', padding: '0.28rem' }}>z = w·x</th>
                  )}
                  <th style={{ textAlign: 'center', padding: '0.28rem' }}>ŷ</th>
                  <th style={{ textAlign: 'center', padding: '0.28rem' }}>Target</th>
                  <th style={{ textAlign: 'center', padding: '0.28rem' }}>OK?</th>
                </tr>
              </thead>
              <tbody>
                {evalRows.map((r, i) => {
                  const isActiveRow =
                    r.x1 === testX1 && (gate === 'NOT' || r.x2 === testX2);
                  return (
                  <tr
                    key={i}
                    onClick={() => {
                      setTestX1(r.x1 as 0 | 1);
                      if (r.x2 !== undefined) setTestX2(r.x2 as 0 | 1);
                    }}
                    style={{
                      borderBottom: '1px solid var(--gn-rule)',
                      cursor: 'pointer',
                      background: !r.ok
                        ? 'var(--gn-red-soft)'
                        : isActiveRow
                          ? 'var(--gn-blue-soft)'
                          : undefined,
                    }}
                    title="Click row to send these inputs into the neuron diagram above"
                  >
                    <td style={{ textAlign: 'center', padding: '0.28rem' }}>{r.x1}</td>
                    {gate !== 'NOT' && <td style={{ textAlign: 'center', padding: '0.28rem' }}>{r.x2}</td>}
                    {gate === 'XOR' && showXor2Layer ? (
                      <>
                        <td style={{ textAlign: 'center', padding: '0.28rem' }} className="gn-green">{r.hOr}</td>
                        <td style={{ textAlign: 'center', padding: '0.28rem' }} className="gn-blue">{r.hNand}</td>
                      </>
                    ) : (
                      <td style={{ textAlign: 'right', padding: '0.28rem' }}>{r.z.toFixed(1)}</td>
                    )}
                    <td style={{ textAlign: 'center', padding: '0.28rem', fontWeight: 700 }}>{r.pred}</td>
                    <td style={{ textAlign: 'center', padding: '0.28rem', fontWeight: 700 }}>{r.target}</td>
                    <td
                      style={{ textAlign: 'center', padding: '0.28rem', fontWeight: 700 }}
                      className={r.ok ? 'gn-green' : 'gn-red'}
                    >
                      {r.ok ? '✓' : '✗'}
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="gn-readout" style={{ fontFamily: 'inherit', fontSize: '0.83rem', lineHeight: 1.5 }}>
            <div className={allOk ? 'gn-green' : 'gn-red'}>
              <strong>
                Score: {correctCount} / {evalRows.length}{' '}
                {allOk ? '— Perfectly separated!' : '— Misclassified!'}
              </strong>
            </div>
            <div>{spec.summary}</div>
            {gate === 'XOR' && (
              <div style={{ marginTop: '0.4rem' }}>
                {showXor2Layer ? (
                  <span className="gn-green">
                    <strong>2-Layer Solution:</strong>{' '}
                    <MathFormula tex="\operatorname{XOR}(x_1,x_2) = \operatorname{AND}\!\big(\operatorname{OR}(x_1,x_2),\; \operatorname{NOT}(\operatorname{AND}(x_1,x_2))\big)" />
                    — combining two linear perceptrons solves XOR!
                  </span>
                ) : (
                  <span className="gn-red">
                    <strong>3-line impossibility proof:</strong> Need <MathFormula tex="w_0<0" />,{' '}
                    <MathFormula tex="w_0+w_1\ge 0" />, <MathFormula tex="w_0+w_2\ge 0" />, and{' '}
                    <MathFormula tex="w_0+w_1+w_2<0" />. Adding the middle two gives{' '}
                    <MathFormula tex="2w_0+w_1+w_2\ge 0" />, contradicting{' '}
                    <MathFormula tex="w_0 + (w_0+w_1+w_2) < 0" />!
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
