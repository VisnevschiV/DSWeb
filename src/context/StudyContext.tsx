import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { SYLLABUS } from '../data/syllabus';

export type StudyMode = 'learn' | 'revise' | 'practise';
export type AppView = 'chapter' | 'dashboard' | 'mock-exam' | 'cheat-sheet';

export type TopicStatus =
  | 'not_visited'
  | 'visited'
  | 'theory'
  | 'assisted'
  | 'independent'
  | 'needs_revision';

export type ExerciseOutcome = 'independent' | 'assisted' | 'revealed' | 'failed';

export interface ExerciseRecord {
  id: string;
  chapterId: number;
  title: string;
  outcome: ExerciseOutcome;
  maxHintLevel: number; // 0..5
  attempts: number;
  updatedAt: number;
}

export interface LastPosition {
  view: AppView;
  chapterId: number;
  mode: StudyMode;
  updatedAt: number;
}

export interface ProgressStore {
  visitedChapters: number[];
  chapterStatuses: Record<number, TopicStatus>;
  exercises: Record<string, ExerciseRecord>;
  lastPosition: LastPosition;
}

export interface CheatSheetConfig {
  selectedIds: string[];
  orderIds: string[];
  personalNotes: string;
  density: 'standard' | 'compact' | 'dense';
}

const PROGRESS_KEY = 'dsweb-progress-v2';
const MODE_KEY = 'dsweb-mode';
const CHEATSHEET_KEY = 'dsweb-cheatsheet-v1';

const DEFAULT_PROGRESS: ProgressStore = {
  visitedChapters: [1],
  chapterStatuses: { 1: 'visited' },
  exercises: {},
  lastPosition: { view: 'chapter', chapterId: 1, mode: 'learn', updatedAt: Date.now() },
};

const DEFAULT_CHEAT_IDS = [
  'normal-eq',
  'mse-variants',
  'l2-vs-cosine',
  'matrix-2x2-inv',
  'eigen-pd',
  'rbf-kernel',
  'ridge-closed',
  'lasso-obj',
  'mle-principle',
  'gaussian-mle',
  'laplace-mle',
  'rayleigh-mle',
  'l1-vs-linf-lp',
  'convex-hessian',
  'gd-update',
  'newton-method',
  'bayes-nb',
  'logistic-sigmoid',
  'roc-f1',
  'svm-margin',
  'backprop-chain',
  'kmeans-obj',
  'pca-svd',
];

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

interface StudyContextValue {
  mode: StudyMode;
  setMode: (m: StudyMode) => void;
  view: AppView;
  activeChapterId: number;
  navigateToChapter: (id: number, targetMode?: StudyMode) => void;
  navigateToView: (v: AppView) => void;
  formulaModalOpen: boolean;
  formulaModalTab: 'formulas' | 'glossary' | 'refresher';
  openFormulaModal: (tab?: 'formulas' | 'glossary' | 'refresher') => void;
  closeFormulaModal: () => void;
  progress: ProgressStore;
  setChapterStatus: (chapterId: number, status: TopicStatus) => void;
  recordExercise: (
    id: string,
    chapterId: number,
    title: string,
    outcome: ExerciseOutcome,
    maxHintLevel: number
  ) => void;
  resetAllProgress: () => void;
  masteredChapters: number[];
  toggleMastered: (id: number) => void;
  cheatSheet: CheatSheetConfig;
  toggleCheatItem: (id: string) => void;
  moveCheatItem: (id: string, dir: -1 | 1) => void;
  setCheatNotes: (notes: string) => void;
  setCheatDensity: (d: CheatSheetConfig['density']) => void;
  resetCheatSheet: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const StudyContext = createContext<StudyContextValue | null>(null);

function parseHash(): { view: AppView; chapterId: number | null } {
  const h = window.location.hash;
  if (h.startsWith('#/dashboard')) return { view: 'dashboard', chapterId: null };
  if (h.startsWith('#/mock-exam')) return { view: 'mock-exam', chapterId: null };
  if (h.startsWith('#/cheat-sheet')) return { view: 'cheat-sheet', chapterId: null };
  const match = h.match(/chapter\/(\d+)/);
  if (match) {
    const id = Number(match[1]);
    if (SYLLABUS.some((c) => c.id === id)) return { view: 'chapter', chapterId: id };
  }
  return { view: 'chapter', chapterId: null };
}

export function StudyProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('dsweb-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [masteredChapters, setMasteredChapters] = useState<number[]>(() =>
    safeReadJson<number[]>('dsweb-mastered', [])
  );

  const [progress, setProgress] = useState<ProgressStore>(() => {
    const stored = safeReadJson<ProgressStore>(PROGRESS_KEY, DEFAULT_PROGRESS);
    return {
      visitedChapters: stored.visitedChapters ?? [1],
      chapterStatuses: stored.chapterStatuses ?? { 1: 'visited' },
      exercises: stored.exercises ?? {},
      lastPosition: stored.lastPosition ?? DEFAULT_PROGRESS.lastPosition,
    };
  });

  const [mode, setModeState] = useState<StudyMode>(() => {
    const saved = localStorage.getItem(MODE_KEY);
    if (saved === 'learn' || saved === 'revise' || saved === 'practise') return saved;
    return 'learn';
  });

  const initialRoute = parseHash();
  const [view, setView] = useState<AppView>(initialRoute.view);
  const [activeChapterId, setActiveChapterId] = useState<number>(
    () => initialRoute.chapterId ?? progress.lastPosition?.chapterId ?? 1
  );

  const [formulaModalOpen, setFormulaModalOpen] = useState(false);
  const [formulaModalTab, setFormulaModalTab] = useState<'formulas' | 'glossary' | 'refresher'>('formulas');

  const [cheatSheet, setCheatSheet] = useState<CheatSheetConfig>(() =>
    safeReadJson<CheatSheetConfig>(CHEATSHEET_KEY, {
      selectedIds: DEFAULT_CHEAT_IDS,
      orderIds: DEFAULT_CHEAT_IDS,
      personalNotes:
        'Exam reminders: No calculator — keep exact fractions! Always check column of 1s for bias w₀. Gaussian σ²_ML divides by N (not N−1). L∞ LP uses ONE shared ζ; L1 LP uses N separate ζᵢ.',
      density: 'compact',
    })
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('dsweb-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('dsweb-mastered', JSON.stringify(masteredChapters));
  }, [masteredChapters]);

  useEffect(() => {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    localStorage.setItem(MODE_KEY, mode);
  }, [mode]);

  useEffect(() => {
    localStorage.setItem(CHEATSHEET_KEY, JSON.stringify(cheatSheet));
  }, [cheatSheet]);

  // Listen to hash changes (browser back/forward + direct URLs)
  useEffect(() => {
    const onHash = () => {
      const parsed = parseHash();
      setView(parsed.view);
      if (parsed.chapterId !== null) setActiveChapterId(parsed.chapterId);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Global Ctrl/Cmd + K shortcut for Formula Finder
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setFormulaModalOpen((open) => !open);
      } else if (e.key === 'Escape' && formulaModalOpen) {
        setFormulaModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [formulaModalOpen]);

  const markVisited = useCallback((chapterId: number, currentMode: StudyMode, currentView: AppView) => {
    setProgress((prev) => {
      const visited = prev.visitedChapters.includes(chapterId)
        ? prev.visitedChapters
        : [...prev.visitedChapters, chapterId];
      const existing = prev.chapterStatuses[chapterId];
      const nextStatus = existing && existing !== 'not_visited' ? existing : 'visited';
      return {
        ...prev,
        visitedChapters: visited,
        chapterStatuses: { ...prev.chapterStatuses, [chapterId]: nextStatus },
        lastPosition: {
          view: currentView,
          chapterId,
          mode: currentMode,
          updatedAt: Date.now(),
        },
      };
    });
  }, []);

  const setMode = useCallback(
    (m: StudyMode) => {
      setModeState(m);
      setProgress((prev) => ({
        ...prev,
        lastPosition: {
          ...prev.lastPosition,
          mode: m,
          updatedAt: Date.now(),
        },
      }));
    },
    []
  );

  const navigateToChapter = useCallback(
    (id: number, targetMode?: StudyMode) => {
      const nextMode = targetMode ?? mode;
      if (targetMode) setModeState(targetMode);
      setView('chapter');
      setActiveChapterId(id);
      window.location.hash = `#/chapter/${id}`;
      markVisited(id, nextMode, 'chapter');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [mode, markVisited]
  );

  const navigateToView = useCallback((v: AppView) => {
    setView(v);
    if (v === 'dashboard') window.location.hash = '#/dashboard';
    else if (v === 'mock-exam') window.location.hash = '#/mock-exam';
    else if (v === 'cheat-sheet') window.location.hash = '#/cheat-sheet';
    else window.location.hash = `#/chapter/${activeChapterId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeChapterId]);

  const setChapterStatus = useCallback((chapterId: number, status: TopicStatus) => {
    setProgress((prev) => ({
      ...prev,
      visitedChapters: prev.visitedChapters.includes(chapterId)
        ? prev.visitedChapters
        : [...prev.visitedChapters, chapterId],
      chapterStatuses: { ...prev.chapterStatuses, [chapterId]: status },
    }));
  }, []);

  const recordExercise = useCallback(
    (id: string, chapterId: number, title: string, outcome: ExerciseOutcome, maxHintLevel: number) => {
      setProgress((prev) => {
        const existing = prev.exercises[id];
        const attempts = (existing?.attempts ?? 0) + 1;
        // Never downgrade independent unless failed on retry; never mark independent if revealed (level 5)
        const safeOutcome: ExerciseOutcome =
          maxHintLevel >= 5 && outcome === 'independent' ? 'revealed' : outcome;
        const nextEx: Record<string, ExerciseRecord> = {
          ...prev.exercises,
          [id]: {
            id,
            chapterId,
            title,
            outcome: safeOutcome,
            maxHintLevel,
            attempts,
            updatedAt: Date.now(),
          },
        };
        // Update chapter status based on actual demonstrated performance
        const chExs = Object.values(nextEx).filter((e) => e.chapterId === chapterId);
        const anyIndep = chExs.some((e) => e.outcome === 'independent');
        const anyAssisted = chExs.some((e) => e.outcome === 'assisted' || e.outcome === 'revealed');
        const prevStatus = prev.chapterStatuses[chapterId];
        let nextChStatus: TopicStatus = prevStatus ?? 'visited';
        if (prevStatus !== 'needs_revision') {
          if (anyIndep) nextChStatus = 'independent';
          else if (anyAssisted) nextChStatus = 'assisted';
        }
        return {
          ...prev,
          exercises: nextEx,
          chapterStatuses: { ...prev.chapterStatuses, [chapterId]: nextChStatus },
        };
      });
    },
    []
  );

  const toggleMastered = useCallback((id: number) => {
    setMasteredChapters((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  const resetAllProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    setMasteredChapters([]);
  }, []);

  const openFormulaModal = useCallback((tab: 'formulas' | 'glossary' | 'refresher' = 'formulas') => {
    setFormulaModalTab(tab);
    setFormulaModalOpen(true);
  }, []);

  const closeFormulaModal = useCallback(() => setFormulaModalOpen(false), []);

  const toggleCheatItem = useCallback((id: string) => {
    setCheatSheet((prev) => {
      const exists = prev.selectedIds.includes(id);
      const selectedIds = exists
        ? prev.selectedIds.filter((x) => x !== id)
        : [...prev.selectedIds, id];
      const orderIds = prev.orderIds.includes(id) ? prev.orderIds : [...prev.orderIds, id];
      return { ...prev, selectedIds, orderIds };
    });
  }, []);

  const moveCheatItem = useCallback((id: string, dir: -1 | 1) => {
    setCheatSheet((prev) => {
      const list = prev.orderIds.filter((x) => prev.selectedIds.includes(x));
      const idx = list.indexOf(id);
      const swap = idx + dir;
      if (idx < 0 || swap < 0 || swap >= list.length) return prev;
      const next = [...list];
      [next[idx], next[swap]] = [next[swap], next[idx]];
      // Append any unselected items at the end to preserve stability
      const rest = prev.orderIds.filter((x) => !prev.selectedIds.includes(x));
      return { ...prev, orderIds: [...next, ...rest] };
    });
  }, []);

  const setCheatNotes = useCallback((personalNotes: string) => {
    setCheatSheet((prev) => ({ ...prev, personalNotes }));
  }, []);

  const setCheatDensity = useCallback((density: CheatSheetConfig['density']) => {
    setCheatSheet((prev) => ({ ...prev, density }));
  }, []);

  const resetCheatSheet = useCallback(() => {
    setCheatSheet({
      selectedIds: DEFAULT_CHEAT_IDS,
      orderIds: DEFAULT_CHEAT_IDS,
      personalNotes:
        'Exam reminders: No calculator — keep exact fractions! Always check column of 1s for bias w₀. Gaussian σ²_ML divides by N (not N−1). L∞ LP uses ONE shared ζ; L1 LP uses N separate ζᵢ.',
      density: 'compact',
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  }, []);

  const value = useMemo<StudyContextValue>(
    () => ({
      mode,
      setMode,
      view,
      activeChapterId,
      navigateToChapter,
      navigateToView,
      formulaModalOpen,
      formulaModalTab,
      openFormulaModal,
      closeFormulaModal,
      progress,
      setChapterStatus,
      recordExercise,
      resetAllProgress,
      masteredChapters,
      toggleMastered,
      cheatSheet,
      toggleCheatItem,
      moveCheatItem,
      setCheatNotes,
      setCheatDensity,
      resetCheatSheet,
      theme,
      toggleTheme,
    }),
    [
      mode,
      setMode,
      view,
      activeChapterId,
      navigateToChapter,
      navigateToView,
      formulaModalOpen,
      formulaModalTab,
      openFormulaModal,
      closeFormulaModal,
      progress,
      setChapterStatus,
      recordExercise,
      resetAllProgress,
      masteredChapters,
      toggleMastered,
      cheatSheet,
      toggleCheatItem,
      moveCheatItem,
      setCheatNotes,
      setCheatDensity,
      resetCheatSheet,
      theme,
      toggleTheme,
    ]
  );

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used inside StudyProvider');
  return ctx;
}
