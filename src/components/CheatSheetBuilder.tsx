import { ArrowDown, ArrowUp, Printer, RotateCcw } from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { FORMULA_LIBRARY, type FormulaEntry } from '../data/formulaLibrary';
import { MathFormula } from './Math';

export function CheatSheetBuilder() {
  const {
    cheatSheet,
    toggleCheatItem,
    moveCheatItem,
    setCheatNotes,
    setCheatDensity,
    resetCheatSheet,
  } = useStudy();

  // Ordered list of selected formula entries
  const orderedSelected: FormulaEntry[] = [];
  for (const id of cheatSheet.orderIds) {
    if (cheatSheet.selectedIds.includes(id)) {
      const f = FORMULA_LIBRARY.find((x) => x.id === id);
      if (f) orderedSelected.push(f);
    }
  }
  for (const id of cheatSheet.selectedIds) {
    if (!orderedSelected.some((x) => x.id === id)) {
      const f = FORMULA_LIBRARY.find((x) => x.id === id);
      if (f) orderedSelected.push(f);
    }
  }

  // Distribute selected formulas evenly across the 4 permitted A4 pages (2 double-sided sheets!)
  const perPage = Math.max(1, Math.ceil(orderedSelected.length / 4));
  const pages: { label: string; items: FormulaEntry[] }[] = [
    { label: 'Sheet 1 — Front (Page 1 of 4)', items: orderedSelected.slice(0, perPage) },
    { label: 'Sheet 1 — Back (Page 2 of 4)', items: orderedSelected.slice(perPage, perPage * 2) },
    { label: 'Sheet 2 — Front (Page 3 of 4)', items: orderedSelected.slice(perPage * 2, perPage * 3) },
    { label: 'Sheet 2 — Back (Page 4 of 4)', items: orderedSelected.slice(perPage * 3) },
  ];

  const fontSize =
    cheatSheet.density === 'dense' ? '0.73rem' : cheatSheet.density === 'compact' ? '0.8rem' : '0.88rem';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      {/* Controls & Formula Picker (hidden when printing!) */}
      <section className="gn-sheet no-print" style={{ padding: '1.35rem 1.5rem' }}>
        <header className="gn-header" style={{ marginBottom: '0.9rem' }}>
          <h1 className="gn-title">Printable 4-Page A4 Exam Cheat-Sheet Builder</h1>
          <p className="gn-note" style={{ marginTop: '0.25rem' }}>
            You are allowed <strong>2 double-sided A4 sheets (4 pages)</strong> on the UZH exam. Pick formulas,
            reorder them, add personal reminders, adjust density, and print / Save as PDF.
          </p>
        </header>

        <div className="gn-action-row" style={{ flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.9rem' }}>
          <div className="gn-btn-row">
            <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Density:</span>
            {(['standard', 'compact', 'dense'] as const).map((d) => (
              <button
                key={d}
                type="button"
                className={`gn-link-btn ${cheatSheet.density === d ? 'active' : ''}`}
                onClick={() => setCheatDensity(d)}
              >
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </button>
            ))}
          </div>
          <div className="gn-btn-row">
            <button type="button" className="gn-link-btn active" onClick={() => window.print()}>
              <Printer size={14} style={{ marginRight: 4 }} /> Print / Save 4 A4 Pages as PDF
            </button>
            <button type="button" className="gn-link-btn" onClick={resetCheatSheet}>
              <RotateCcw size={13} style={{ marginRight: 4 }} /> Reset Defaults
            </button>
          </div>
        </div>

        {/* Formula Checkbox Picker */}
        <details className="gn-details" open>
          <summary>Select &amp; reorder formulas ({orderedSelected.length} / {FORMULA_LIBRARY.length} selected)</summary>
          <div className="gn-details-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '0.45rem' }}>
            {FORMULA_LIBRARY.map((f) => {
              const checked = cheatSheet.selectedIds.includes(f.id);
              return (
                <div
                  key={f.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.4rem',
                    padding: '0.35rem 0.55rem',
                    borderRadius: 7,
                    border: `1px solid ${checked ? 'var(--gn-blue)' : 'var(--gn-rule)'}`,
                    background: checked ? 'var(--accent-soft)' : 'var(--surface)',
                    fontSize: '0.8rem',
                  }}
                >
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', flex: 1 }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCheatItem(f.id)}
                    />
                    <span>
                      <strong>Ch.{f.chapterId}</strong> {f.name}
                    </span>
                  </label>
                  {checked && (
                    <div style={{ display: 'inline-flex', gap: 2 }}>
                      <button type="button" className="gn-link-btn" style={{ padding: '0.1rem 0.28rem' }} onClick={() => moveCheatItem(f.id, -1)} aria-label="Move up">
                        <ArrowUp size={11} />
                      </button>
                      <button type="button" className="gn-link-btn" style={{ padding: '0.1rem 0.28rem' }} onClick={() => moveCheatItem(f.id, 1)} aria-label="Move down">
                        <ArrowDown size={11} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </details>

        {/* Personal Notes Box */}
        <div style={{ marginTop: '0.85rem' }}>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.3rem' }}>
            Personal Notes (printed at the bottom of Page 4):
          </label>
          <textarea
            rows={3}
            value={cheatSheet.personalNotes}
            onChange={(e) => setCheatNotes(e.target.value)}
            style={{
              width: '100%',
              padding: '0.55rem 0.7rem',
              borderRadius: 8,
              border: '1px solid var(--border-strong)',
              background: 'var(--surface)',
              color: 'var(--text)',
              fontFamily: 'inherit',
              fontSize: '0.85rem',
            }}
          />
        </div>
      </section>

      {/* 4-Page A4 Live Preview (Print-ready!) */}
      <div className="a4-preview-stack" style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
        {pages.map((pg, idx) => (
          <section
            key={pg.label}
            className="gn-sheet a4-page"
            style={{
              padding: '1.1rem 1.25rem',
              fontSize,
              lineHeight: 1.4,
              border: '1px solid var(--border-strong)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderBottom: '2px solid var(--gn-blue)',
                paddingBottom: '0.3rem',
                marginBottom: '0.6rem',
                fontWeight: 700,
                color: 'var(--gn-blue)',
                fontSize: '0.85rem',
              }}
            >
              <span>UZH Foundations of Data Science — Exam Reference</span>
              <span>{pg.label}</span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '0.55rem',
              }}
            >
              {pg.items.map((f) => (
                <div
                  key={f.id}
                  style={{
                    border: '1px solid var(--gn-rule)',
                    borderRadius: 6,
                    padding: '0.45rem 0.55rem',
                    breakInside: 'avoid',
                  }}
                >
                  <div style={{ fontWeight: 700, color: 'var(--text)' }}>
                    Ch.{f.chapterId} · {f.name}
                  </div>
                  <div style={{ overflowX: 'auto', margin: '0.2rem 0' }}>
                    <MathFormula tex={f.tex} />
                  </div>
                  <div style={{ color: 'var(--text-secondary)' }}>
                    <strong>Use:</strong> {f.whenToUse}
                  </div>
                  <div style={{ color: 'var(--gn-red)' }}>
                    <strong>Trap:</strong> {f.commonMistake}
                  </div>
                </div>
              ))}
            </div>

            {idx === 3 && cheatSheet.personalNotes.trim() && (
              <div
                style={{
                  marginTop: '0.7rem',
                  padding: '0.5rem 0.65rem',
                  borderRadius: 6,
                  border: '1px dashed var(--gn-blue)',
                  background: 'var(--bg-subtle)',
                  whiteSpace: 'pre-wrap',
                }}
              >
                <strong className="gn-blue">Personal Reminders:</strong> {cheatSheet.personalNotes}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
