import { useState } from "react";
import { Download } from "lucide-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import release from "../../data/research/energy.json";

const excluded = "2014-10-26";
const mw = (value: number) => value.toFixed(2);

export default function EnergyWorkspace() {
  const [date, setDate] = useState(release.origins[0].date);
  const [revealed, setRevealed] = useState(false);
  const issue = release.origins.find((item) => item.date === date);
  const evaluation =
    revealed && issue
      ? {
          model:
            issue.slots.reduce(
              (sum, slot) => sum + Math.abs(slot.point - slot.actual),
              0,
            ) / issue.slots.length,
          reference:
            issue.slots.reduce(
              (sum, slot) => sum + Math.abs(slot.reference - slot.actual),
              0,
            ) / issue.slots.length,
          outside: issue.slots.filter(
            (slot) => slot.actual < slot.lower || slot.actual > slot.upper,
          ),
        }
      : null;

  function download() {
    if (!issue) return;
    const headers = [
      "hour_start_published",
      "forecast_mw",
      "lower_mw",
      "upper_mw",
      "previous_day_mw",
    ];
    if (revealed) headers.push("observed_mw");
    const values = issue.slots.map((slot) =>
      [
        issue.date + " " + slot.hour,
        slot.point,
        slot.lower,
        slot.upper,
        slot.reference,
        ...(revealed ? [slot.actual] : []),
      ].join(","),
    );
    const url = URL.createObjectURL(
      new Blob([[headers.join(","), ...values].join("\r\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "demand-" + issue.date + ".csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section aria-label="Day-ahead forecast" className="rw-forecast">
      <div className="rw-toolbar">
        <div className="rw-field">
          <label htmlFor="forecast-issue">Published-clock issue date</label>
          <select
            id="forecast-issue"
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setRevealed(false);
            }}
          >
            {release.origins.map((item) => (
              <option key={item.date}>{item.date}</option>
            ))}
            <option value={excluded}>{excluded} (clock change)</option>
          </select>
        </div>
        {issue && (
          <div className="rw-actions">
            <button
              type="button"
              className="pf-button"
              aria-pressed={revealed}
              onClick={() => setRevealed(!revealed)}
            >
              {revealed
                ? "Hide later observations"
                : "Reveal later observations"}
            </button>
            <button
              type="button"
              className="pf-button pf-button--outline"
              onClick={download}
            >
              <Download size={16} aria-hidden="true" /> Export hourly CSV
            </button>
          </div>
        )}
      </div>
      {issue ? (
        <div className="rw-inspector">
          <h2>24-hour load forecast</h2>
          <p>
            Hourly mean MW. Input window: 168 completed hours, with the latest
            interval ending at <time>{issue.cutoff}</time> on the published
            clock.
          </p>
          <ul className="rw-legend">
            <li className="rw-forecast-key">Forecast</li>
            <li className="rw-band-key">Forecast interval</li>
            <li className="rw-baseline-key">Previous day</li>
            {revealed && <li className="rw-actual-key">Observed later</li>}
          </ul>
          <div className="rw-chart" aria-hidden="true">
            <ResponsiveContainer initialDimension={{ width: 288, height: 240 }}>
              <ComposedChart
                data={issue.slots.map((slot) => ({
                  ...slot,
                  band: [slot.lower, slot.upper],
                }))}
                accessibilityLayer={false}
              >
                <CartesianGrid vertical={false} stroke="var(--pf-line)" />
                <XAxis
                  dataKey="hour"
                  interval={5}
                  tick={{ fill: "var(--pf-muted)", fontSize: 12 }}
                />
                <YAxis
                  width={44}
                  domain={["auto", "auto"]}
                  tick={{ fill: "var(--pf-muted)", fontSize: 12 }}
                />
                <Area
                  dataKey="band"
                  type="linear"
                  fill="var(--pf-blue)"
                  fillOpacity={0.15}
                  stroke="none"
                  isAnimationActive={false}
                />
                <Line
                  dataKey="reference"
                  stroke="var(--pf-muted)"
                  strokeDasharray="5 4"
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  dataKey="point"
                  stroke="var(--pf-blue)"
                  strokeWidth={3}
                  dot={false}
                  isAnimationActive={false}
                />
                {revealed && (
                  <Line
                    dataKey="actual"
                    stroke="var(--rw-actual)"
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          {evaluation && (
            <section
              className="rw-result-summary"
              aria-label="This issue versus observations"
            >
              <p role="status">
                Later observations are visible. {24 - evaluation.outside.length}{" "}
                of 24 slots fell inside the recorded interval.
              </p>
              <dl className="rw-facts">
                <div>
                  <dt>Forecast MAE for this issue</dt>
                  <dd>{mw(evaluation.model)} MW</dd>
                </div>
                <div>
                  <dt>Previous-day MAE for this issue</dt>
                  <dd>{mw(evaluation.reference)} MW</dd>
                </div>
              </dl>
              <p>
                {evaluation.outside.length
                  ? "Outside the interval at " +
                    evaluation.outside.map((slot) => slot.hour).join(", ") +
                    "."
                  : "Every hourly observation was covered for this issue."}
              </p>
            </section>
          )}
          <details className="rw-evidence">
            <summary>Read all 24 hourly slots (MW)</summary>
            <div
              className="rw-table-scroll"
              tabIndex={0}
              role="region"
              aria-label="Hourly load table"
            >
              <table className="rw-table">
                <thead>
                  <tr>
                    {[
                      "Hour",
                      "Forecast",
                      "Lower",
                      "Upper",
                      "Previous day",
                      ...(revealed
                        ? ["Observed later", "Interval result"]
                        : []),
                    ].map((label) => (
                      <th key={label} scope="col">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {issue.slots.map((slot) => (
                    <tr key={slot.hour}>
                      <th scope="row">{slot.hour}</th>
                      <td>{mw(slot.point)}</td>
                      <td>{mw(slot.lower)}</td>
                      <td>{mw(slot.upper)}</td>
                      <td>{mw(slot.reference)}</td>
                      {revealed && (
                        <>
                          <td>{mw(slot.actual)}</td>
                          <td>
                            {slot.actual < slot.lower
                              ? "Below band"
                              : slot.actual > slot.upper
                                ? "Above band"
                                : "Inside band"}
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      ) : (
        <div className="rw-inspector" role="status">
          <h2>Issue excluded by the clock contract</h2>
          <p>
            The target includes a clock-change day. No forecast or later outcome
            is available for this issue.
          </p>
        </div>
      )}
      <p className="rw-attribution">
        Hourly aggregates adapted from{" "}
        <a href="https://doi.org/10.24432/C58C86">
          Trindade, ElectricityLoadDiagrams20112014 (UCI)
        </a>
        , <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
      </p>
    </section>
  );
}
