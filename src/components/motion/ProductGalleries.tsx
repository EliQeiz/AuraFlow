import { useState } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  CalendarDays,
  FileText,
  Home,
  Layers3,
  MapPin,
  Plus,
  Sparkles,
  User,
  Wifi,
} from "lucide-react";
import { Link } from "react-router-dom";
import IndustrialShowcase from "./IndustrialShowcase";
import ProductObjectScene from "./ProductObjectScene";

const periods = {
  "30 days": {
    revenue: "GH₵84,620",
    orders: "1,248",
    forecast: "GH₵92,400",
    points: [116, 122, 103, 110, 80, 92, 66, 70, 49, 58, 30, 38],
    change: "+12.4%",
  },
  "90 days": {
    revenue: "GH₵246,180",
    orders: "3,691",
    forecast: "GH₵271,800",
    points: [145, 124, 131, 103, 108, 83, 90, 60, 68, 37, 47, 20],
    change: "+18.2%",
  },
};

function DashboardDemo() {
  const [period, setPeriod] = useState<keyof typeof periods>("30 days");
  const [view, setView] = useState("Overview");
  const [insight, setInsight] = useState(false);
  const data = periods[period];
  const path = data.points
    .map((value, i) => `${i === 0 ? "M" : "L"}${i * 48} ${value}`)
    .join(" ");
  return (
    <div className="ax-dashboard-scene">
      <div className="ax-dashboard">
        <aside className="ax-dash-nav">
          <div className="ax-signal-logo">
            <Activity size={24} /> signal
          </div>
          <p>RETAIL INTELLIGENCE</p>
          {[
            ["Overview", BarChart3],
            ["Forecast", Layers3],
            ["Model health", Activity],
          ].map(([label, Icon]) => {
            const name = label as string;
            const Glyph = Icon as typeof Activity;
            return (
              <button
                key={name}
                aria-pressed={view === name}
                onClick={() => setView(name)}
              >
                <Glyph size={14} />
                {name}
              </button>
            );
          })}
          <small>
            AuraFlow product concept
            <br />
            Synthetic data environment
          </small>
        </aside>
        <div className="ax-dash-main">
          <div className="ax-dash-head">
            <div>
              <h3>
                {view === "Overview"
                  ? "The bigger picture."
                  : view === "Forecast"
                    ? "A clearer view ahead."
                    : "Know your model."}
              </h3>
              <p>
                {view === "Model health"
                  ? "Sample validation and monitoring overview"
                  : "Your business, seen a little more clearly."}
              </p>
            </div>
            <div className="ax-period" aria-label="Dashboard period">
              {Object.keys(periods).map((key) => (
                <button
                  key={key}
                  aria-pressed={period === key}
                  onClick={() => setPeriod(key as keyof typeof periods)}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>
          <div className="ax-metrics">
            {(view === "Model health"
              ? [
                  ["Validation error", "8.4%", "Sample MAPE"],
                  ["Records checked", "12,480", "Synthetic dataset"],
                  ["Data freshness", "2 hours", "Illustrative status"],
                ]
              : [
                  [
                    "Revenue",
                    data.revenue,
                    `${data.change} vs previous period`,
                  ],
                  ["Orders", data.orders, "+8.1% vs previous period"],
                  [
                    "Next-period estimate",
                    data.forecast,
                    "Illustrative forecast",
                  ],
                ]
            ).map(([label, value, change]) => (
              <div key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
                <small>{change}</small>
              </div>
            ))}
          </div>
          <div
            className="ax-chart"
            role="img"
            aria-label={`Synthetic revenue trend for ${period}, increasing to ${data.revenue}. Illustrative next-period estimate ${data.forecast}.`}
          >
            <div className="ax-chart-heading">
              {view === "Model health"
                ? "Sample model performance"
                : "Revenue & demand"}
              <span>
                <i />{" "}
                {view === "Forecast" ? "Estimated trend" : "Observed trend"}
              </span>
            </div>
            <svg
              viewBox="0 0 550 180"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="signal-area" x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="#084cff" stopOpacity=".18" />
                  <stop offset="1" stopColor="#084cff" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[25, 75, 125, 175].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="550"
                  y2={y}
                  stroke="#e7ebf2"
                  strokeDasharray="4 6"
                />
              ))}
              <path d={`${path} L528 180 L0 180 Z`} fill="url(#signal-area)" />
              <path
                d={path}
                fill="none"
                stroke="#084cff"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeDasharray={view === "Forecast" ? "7 5" : undefined}
              />
              <circle cx="528" cy={data.points[11]} r="5" fill="#ff7838" />
            </svg>
            <div className="ax-chart-axis">
              <span>Start of period</span>
              <span>Midpoint</span>
              <span>Today</span>
            </div>
          </div>
          <div className="ax-model-row">
            <span>
              <i /> Sample demand model
            </span>
            <button
              onClick={() => setInsight((value) => !value)}
              aria-expanded={insight}
            >
              {insight ? "Hide sample insight" : "View sample insight"} ↗
            </button>
          </div>
          {insight && (
            <div className="ax-insight" role="status">
              In this synthetic dataset, demand rises toward the end of the
              period. A production forecast would need your historical data,
              backtesting, and monitoring before informing stock decisions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MobileDemo({ moving }: { moving: boolean }) {
  const [tab, setTab] = useState("Home");
  const [service, setService] = useState("Wellness");
  const [booked, setBooked] = useState(false);
  return (
    <div className="ax-mobile-stage">
      <div className="ax-device-scene">
        <ProductObjectScene mode="devices" moving={moving} />
      </div>
      <div className="ax-mobile-art-copy">
        <span>meet dayflow / mobile UI concept</span>
        <h3>
          A little less
          <br />
          life admin.
        </h3>
        <p>
          A booking experience built around everyday moments. Try the services
          and navigation on the phone.
        </p>
        <small>
          Interactive web prototype.
          <br />
          No real appointment or native app download.
        </small>
      </div>
      <div className="ax-phone">
        <div className="ax-phone-status">
          <span>9:41</span>
          <span>
            <Wifi size={12} />
          </span>
        </div>
        <div className="ax-phone-welcome">
          Good morning, Ama.
          <span>
            <Bell size={13} />
          </span>
        </div>
        {tab === "Home" ? (
          <>
            <h4>
              Your day.
              <br />A little easier.
            </h4>
            <div className="ax-booking-card">
              <span>MAKE TIME FOR YOU</span>
              <strong>
                {service === "Wellness"
                  ? "A moment to reset."
                  : service === "Fitness"
                    ? "Find your rhythm."
                    : "Your next great look."}
              </strong>
              <p>{service} · Accra studio</p>
              <div>
                <span>Tomorrow · 10:30 AM</span>
                <ArrowUpRight />
              </div>
            </div>
            <div className="ax-phone-label">What’s on your mind?</div>
            <div className="ax-phone-options">
              {["Wellness", "Fitness", "Beauty"].map((name) => (
                <button
                  key={name}
                  aria-pressed={service === name}
                  onClick={() => {
                    setService(name);
                    setBooked(false);
                  }}
                >
                  <Sparkles size={16} />
                  {name}
                </button>
              ))}
            </div>
            <button
              className="ax-phone-book"
              onClick={() => setBooked((value) => !value)}
            >
              {booked ? "Remove sample booking" : "Try a sample booking"}
              <ArrowRight size={13} />
            </button>
            <div className="ax-phone-confirm" role="status">
              {booked
                ? `${service} added to your sample bookings.`
                : "Explore. Choose. Make time."}
            </div>
          </>
        ) : tab === "Bookings" ? (
          <>
            <h4>
              A little
              <br />
              something planned.
            </h4>
            <div className="ax-booking-card">
              <span>YOUR DEMO SCHEDULE</span>
              <strong>{booked ? service : "A clear calendar."}</strong>
              <p>
                {booked
                  ? "Tomorrow · 10:30 AM · Accra studio"
                  : "Try adding a sample booking from Home."}
              </p>
              <div>
                <CalendarDays />
                <span>{booked ? "Sample only" : "No appointments yet"}</span>
              </div>
            </div>
          </>
        ) : (
          <>
            <h4>
              Hello,
              <br />
              Ama.
            </h4>
            <div className="ax-booking-card">
              <span>DEMO PROFILE</span>
              <strong>Ama Mensah</strong>
              <p>Accra, Ghana</p>
              <div>
                <MapPin />
                <span>Preferences saved in this demo session.</span>
              </div>
            </div>
            <p className="ax-phone-label">
              A thoughtfully simple account experience.
            </p>
          </>
        )}
        <div className="ax-phone-bottom">
          {[
            ["Home", Home],
            ["Bookings", CalendarDays],
            ["Profile", User],
          ].map(([label, Icon]) => {
            const name = label as string;
            const Glyph = Icon as typeof Home;
            return (
              <button
                key={name}
                aria-pressed={tab === name}
                onClick={() => setTab(name)}
              >
                <Glyph size={16} />
                {name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const answers = [
  {
    question: "How does the delivery policy work?",
    answer:
      "Orders in the sample policy are dispatched within 2 working days. Delivery within Accra takes another 1–2 working days. Other regions take 3–5 working days after dispatch.",
    source: "Sample delivery policy · Section 2",
  },
  {
    question: "Can a customer return an item?",
    answer:
      "The sample returns policy allows unused items in their original packaging to be returned within 14 days. A proof of purchase is required. Delivery charges are not refunded unless the item was faulty.",
    source: "Sample returns policy · Section 1",
  },
  {
    question: "What needs a human review?",
    answer:
      "Requests involving damaged deliveries, payment disputes, or exceptions to the published policy go to a team member. The assistant should show the relevant policy and keep the final decision with your team.",
    source: "Sample escalation guide · Section 3",
  },
];

function AIDemo({ moving }: { moving: boolean }) {
  const [selected, setSelected] = useState(0);
  const [source, setSource] = useState(false);
  const answer = answers[selected];
  return (
    <div className="ax-ai-stage">
      <div className="ax-ai-context">
        <span className="ax-ai-engine-label">
          Context → intelligence → action
        </span>
        <ProductObjectScene
          mode="intelligence"
          moving={moving}
          active={selected}
        />
        <div className="ax-ai-engine-caption">
          <strong>Your knowledge. Connected.</strong>
          <span>Sources, context, and human review—working together.</span>
        </div>
      </div>
      <div className="ax-ai-window">
        <div className="ax-ai-header">
          <Sparkles size={20} /> AuraDesk<span>Assistant UI concept</span>
        </div>
        <div className="ax-ai-prompt">{answer.question}</div>
        <div className="ax-ai-response" aria-live="polite">
          {answer.answer}
          <br />
          <button
            className="ax-ai-source"
            onClick={() => setSource((value) => !value)}
            aria-expanded={source}
          >
            <FileText size={12} />
            {answer.source}
          </button>
          {source && (
            <p className="ax-ai-source-text">
              This is a fictional source prepared for the demonstration. The
              displayed answer is a fixed example, not a live model response.
            </p>
          )}
        </div>
        <div className="ax-ai-questions" aria-label="Try a sample question">
          {["Delivery policy", "Returns", "Human review"].map((label, i) => (
            <button
              key={label}
              aria-pressed={selected === i}
              onClick={() => {
                setSelected(i);
                setSource(false);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="ax-ai-demo-note">
          Interactive interface preview · Curated sample answers · No AI service
          connected
        </p>
      </div>
    </div>
  );
}

export default function ProductGalleries({ moving }: { moving: boolean }) {
  return (
    <>
      <section id="data-gallery" className="ax-product-section">
        <div className="ax-product-heading">
          <div>
            <span>Data & machine learning</span>
            <h2>
              Less noise.
              <br />
              More perspective.
            </h2>
          </div>
          <div>
            <p>
              Bring scattered data into a workspace your team can actually use.
              From operational dashboards to forecasting and model monitoring.
            </p>
            <div className="ax-product-tags">
              <span>Business intelligence</span>
              <span>Predictive analytics</span>
              <span>Data pipelines</span>
              <span>Model monitoring</span>
            </div>
          </div>
        </div>
        <IndustrialShowcase moving={moving} />
        <details className="ax-prototype-details">
          <summary>
            Try an interactive analytics prototype <Plus size={18} />
          </summary>
          <DashboardDemo />
        </details>
        <div className="ax-product-caption">
          <p>
            Mining, metals, and manufacturing concepts from our studio. Built to
            communicate complex operations with clarity. The visuals show
            demonstration data.
          </p>
          <Link to="/start-project?service=Data%20%26%20machine%20learning">
            Discuss a data project <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
      <section
        id="mobile-gallery"
        className="ax-product-section ax-mobile-section"
      >
        <div className="ax-product-heading">
          <div>
            <span>Mobile applications</span>
            <h2>
              Big ideas.
              <br />
              Made for your hand.
            </h2>
          </div>
          <div>
            <p>
              Customer apps, booking platforms, field tools, and connected
              experiences. Designed around real tasks, from onboarding to the
              next useful action.
            </p>
            <div className="ax-product-tags">
              <span>iOS & Android</span>
              <span>Customer experiences</span>
              <span>Business tools</span>
              <span>Connected services</span>
            </div>
          </div>
        </div>
        <MobileDemo moving={moving} />
        <div className="ax-product-caption">
          <p>
            Dayflow / Interactive mobile UI concept. Try a sample booking, then
            find it under Bookings.
          </p>
          <Link to="/start-project?service=Mobile%20application">
            Build a mobile experience <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
      <section id="ai-gallery" className="ax-product-section ax-ai-section">
        <div className="ax-product-heading">
          <div>
            <span>AI-powered software</span>
            <h2>
              Intelligence.
              <br />
              With a purpose.
            </h2>
          </div>
          <div>
            <p>
              Useful AI begins with a specific problem. We design document
              assistants, workflow automation, and tailored software with clear
              boundaries and human oversight.
            </p>
            <div className="ax-product-tags">
              <span>Knowledge assistants</span>
              <span>Workflow automation</span>
              <span>Document intelligence</span>
              <span>Custom software</span>
            </div>
          </div>
        </div>
        <AIDemo moving={moving} />
        <div className="ax-product-caption">
          <p>
            AuraDesk / Assistant interface concept. Explore prepared examples of
            answers, source references, and human review.
          </p>
          <Link to="/start-project?service=AI-powered%20software">
            Explore your AI idea <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}

export function StudioFAQ() {
  const entries = [
    [
      "Can we start with a design from the collection?",
      "Yes. A concept gives us a starting direction. We adapt the identity, content, interactions, and functionality to your business, and agree the scope before development.",
    ],
    [
      "Do you only build websites?",
      "We also take on mobile applications, dashboards, data and machine-learning projects, and AI-powered software. The right approach depends on your goals, existing systems, data, and budget.",
    ],
    [
      "Are these real client projects?",
      "The experiences on this page are original showcase concepts. The three website demos are interactive; Signal, Dayflow, and AuraDesk are interface prototypes that demonstrate a direction. They are not client endorsements or deployed production products.",
    ],
    [
      "What affects the cost and timeline?",
      "Scope, content readiness, integrations, data quality, and review cycles all matter. After a discovery conversation, we propose the deliverables, milestones, and price for your particular project.",
    ],
    [
      "What happens after launch?",
      "We agree handover, documentation, ownership, hosting, and any maintenance arrangement as part of the project. Ongoing support and further development can be scoped separately.",
    ],
    [
      "Can you improve an existing product?",
      "Yes. We can begin with a review of the current experience and technical foundation, then propose focused improvements or a phased rebuild.",
    ],
  ];
  return (
    <section className="ax-faq" id="questions">
      <div>
        <h2>
          A few things
          <br />
          you might ask.
        </h2>
        <p>
          A clear starting point makes for a better project. Here’s how working
          with us begins.
        </p>
        <Link to="/start-project" className="ax-text-link">
          Have something else in mind? <ArrowUpRight size={18} />
        </Link>
      </div>
      <div>
        {entries.map(([question, answer]) => (
          <details key={question}>
            <summary>
              {question}
              <Plus size={20} />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
