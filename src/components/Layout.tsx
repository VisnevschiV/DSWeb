import { useState, type ReactNode } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { COURSE_PARTS, SYLLABUS, type ChapterMeta } from '../data/syllabus';

interface LayoutProps {
  activeChapterId: number;
  onSelectChapter: (id: number) => void;
  masteredChapters: number[];
  onToggleMastered: (id: number) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  children: ReactNode;
}

export function Layout({
  activeChapterId,
  onSelectChapter,
  masteredChapters,
  onToggleMastered,
  theme,
  onToggleTheme,
  children,
}: LayoutProps) {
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

  const readyCount = SYLLABUS.filter((c) => c.status === 'ready').length;
  const progressPct = Math.round(
    (masteredChapters.length / SYLLABUS.length) * 100
  );

  const handleNavClick = (chapter: ChapterMeta) => {
    onSelectChapter(chapter.id);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
            }}
          >
            <button
              className="brand"
              onClick={() => handleNavClick(SYLLABUS[0])}
            >
              <div className="brand-mark">DS</div>
              <div>
                <div className="brand-title">Data Science Prep</div>
                <div className="brand-sub">Foundations · 18 Chapters</div>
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
              <span>Exam Mastery</span>
              <span>
                {masteredChapters.length}/{SYLLABUS.length} ch ({progressPct}%)
              </span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${Math.max(progressPct, readyCount > 0 ? 4 : 0)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="sidebar-search">
          <div className="search-input-wrap">
            <Search size={14} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Filter chapters or topics..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Course Chapters">
          {COURSE_PARTS.map((part) => {
            const chaptersInPart = filteredChapters.filter(
              (c) => c.part === part
            );
            if (chaptersInPart.length === 0) return null;
            return (
              <div key={part}>
                <div className="nav-part-label">{part}</div>
                {chaptersInPart.map((chapter) => {
                  const active = chapter.id === activeChapterId;
                  const mastered = masteredChapters.includes(chapter.id);
                  return (
                    <button
                      key={chapter.id}
                      className={`nav-item ${active ? 'active' : ''} ${
                        chapter.status === 'upcoming' ? 'upcoming' : ''
                      }`}
                      onClick={() => handleNavClick(chapter)}
                      title={chapter.title}
                    >
                      <span className="nav-num">
                        {String(chapter.id).padStart(2, '0')}
                      </span>
                      <span className="nav-title">{chapter.title}</span>
                      {mastered ? (
                        <span
                          className="nav-dot mastered"
                          title="Marked mastered"
                        />
                      ) : chapter.status === 'ready' ? (
                        <span className="nav-dot ready" title="Study guide ready" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            );
          })}
          {filteredChapters.length === 0 && (
            <div
              style={{
                padding: '1.2rem 0.6rem',
                fontSize: '0.82rem',
                color: 'var(--text-muted)',
              }}
            >
              No chapters match “{query}”.
            </div>
          )}
        </nav>
      </aside>

      <div className="main-area">
        <header className="topbar">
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
              <span>Chapter {activeChapter.id}</span>
              <span>/</span>
              <strong>{activeChapter.title}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            {activeChapter.status === 'ready' && (
              <button
                className={`icon-btn ${isMastered ? 'primary' : ''}`}
                onClick={() => onToggleMastered(activeChapter.id)}
                title="Track chapter readiness for your exam"
              >
                <CheckCircle2 size={15} />
                <span>{isMastered ? 'Mastered' : 'Mark Mastered'}</span>
              </button>
            )}
            <button
              className="icon-btn"
              onClick={onToggleTheme}
              aria-label="Toggle color theme"
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>
          </div>
        </header>

        <main className="content-container">{children}</main>
      </div>
    </div>
  );
}
