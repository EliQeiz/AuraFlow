import type { PortfolioProject } from "../portfolio";

type ResearchDetails = Omit<
  PortfolioProject,
  "group" | "launchLabel" | "workspace" | "media" | "capabilities"
>;

function recordedProject(details: ResearchDetails): PortfolioProject {
  return {
    ...details,
    group: "research",
    workspace: "/work/" + details.slug + "/workspace",
    launchLabel: "Open recorded workspace",
    capabilities: details.workflows,
    media: [
      {
        src: "/media/research/" + details.slug + ".webp",
        kind: "image",
        title: details.title + " original local workspace",
        caption: "Captured local application",
      },
    ],
  };
}

export const researchProjects = [
  recordedProject({
    slug: "energy-demand",
    title: "Demand Lab",
    category: "Electricity forecasting",
    description:
      "Explore a 24-hour load forecast, compare it with yesterday’s load and reveal what was actually observed.",
    problem:
      "How much can a fixed day-ahead forecast improve on yesterday’s load, and how reliable is the interval across all 24 hours?",
    role: "Built the data pipeline, temporal evaluation, calibrated LightGBM forecasts and FastAPI/SQLite replay workspace.",
    status:
      "Completed local research release. The public workspace contains historical forecasts and aggregate outcomes.",
    contributions: [
      "Aggregated 370 client series from 140,256 quarter-hour rows into hourly mean MW under a declared published-clock contract.",
      "Used exactly 168 completed historical slots for each 24-slot issue and retained measurement cutoffs separately from targets.",
      "Compared baselines across four expanding folds, then fitted point and quantile estimators and a separate daily band correction.",
    ],
    outcomes: [
      "Hourly MAE was 7.353 MW versus 8.920 MW for the previous-day reference, a 17.56% reduction over 176 days and 4,224 slots.",
      "All 24 hours were inside the interval on 95 of 176 days (54.0%), missing the 80% target.",
      "Daily peak error on the final high-load slice was worse than the previous-day baseline.",
    ],
    workflows: [
      "Inspect a forecast as it appeared at issue time",
      "Reveal later outcomes separately",
      "Export hourly means with time and unit labels",
    ],
    technologies: ["Python", "pandas", "LightGBM", "FastAPI", "SQLite"],
    safeguards: [
      "Published clock; physical time zone and reporting vintages are unverified.",
      "Clock-change days and intersecting windows are excluded.",
      "Hourly power in MW, daily energy in MWh and peak MW describe different things.",
    ],
    note: "Development used 2012–2013, interval calibration used January–June 2014, and final assessment used July–December 2014. Figures are historical and reflect the declared clock assumptions.",
  }),
  recordedProject({
    slug: "mobile-money-fraud",
    title: "Mobile Money Fraud Lab",
    category: "Financial ML",
    description:
      "Investigate decisions from a chronological PaySim benchmark. Inspect earlier-hour history and compare model recommendations with later labels.",
    problem:
      "Can a model prioritize suspicious synthetic transactions using only information available when the transaction arrives?",
    role: "Built the offline classifier and the FastAPI/SQLite investigation and replay application.",
    status:
      "Completed local research release. The public workspace explores selected frozen decisions.",
    contributions: [
      "Compared 14 candidates across three expanding folds and separated fitting, calibration, policy selection and final assessment by complete simulation hours.",
      "Built recipient features from strictly earlier hours and pinned the model for each durable, idempotent replay run.",
      "Separated source feedback from investigator dispositions and verified online/offline parity on a historical 1,000-event replay sample.",
    ],
    outcomes: [
      "Final AP 0.3768. At the frozen threshold, precision was 94.17% (759/806 alerts) and recall was 17.86% (759/4,250 positives) in 1,248,736 synthetic events.",
      "Transfer recall was 0.61% (13/2,125). Unseen-recipient recall was 8.90% (239/2,686).",
      "Historical local HTTP p95 was 526 ms across 15,000 requests, missing the 150 ms target.",
    ],
    workflows: [
      "Inspect sealed decisions and the 24-hour history window",
      "Reveal retrospective source labels",
      "Record a disposition in this view",
    ],
    technologies: ["Python", "LightGBM", "FastAPI", "SQLite"],
    safeguards: [
      "PaySim uses simulated hours and dataset units.",
      "Recommendations perform no financial actions.",
      "The review and hold thresholds are identical, so no review-only decisions exist.",
    ],
    note: "Final assessment uses hours 356–743. Calibration used hours 324–339 with 148 positives, and policy selection used hours 340–355. The public examples are selected across outcome cells and cannot estimate prevalence.",
  }),
  recordedProject({
    slug: "evidence-desk",
    title: "EvidenceDesk",
    category: "Retrieval and generation",
    description:
      "Inspect a recorded answer alongside its source offsets, then compare it with an abstention and a citation-validation failure.",
    problem:
      "Can a paper-scoped assistant find relevant evidence and make the source of a generated claim inspectable?",
    role: "Built the source-only retrieval index, model and citation boundary, evaluation pipeline and local reading workspace.",
    status:
      "Completed local research release. Public examples were recorded in development before relevance-floor calibration.",
    contributions: [
      "Indexed paper text and captions using stable anchors and 256-token windows. Kept annotated answers outside the index.",
      "Compared BM25, BGE dense retrieval, reciprocal-rank fusion and cross-encoder reranking on a supplied paper.",
      "Pinned local Qwen generation, checked claims against exact source quotations and persisted separate trace and review records.",
    ],
    outcomes: [
      "Final parent recall@5 was 60.84% for reranking and 45.68% for BM25 on 1,247 text-mappable questions out of 1,451. The 75% target was missed.",
      "Overall answer token F1 was 0.191 across 128 requests. It was 0.069 across the 105 questions whose annotations were all answerable.",
      "The model answered 38 of 128 requests (29.7%) and returned 17 validation failures. The matched improvement interval on 32 questions spans zero.",
    ],
    workflows: [
      "Select a paper and replay its recorded response",
      "Locate each verified quotation by source anchor and offsets",
      "Compare answered, abstained and invalid-output examples",
    ],
    technologies: ["Python", "BM25", "BGE", "Qwen", "Ollama", "SQLite"],
    safeguards: [
      "The question and source paper are fixed in the public recordings.",
      "Quote membership verifies provenance, while semantic support still needs human review.",
      "Captions do not expose chart pixels or table cells.",
    ],
    note: "Parent recall permits partial window hits. Overall token F1 includes abstention credit. The retrieval cutoff measures a proxy for source support.",
  }),
];

export const researchMethods: Record<
  string,
  { pipeline: string[]; protocol: string[] }
> = {
  "energy-demand": {
    pipeline: [
      "Quarter-hour kW",
      "Hourly mean MW",
      "168-hour snapshot",
      "24-slot forecast",
    ],
    protocol: [
      "Sum client kW across four quarter-hour observations, divide by four, then divide by 1,000. A daily peak is the maximum hourly mean in MW. Daily energy is the sum of those means multiplied by one hour, expressed in MWh.",
      "The point model uses calendar, seasonal lags and recent context. Two quantile models estimate the initial band. The day-level correction is fitted separately using held-out calibration days.",
      "The local service checks for gaps, duplicates and future inputs before inference. Observations can only be attached separately to a saved forecast after the forecast window.",
    ],
  },
  "mobile-money-fraud": {
    pipeline: [
      "PaySim requests",
      "Closed-hour history",
      "Calibrated score",
      "Policy and investigation",
    ],
    protocol: [
      "Fit on hours 1–323. Calibrate on 324–339, select the policy on 340–355, and assess on 356–743.",
      "Only log amount, transaction type and earlier recipient history enter the model. Raw identifiers, balances, source fraud flags and later labels are excluded.",
      "An immutable model pin and a payload identity preserve the meaning of a retry. A conflicting retry or a request for a closed hour is rejected by the local service.",
    ],
  },
  "evidence-desk": {
    pipeline: [
      "Supplied paper",
      "BM25 and BGE retrieval",
      "Fusion and reranking",
      "Bounded Qwen and quote checks",
    ],
    protocol: [
      "Index the supplied paper’s text and captions. Stable parent anchors and offsets map chunk hits to the exact passage.",
      "The release uses a calibrated retrieval relevance floor to abstain before generation when evidence is weak. The floor calibrates a support proxy.",
      "Generation accepts bounded context and returns structured claims. Unknown citation IDs, invalid schema and mismatched quotes are rejected before display.",
    ],
  },
};
