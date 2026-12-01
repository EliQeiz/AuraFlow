import { researchReviews } from "../../data/research/reviews";

export function ResearchResults({ slug }: { slug: string }) {
  const review = researchReviews[slug];
  if (!review) return null;

  return (
    <section
      className="pf-research-results"
      id="benchmark"
      aria-labelledby="benchmark-heading"
    >
      <h2 id="benchmark-heading">Benchmark evidence</h2>
      <p>{review.scope}</p>
      <dl className="pf-research-metrics">
        {review.measures.map((measure) => (
          <div key={measure.label}>
            <dt>{measure.label}</dt>
            <dd>
              <strong>{measure.value}</strong>
              <span>{measure.detail}</span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="pf-research-comparison">
        <h3>{review.question}</h3>
        <table aria-label="Development comparison">
          <thead>
            <tr>
              <th scope="col">Development check</th>
              <th scope="col">{review.baseline}</th>
              <th scope="col">{review.challenger}</th>
            </tr>
          </thead>
          <tbody>
            {review.comparison.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                <td>{row.baseline}</td>
                <td>{row.challenger}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>{review.takeaway}</p>
      </div>
    </section>
  );
}
