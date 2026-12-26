import { ArrowRight, BarChart3, CheckCircle2, ClipboardCheck, FileText, Flag, Play, RotateCcw, Sparkles } from 'lucide-react';
import { useStudy, type TopicStatus } from '../context/StudyContext';
import { SYLLABUS } from '../data/syllabus';

const STATUS_META: Record<TopicStatus, { label: string; color: string }> = {
  not_visited: { label: 'Not visited', color: 'var(--text-muted)' },
  visited: { label: 'Visited', color: 'var(--text-secondary)' },
  theory: { label: 'Theory understood', color: 'var(--gn-blue)' },
  assisted: { label: 'Solved with hints', color: 'var(--amber)' },
  independent: { label: 'Solved independently', color: 'var(--gn-green)' },
  needs_revision: { label: 'Needs revision', color: 'var(--gn-red)' },
};

export function ProgressDashboard() {
  const {
    progress,
    navigateToChapter,
    navigateToView,
    openFormulaModal,
    resetAllProgress,
  } = useStudy();

  const exercises = Object.values(progress.exercises);
  const independentEx = exercises.filter((e) => e.outcome === 'independent');
  const assistedEx = exercises.filter((e) => e.outcome === 'assisted');
  const weakEx = exercises.filter((e) => e.outcome === 'failed' || e.outcome === 'revealed');
  const independentRate =
    exercises.length > 0 ? Math.round((independentEx.length / exercises.length) * 100) : null;

  const flaggedChapters = SYLLABUS.filter(
    (c) => progress.chapterStatuses[c.id] === 'needs_revision'
  );
  const weakChapterIds = Array.from(
    new Set([
      ...flaggedChapters.map((c) => c.id),
      ...weakEx.map((e) => e.chapterId),
    ])
  );

  // Recommend next session based on demonstrated gaps first, then unvisited core chapters
  const nextRec = (() => {
    if (weakChapterIds.length > 0) {
      const id = weakChapterIds[0];
      const ch = SYLLABUS.find((c) => c.id === id)!;
      return {
        chapterId: id,
        mode: 'practise' as const,
        reason: `Chapter ${id} (${ch.title}) has flagged or previously missed/revealed exercises — retry them solo in PRACTISE mode!`,
      };
    }
    const unvisited = SYLLABUS.find((c) => !progress.visitedChapters.includes(c.id));
    if (unvisited) {
      return {
        chapterId: unvisited.id,
        mode: 'learn' as const,
        reason: `Continue your course coverage with Chapter ${unvisited.id}: ${unvisited.title} in LEARN mode.`,
      };
    }
    return {
      chapterId: 9,
      mode: 'practise' as const,
      reason: 'All 18 chapters visited! Run the 135-minute UZH Mock Exam or drill weak chapters in PRACTISE mode.',
    };
  })();

  const lastCh = SYLLABUS.find((c) => c.id === progress.lastPosition.chapterId) ?? SYLLABUS[0];

  return (
    <article className="gn-sheet">
      <header className="gn-header">
        <h1 className="gn-title">Personal Study Progress Dashboard</h1>
        <p className="gn-note" style={{ marginTop: '0.3rem' }}>
          Metrics below come strictly from your actual demonstrated exercise performance — never from simply clicking open pages.
        </p>
      </header>

      {/* Resume + Quick Launch Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '0.85rem',
          marginBottom: '1.25rem',
        }}
      >
        <div className="gn-lab" style={{ borderLeft: '3px solid var(--gn-blue)' }}>
          <div className="gn-lab-title">Resume Where You Stopped</div>
          <p className="gn-note" style={{ fontSize: '0.85rem' }}>
            Last position: <strong>Chapter {lastCh.id} — {lastCh.title}</strong> ({progress.lastPosition.mode.toUpperCase()} mode)
          </p>
          <button
            type="button"
            className="gn-link-btn active"
            style={{ width: 'fit-content' }}
            onClick={() => navigateToChapter(lastCh.id, progress.lastPosition.mode)}
          >
            <Play size={13} style={{ marginRight: 4 }} />
            Resume Chapter {lastCh.id}
          </button>
        </div>

        <div className="gn-lab" style={{ borderLeft: '3px solid var(--gn-green)' }}>
          <div className="gn-lab-title">Recommended Next Session</div>
          <p className="gn-note" style={{ fontSize: '0.85rem' }}>{nextRec.reason}</p>
          <button
            type="button"
            className="gn-link-btn active"
            style={{ width: 'fit-content' }}
            onClick={() => navigateToChapter(nextRec.chapterId, nextRec.mode)}
          >
            Start Session <ArrowRight size={13} style={{ marginLeft: 4 }} />
          </button>
        </div>

        <div className="gn-lab" style={{ borderLeft: '3px solid var(--violet)' }}>
          <div className="gn-lab-title">Exam Prep Tools</div>
          <div className="gn-btn-row" style={{ marginTop: '0.2rem' }}>
            <button type="button" className="gn-link-btn" onClick={() => navigateToView('mock-exam')}>
              <ClipboardCheck size={13} style={{ marginRight: 4 }} /> UZH Mock Exam
            </button>
            <button type="button" className="gn-link-btn" onClick={() => navigateToView('cheat-sheet')}>
              <FileText size={13} style={{ marginRight: 4 }} /> 4-Page A4 Builder
            </button>
            <button type="button" className="gn-link-btn" onClick={() => openFormulaModal('formulas')}>
              <Sparkles size={13} style={{ marginRight: 4 }} /> Formula Finder (⌘K)
            </button>
          </div>
        </div>
      </div>

      {/* Honest Performance KPIs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '0.7rem',
          marginBottom: '1.3rem',
        }}
      >
        <div className="gn-readout">
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Chapters Visited</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 800 }} className="gn-blue">
            {progress.visitedChapters.length} / 18
          </div>
        </div>
        <div className="gn-readout">
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Solved Independently</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 800 }} className="gn-green">
            {independentEx.length}
          </div>
        </div>
        <div className="gn-readout">
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Needed Hints (L1–L4)</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--amber)' }}>
            {assistedEx.length}
          </div>
        </div>
        <div className="gn-readout">
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Solo Success Rate</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>
            {independentRate !== null ? `${independentRate}%` : '—'}
          </div>
        </div>
      </div>

      {/* Weakest / Previously Failed Questions */}
      {weakEx.length > 0 && (
        <div className="gn-lab" style={{ marginBottom: '1.3rem', borderLeft: '3px solid var(--gn-red)' }}>
          <div className="gn-lab-title gn-red">Exercises to Retry Independently ({weakEx.length})</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {weakEx.map((ex) => (
              <div
                key={ex.id}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.85rem' }}
              >
                <span>
                  <strong>Ch. {ex.chapterId}:</strong> {ex.title}{' '}
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                    ({ex.outcome === 'revealed' ? 'used Level 5 solution' : 'missed last attempt'})
                  </span>
                </span>
                <button
                  type="button"
                  className="gn-link-btn"
                  onClick={() => navigateToChapter(ex.chapterId, 'practise')}
                >
                  Retry in Ch. {ex.chapterId} →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 18-Chapter Topic Status Table */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h2 className="gn-section-heading" style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
          <BarChart3 size={18} /> All 18 Chapters — Theory vs. Practice Status
        </h2>
        <button
          type="button"
          className="gn-link-btn"
          onClick={() => {
            if (window.confirm('Reset all local exercise & chapter status records?')) {
              resetAllProgress();
            }
          }}
        >
          <RotateCcw size={12} style={{ marginRight: 4 }} /> Reset progress
        </button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border-strong)', textAlign: 'left' }}>
              <th style={{ padding: '0.4rem 0.5rem' }}>Ch.</th>
              <th style={{ padding: '0.4rem 0.5rem' }}>Topic</th>
              <th style={{ padding: '0.4rem 0.5rem' }}>Current Status</th>
              <th style={{ padding: '0.4rem 0.5rem' }}>Solo / Total Exercises</th>
              <th style={{ padding: '0.4rem 0.5rem' }}>Quick Jump</th>
            </tr>
          </thead>
          <tbody>
            {SYLLABUS.map((c) => {
              const st = progress.chapterStatuses[c.id] ?? 'not_visited';
              const meta = STATUS_META[st];
              const chEx = exercises.filter((e) => e.chapterId === c.id);
              const chIndep = chEx.filter((e) => e.outcome === 'independent').length;
              return (
                <tr key={c.id} style={{ borderBottom: '1px solid var(--gn-rule)' }}>
                  <td style={{ padding: '0.42rem 0.5rem', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                    {String(c.id).padStart(2, '0')}
                  </td>
                  <td style={{ padding: '0.42rem 0.5rem', fontWeight: 600 }}>{c.title}</td>
                  <td style={{ padding: '0.42rem 0.5rem', color: meta.color, fontWeight: 700 }}>
                    {st === 'independent' && <CheckCircle2 size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />}
                    {st === 'needs_revision' && <Flag size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />}
                    {meta.label}
                  </td>
                  <td style={{ padding: '0.42rem 0.5rem', fontFamily: 'var(--font-mono)' }}>
                    {chIndep} / {chEx.length}
                  </td>
                  <td style={{ padding: '0.42rem 0.5rem' }}>
                    <div className="gn-btn-row" style={{ gap: '0.3rem' }}>
                      <button type="button" className="gn-link-btn" style={{ fontSize: '0.73rem', padding: '0.14rem 0.4rem' }} onClick={() => navigateToChapter(c.id, 'learn')}>Learn</button>
                      <button type="button" className="gn-link-btn" style={{ fontSize: '0.73rem', padding: '0.14rem 0.4rem' }} onClick={() => navigateToChapter(c.id, 'revise')}>Revise</button>
                      <button type="button" className="gn-link-btn" style={{ fontSize: '0.73rem', padding: '0.14rem 0.4rem' }} onClick={() => navigateToChapter(c.id, 'practise')}>Practise</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </article>
  );
}
