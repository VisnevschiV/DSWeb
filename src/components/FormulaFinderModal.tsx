import { useMemo, useState } from 'react';
import { BookMarked, Check, Plus, Search, Sparkles, X } from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { FORMULA_LIBRARY, GLOSSARY_TERMS, type FormulaEntry } from '../data/formulaLibrary';
import { MathFormula } from './Math';

export function FormulaFinderModal() {
  const {
    formulaModalOpen,
    formulaModalTab,
    openFormulaModal,
    closeFormulaModal,
    navigateToChapter,
    cheatSheet,
    toggleCheatItem,
  } = useStudy();

  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>('normal-eq');

  const q = query.trim().toLowerCase();

  const matchedFormulas = useMemo(() => {
    if (!q) return FORMULA_LIBRARY;
    return FORMULA_LIBRARY.filter((f) => {
      const hay = [
        f.name,
        f.category,
        f.purpose,
        f.whenToUse,
        f.assumptions,
        f.commonMistake,
        f.tex,
        `chapter ${f.chapterId}`,
        ...f.synonyms,
        ...f.variables.map((v) => `${v.symbol} ${v.meaning}`),
      ]
        .join(' ')
        .toLowerCase();
      return q.split(/\s+/).every((tok) => hay.includes(tok));
    });
  }, [q]);

  const matchedGlossary = useMemo(() => {
    if (!q) return GLOSSARY_TERMS;
    return GLOSSARY_TERMS.filter((g) =>
      `${g.symbol} ${g.name} ${g.meaning} ${g.distinction}`.toLowerCase().includes(q)
    );
  }, [q]);

  if (!formulaModalOpen) return null;

  const jumpTo = (entry: FormulaEntry) => {
    closeFormulaModal();
    navigateToChapter(entry.chapterId);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global Formula Finder and Math Glossary"
      onClick={closeFormulaModal}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        padding: '4vh 1rem 2rem',
        overflowY: 'auto',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 840,
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          background: 'var(--surface)',
          border: '1px solid var(--border-strong)',
          borderRadius: 14,
          boxShadow: '0 20px 50px rgba(0,0,0,0.28)',
          overflow: 'hidden',
        }}
      >
        {/* Top Search & Tabs */}
        <div style={{ padding: '0.9rem 1.1rem', borderBottom: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Search size={18} color="var(--accent)" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search by task or name: e.g. "find weights", "MSE", "remove absolute values", "convex", "cosine"...'
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                background: 'transparent',
                color: 'var(--text)',
                fontSize: '0.96rem',
              }}
            />
            <button
              type="button"
              className="icon-btn"
              onClick={closeFormulaModal}
              aria-label="Close Formula Finder"
              style={{ padding: '0.28rem 0.5rem' }}
            >
              <X size={16} />
              <span style={{ fontSize: '0.75rem' }}>Esc</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="gn-btn-row">
              <button
                type="button"
                className={`gn-link-btn ${formulaModalTab === 'formulas' ? 'active' : ''}`}
                onClick={() => openFormulaModal('formulas')}
              >
                <Sparkles size={13} style={{ marginRight: 4 }} />
                Formula Finder ({matchedFormulas.length})
              </button>
              <button
                type="button"
                className={`gn-link-btn ${formulaModalTab === 'glossary' ? 'active' : ''}`}
                onClick={() => openFormulaModal('glossary')}
              >
                <BookMarked size={13} style={{ marginRight: 4 }} />
                Notation Glossary ({matchedGlossary.length})
              </button>
              <button
                type="button"
                className={`gn-link-btn ${formulaModalTab === 'refresher' ? 'active' : ''}`}
                onClick={() => openFormulaModal('refresher')}
              >
                Quick Math Refresher (Ch. 2)
              </button>
            </div>
            {formulaModalTab === 'formulas' && !q && (
              <div className="gn-btn-row" style={{ gap: '0.3rem' }}>
                {['find weights', 'convex', 'remove absolute values', 'predict probability'].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setQuery(chip)}
                    style={{
                      fontSize: '0.73rem',
                      padding: '0.15rem 0.45rem',
                      borderRadius: 99,
                      border: '1px solid var(--border)',
                      background: 'var(--bg-subtle)',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Scrollable Results Body */}
        <div style={{ padding: '0.9rem 1.1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          {formulaModalTab === 'formulas' && (
            <>
              {matchedFormulas.length === 0 ? (
                <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No formulas matched &ldquo;{query}&rdquo;. Try simpler keywords like <code>weights</code>, <code>MSE</code>, <code>MLE</code>, <code>distance</code>, or <code>margin</code>.
                </div>
              ) : (
                matchedFormulas.map((f) => {
                  const isOpen = expandedId === f.id || matchedFormulas.length <= 2;
                  const inSheet = cheatSheet.selectedIds.includes(f.id);
                  return (
                    <div
                      key={f.id}
                      style={{
                        border: `1px solid ${isOpen ? 'var(--accent)' : 'var(--border)'}`,
                        borderRadius: 10,
                        padding: '0.75rem 0.9rem',
                        background: isOpen ? 'color-mix(in srgb, var(--accent-soft) 30%, var(--surface))' : 'var(--surface)',
                      }}
                    >
                      <div
                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.6rem', cursor: 'pointer' }}
                        onClick={() => setExpandedId(isOpen ? null : f.id)}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--text)' }}>
                            {f.name}{' '}
                            <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
                              · Ch. {f.chapterId}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                            {f.purpose}
                          </div>
                        </div>
                        <div className="gn-btn-row" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            className={`gn-link-btn ${inSheet ? 'active' : ''}`}
                            style={{ fontSize: '0.75rem', padding: '0.2rem 0.45rem' }}
                            onClick={() => toggleCheatItem(f.id)}
                            title="Add or remove from your printable A4 Cheat Sheet"
                          >
                            {inSheet ? <Check size={12} /> : <Plus size={12} />} A4
                          </button>
                          <button
                            type="button"
                            className="gn-link-btn"
                            style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
                            onClick={() => jumpTo(f)}
                          >
                            Go to Ch. {f.chapterId} →
                          </button>
                        </div>
                      </div>

                      <div style={{ overflowX: 'auto', margin: '0.45rem 0 0.25rem', padding: '0.35rem 0.55rem', background: 'var(--bg-subtle)', borderRadius: 7 }}>
                        <MathFormula tex={f.tex} display />
                      </div>

                      {isOpen && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.42rem', marginTop: '0.55rem', fontSize: '0.84rem', lineHeight: 1.55 }}>
                          <div>
                            <strong className="gn-blue">When to use:</strong> {f.whenToUse}
                          </div>
                          <div>
                            <strong>Required inputs:</strong> {f.inputs.join(' · ')}
                          </div>
                          <div>
                            <strong style={{ color: 'var(--violet)' }}>Variables &amp; dimensions:</strong>{' '}
                            {f.variables.map((v, i) => (
                              <span key={i} style={{ marginRight: '0.65rem', display: 'inline-block' }}>
                                <code>{v.symbol}</code> = {v.meaning}
                                {v.dims ? <span style={{ color: 'var(--text-muted)' }}> [{v.dims}]</span> : ''}
                              </span>
                            ))}
                          </div>
                          <div>
                            <strong style={{ color: 'var(--amber)' }}>Conditions / assumptions:</strong> {f.assumptions}
                          </div>
                          <div>
                            <strong className="gn-green">Quick numerical example:</strong> {f.example}
                          </div>
                          <div>
                            <strong className="gn-red">Common mistake:</strong> {f.commonMistake}
                          </div>
                          {f.relatedIds.length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center', marginTop: '0.15rem' }}>
                              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Related:</span>
                              {f.relatedIds.map((rid) => {
                                const rel = FORMULA_LIBRARY.find((x) => x.id === rid);
                                if (!rel) return null;
                                return (
                                  <button
                                    key={rid}
                                    type="button"
                                    className="gn-link-btn"
                                    style={{ fontSize: '0.74rem', padding: '0.12rem 0.45rem' }}
                                    onClick={() => {
                                      setQuery('');
                                      setExpandedId(rid);
                                    }}
                                  >
                                    {rel.name} (Ch. {rel.chapterId})
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </>
          )}

          {formulaModalTab === 'glossary' && (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', lineHeight: 1.45 }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-strong)', textAlign: 'left' }}>
                    <th style={{ padding: '0.4rem 0.5rem' }}>Symbol</th>
                    <th style={{ padding: '0.4rem 0.5rem' }}>Meaning</th>
                    <th style={{ padding: '0.4rem 0.5rem' }}>Key Distinction / Trap</th>
                    <th style={{ padding: '0.4rem 0.5rem' }}>Ch.</th>
                  </tr>
                </thead>
                <tbody>
                  {matchedGlossary.map((g) => (
                    <tr key={g.symbol} style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                      <td style={{ padding: '0.45rem 0.5rem', whiteSpace: 'nowrap', fontWeight: 700 }}>
                        <MathFormula tex={g.tex} />
                      </td>
                      <td style={{ padding: '0.45rem 0.5rem' }}>
                        <strong>{g.name}:</strong> {g.meaning}
                      </td>
                      <td style={{ padding: '0.45rem 0.5rem', color: 'var(--amber)' }}>{g.distinction}</td>
                      <td style={{ padding: '0.45rem 0.5rem' }}>
                        <button
                          type="button"
                          className="gn-link-btn"
                          style={{ fontSize: '0.74rem', padding: '0.12rem 0.4rem' }}
                          onClick={() => {
                            closeFormulaModal();
                            navigateToChapter(g.chapterId);
                          }}
                        >
                          Ch. {g.chapterId}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {formulaModalTab === 'refresher' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', fontSize: '0.86rem' }}>
              <div className="gn-matrix-block">
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag gn-blue">Matrix dims</span>
                  <div>
                    <MathFormula tex="A_{m\times k}\, B_{k\times n} = C_{m\times n}" /> — inner dimensions{' '}
                    <strong>must match</strong>! Outer dimensions give output shape. Always check{' '}
                    <MathFormula tex="X^\top X \in \mathbb{R}^{D\times D}" /> vs.{' '}
                    <MathFormula tex="X X^\top \in \mathbb{R}^{N\times N}" />.
                  </div>
                </div>
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag gn-green">2×2 inverse</span>
                  <div>
                    <MathFormula tex="\begin{bmatrix}a&b\\c&d\end{bmatrix}^{-1} = \frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}" />{' '}
                    (swap main diagonal, negate off-diagonal, divide by determinant).
                  </div>
                </div>
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag">Log rules</span>
                  <div>
                    <MathFormula tex="\ln(ab)=\ln a + \ln b,\quad \ln(a/b)=\ln a - \ln b,\quad \ln(a^k)=k\ln a,\quad \ln(e^u)=u" />.
                    Never split <MathFormula tex="\ln(a+b)" />!
                  </div>
                </div>
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag gn-red">Derivatives</span>
                  <div>
                    <MathFormula tex="(\ln\theta)'=\frac{1}{\theta},\quad (\ln(1-\theta))'=-\frac{1}{1-\theta},\quad (\sigma^{-2})'=-2\sigma^{-3},\quad \nabla_{\mathbf{w}}(\mathbf{w}^\top A\mathbf{w})=(A+A^\top)\mathbf{w}" />.
                  </div>
                </div>
                <div className="gn-matrix-line">
                  <span className="gn-matrix-tag" style={{ color: 'var(--amber)' }}>Cond. indep.</span>
                  <div>
                    <MathFormula tex="Y \perp Z \mid X \implies p(X,Y,Z) = p(X)\,p(Y\mid X)\,p(Z\mid X)" /> — used directly in
                    Naïve Bayes (Ch. 12) and RS1 Ex. 2(b) (Ch. 9)!
                  </div>
                </div>
              </div>
              <div>
                <button
                  type="button"
                  className="gn-link-btn active"
                  onClick={() => {
                    closeFormulaModal();
                    navigateToChapter(2);
                  }}
                >
                  Open full Chapter 2 — Mathematics for ML →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
