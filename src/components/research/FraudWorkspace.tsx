import { useState } from "react";
import { ArrowRight } from "lucide-react";
import release from "../../data/research/fraud.json";

const bands = [
  ["all", "All decisions"],
  ["hold_recommendation", "Hold recommendations"],
  ["review_only", "Review only"],
  ["below_review", "Below threshold"],
] as const;

const recommendation = (band: string) => {
  if (band === "hold_recommendation") return "Hold recommended";
  if (band === "review_only") return "Review recommended";
  return "Below threshold";
};

export default function FraudWorkspace() {
  const [band, setBand] = useState<string>("all");
  const [selected, setSelected] = useState(release.records[0].id);
  const [dispositions, setDispositions] = useState<Record<number, string>>({});
  const records = release.records.filter(
    (record) => band === "all" || record.recommendation === band,
  );
  const record = records.find((item) => item.id === selected) ?? records[0];
  const next = records[records.findIndex((item) => item.id === record?.id) + 1];

  return (
    <section aria-label="Fraud decision replay">
      <div className="rw-split">
        <div className="rw-list">
          <h2>Decision queue</h2>
          <div className="rw-field">
            <label htmlFor="fraud-recommendation">Recommendation</label>
            <select
              id="fraud-recommendation"
              value={band}
              onChange={(event) => setBand(event.target.value)}
            >
              {bands.map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <ul className="rw-record-list">
            {records.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={item.id === record?.id}
                  onClick={() => setSelected(item.id)}
                >
                  <strong>
                    Event {item.id} · {item.type}
                  </strong>
                  <span>
                    Hour {item.hour} / {recommendation(item.recommendation)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {records.length === 0 && (
            <p role="status">
              No review-only decisions. Both policy cuts use the same threshold.
            </p>
          )}
        </div>
        {record && (
          <article
            className="rw-inspector"
            key={record.id}
            aria-label="Selected decision"
          >
            <div className="rw-inspector-heading">
              <h2>Event {record.id}</h2>
              <span className="rw-mode">
                {recommendation(record.recommendation)}
              </span>
            </div>
            <dl className="rw-facts">
              <div>
                <dt>Calibrated score</dt>
                <dd>{record.score.toFixed(6)}</dd>
              </div>
              <div>
                <dt>Frozen threshold</dt>
                <dd>{release.threshold.toFixed(6)}</dd>
              </div>
              <div>
                <dt>Simulation hour</dt>
                <dd>{record.hour}</dd>
              </div>
              <div>
                <dt>Prior 24-hour count</dt>
                <dd>{record.previous24h}</dd>
              </div>
            </dl>
            <p>
              History reads from hours {record.hour - 24}–{record.hour - 1}. The
              recipient was {record.seenBefore ? "seen before" : "unseen"} at
              scoring time.
            </p>
            <p>
              Model <code>{release.candidate}</code>
            </p>
            <div className="rw-field">
              <label htmlFor="fraud-disposition">
                Your disposition (this visit)
              </label>
              <select
                id="fraud-disposition"
                value={dispositions[record.id] ?? ""}
                onChange={(event) =>
                  setDispositions({
                    ...dispositions,
                    [record.id]: event.target.value,
                  })
                }
              >
                <option value="">Unreviewed</option>
                <option value="investigate">Investigate</option>
                <option value="dismiss">Dismiss</option>
              </select>
            </div>
            <details className="rw-evidence">
              <summary>Reveal later source label</summary>
              <h3>
                {record.sourceLabel === 1
                  ? record.recommendation === "below_review"
                    ? "False negative"
                    : "True positive"
                  : record.recommendation === "below_review"
                    ? "True negative"
                    : "False positive"}
              </h3>
              <p>
                {record.sourceLabel === 1
                  ? "Fraud-labelled"
                  : "Not fraud-labelled"}{" "}
                in PaySim. The label is independent of your disposition.
              </p>
            </details>
            <button
              type="button"
              className="pf-button pf-button--outline"
              disabled={!next}
              onClick={() => next && setSelected(next.id)}
            >
              Next recorded decision <ArrowRight size={16} aria-hidden="true" />
            </button>
          </article>
        )}
      </div>
      <p className="rw-attribution">
        Selected derived results from{" "}
        <a href="https://www.kaggle.com/datasets/ealaxi/paysim1">
          PaySim (Edgar Alonso Lopez-Rojas)
        </a>
        . Dataset metadata lists{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">
          CC BY-SA 4.0
        </a>
        . This sample omits raw IDs and amount fields.
      </p>
    </section>
  );
}
