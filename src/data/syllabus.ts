export interface ChapterMeta {
  id: number;
  title: string;
  part: string;
  status: 'ready' | 'upcoming';
  summary: string;
  topics: string[];
}

export const COURSE_PARTS = [
  'Part I · Foundations',
  'Part II · Regression & Generalisation',
  'Part III · Probability & Optimisation',
  'Part IV · Classification',
  'Part V · Deep & Unsupervised Learning',
] as const;

export const SYLLABUS: ChapterMeta[] = [
  {
    id: 1,
    title: 'Introduction & ML Landscape',
    part: 'Part I · Foundations',
    status: 'ready',
    summary:
      'Visual guide to regression types, ML paradigms, Breiman’s Two Cultures, Common Task Framework, and Rosenblatt’s Perceptron with convergence bound.',
    topics: [
      'Regression Types Visual Guide',
      'Two Cultures & Common Task Framework',
      'Learning = Representation + Evaluation + Optimisation',
      'Supervised, Unsupervised & Further Paradigms',
      'Perceptron Algorithm & Convergence Theorem',
    ],
  },
  {
    id: 2,
    title: 'Mathematics for Machine Learning',
    part: 'Part I · Foundations',
    status: 'ready',
    summary: 'Linear algebra, norms, eigenvalues, PSD matrices, multivariate calculus, Lagrange multipliers, and probability theory.',
    topics: ['Vectors, Norms & Inner Products', 'Eigenvectors & PSD Matrices', 'Matrix Calculus & Lagrange Multipliers', 'Distributions, Expectation & Covariance'],
  },
  {
    id: 3,
    title: 'Linear Regression',
    part: 'Part II · Regression & Generalisation',
    status: 'ready',
    summary: 'Supervised setup, categorical encoding & rank trap, 1D/multi-D closed-form least squares, hat matrix, outliers & Huber loss, plus Perceptron gates & k-NN.',
    topics: ['Linear Model & One-Hot Rank Trap', '1D & Multi-D Least Squares', 'Hat Matrix & Invertibility', 'Outliers & Huber Loss (Ex. 2.6)'],
  },
  {
    id: 4,
    title: 'Basis Expansion & Kernels',
    part: 'Part II · Regression & Generalisation',
    status: 'ready',
    summary: 'Polynomial basis expansion, O(D^p) feature explosion, kernel trick, polynomial & RBF kernels, and choosing centres & width γ.',
    topics: ['Polynomial Basis Expansion', 'Kernel Trick & Polynomial Kernel', 'RBF Kernel & Infinite Space', 'Choosing Centres & Width γ'],
  },
  {
    id: 5,
    title: 'Learning Curves, Over- & Underfitting',
    part: 'Part II · Regression & Generalisation',
    status: 'ready',
    summary: 'Bias–variance tradeoff, generalisation & No Free Lunch, diagnosing models with learning curves, fitting noise, and combating high variance.',
    topics: ['Generalisation & Bias–Variance', 'Repeated Samples & Ensembles', 'Diagnosing Learning Curves', 'Fitting Noise & Combating Variance'],
  },
  {
    id: 6,
    title: 'Regularisation (Ridge & LASSO)',
    part: 'Part II · Regression & Generalisation',
    status: 'ready',
    summary: 'L2-penalised Ridge regression, intercept & standardisation, closed-form solution, L1-penalised LASSO sparsity, and geometric comparison.',
    topics: ['Ridge Regression (ℓ₂) & Closed Form', 'Intercept, Scaling & Standardisation', 'LASSO (ℓ₁) & Sparse Geometry', 'Ridge vs LASSO Paths & Noise Rescue'],
  },
  {
    id: 7,
    title: 'Validation',
    part: 'Part II · Regression & Generalisation',
    status: 'ready',
    summary: 'Choosing hyperparameters via train/validation splits, U-shaped validation curves, K-fold cross-validation & LOOCV, and grid search.',
    topics: ['Choosing Hyperparameters', 'Validation Split & U-Curve', 'K-Fold Cross-Validation & LOOCV', 'Grid Search'],
  },
  {
    id: 8,
    title: 'Feature Selection',
    part: 'Part II · Regression & Generalisation',
    status: 'ready',
    summary: 'Wrapper, Filter, and Embedded feature selection: Forward Stepwise Selection (O(n²)), Mutual Information I(X,Y), and Pearson correlation vs. independence.',
    topics: ['Wrappers, Filters & Embedded', 'Forward Stepwise Selection', 'Mutual Information I(X, Y)', 'Covariance vs. Correlation'],
  },
  {
    id: 9,
    title: 'Maximum Likelihood',
    part: 'Part III · Probability & Optimisation',
    status: 'ready',
    summary: 'Intuitive MLE from (4, 5, 7) to regression: likelihood vs density, logs, Gaussian vs Laplace, 12-step exam procedure, Revision Sheet 1 & 2 walkthroughs, A4 cheat sheet, and 15-question progressive trainer.',
    topics: ['Likelihood vs Density & Logs', 'Gaussian vs Laplace & L1/L2', '12-Step Universal MLE Procedure', 'Discrete & Continuous Exam Walkthroughs'],
  },
  {
    id: 10,
    title: 'Convex Optimisation',
    part: 'Part III · Probability & Optimisation',
    status: 'ready',
    summary: 'Convex sets & functions (with lecture proofs), local = global theorem, LP / QCQP / SDP classes, and transforming absolute loss into a Linear Program.',
    topics: ['Convex Sets & Proofs', 'Convex Functions & Norms', 'Local = Global Theorem', 'LP / QP & Absolute Loss → LP'],
  },
  {
    id: 11,
    title: 'Gradient Descent Optimisation',
    part: 'Part III · Probability & Optimisation',
    status: 'ready',
    summary: 'Gradients ⊥ contours, Hessians, batch vs stochastic gradient descent, sub-gradient descent, projected GD, and Newton’s second-order method.',
    topics: ['Gradients & Hessian Matrix', 'Batch vs Stochastic GD', 'Step Size & Convergence', 'Sub-Gradient, PGD & Newton’s Method'],
  },
  {
    id: 12,
    title: 'Generative Models for Classification',
    part: 'Part IV · Classification',
    status: 'ready',
    summary: 'Generative vs discriminative classifiers, Naïve Bayes + Laplace smoothing, Gaussian Discriminant Analysis, QDA, and LDA.',
    topics: ['Generative vs Discriminative', 'Naïve Bayes & Laplace Smoothing', 'QDA & Quadratic Boundaries', 'LDA, Softmax & Sigmoid'],
  },
  {
    id: 13,
    title: 'Logistic Regression',
    part: 'Part IV · Classification',
    status: 'ready',
    summary: 'Binary and multi-class logistic models, sigmoid & log-odds contours, cross-entropy loss, Newton’s method (IRLS), and Softmax.',
    topics: ['Binary Classification & Contours', 'Entropy & Cross-Entropy', 'IRLS / Newton Method', 'Multi-Class Softmax'],
  },
  {
    id: 14,
    title: 'Multi-class & Performance Metrics',
    part: 'Part IV · Classification',
    status: 'ready',
    summary: 'Confusion matrices, precision, recall, F1, ROC curves & AUC, Precision-Recall curves, and multi-class OvR/OvO evaluation.',
    topics: ['Multi-class OvR & OvO', 'Confusion Matrix, Prec, Rec & F1', 'ROC Curves & AUC', 'Precision–Recall Curves'],
  },
  {
    id: 15,
    title: 'Support Vector Machines',
    part: 'Part IV · Classification',
    status: 'ready',
    summary: 'Maximum margin geometry (RS2 Ex. 5), support vectors, slack variables, hinge loss, KKT conditions, dual SVM, and Mercer kernels.',
    topics: ['Maximum Margin & Support Vectors', 'Hinge vs Logistic Loss', 'Primal & Dual Formulations', 'Mercer Kernels'],
  },
  {
    id: 16,
    title: 'Neural Networks & CNNs',
    part: 'Part V · Deep & Unsupervised Learning',
    status: 'ready',
    summary: 'MLPs, forward & backpropagation numeric trace, vanishing gradients & ReLU, regularisation (dropout, early stopping), and 2D CNN filters.',
    topics: ['Feedforward Networks & MLPs', 'Backpropagation Chain Rule', 'Saturation, ReLU & Dropout', '2D CNN Convolution Filters'],
  },
  {
    id: 17,
    title: 'Clustering',
    part: 'Part V · Deep & Unsupervised Learning',
    status: 'ready',
    summary: 'k-Means and Lloyd’s algorithm (initialisation sensitivity), k-Means vs k-NN, hierarchical linkage, dissimilarity & SVD, and spectral clustering.',
    topics: ['k-Means & Lloyd’s Algorithm', 'k-Means vs k-NN', 'Hierarchical Linkage', 'Spectral Clustering & SVD'],
  },
  {
    id: 18,
    title: 'Principal Component Analysis',
    part: 'Part V · Deep & Unsupervised Learning',
    status: 'ready',
    summary: 'Centring data, equivalence of max variance & min reconstruction error, eigenvectors & SVD computation, explained variance, and Eigenfaces/LSA.',
    topics: ['Max Variance = Min Recon Error', 'Eigenvectors & SVD', 'Choosing k & Explained Variance', 'Eigenfaces & LSA'],
  },
];
