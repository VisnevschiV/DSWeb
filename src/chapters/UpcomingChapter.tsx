import { ArrowLeft, Clock, Layers } from 'lucide-react';
import type { ChapterMeta } from '../data/syllabus';

export function UpcomingChapter({
  chapter,
  onGoToChapter1,
}: {
  chapter: ChapterMeta;
  onGoToChapter1: () => void;
}) {
  return (
    <div>
      <header className="chapter-hero">
        <div className="chapter-kicker">
          <Clock size={14} />
          <span>
            {chapter.part} · Chapter {chapter.id} (Upcoming)
          </span>
        </div>
        <h1 className="chapter-title">{chapter.title}</h1>
        <p className="chapter-lead">{chapter.summary}</p>
      </header>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '0.85rem',
          }}
        >
          <Layers size={17} color="var(--accent)" />
          <h2 style={{ fontSize: '1.08rem' }}>Planned Exam Topics for Chapter {chapter.id}</h2>
        </div>

        <ul
          style={{
            margin: '0 0 1.2rem',
            paddingLeft: '1.2rem',
            color: 'var(--text-secondary)',
            display: 'grid',
            gap: '0.4rem',
          }}
        >
          {chapter.topics.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>

        <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
          This chapter slot is already wired into the navigation and GitHub Actions build.
          Add <code>src/chapters/Chapter{String(chapter.id).padStart(2, '0')}.tsx</code> whenever you&apos;re ready to study it.
        </p>

        <div style={{ marginTop: '1rem' }}>
          <button className="icon-btn primary" onClick={onGoToChapter1}>
            <ArrowLeft size={14} /> Back to Chapter 1
          </button>
        </div>
      </div>
    </div>
  );
}
