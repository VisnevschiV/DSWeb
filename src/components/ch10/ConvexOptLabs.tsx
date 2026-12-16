import { useMemo, useState } from 'react';
import { MathFormula } from '../Math';

/* ══════════════════════════════════════════════════════════════════
   LAB 1: Convex Sets & Convex Functions Interactive Tester (Slides 3, 7, 8)
   Left:  λx + (1−λ)y ∈ C for Hexagon, ℓ₁ Ball, Slide 7 Polyhedron, & Horseshoe
   Right: f(λx + (1−λ)y) ≤ λf(x) + (1−λ)f(y) chord test!
   ══════════════════════════════════════════════════════════════════ */

type SetKind = 'polyhedron' | 'l1ball' | 'horseshoe';
type FnKind = 'quad' | 'abs' | 'nonconvex';

export function ConvexSetAndFunctionLab() {
  const [setKind, setSetKind] = useState<SetKind>('horseshoe');
  const [fnKind, setFnKind] = useState<FnKind>('quad');
  const [lam, setLam] = useState<number>(0.5);

  // Left SVG: Convex Set geometry in [-0.5, 3.6] x [-0.5, 2.6] (or normalised [0, 300] x [0, 210])
  const W = 320;
  const H = 215;

  // Define two test points x, y and membership check for each set
  const setInfo = useMemo(() => {
    if (setKind === 'polyhedron') {
      // Slide 7 exact example: x1 >= 0, x2 >= 0, x2 <= 1, x1 + x2 <= 3
      // Vertices: (0,0), (3,0), (2,1), (0,1)
      const toPx = (x1: number, x2: number): [number, number] => [
        48 + (x1 / 3.4) * 235,
        178 - (x2 / 2.2) * 140,
      ];
      const pA: [number, number] = [0.35, 0.25];
      const pB: [number, number] = [2.45, 0.35];
      const pMid: [number, number] = [
        lam * pA[0] + (1 - lam) * pB[0],
        lam * pA[1] + (1 - lam) * pB[1],
      ];
      const inside =
        pMid[0] >= 0 && pMid[1] >= 0 && pMid[1] <= 1 + 1e-6 && pMid[0] + pMid[1] <= 3 + 1e-6;
      const polyPts = [
        [0, 0],
        [3, 0],
        [2, 1],
        [0, 1],
      ]
        .map(([a, b]) => toPx(a, b).join(','))
        .join(' ');
      return {
        isConvex: true,
        inside,
        pxA: toPx(pA[0], pA[1]),
        pxB: toPx(pB[0], pB[1]),
        pxMid: toPx(pMid[0], pMid[1]),
        shape: (
          <>
            <polygon
              points={polyPts}
              fill="var(--gn-green)"
              fillOpacity="0.16"
              stroke="var(--gn-green)"
              strokeWidth="2.2"
            />
            <text x={toPx(1.2, 1.12)[0]} y={toPx(1.2, 1.12)[1]} fontSize="9.5" fill="var(--text-muted)">
              x₂ ≤ 1
            </text>
            <text x={toPx(2.35, 0.95)[0]} y={toPx(2.35, 0.95)[1]} fontSize="9.5" fill="var(--gn-blue)">
              x₁ + x₂ ≤ 3
            </text>
          </>
        ),
        caption: 'Slide 7 Polyhedron (Ax ≤ b): x₁≥0, x₂≥0, x₂≤1, x₁+x₂≤3 — ALWAYS convex!',
      };
    }

    if (setKind === 'l1ball') {
      const cx = 160;
      const cy = 108;
      const r = 74;
      const pA: [number, number] = [-0.55, 0.35];
      const pB: [number, number] = [0.6, -0.25];
      const pMid: [number, number] = [
        lam * pA[0] + (1 - lam) * pB[0],
        lam * pA[1] + (1 - lam) * pB[1],
      ];
      const toPx = (u: number, v: number): [number, number] => [cx + u * r, cy - v * r];
      const inside = Math.abs(pMid[0]) + Math.abs(pMid[1]) <= 1 + 1e-6;
      const pts = `${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`;
      return {
        isConvex: true,
        inside,
        pxA: toPx(pA[0], pA[1]),
        pxB: toPx(pB[0], pB[1]),
        pxMid: toPx(pMid[0], pMid[1]),
        shape: (
          <polygon
            points={pts}
            fill="var(--gn-green)"
            fillOpacity="0.16"
            stroke="var(--gn-green)"
            strokeWidth="2.2"
          />
        ),
        caption: 'Norm Ball ‖x‖₁ ≤ 1: convex by the triangle inequality ‖λx+(1−λ)y‖ ≤ λ‖x‖+(1−λ)‖y‖ ≤ 1.',
      };
    }

    // Non-convex horseshoe (Slide 3 right)
    const pA: [number, number] = [92, 152];
    const pB: [number, number] = [232, 146];
    const pMid: [number, number] = [
      lam * pA[0] + (1 - lam) * pB[0],
      lam * pA[1] + (1 - lam) * pB[1],
    ];
    // Hollow cutout centred at (160, 158) with radius 48
    const inCutout = Math.hypot(pMid[0] - 160, pMid[1] - 158) < 46;
    const inside = !inCutout;
    return {
      isConvex: false,
      inside,
      pxA: pA,
      pxB: pB,
      pxMid: pMid,
      shape: (
        <path
          d="M 66,162 C 52,80 96,38 160,38 C 224,38 268,80 254,162 C 248,184 218,186 212,162 C 204,126 186,108 160,108 C 134,108 116,126 108,162 C 102,186 72,184 66,162 Z"
          fill="var(--gn-red)"
          fillOpacity="0.14"
          stroke="var(--gn-red)"
          strokeWidth="2.2"
        />
      ),
      caption: 'Non-convex horseshoe (Slide 3): the connecting segment leaves the set in the middle!',
    };
  }, [setKind, lam]);

  // Right SVG: Convex Function Chord Tester
  const fEval = (x: number) => {
    if (fnKind === 'quad') return 0.55 * x * x;
    if (fnKind === 'abs') return 0.9 * Math.abs(x);
    return 0.16 * x * x * x + 0.35 * Math.sin(1.8 * x) + 0.45 * x + 1.1;
  };

  const xA = -1.6;
  const xB = 1.8;
  const xMid = lam * xA + (1 - lam) * xB;
  const fA = fEval(xA);
  const fB = fEval(xB);
  const fMidCurve = fEval(xMid);
  const fMidChord = lam * fA + (1 - lam) * fB;
  const chordValid = fMidCurve <= fMidChord + 1e-6;

  const padL = 32;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const sxF = (x: number) => padL + ((x + 2.4) / 4.8) * (W - padL - padR);
  const syF = (y: number) => padT + ((2.7 - y) / 3.1) * (H - padT - padB);

  const fnPath = useMemo(() => {
    const segs: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = -2.3 + (4.6 * i) / 120;
      const y = Math.max(-0.4, Math.min(2.7, fEval(x)));
      segs.push(`${i === 0 ? 'M' : 'L'} ${sxF(x).toFixed(1)} ${syF(y).toFixed(1)}`);
    }
    return segs.join(' ');
  }, [fnKind]);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Interactive definition check: Convex Sets &amp; Convex Functions (Slides 3, 7, 8)
        </span>
      </div>

      <div className="gn-plots-grid">
        {/* Left: Convex Set Tester */}
        <div className="gn-plot-col">
          <div className="gn-plot-heading">
            <h2>1. Convex Set Test</h2>
          </div>
          <div className="gn-btn-row">
            <button
              type="button"
              className={`gn-link-btn ${setKind === 'polyhedron' ? 'active' : ''}`}
              onClick={() => setSetKind('polyhedron')}
            >
              Polyhedron (Slide 7)
            </button>
            <button
              type="button"
              className={`gn-link-btn ${setKind === 'l1ball' ? 'active' : ''}`}
              onClick={() => setSetKind('l1ball')}
            >
              ℓ₁ Ball
            </button>
            <button
              type="button"
              className={`gn-link-btn ${setKind === 'horseshoe' ? 'active' : ''}`}
              onClick={() => setSetKind('horseshoe')}
            >
              Horseshoe (Not!)
            </button>
          </div>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Convex set line segment test">
              {setInfo.shape}
              <line
                x1={setInfo.pxA[0]}
                y1={setInfo.pxA[1]}
                x2={setInfo.pxB[0]}
                y2={setInfo.pxB[1]}
                stroke={setInfo.isConvex ? 'var(--gn-green)' : 'var(--gn-red)'}
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              <circle cx={setInfo.pxA[0]} cy={setInfo.pxA[1]} r="4.5" fill="var(--gn-blue)" />
              <text x={setInfo.pxA[0] - 12} y={setInfo.pxA[1] - 6} fontSize="11" fontWeight="700" fill="var(--gn-blue)">
                x
              </text>
              <circle cx={setInfo.pxB[0]} cy={setInfo.pxB[1]} r="4.5" fill="var(--gn-blue)" />
              <text x={setInfo.pxB[0] + 6} y={setInfo.pxB[1] - 6} fontSize="11" fontWeight="700" fill="var(--gn-blue)">
                y
              </text>
              <circle
                cx={setInfo.pxMid[0]}
                cy={setInfo.pxMid[1]}
                r="6"
                fill={setInfo.inside ? 'var(--gn-green)' : 'var(--gn-red)'}
                stroke="var(--surface)"
                strokeWidth="2"
              />
              <text
                x={setInfo.pxMid[0]}
                y={setInfo.pxMid[1] + 18}
                fontSize="10"
                fontWeight="700"
                fill={setInfo.inside ? 'var(--gn-green)' : 'var(--gn-red)'}
                textAnchor="middle"
              >
                {setInfo.inside ? 'Inside C ✓' : 'Outside C ✗'}
              </text>
            </svg>
          </div>
          <p className="gn-note" style={{ fontSize: '0.82rem' }}>{setInfo.caption}</p>
        </div>

        {/* Right: Convex Function Chord Test */}
        <div className="gn-plot-col">
          <div className="gn-plot-heading">
            <h2>2. Convex Function Chord Test</h2>
          </div>
          <div className="gn-btn-row">
            <button
              type="button"
              className={`gn-link-btn ${fnKind === 'quad' ? 'active' : ''}`}
              onClick={() => setFnKind('quad')}
            >
              Quadratic x²
            </button>
            <button
              type="button"
              className={`gn-link-btn ${fnKind === 'abs' ? 'active' : ''}`}
              onClick={() => setFnKind('abs')}
            >
              Norm |x|
            </button>
            <button
              type="button"
              className={`gn-link-btn ${fnKind === 'nonconvex' ? 'active' : ''}`}
              onClick={() => setFnKind('nonconvex')}
            >
              Wavy (Not!)
            </button>
          </div>
          <div className="gn-plot-frame">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Convex function chord inequality test">
              <line x1={padL} y1={syF(0)} x2={W - padR} y2={syF(0)} stroke="var(--gn-rule)" />
              <line x1={sxF(0)} y1={padT} x2={sxF(0)} y2={H - padB} stroke="var(--gn-rule)" />
              <path d={fnPath} fill="none" stroke="var(--text)" strokeWidth="2.2" />
              {/* Red chord between (x, f(x)) and (y, f(y)) */}
              <line
                x1={sxF(xA)}
                y1={syF(fA)}
                x2={sxF(xB)}
                y2={syF(fB)}
                stroke="var(--gn-red)"
                strokeWidth="2.2"
              />
              {/* Vertical comparison at λx + (1-λ)y */}
              <line
                x1={sxF(xMid)}
                y1={syF(fMidCurve)}
                x2={sxF(xMid)}
                y2={syF(fMidChord)}
                stroke={chordValid ? 'var(--gn-green)' : 'var(--gn-red)'}
                strokeWidth="2.4"
              />
              <circle cx={sxF(xA)} cy={syF(fA)} r="4" fill="var(--gn-blue)" />
              <circle cx={sxF(xB)} cy={syF(fB)} r="4" fill="var(--gn-blue)" />
              <circle cx={sxF(xMid)} cy={syF(fMidChord)} r="4.5" fill="var(--gn-red)" />
              <circle cx={sxF(xMid)} cy={syF(fMidCurve)} r="5" fill="var(--gn-green)" stroke="var(--surface)" strokeWidth="1.5" />
            </svg>
          </div>
          <p className="gn-note" style={{ fontSize: '0.82rem' }}>
            <span className="gn-green">Curve f(λx+(1−λ)y) = {fMidCurve.toFixed(2)}</span>{' '}
            <strong className={chordValid ? 'gn-green' : 'gn-red'}>
              {chordValid ? '≤' : '> VIOLATED!'}
            </strong>{' '}
            <span className="gn-red">Chord = {fMidChord.toFixed(2)}</span>
          </p>
        </div>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Mix λ</span>
          <input type="range" min={0.05} max={0.95} step={0.05} value={lam} onChange={(e) => setLam(Number(e.target.value))} />
          <span className="gn-slider-val">{lam.toFixed(2)}</span>
        </label>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 2: Local Optima = Global Optima Visual Proof (Slides 11–13)
   Recreates Slide 13's contradiction figure interactively!
   ══════════════════════════════════════════════════════════════════ */

export function LocalEqualsGlobalLab() {
  const [mode, setMode] = useState<'convex' | 'nonconvex'>('convex');
  const [radiusB, setRadiusB] = useState<number>(1.0);

  const fConvex = (x: number) => 0.35 * (x - 2.6) * (x - 2.6) + 0.45;
  const fNonConvex = (x: number) =>
    0.18 * (x - 2.0) ** 4 - 0.9 * (x - 2.0) ** 2 + 0.25 * (x - 2.0) + 1.5;

  const f = mode === 'convex' ? fConvex : fNonConvex;

  // Candidate point x and strictly better point y
  const xPt = mode === 'convex' ? 0.9 : 3.25;
  const yPt = mode === 'convex' ? 2.6 : 0.72;
  // Pick z = (1 - λ)x + λy inside radius B of x (halfway to boundary of B-ball)
  const distXY = Math.abs(yPt - xPt);
  const stepFrac = Math.min(0.9, (0.55 * radiusB) / Math.max(0.1, distXY));
  const zPt = xPt + stepFrac * (yPt - xPt);

  const fx = f(xPt);
  const fy = f(yPt);
  const fz = f(zPt);

  const W = 540;
  const H = 220;
  const padL = 42;
  const padR = 18;
  const padT = 18;
  const padB = 30;
  const sx = (x: number) => padL + (x / 4.2) * (W - padL - padR);
  const sy = (y: number) => padT + ((2.6 - y) / 2.6) * (H - padT - padB);
  const scaleX = (W - padL - padR) / 4.2;

  const curvePath = useMemo(() => {
    const segs: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const x = 0.05 + (4.05 * i) / 140;
      const y = Math.max(0, Math.min(2.6, f(x)));
      segs.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
    }
    return segs.join(' ');
  }, [mode]);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Proof visualizer: Why every local minimum is global in convex problems (Slides 11–13)
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className={`gn-link-btn ${mode === 'convex' ? 'active' : ''}`}
            onClick={() => setMode('convex')}
          >
            Convex (Slide 13 proof)
          </button>
          <button
            type="button"
            className={`gn-link-btn ${mode === 'nonconvex' ? 'active' : ''}`}
            onClick={() => setMode('nonconvex')}
          >
            Non-convex (bad local min!)
          </button>
        </div>
      </div>

      <div className="gn-plot-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Local vs global optimum visual proof">
          <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--text-muted)" />
          <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--text-muted)" />

          {/* Neighbourhood B around x */}
          <rect
            x={sx(xPt) - radiusB * scaleX}
            y={padT}
            width={2 * radiusB * scaleX}
            height={H - padT - padB}
            fill="var(--gn-red)"
            fillOpacity="0.08"
          />
          <line
            x1={sx(xPt)}
            y1={sy(fx)}
            x2={sx(xPt) + radiusB * scaleX}
            y2={sy(fx)}
            stroke="var(--gn-red)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <text
            x={sx(xPt) + (radiusB * scaleX) / 2}
            y={sy(fx) - 6}
            fontSize="10"
            fontWeight="700"
            fill="var(--gn-red)"
            textAnchor="middle"
          >
            B
          </text>

          <path d={curvePath} fill="none" stroke="var(--text)" strokeWidth="2.4" />

          {/* Chord from x to y */}
          <line
            x1={sx(xPt)}
            y1={sy(fx)}
            x2={sx(yPt)}
            y2={sy(fy)}
            stroke="var(--gn-blue)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />

          {/* Points x, z, y */}
          <circle cx={sx(xPt)} cy={sy(fx)} r="5" fill="var(--gn-blue)" />
          <text x={sx(xPt)} y={H - 12} fontSize="11" fontWeight="700" fill="var(--gn-blue)" textAnchor="middle">
            x*
          </text>

          <circle cx={sx(zPt)} cy={sy(fz)} r="5.5" fill="var(--gn-red)" stroke="var(--surface)" strokeWidth="1.6" />
          <text x={sx(zPt)} y={H - 12} fontSize="11" fontWeight="700" fill="var(--gn-red)" textAnchor="middle">
            z
          </text>

          <circle cx={sx(yPt)} cy={sy(fy)} r="5" fill="var(--gn-green)" />
          <text x={sx(yPt)} y={H - 12} fontSize="11" fontWeight="700" fill="var(--gn-green)" textAnchor="middle">
            y
          </text>
        </svg>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Radius B</span>
          <input type="range" min={0.35} max={1.4} step={0.05} value={radiusB} onChange={(e) => setRadiusB(Number(e.target.value))} />
          <span className="gn-slider-val">{radiusB.toFixed(2)}</span>
        </label>
      </div>

      <div className="gn-readout">
        {mode === 'convex' ? (
          <span className="gn-green">
            <strong>Contradiction!</strong> Even for tiny radius B = {radiusB.toFixed(2)}, point{' '}
            <strong className="gn-red">z</strong> inside the B-ball has{' '}
            <strong>f(z) = {fz.toFixed(2)} &lt; f(x*) = {fx.toFixed(2)}</strong>! So x* could{' '}
            <em>never</em> have been a local minimum while a better point y exists.
          </span>
        ) : (
          <span className="gn-red">
            <strong>Non-convex trap!</strong> At x* (right valley), every nearby point z inside radius B
            has <strong>f(z) = {fz.toFixed(2)} &gt; f(x*) = {fx.toFixed(2)}</strong> — x* IS locally
            optimal even though the left valley y is much lower (f(y) = {fy.toFixed(2)})!
          </span>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   LAB 3: Transforming Absolute Loss Σ|wᵀxᵢ − yᵢ| into a Linear Program
   Slides 16–17: Slack variables ζᵢ upper-bounding each residual!
   ══════════════════════════════════════════════════════════════════ */

const LP_PTS = [
  { x: 1, y: 2.0 },
  { x: 2, y: 3.1 },
  { x: 3, y: 4.0 },
  { x: 4, y: 5.1 },
  { x: 3, y: 8.2 }, // outlier!
];

export function AbsoluteLossToLpLab() {
  const [w0, setW0] = useState<number>(1.0);
  const [w1, setW1] = useState<number>(1.02);

  // Exact LP / L1 optimum across pairs
  const exactL1 = useMemo(() => {
    let best = { w0: 1, w1: 1, sum: Infinity };
    for (let i = 0; i < LP_PTS.length; i++) {
      for (let j = i + 1; j < LP_PTS.length; j++) {
        const dx = LP_PTS[j].x - LP_PTS[i].x;
        if (Math.abs(dx) < 1e-6) continue;
        const s = (LP_PTS[j].y - LP_PTS[i].y) / dx;
        const b = LP_PTS[i].y - s * LP_PTS[i].x;
        const tot = LP_PTS.reduce((a, p) => a + Math.abs(b + s * p.x - p.y), 0);
        if (tot < best.sum) best = { w0: b, w1: s, sum: tot };
      }
    }
    return best;
  }, []);

  const rows = LP_PTS.map((p, idx) => {
    const pred = w0 + w1 * p.x;
    const diff = pred - p.y;
    const zeta = Math.abs(diff);
    return { idx: idx + 1, x: p.x, y: p.y, pred, diff, zeta };
  });
  const totalZeta = rows.reduce((s, r) => s + r.zeta, 0);

  return (
    <div className="gn-lab">
      <div className="gn-lab-head">
        <span className="gn-lab-title">
          Absolute Loss → Linear Program slack variables <MathFormula tex="\zeta_1, \dots, \zeta_5" /> (Slides 16–17)
        </span>
        <div className="gn-btn-row">
          <button
            type="button"
            className="gn-link-btn active"
            onClick={() => {
              setW0(Number(exactL1.w0.toFixed(2)));
              setW1(Number(exactL1.w1.toFixed(2)));
            }}
          >
            Jump to LP optimum (Σζᵢ = {exactL1.sum.toFixed(2)})
          </button>
        </div>
      </div>

      <div className="gn-controls-quiet">
        <label className="gn-slider-row">
          <span>Intercept w₀</span>
          <input type="range" min={-1} max={4} step={0.1} value={w0} onChange={(e) => setW0(Number(e.target.value))} />
          <span className="gn-slider-val">{w0.toFixed(2)}</span>
        </label>
        <label className="gn-slider-row">
          <span>Slope w₁</span>
          <input type="range" min={0} max={2.5} step={0.05} value={w1} onChange={(e) => setW1(Number(e.target.value))} />
          <span className="gn-slider-val">{w1.toFixed(2)}</span>
        </label>
      </div>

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
              <th style={{ textAlign: 'left', padding: '0.3rem 0.4rem' }}>(xᵢ, yᵢ)</th>
              <th style={{ textAlign: 'left', padding: '0.3rem 0.4rem' }}>ŷᵢ − yᵢ ≤ ζᵢ</th>
              <th style={{ textAlign: 'left', padding: '0.3rem 0.4rem' }}>yᵢ − ŷᵢ ≤ ζᵢ</th>
              <th style={{ textAlign: 'left', padding: '0.3rem 0.4rem' }} className="gn-green">
                Min slack ζᵢ = |ŷᵢ − yᵢ|
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.idx} style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                <td style={{ padding: '0.28rem 0.4rem' }} className="gn-blue">
                  ({r.x}, {r.y.toFixed(1)}){r.idx === 5 ? ' outlier' : ''}
                </td>
                <td style={{ padding: '0.28rem 0.4rem' }}>
                  {r.diff.toFixed(2)} ≤ {r.zeta.toFixed(2)} ✓
                </td>
                <td style={{ padding: '0.28rem 0.4rem' }}>
                  {(-r.diff).toFixed(2)} ≤ {r.zeta.toFixed(2)} ✓
                </td>
                <td style={{ padding: '0.28rem 0.4rem', fontWeight: 700 }} className="gn-green">
                  ζ_{r.idx} = {r.zeta.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="gn-readout">
        <strong>LP Objective (linear!):</strong>{' '}
        <span className="gn-green">
          <strong>Σ ζᵢ = {totalZeta.toFixed(2)}</strong>
        </span>{' '}
        (exact minimum P* = L* = <strong>{exactL1.sum.toFixed(2)}</strong>) — zero absolute-value bars
        left; every constraint is a pure linear inequality in the <strong>D + N = 2 + 5 = 7</strong>{' '}
        variables!
      </div>
    </div>
  );
}
