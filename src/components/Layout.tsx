import { useState, type ReactNode } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useStudy, type StudyMode } from '../context/StudyContext';
import { COURSE_PARTS, SYLLABUS, type ChapterMeta } from '../data/syllabus';
import { FormulaFinderModal } from './FormulaFinderModal';

export function Layout({ children }: { children: ReactNode }) {
  const {
    mode,
    setMode,
    view,
    activeChapterId,
    navigateToChapter,
    navigateToView,
    openFormulaModal,
    progress,
    masteredChapters,
    toggleMastered,
    theme,
    toggleTheme,
  } = useStudy();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState('');

  const activeChapter =
    SYLLABUS.find((c) => c.id === activeChapterId) ?? SYLLABUS[0];
  const isMastered = masteredChapters.includes(activeChapter.id);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredChapters = normalizedQuery
    ? SYLLABUS.filter(
        (c) =>
          c.title.toLowerCase().includes(normalizedQuery) ||
          c.summary.toLowerCase().includes(normalizedQuery) ||
          c.topics.some((t) => t.toLowerCase().includes(normalizedQuery)) ||
          String(c.id) === normalizedQuery
      )
    : SYLLABUS;

  // Honest progress metrics from actual demonstrated exercises
  const exValues = Object.values(progress.exercises);
  const indepCount = exValues.filter((e) => e.outcome === 'independent').length;
  const visitedCount = progress.visitedChapters.length;

  const handleNavClick = (chapter: ChapterMeta) => {
    navigateToChapter(chapter.id);
    setSidebarOpen(false);
  };

  const handleViewClick = (target: 'dashboard' | 'mock-exam' | 'cheat-sheet') => {
    navigateToView(target);
    setSidebarOpen(false);
  };

  const viewTitle =
    view === 'dashboard'
      ? 'Personal Progress Dashboard'
      : view === 'mock-exam'
        ? 'UZH Written Mock Exam (135 min)'
        : view === 'cheat-sheet'
          ? 'Printable 4-Page A4 Cheat-Sheet Builder'
          : activeChapter.title;

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar no-print ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <button className="brand" onClick={() => handleViewClick('dashboard')}>
              <div className="brand-mark">DS</div>
              <div>
                <div className="brand-title">Data Science Tutor</div>
                <div className="brand-sub">UZH MSc · All 18 Chapters</div>
              </div>
            </button>
            <button
              className="menu-btn"
              aria-label="Close navigation"
              onClick={() => setSidebarOpen(false)}
            >
              <X size={16} />
            </button>
          </div>

          <div className="progress-box">
            <div className="progress-row">
              <span>Visited: {visitedCount}/18</span>
              <span>Solo Solved: {indepCount}</span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${Math.max(4, Math.round((visitedCount / 18) * 100))}%` }}
              />
            </div>
          </div>

          {/* Global Study Tools */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.35rem', marginTop: '0.6rem' }}>
            <button
              type="button"
              className={`nav-item ${view === 'dashboard' ? 'active' : ''}`}
              style={{ padding: '0.38rem 0.5rem', fontSize: '0.78rem' }}
              onClick={() => handleViewClick('dashboard')}
            >
              <BarChart3 size={14} />
              <span>Dashboard</span>
            </button>
            <button
              type="button"
              className={`nav-item ${view === 'mock-exam' ? 'active' : ''}`}
              style={{ padding: '0.38rem 0.5rem', fontSize: '0.78rem' }}
              onClick={() => handleViewClick('mock-exam')}
            >
              <ClipboardCheck size={14} />
              <span>Mock Exam</span>
            </button>
            <button
              type="button"
              className={`nav-item ${view === 'cheat-sheet' ? 'active' : ''}`}
              style={{ padding: '0.38rem 0.5rem', fontSize: '0.78rem' }}
              onClick={() => handleViewClick('cheat-sheet')}
            >
              <FileText size={14} />
              <span>A4 Sheets</span>
            </button>
            <button
              type="button"
              className="nav-item"
              style={{ padding: '0.38rem 0.5rem', fontSize: '0.78rem' }}
              onClick={() => {
                setSidebarOpen(false);
                openFormulaModal('formulas');
              }}
            >
              <Sparkles size={14} />
              <span>Formulas</span>
            </button>
          </div>
        </div>

        <div className="sidebar-search">
          <div className="search-input-wrap">
            <Search size={14} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Filter chapters..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Course Chapters">
          {COURSE_PARTS.map((part) => {
            const chaptersInPart = filteredChapters.filter((c) => c.part === part);
            if (chaptersInPart.length === 0) return null;
            return (
              <div key={part}>
                <div className="nav-part-label">{part}</div>
                {chaptersInPart.map((chapter) => {
                  const active = view === 'chapter' && chapter.id === activeChapterId;
                  const mastered = masteredChapters.includes(chapter.id);
                  const st = progress.chapterStatuses[chapter.id];
                  const dotClass =
                    mastered || st === 'independent'
                      ? 'mastered'
                      : st === 'needs_revision'
                        ? 'needs-rev'
                        : 'ready';
                  const dotTitle =
                    mastered || st === 'independent'
                      ? 'Solved independently / mastered'
                      : st === 'needs_revision'
                        ? 'Flagged: needs revision'
                        : st === 'theory'
                          ? 'Theory understood'
                          : st === 'assisted'
                            ? 'Solved with assistance'
                            : 'Ready to study';
                  return (
                    <button
                      key={chapter.id}
                      className={`nav-item ${active ? 'active' : ''}`}
                      onClick={() => handleNavClick(chapter)}
                      title={chapter.title}
                    >
                      <span className="nav-num">{String(chapter.id).padStart(2, '0')}</span>
                      <span className="nav-title">{chapter.title}</span>
                      <span
                        className={`nav-dot ${dotClass}`}
                        title={dotTitle}
                        style={dotClass === 'needs-rev' ? { background: 'var(--amber)' } : undefined}
                      />
                    </button>
                  );
                })}
              </div>
            );
          })}
          {filteredChapters.length === 0 && (
            <div style={{ padding: '1.2rem 0.6rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              No chapters match “{query}”.
            </div>
          )}
        </nav>
      </aside>

      <div className="main-area">
        <header className="topbar no-print">
          <div className="topbar-left">
            <button
              className="menu-btn"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={18} />
            </button>
            <div className="breadcrumb">
              <BookOpen size={14} />
              {view === 'chapter' ? (
                <>
                  <span>Ch. {activeChapter.id}</span>
                  <span>/</span>
                  <strong>{activeChapter.title}</strong>
                </>
              ) : (
                <strong>{viewTitle}</strong>
              )}
            </div>
          </div>

          {/* Global Study Mode Selector (always visible in chapter view!) */}
          {view === 'chapter' && (
            <div className="gn-btn-row" role="tablist" aria-label="Global Study Mode" style={{ gap: '0.25rem' }}>
              {([
                ['learn', 'LEARN'],
                ['revise', 'REVISE'],
                ['practise', 'PRACTISE'],
              ] as [StudyMode, string][]).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  className={`gn-link-btn ${mode === m ? 'active' : ''}`}
                  style={{ fontSize: '0.76rem', padding: '0.24rem 0.55rem', fontWeight: 700 }}
                  onClick={() => setMode(m)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          <div className="topbar-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => openFormulaModal('formulas')}
              title="Search any formula, symbol or concept (Ctrl/Cmd + K)"
            >
              <Search size={14} />
              <span>Formulas</span>
              <kbd style={{ fontSize: '0.68rem', opacity: 0.7, fontFamily: 'var(--font-mono)' }}>⌘K</kbd>
            </button>

            {view === 'chapter' && (
              <button
                className={`icon-btn ${isMastered ? 'primary' : ''}`}
                onClick={() => toggleMastered(activeChapter.id)}
                title="Bookmark chapter as mastered"
              >
                <CheckCircle2 size={15} />
                <span>{isMastered ? 'Mastered' : 'Master'}</span>
              </button>
            )}

            <button
              className="icon-btn"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            </button>
          </div>
        </header>

        <main className="content-container">{children}</main>
      </div>

      <FormulaFinderModal />
    </div>
  );
}
