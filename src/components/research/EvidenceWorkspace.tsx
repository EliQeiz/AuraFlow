import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import release from "../../data/research/evidence.json";

const outcomeLabels: Record<string, string> = {
  answered: "Cited answer",
  insufficient_evidence: "Abstained",
  model_error: "Citation rejected",
};

export default function EvidenceWorkspace() {
  const [index, setIndex] = useState(0);
  const [source, setSource] = useState(0);
  const [reviews, setReviews] = useState<Record<string, string>>({});
  const sourceHeading = useRef<HTMLHeadingElement>(null);
  const example = release.examples[index];
  const quote = example.quotes[source];
  const reviewKey = quote ? quote.anchor + ":" + quote.start : "";

  return (
    <section aria-label="Recorded paper reader" className="rw-reader">
      <div className="rw-toolbar">
        <div className="rw-field">
          <label htmlFor="recorded-paper">Development recording</label>
          <select
            id="recorded-paper"
            value={index}
            onChange={(event) => {
              setIndex(Number(event.target.value));
              setSource(0);
            }}
          >
            {release.examples.map((item, position) => (
              <option key={item.id} value={position}>
                {outcomeLabels[item.outcome]} / arXiv {item.id}
              </option>
            ))}
          </select>
        </div>
        <a
          className="pf-text-link"
          href={"https://arxiv.org/abs/" + example.id}
        >
          Open original paper <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
      <div className="rw-split rw-reader-split">
        <article className="rw-inspector">
          <p className="rw-mode">{outcomeLabels[example.outcome]}</p>
          <h2>{example.question}</h2>
          <p>{example.title}</p>
          <p className="rw-muted">{example.authors}</p>
          {example.outcome === "answered" && (
            <ol className="rw-claims">
              {example.quotes.map((item, position) => (
                <li key={item.anchor + ":" + item.start}>
                  <p>{item.claim}</p>
                  <button
                    type="button"
                    className="rw-citation"
                    aria-pressed={position === source}
                    onClick={() => {
                      setSource(position);
                      sourceHeading.current?.focus();
                    }}
                  >
                    Show quote {position + 1}
                  </button>
                </li>
              ))}
            </ol>
          )}
          {example.outcome === "insufficient_evidence" && (
            <p role="status">
              The recorded response gave no answer. Its top retrieval score also
              falls below the release cutoff.
            </p>
          )}
          {example.outcome === "model_error" && (
            <p role="status">
              The model’s quote did not match a permitted source passage. The
              validator rejected the response before an answer could be
              displayed.
            </p>
          )}
        </article>
        <aside className="rw-inspector rw-source">
          <h2 ref={sourceHeading} tabIndex={-1}>
            Source evidence
          </h2>
          {quote ? (
            <div aria-live="polite">
              <blockquote>{quote.quote}</blockquote>
              <p>
                Source {quote.source}, characters {quote.start}–{quote.end} (end
                exclusive).
              </p>
              <details className="rw-evidence">
                <summary>Source anchor</summary>
                <code>{quote.anchor}</code>
              </details>
              <p className="rw-muted">
                Exact match confirmed in the indexed passage. Semantic support
                for the claim requires human review.
              </p>
              <div className="rw-field">
                <label htmlFor="evidence-verdict">
                  Does the quote support the claim?{" "}
                  <span className="rw-muted">(this visit)</span>
                </label>
                <select
                  id="evidence-verdict"
                  value={reviews[reviewKey] ?? ""}
                  onChange={(event) => {
                    const verdict = event.target.value;
                    setReviews((previous) => ({
                      ...previous,
                      [reviewKey]: verdict,
                    }));
                  }}
                >
                  <option value="">Unreviewed</option>
                  <option value="supported">Supported</option>
                  <option value="partial">Partly supported</option>
                  <option value="unsupported">Unsupported</option>
                </select>
              </div>
            </div>
          ) : (
            <p>No verified quotation accompanied this response.</p>
          )}
          <dl className="rw-facts">
            <div>
              <dt>Top retrieval score</dt>
              <dd>{example.bestScore.toFixed(3)}</dd>
            </div>
            <div>
              <dt>Later release cutoff</dt>
              <dd>{release.cutoff.toFixed(3)}</dd>
            </div>
          </dl>
          <p className="rw-muted">
            These runs predate cutoff calibration. The score ranks evidence
            relevance. The local model was <code>{release.model}</code>.
          </p>
        </aside>
      </div>
      <p className="rw-attribution">
        Questions and limited excerpts from{" "}
        <a href="https://aclanthology.org/2021.naacl-main.365/">
          QASPER (Dasigi et al., 2021)
        </a>
        , <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
        See each paper for its authors and full text.
      </p>
    </section>
  );
}
