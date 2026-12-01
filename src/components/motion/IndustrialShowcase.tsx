import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import WorldShowroom from "./WorldShowroom";
import { useReducedMotion } from "./useMotionPreferences";

const industryItems = [
  {
    poster: "/media/industry/nova.webp",
    signals: [
      [0.12, 0.4],
      [0.28, 0.4],
      [0.43, 0.4],
      [0.58, 0.4],
      [0.65, 0.48],
      [0.55, 0.66],
      [0.37, 0.66],
      [0.2, 0.66],
    ],
    tab: "Mining",
    name: "NOVA Minerals",
    title: "Every process. In perspective.",
    description:
      "A connected view of ore processing, equipment condition, recovery, and the signals that need attention.",
    features: [
      "Process visualization",
      "Condition monitoring",
      "Recovery & throughput",
    ],
  },
  {
    poster: "/media/industry/akora.webp",
    signals: [
      [0.52, 0.28],
      [0.53, 0.51],
      [0.7, 0.66],
      [0.81, 0.64],
    ],
    tab: "Aluminium",
    name: "AKORA Aluminium",
    title: "Complexity. Made visible.",
    description:
      "From power supply to the cast house: an operational interface for understanding the whole smelting process.",
    features: [
      "Energy & efficiency",
      "Potline performance",
      "Alarms & equipment health",
    ],
  },
  {
    poster: "/media/industry/axis.webp",
    signals: [
      [0.15, 0.35],
      [0.27, 0.38],
      [0.4, 0.28],
      [0.58, 0.3],
      [0.7, 0.51],
    ],
    tab: "Manufacturing",
    name: "AXIS Plant Operations",
    title: "A clearer view of the floor.",
    description:
      "Material flow, storage, machinery, and production trends brought into a single operational picture.",
    features: [
      "Plant overview",
      "Material & silo levels",
      "Production intelligence",
    ],
  },
];
export default function IndustrialShowcase({ moving }: { moving: boolean }) {
  const [active, setActive] = useState(0),
    [ready, setReady] = useState(false),
    [wide, setWide] = useState(() => matchMedia("(min-width: 701px)").matches);
  const reduced = useReducedMotion();
  const progress = useRef(0);
  useEffect(() => {
    const query = matchMedia("(min-width: 701px)");
    const change = () => setWide(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  const item = industryItems[active];
  const enhanced = moving && !reduced && wide;
  function select(index: number) {
    setActive(index);
    progress.current = index / 2;
  }
  return (
    <div className="ax-industry-stage">
      <div className="ax-industry-top">
        <span>INDUSTRIAL INTELLIGENCE / CONCEPT GALLERY</span>
        <div
          className="ax-industry-tabs"
          aria-label="Industrial dashboard concepts"
        >
          {industryItems.map((entry, i) => (
            <button
              key={entry.tab}
              aria-pressed={active === i}
              onClick={() => select(i)}
            >
              {entry.tab}
            </button>
          ))}
        </div>
      </div>
      <div
        className={`ax-industry-body ${ready && enhanced ? "is-ready" : ""}`}
      >
        {enhanced && (
          <WorldShowroom
            progress={progress}
            onReady={setReady}
            items={industryItems}
            aspect={16 / 9}
          />
        )}
        <div className="ax-industry-copy">
          <span>{item.name}</span>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
          <ul>
            {item.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>
        <div className="ax-industry-poster">
          <img
            src={item.poster}
            width="1600"
            height="900"
            alt={`${item.name} dashboard concept`}
            loading="lazy"
          />
        </div>
      </div>
      <div className="ax-industry-bottom">
        <span>
          Original studio visuals · Demonstration data · No live plant
          connection
        </span>
        <a href={item.poster} target="_blank" rel="noopener noreferrer">
          View full concept <ArrowUpRight size={16} />
        </a>
        <Link to="/start-project?service=Data%20%26%20machine%20learning">
          Build around your operations <ArrowUpRight size={16} />
        </Link>
      </div>
    </div>
  );
}
