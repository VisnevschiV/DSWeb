import { useMemo, useState } from 'react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   CH 16 LAB: Forward/Backprop Numeric Tracer + 2D CNN Filter Stepper
   ══════════════════════════════════════════════════════════════════ */
const IMG_5X5 = [
  [0, 0, 1, 1, 1],
  [0, 0, 1, 1, 1],
  [0, 0, 1, 1, 1],
  [0, 0, 1, 1, 1],
  [0, 0, 1, 1, 1],
];

const FILTERS: Record<string, { name: string; k: number[][] }> = {
  vert: {
    name: 'Vertical Edge',
    k: [
      [-1, 0, 1],
      [-1, 0, 1],
      [-1, 0, 1],
    ],
  },
  horiz: {
    name: 'Horizontal Edge',
    k: [
      [-1, -1, -1],
      [0, 0, 0],
      [1, 1, 1],
    ],
  },
  blur: {
    name: 'Box Sum (Blur)',
    k: [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ],
  },
};

export function BackpropAndCnnLab() {
  const [tab, setTab] = useState<'backprop' | 'cnn'>('backprop');

  // Backprop scalar 2-layer net: x -> z = w1*x -> a = act(z) -> yhat = w2*a -> L = 0.5*(yhat - y)^2
  const [act, setAct] = useState<'relu' | 'sigmoid'>('relu');
  const [x, setX] = useState(2);
  const [w1, setW1] = useState(1.5);
  const [w2, setW2] = useState(2.0);
  const [yTrue, setYTrue] = useState(5);

  const z = w1 * x;
  const sig = (v: number) => 1 / (1 + Math.exp(-v));
  const a = act === 'relu' ? Math.max(0, z) : sig(z);
  const dAct = act === 'relu' ? (z > 0 ? 1 : 0) : a * (1 - a);
  const yHat = w2 * a;
  const loss = 0.5 * (yHat - yTrue) ** 2;
  const dLdy = yHat - yTrue;
  const dLdw2 = dLdy * a;
  const dLdw1 = dLdy * w2 * dAct * x;

  // CNN 5x5 * 3x3 -> 3x3 feature map
  const [filterKey, setFilterKey] = useState<'vert' | 'horiz' | 'blur'>('vert');
  const [selCell, setSelCell] = useState<[number, number]>([1, 1]);
  const filter = FILTERS[filterKey];

  const featureMap = useMemo(() => {
    const out: number[][] = [];
    for (let r = 0; r < 3; r++) {
      const row: number[] = [];
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        for (let kr = 0; kr < 3; kr++) {
          for (let kc = 0; kc < 3; kc++) {
            sum += IMG_5X5[r + kr][c + kc] * filter.k[kr][kc];
          }
        }
        row.push(sum);
      }
      out.push(row);
    }
    return out;
  }, [filter]);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · {tab === 'backprop' ? 'Forward Pass & Backpropagation Chain Rule' : '2D CNN Convolution & Feature Map (CV View)'}
        </span>
        <div className="gn-btn-row">
          <button type="button" className={`gn-link-btn ${tab === 'backprop' ? 'active' : ''}`} onClick={() => setTab('backprop')}>
            1. Backprop Tracer
          </button>
          <button type="button" className={`gn-link-btn ${tab === 'cnn' ? 'active' : ''}`} onClick={() => setTab('cnn')}>
            2. 2D CNN Filter
          </button>
        </div>
      </div>

      {tab === 'backprop' ? (
        <>
          <div className="gn-btn-row">
            <button type="button" className={`gn-link-btn ${act === 'relu' ? 'active' : ''}`} onClick={() => setAct('relu')}>
              ReLU (φ′ = 1 for z &gt; 0)
            </button>
            <button type="button" className={`gn-link-btn ${act === 'sigmoid' ? 'active' : ''}`} onClick={() => setAct('sigmoid')}>
              Sigmoid (watch vanishing φ′ ≤ 0.25!)
            </button>
            <button
              type="button"
              className="gn-link-btn"
              onClick={() => {
                setX(2);
                setW1(1.5);
                setW2(2.0);
                setYTrue(5);
              }}
            >
              Reset
            </button>
          </div>

          <div className="gn-inline-inputs" style={{ gap: '0.7rem' }}>
            <span>x = <input type="number" className="gn-num" step={0.5} value={x} onChange={(e) => setX(Number(e.target.value) || 0)} /></span>
            <span>w₁ = <input type="number" className="gn-num" step={0.5} value={w1} onChange={(e) => setW1(Number(e.target.value) || 0)} /></span>
            <span>w₂ = <input type="number" className="gn-num" step={0.5} value={w2} onChange={(e) => setW2(Number(e.target.value) || 0)} /></span>
            <span>y = <input type="number" className="gn-num" step={0.5} value={yTrue} onChange={(e) => setYTrue(Number(e.target.value) || 0)} /></span>
          </div>

          <div className="gn-readout" style={{ lineHeight: 1.75 }}>
            <div>
              <strong className="gn-blue">Forward (left → right):</strong>{' '}
              z = w₁·x = <strong>{z.toFixed(2)}</strong> → a = {act}(z) = <strong>{a.toFixed(3)}</strong> →{' '}
              ŷ = w₂·a = <strong className="gn-green">{yHat.toFixed(3)}</strong> → Loss ½(ŷ−y)² ={' '}
              <strong className="gn-red">{loss.toFixed(3)}</strong>
            </div>
            <div>
              <strong className="gn-red">Backward (chain rule right → left):</strong>{' '}
              ∂L/∂ŷ = (ŷ−y) = <strong>{dLdy.toFixed(3)}</strong> ·{' '}
              φ′(z) = <strong style={{ color: dAct < 0.08 ? 'var(--gn-red)' : 'var(--gn-green)' }}>{dAct.toFixed(4)}</strong>
              {act === 'sigmoid' && dAct < 0.08 && (
                <span className="gn-red"> ← Vanishing gradient! Sigmoid saturated!</span>
              )}
            </div>
            <div>
              <strong style={{ color: 'var(--violet)' }}>Exact gradients:</strong>{' '}
              ∂L/∂w₂ = (ŷ−y)·a = <strong>{dLdw2.toFixed(3)}</strong> ·{' '}
              ∂L/∂w₁ = (ŷ−y)·w₂·φ′(z)·x = <strong>{dLdw1.toFixed(3)}</strong>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="gn-btn-row">
            {(['vert', 'horiz', 'blur'] as const).map((k) => (
              <button
                key={k}
                type="button"
                className={`gn-link-btn ${filterKey === k ? 'active' : ''}`}
                onClick={() => setFilterKey(k)}
              >
                {FILTERS[k].name}
              </button>
            ))}
          </div>
          <p className="gn-note" style={{ margin: 0, fontSize: '0.84rem' }}>
            Click any cell in the <strong>3×3 Output Feature Map</strong> on the right to see its highlighted 3×3 receptive field on the 5×5 image (left = dark 0, right = bright 1)!
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.1rem', alignItems: 'center', justifyContent: 'space-around' }}>
            {/* 5x5 Image */}
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' }} className="gn-blue">5×5 Input Image</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 28px)', gap: 2 }}>
                {IMG_5X5.map((row, r) =>
                  row.map((val, c) => {
                    const inPatch = r >= selCell[0] && r < selCell[0] + 3 && c >= selCell[1] && c < selCell[1] + 3;
                    return (
                      <div
                        key={`${r}-${c}`}
                        style={{
                          width: 28,
                          height: 28,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          borderRadius: 4,
                          background: val ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                          border: inPatch ? '2px solid var(--gn-green)' : '1px solid var(--gn-rule)',
                        }}
                      >
                        {val}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* 3x3 Kernel */}
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem', color: 'var(--violet)' }}>3×3 Shared Filter</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 30px)', gap: 2 }}>
                {filter.k.map((row, r) =>
                  row.map((val, c) => (
                    <div
                      key={`${r}-${c}`}
                      style={{
                        width: 30,
                        height: 30,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        borderRadius: 4,
                        background: 'var(--violet-soft)',
                        border: '1px solid var(--violet-border)',
                      }}
                    >
                      {val}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 3x3 Feature Map */}
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' }} className="gn-green">3×3 Feature Map (click!)</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 34px)', gap: 3 }}>
                {featureMap.map((row, r) =>
                  row.map((val, c) => {
                    const isSel = selCell[0] === r && selCell[1] === c;
                    return (
                      <button
                        key={`${r}-${c}`}
                        type="button"
                        onClick={() => setSelCell([r, c])}
                        style={{
                          width: 34,
                          height: 34,
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          borderRadius: 5,
                          cursor: 'pointer',
                          background: isSel ? 'var(--gn-green-soft)' : 'var(--surface)',
                          border: `2px solid ${isSel ? 'var(--gn-green)' : 'var(--gn-rule)'}`,
                          color: 'var(--text)',
                        }}
                      >
                        {val}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="gn-readout">
            Output cell ({selCell[0]}, {selCell[1]}) = <strong>{featureMap[selCell[0]][selCell[1]]}</strong> — only{' '}
            <strong>9 shared weights</strong> scan the entire image (vs. 25×9 = 225 in a dense MLP!). Notice the Vertical Edge filter fires strongly (+3) right along the vertical 0→1 boundary!
          </div>
        </>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   CH 17 LAB: Interactive k-Means (Lloyd's Algorithm Stepper + Bad Init)
   ══════════════════════════════════════════════════════════════════ */
const CLUSTER_PTS_INIT: [number, number][] = [
  [1.0, 1.2], [1.4, 1.8], [1.8, 0.9], [2.1, 1.5],
  [5.2, 4.1], [5.8, 4.6], [6.1, 3.8], [5.5, 4.9],
  [5.3, 1.1], [5.9, 1.4], [6.2, 0.8], [5.6, 1.7],
];

const COLORS_K = ['var(--gn-blue)', 'var(--gn-green)', 'var(--gn-red)'];

export function ClusteringLab() {
  const [pts, setPts] = useState<[number, number][]>(CLUSTER_PTS_INIT);
  const [initMode, setInitMode] = useState<'good' | 'bad'>('good');
  const [step, setStep] = useState<number>(0);

  const history = useMemo(() => {
    const startCentroids: [number, number][] =
      initMode === 'good'
        ? [[1.5, 1.5], [5.5, 4.2], [5.7, 1.2]]
        : [[1.0, 1.0], [1.5, 1.6], [2.0, 1.1]]; // Bad init: all 3 in bottom-left cluster!

    const states: { centroids: [number, number][]; assign: number[]; J: number }[] = [];
    let cents = startCentroids.map((c) => [...c] as [number, number]);

    for (let iter = 0; iter < 6; iter++) {
      const assign = pts.map((p) => {
        let bestK = 0;
        let bestD = Infinity;
        cents.forEach((c, k) => {
          const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2;
          if (d < bestD) {
            bestD = d;
            bestK = k;
          }
        });
        return bestK;
      });
      const J = pts.reduce((s, p, i) => {
        const c = cents[assign[i]];
        return s + (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2;
      }, 0);
      states.push({ centroids: cents.map((c) => [...c] as [number, number]), assign, J });

      // Update centroids to means
      cents = cents.map((oldC, k) => {
        const members = pts.filter((_, i) => assign[i] === k);
        if (members.length === 0) return oldC;
        return [
          members.reduce((s, p) => s + p[0], 0) / members.length,
          members.reduce((s, p) => s + p[1], 0) / members.length,
        ];
      });
    }
    return states;
  }, [pts, initMode]);

  const cur = history[Math.min(step, history.length - 1)];
  const W = 460;
  const H = 220;
  const sx = (x: number) => 30 + (x / 7.2) * (W - 50);
  const sy = (y: number) => 16 + ((5.6 - y) / 5.6) * (H - 36);

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const x = Math.max(0.3, Math.min(6.9, ((px - 30) / (W - 50)) * 7.2));
    const y = Math.max(0.3, Math.min(5.3, 5.6 - ((py - 16) / (H - 36)) * 5.6));
    setPts((prev) => [...prev, [Number(x.toFixed(2)), Number(y.toFixed(2))]]);
  };

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Lloyd&rsquo;s k-Means (K = 3) — Click plot to add points &amp; test Bad Initialisation!
        </span>
        <div className="gn-btn-row">
          <button type="button" className="gn-link-btn" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
            ← Prev
          </button>
          <button type="button" className="gn-link-btn active" disabled={step >= history.length - 1} onClick={() => setStep((s) => Math.min(history.length - 1, s + 1))}>
            Next step ({step}/{history.length - 1}) →
          </button>
          <button
            type="button"
            className={`gn-link-btn ${initMode === 'bad' ? 'active' : ''}`}
            onClick={() => {
              setInitMode((m) => (m === 'good' ? 'bad' : 'good'));
              setStep(0);
            }}
          >
            {initMode === 'good' ? 'Try Bad Initialisation' : 'Switch to Good Init'}
          </button>
          <button
            type="button"
            className="gn-link-btn"
            onClick={() => {
              setPts(CLUSTER_PTS_INIT);
              setInitMode('good');
              setStep(0);
            }}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} onClick={handleClick} style={{ cursor: 'crosshair' }} role="img" aria-label="k-Means clustering interactive scatter plot">
          <line x1={30} y1={H - 20} x2={W - 20} y2={H - 20} stroke="var(--border-strong)" />
          <line x1={30} y1={16} x2={30} y2={H - 20} stroke="var(--border-strong)" />

          {/* Lines from points to their assigned centroids */}
          {pts.map((p, i) => {
            const c = cur.centroids[cur.assign[i]];
            return (
              <line
                key={`l-${i}`}
                x1={sx(p[0])}
                y1={sy(p[1])}
                x2={sx(c[0])}
                y2={sy(c[1])}
                stroke={COLORS_K[cur.assign[i]]}
                strokeOpacity={0.35}
                strokeWidth={1.3}
              />
            );
          })}

          {/* Points */}
          {pts.map((p, i) => (
            <circle key={`p-${i}`} cx={sx(p[0])} cy={sy(p[1])} r={4.6} fill={COLORS_K[cur.assign[i]]} />
          ))}

          {/* Centroids (X marks) */}
          {cur.centroids.map((c, k) => (
            <g key={`c-${k}`}>
              <circle cx={sx(c[0])} cy={sy(c[1])} r={7} fill="var(--surface)" stroke={COLORS_K[k]} strokeWidth={2.6} />
              <text x={sx(c[0])} y={sy(c[1]) + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="800" fill={COLORS_K[k]}>
                μ{k + 1}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className="gn-readout">
        Iteration <strong>t = {step}</strong> ({initMode === 'good' ? 'spread init' : 'clustered BAD init'}) · Objective{' '}
        <strong className={cur.J < 6 ? 'gn-green' : 'gn-red'}>J = Σ‖xᵢ − μ_k‖₂² = {cur.J.toFixed(2)}</strong>.{' '}
        {initMode === 'bad' && step >= 3
          ? 'Notice how k-Means got trapped splitting one cluster while merging the right two (higher J local minimum!).'
          : 'Step through iterations to watch J decrease monotonically!'}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   CH 18 LAB: PCA — Rotate Projection Axis u(θ): Max Variance ⇔ Min Error!
   ══════════════════════════════════════════════════════════════════ */
const PCA_RAW: [number, number][] = [
  [-2.6, -1.6], [-2.0, -0.7], [-1.3, -1.1], [-0.7, -0.2],
  [0.1, 0.3], [0.8, 0.1], [1.4, 1.0], [2.1, 0.9], [2.2, 1.3],
];

export function PcaProjectionLab() {
  // Centred data
  const centred = useMemo(() => {
    const mx = PCA_RAW.reduce((s, p) => s + p[0], 0) / PCA_RAW.length;
    const my = PCA_RAW.reduce((s, p) => s + p[1], 0) / PCA_RAW.length;
    return PCA_RAW.map(([x, y]) => [x - mx, y - my] as [number, number]);
  }, []);

  // Exact PC1 angle via 2x2 covariance matrix
  const { optAngleDeg, lambda1, lambda2, totalVar } = useMemo(() => {
    const n = centred.length;
    const sxx = centred.reduce((s, p) => s + p[0] * p[0], 0) / n;
    const syy = centred.reduce((s, p) => s + p[1] * p[1], 0) / n;
    const sxy = centred.reduce((s, p) => s + p[0] * p[1], 0) / n;
    const tr = sxx + syy;
    const disc = Math.sqrt(Math.max(0, (sxx - syy) ** 2 + 4 * sxy * sxy));
    const l1 = (tr + disc) / 2;
    const l2 = (tr - disc) / 2;
    const ang = (0.5 * Math.atan2(2 * sxy, sxx - syy) * 180) / Math.PI;
    return { optAngleDeg: (ang + 180) % 180, lambda1: l1, lambda2: l2, totalVar: tr };
  }, [centred]);

  const [angleDeg, setAngleDeg] = useState<number>(65);

  const rad = (angleDeg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);

  const stats = useMemo(() => {
    let projVar = 0;
    let reconMse = 0;
    const projs = centred.map(([x, y]) => {
      const z = x * ux + y * uy;
      const rx = z * ux;
      const ry = z * uy;
      projVar += z * z;
      reconMse += (x - rx) ** 2 + (y - ry) ** 2;
      return { x, y, rx, ry };
    });
    return {
      projs,
      projVar: projVar / centred.length,
      reconMse: reconMse / centred.length,
    };
  }, [centred, ux, uy]);

  const W = 460;
  const H = 225;
  const sx = (x: number) => W / 2 + (x / 3.4) * (W / 2 - 24);
  const sy = (y: number) => H / 2 - (y / 2.2) * (H / 2 - 20);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive · Rotate unit axis <MathFormula tex="\mathbf{u}(\theta)" />: Max Variance = Min Reconstruction Error!
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className="gn-link-btn active"
            onClick={() => setAngleDeg(Number(optAngleDeg.toFixed(1)))}
          >
            Snap to PC1 ({optAngleDeg.toFixed(1)}°)
          </button>
          <button type="button" className="gn-link-btn" onClick={() => setAngleDeg(65)}>
            Reset (65°)
          </button>
        </div>
      </div>

      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="PCA 2D projection and orthogonal reconstruction errors">
          <line x1={20} y1={H / 2} x2={W - 20} y2={H / 2} stroke="var(--gn-rule)" />
          <line x1={W / 2} y1={16} x2={W / 2} y2={H - 16} stroke="var(--gn-rule)" />

          {/* Rotatable axis line u(theta) */}
          <line
            x1={sx(-3.1 * ux)}
            y1={sy(-3.1 * uy)}
            x2={sx(3.1 * ux)}
            y2={sy(3.1 * uy)}
            stroke="var(--gn-green)"
            strokeWidth={2.4}
          />

          {/* Red orthogonal reconstruction error segments + Green projected points + Blue original points */}
          {stats.projs.map((p, i) => (
            <g key={i}>
              <line x1={sx(p.x)} y1={sy(p.y)} x2={sx(p.rx)} y2={sy(p.ry)} stroke="var(--gn-red)" strokeWidth={1.8} strokeDasharray="3 2" />
              <circle cx={sx(p.rx)} cy={sy(p.ry)} r={3.6} fill="var(--gn-green)" />
              <circle cx={sx(p.x)} cy={sy(p.y)} r={4.5} fill="var(--gn-blue)" />
            </g>
          ))}
        </svg>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Axis angle θ</span>
          <input type="range" min={0} max={180} step={1} value={angleDeg} onChange={(e) => setAngleDeg(Number(e.target.value))} />
          <span className="gn-slider-val">θ = {angleDeg.toFixed(0)}°</span>
        </label>
      </div>

      <div className="gn-readout" style={{ lineHeight: 1.65 }}>
        <div>
          <strong className="gn-green">Kept Variance (along axis)</strong> = <strong>{stats.projVar.toFixed(3)}</strong>{' '}
          ({((stats.projVar / totalVar) * 100).toFixed(1)}%) &nbsp;+&nbsp;{' '}
          <strong className="gn-red">Reconstruction MSE (red segments)</strong> = <strong>{stats.reconMse.toFixed(3)}</strong>{' '}
          =&nbsp; <strong>Total Variance {totalVar.toFixed(3)}</strong> (always constant by Pythagoras!)
        </div>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          Eigenvalues of S: <strong>λ₁ = {lambda1.toFixed(3)}</strong> (max possible variance!),{' '}
          <strong>λ₂ = {lambda2.toFixed(3)}</strong> (min possible MSE!).
        </div>
      </div>
    </div>
  );
}
