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
