import { useEffect, useState } from 'react';
import { Chapter01 } from './chapters/Chapter01';
import { Chapter02 } from './chapters/Chapter02';
import { Chapter03 } from './chapters/Chapter03';
import { Chapter04 } from './chapters/Chapter04';
import { Chapter05 } from './chapters/Chapter05';
import { Chapter06 } from './chapters/Chapter06';
import { Chapter07 } from './chapters/Chapter07';
import { Chapter08 } from './chapters/Chapter08';
import { Chapter09 } from './chapters/Chapter09';
import { Chapter10 } from './chapters/Chapter10';
import { UpcomingChapter } from './chapters/UpcomingChapter';
import { Layout } from './components/Layout';
import { SYLLABUS } from './data/syllabus';

function readHashChapter(): number | null {
  const match = window.location.hash.match(/chapter\/(\d+)/);
  if (match) {
    const id = Number(match[1]);
    if (SYLLABUS.some((c) => c.id === id)) return id;
  }
  return null;
}

export function App() {
  const [activeChapterId, setActiveChapterId] = useState<number>(
    () => readHashChapter() ?? 1
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('dsweb-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  const [masteredChapters, setMasteredChapters] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem('dsweb-mastered');
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('dsweb-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('dsweb-mastered', JSON.stringify(masteredChapters));
  }, [masteredChapters]);

  useEffect(() => {
    const onHashChange = () => {
      const id = readHashChapter();
      if (id !== null) setActiveChapterId(id);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const selectChapter = (id: number) => {
    setActiveChapterId(id);
    window.location.hash = `#/chapter/${id}`;
  };

  const toggleMastered = (id: number) => {
    setMasteredChapters((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const activeChapter =
    SYLLABUS.find((c) => c.id === activeChapterId) ?? SYLLABUS[0];

  return (
    <Layout
      activeChapterId={activeChapter.id}
      onSelectChapter={selectChapter}
      masteredChapters={masteredChapters}
      onToggleMastered={toggleMastered}
      theme={theme}
      onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
    >
      {activeChapter.id === 1 ? (
        <Chapter01 />
      ) : activeChapter.id === 2 ? (
        <Chapter02 />
      ) : activeChapter.id === 3 ? (
        <Chapter03 />
      ) : activeChapter.id === 4 ? (
        <Chapter04 />
      ) : activeChapter.id === 5 ? (
        <Chapter05 />
      ) : activeChapter.id === 6 ? (
        <Chapter06 />
      ) : activeChapter.id === 7 ? (
        <Chapter07 />
      ) : activeChapter.id === 8 ? (
        <Chapter08 />
      ) : activeChapter.id === 9 ? (
        <Chapter09 />
      ) : activeChapter.id === 10 ? (
        <Chapter10 />
      ) : (
        <UpcomingChapter
          chapter={activeChapter}
          onGoToChapter1={() => selectChapter(1)}
        />
      )}
    </Layout>
  );
}
export default App;
