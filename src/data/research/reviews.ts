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
};
