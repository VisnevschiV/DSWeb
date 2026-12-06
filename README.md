# Data Science Exam Prep (`DSWeb`)

Clean, interactive study website for **Foundations of Data Science** exam preparation, built with Vite, React, TypeScript, and KaTeX, and deployed automatically via **GitHub Actions** to **GitHub Pages**.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## GitHub Pages Deployment

The workflow at `.github/workflows/deploy.yml` automatically type-checks, builds `dist/`, and deploys on every push to `main` (and supports manual runs via `workflow_dispatch`).

**One-time GitHub setup:**
1. Push to `main`.
2. Open your repository on GitHub → **Settings** → **Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.

## Adding Future Chapters (Chapters 2–18)

1. Create `src/chapters/ChapterXX.tsx` using reusable components from `src/components/` (`MathFormula`, `FlashcardDeck`, `QuizSection`).
2. Mark the chapter's `status: 'ready'` in `src/data/syllabus.ts`.
3. Wire it in `src/App.tsx`.
