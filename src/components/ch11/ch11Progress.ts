import { useCallback, useEffect, useState } from 'react';

export type Ch11TopicStatus = 'not_started' | 'understood' | 'revisit';
export type Ch11ExerciseOutcome = 'solo' | 'hinted' | 'revealed' | 'dont_know' | 'wrong';

export interface Ch11ProgressState {
  topicStatus: Record<string, Ch11TopicStatus>;
  exerciseOutcome: Record<string, Ch11ExerciseOutcome>;
  lastSectionId: string;
}

const STORAGE_KEY = 'dsweb-ch11-progress-v1';

const DEFAULT_STATE: Ch11ProgressState = {
  topicStatus: {},
  exerciseOutcome: {},
  lastSectionId: 'ch11-intro',
};

export const CH11_SECTIONS = [
  { id: 'ch11-intro', short: '1. Why GD?', title: 'Why Gradient Descent?' },
  { id: 'ch11-calc', short: '2. Calculus', title: 'Calculus Refresher' },
  { id: 'ch11-gd', short: '3. GD 1D', title: 'Gradient Descent' },
  { id: 'ch11-ols', short: '4. Least Sq.', title: 'GD for Least Squares' },
  { id: 'ch11-lr', short: '5. Step Size', title: 'Learning Rate & Convergence' },
  { id: 'ch11-sgd', short: '6. SGD / Mini', title: 'Batch, SGD & Mini-Batch' },
  { id: 'ch11-sub', short: '7. Subgrad', title: 'Subgradient Descent' },
  { id: 'ch11-pgd', short: '8. Constrained', title: 'Constrained Convex Opt (PGD)' },
  { id: 'ch11-newton', short: '9. Newton', title: "Newton's Method" },
  { id: 'ch11-summary', short: '10. Summary', title: 'Summary, Formulas & Mock Test' },
] as const;

export function useCh11Progress() {
  const [state, setState] = useState<Ch11ProgressState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Ch11ProgressState>;
        return {
          topicStatus: parsed.topicStatus ?? {},
          exerciseOutcome: parsed.exerciseOutcome ?? {},
          lastSectionId: parsed.lastSectionId ?? 'ch11-intro',
        };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const setTopicStatus = useCallback((sectionId: string, status: Ch11TopicStatus) => {
    setState((prev) => ({
      ...prev,
      lastSectionId: sectionId,
      topicStatus: { ...prev.topicStatus, [sectionId]: status },
    }));
  }, []);

  const setExerciseOutcome = useCallback((exId: string, sectionId: string, outcome: Ch11ExerciseOutcome) => {
    setState((prev) => ({
      ...prev,
      lastSectionId: sectionId,
      exerciseOutcome: { ...prev.exerciseOutcome, [exId]: outcome },
    }));
  }, []);

  const markSectionVisited = useCallback((sectionId: string) => {
    setState((prev) => ({ ...prev, lastSectionId: sectionId }));
  }, []);

  const resetProgress = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  return {
    state,
    setTopicStatus,
    setExerciseOutcome,
    markSectionVisited,
    resetProgress,
  };
}
