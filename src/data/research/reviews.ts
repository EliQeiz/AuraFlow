interface ResearchReview {
  scope: string;
  measures: { label: string; value: string; detail: string }[];
  question: string;
  baseline: string;
  challenger: string;
  comparison: { label: string; baseline: string; challenger: string }[];
  takeaway: string;
}

export const researchReviews: Record<string, ResearchReview> = {
  "energy-demand": {
    scope: "Frozen day-ahead assessment · 176 days and 4,224 hourly slots",
    measures: [
      {
        label: "Forecast MAE",
        value: "7.353 MW",
        detail: "Previous-day reference was 8.920 MW",
      },
      {
        label: "Full-day coverage",
        value: "54.0%",
        detail: "95 of 176 days against an 80% target",
      },
      {
        label: "High-load peak MAE",
        value: "18.643 MW",
        detail: "Reference was 14.440 MW on 13 high-load days",
      },
    ],
    question: "Does a rolling correction produce a better 24-hour interval?",
    baseline: "Fixed 60-day sample",
    challenger: "Rolling 60-day window",
    comparison: [
      { label: "Full days covered (of 113)", baseline: "92", challenger: "90" },
      {
        label: "Mean interval width",
        baseline: "32.75 MW",
        challenger: "31.45 MW",
      },
      {
        label: "Mean interval score (lower is better)",
        baseline: "35.22 MW",
        challenger: "34.32 MW",
      },
    ],
    takeaway:
      "Across 113 issues in the calibration block, the rolling window narrowed intervals but covered two fewer complete days. Each correction used only completed days. The frozen assessment still uses the released band.",
  },
  "mobile-money-fraud": {
    scope: "Frozen PaySim assessment · 1,248,736 synthetic transactions",
    measures: [
      {
        label: "Precision",
        value: "94.17%",
        detail: "759 of 806 alerts were fraud-labelled",
      },
      {
        label: "Recall",
        value: "17.86%",
        detail: "759 of 4,250 fraud labels detected",
      },
      {
        label: "Transfer recall",
        value: "0.61%",
        detail: "13 of 2,125 fraud-labelled transfers",
      },
    ],
    question: "Does reserving a review slot help catch more transfer fraud?",
    baseline: "Score-ranked queue",
    challenger: "One slot reserved for transfers",
    comparison: [
      { label: "Investigation slots", baseline: "324", challenger: "324" },
      { label: "Fraud labels found", baseline: "253", challenger: "217" },
      {
        label: "Transfer fraud labels found",
        baseline: "33",
        challenger: "86",
      },
    ],
    takeaway:
      "A close-of-hour replay across three development folds found 53 more transfer cases and 36 fewer fraud cases overall. The released transaction-time policy remains in place.",
  },
  "evidence-desk": {
    scope:
      "Frozen paper-scoped assessment · 1,247 text-mappable retrieval questions; 128 generation requests",
    measures: [
      {
        label: "Parent recall@5",
        value: "60.84%",
        detail: "Compared with 45.68% for BM25",
      },
      {
        label: "Answerable-only token F1",
        value: "0.069",
        detail: "105 questions with all annotations answerable",
      },
      {
        label: "Outputs rejected",
        value: "17 / 128",
        detail: "12 quote mismatches, 3 schema contradictions, 2 output limits",
      },
    ],
    question: "Can selecting an exact sentence replace generation?",
    baseline: "Recorded Qwen",
    challenger: "Exact-sentence extractor",
    comparison: [
      { label: "Mean answer token F1", baseline: "0.092", challenger: "0.077" },
      { label: "Output failures", baseline: "7", challenger: "0" },
      {
        label: "False answers (1 unanimously unanswerable)",
        baseline: "0",
        challenger: "1",
      },
    ],
    takeaway:
      "On the same 16 development questions and retrieved context, extraction avoided output failures but answered every question, including the unanswerable one. The evidence supports testing better abstention before replacing generation.",
  },
};
