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
import { Chapter11 } from './chapters/Chapter11';
import { Chapter12 } from './chapters/Chapter12';
import { Chapter13 } from './chapters/Chapter13';
import { Chapter14 } from './chapters/Chapter14';
import { Chapter15 } from './chapters/Chapter15';
import { Chapter16 } from './chapters/Chapter16';
import { Chapter17 } from './chapters/Chapter17';
import { Chapter18 } from './chapters/Chapter18';
import { CheatSheetBuilder } from './components/CheatSheetBuilder';
import { Layout } from './components/Layout';
import { MockExamView } from './components/MockExamView';
import { ChapterFrame } from './components/PedagogyPrimitives';
import { ProgressDashboard } from './components/ProgressDashboard';
import { StudyProvider, useStudy } from './context/StudyContext';

function renderChapterBody(id: number) {
  switch (id) {
    case 1: return <Chapter01 />;
    case 2: return <Chapter02 />;
    case 3: return <Chapter03 />;
    case 4: return <Chapter04 />;
    case 5: return <Chapter05 />;
    case 6: return <Chapter06 />;
    case 7: return <Chapter07 />;
    case 8: return <Chapter08 />;
    case 9: return <Chapter09 />;
    case 10: return <Chapter10 />;
    case 11: return <Chapter11 />;
    case 12: return <Chapter12 />;
    case 13: return <Chapter13 />;
    case 14: return <Chapter14 />;
    case 15: return <Chapter15 />;
    case 16: return <Chapter16 />;
    case 17: return <Chapter17 />;
    case 18: return <Chapter18 />;
    default: return <Chapter01 />;
  }
}

function AppContent() {
  const { view, activeChapterId } = useStudy();

  return (
    <Layout>
      {view === 'dashboard' ? (
        <ProgressDashboard />
      ) : view === 'mock-exam' ? (
        <MockExamView />
      ) : view === 'cheat-sheet' ? (
        <CheatSheetBuilder />
      ) : (
        <ChapterFrame
          chapterId={activeChapterId}
          suppressInnerOnPractise={activeChapterId !== 9}
          suppressInnerOnRevise={activeChapterId === 9}
        >
          {renderChapterBody(activeChapterId)}
        </ChapterFrame>
      )}
    </Layout>
  );
}

export function App() {
  return (
    <StudyProvider>
      <AppContent />
    </StudyProvider>
  );
}

export default App;
