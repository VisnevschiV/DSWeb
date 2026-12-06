import { useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  XCircle,
} from 'lucide-react';

export interface FlashcardItem {
  id: string;
  term: string;
  tag: string;
  answer: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export function FlashcardDeck({ cards }: { cards: FlashcardItem[] }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = cards[index];

  const go = (delta: number) => {
    setFlipped(false);
    setIndex((prev) => (prev + delta + cards.length) % cards.length);
  };

  return (
    <div>
      <div
        className="flashcard"
        onClick={() => setFlipped((f) => !f)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span className="flashcard-face-label">
            {flipped ? 'Answer · Click to flip back' : 'Prompt · Click to reveal'}
          </span>
          <span className="badge blue">{card.tag}</span>
        </div>

        <div className="flashcard-body">
          {flipped ? (
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.96rem' }}>
              {card.answer}
            </span>
          ) : (
            <strong>{card.term}</strong>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
          }}
        >
          <span>
            Card {index + 1} of {cards.length}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            <RotateCw size={13} /> Flip
          </span>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: '0.75rem',
        }}
      >
        <button className="icon-btn" onClick={() => go(-1)}>
          <ChevronLeft size={15} /> Previous
        </button>
        <button className="icon-btn" onClick={() => go(1)}>
          Next <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

export function QuizSection({ questions }: { questions: QuizQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const answeredCount = Object.keys(answers).length;
  const score = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '0.9rem',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          Score:{' '}
          <strong style={{ color: 'var(--text)' }}>
            {score} / {answeredCount}
          </strong>{' '}
          ({questions.length} questions total)
        </span>
        {answeredCount > 0 && (
          <button className="icon-btn" onClick={() => setAnswers({})}>
            Reset Quiz
          </button>
        )}
      </div>

      {questions.map((q, qi) => {
        const picked = answers[q.id];
        const hasAnswered = picked !== undefined;
        return (
          <div key={q.id} className="quiz-card">
            <div className="quiz-q">
              {qi + 1}. {q.question}
            </div>
            <div className="quiz-options">
              {q.options.map((opt, oi) => {
                let cls = '';
                if (hasAnswered) {
                  if (oi === q.correctIndex) cls = 'correct';
                  else if (oi === picked) cls = 'wrong';
                }
                return (
                  <button
                    key={oi}
                    className={`quiz-opt ${cls}`}
                    disabled={hasAnswered}
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [q.id]: oi }))
                    }
                  >
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        opacity: 0.7,
                      }}
                    >
                      {String.fromCharCode(65 + oi)}.
                    </span>
                    <span style={{ flex: 1 }}>{opt}</span>
                    {hasAnswered && oi === q.correctIndex && (
                      <CheckCircle2 size={16} color="var(--teal)" />
                    )}
                    {hasAnswered && oi === picked && oi !== q.correctIndex && (
                      <XCircle size={16} color="var(--coral)" />
                    )}
                  </button>
                );
              })}
            </div>
            {hasAnswered && (
              <div className="quiz-explain">
                <strong>Explanation:</strong> {q.explanation}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
