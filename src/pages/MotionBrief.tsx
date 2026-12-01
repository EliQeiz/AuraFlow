import { useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MessageCircle,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { StudioLayout } from "../components/motion/StudioShared";
import { SEOHead } from "../components/shared/SEOHead";
import { motionDesigns } from "../data/motionDesigns";
const projectServices = [
  "Website & ecommerce",
  "Data & machine learning",
  "Mobile application",
  "AI-powered software",
  "Custom software",
  "Not sure yet",
];

export default function MotionBrief() {
  const [params] = useSearchParams();
  const chosen = motionDesigns.find(
    (design) => design.slug === params.get("design"),
  );
  const [brief, setBrief] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const [draft, setDraft] = useState<Record<string, string>>({});
  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setDraft(
      Object.fromEntries(
        [...data.entries()].map(([key, value]) => [key, String(value)]),
      ),
    );
    const value = (key: string) => String(data.get(key) || "").trim();
    setBrief(
      `Hi AuraFlow, I’d like to discuss a project.\n\nName: ${value("name")}\nEmail: ${value("email")}\nBusiness: ${value("business")}\nService: ${value("service")}\nIndustry: ${value("industry")}\nDesign direction: ${value("design")}\n\nWhat I have in mind:\n${value("message")}`,
    );
    setCopied(false);
    setCopyError("");
    requestAnimationFrame(() =>
      document.getElementById("brief-review-title")?.focus(),
    );
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(brief);
      setCopied(true);
    } catch {
      setCopyError(
        "Copy is unavailable in this browser. Select the text below, or use the email button.",
      );
    }
  }
  return (
    <StudioLayout>
      <main id="studio-main" className="af-brief-page">
        <SEOHead
          title="Start a project with AuraFlow"
          description="Tell us about your website, mobile application, dashboard, or AI software project."
          path="/start-project"
        />
        <div className="af-brief-intro">
          <Link to="/showcase" className="af-text-link">
            <ArrowLeft size={16} /> Back to designs
          </Link>
          <p className="af-eyebrow">Good things start with a conversation.</p>
          <h1>
            Let’s make
            <br />
            your next
            <br />
            big thing<span>.</span>
          </h1>
          <p>
            Tell us a little about your business. We’ll talk through the design,
            what it needs to do, and a sensible way to build it.
          </p>
          {chosen && (
            <Link
              className="af-selected-design"
              to={`/showcase/${chosen.slug}`}
            >
              <img src={chosen.poster} alt="" width="120" height="75" />
              <span>
                Your starting point<strong>{chosen.name}</strong>
              </span>
              <ArrowUpRight size={18} />
            </Link>
          )}
          <a className="af-text-link" href="mailto:elishaafari0@gmail.com">
            elishaafari0@gmail.com <ArrowUpRight size={16} />
          </a>
        </div>
        <div className="af-brief-panel">
          {brief ? (
            <section className="af-brief-review">
              <div className="af-review-check">
                <Check />
              </div>
              <h2 id="brief-review-title" tabIndex={-1}>
                Your brief is ready.
              </h2>
              <p>
                Review it below, then choose how to contact us. Nothing has been
                sent yet.
              </p>
              <pre>{brief}</pre>
              <div className="af-brief-send">
                <a
                  className="af-button"
                  href={`mailto:elishaafari0@gmail.com?subject=${encodeURIComponent("Project enquiry — AuraFlow")}&body=${encodeURIComponent(brief)}`}
                >
                  <Mail size={18} /> Open email draft <ArrowUpRight size={16} />
                </a>
                <a
                  className="af-button af-button-light"
                  href={`https://wa.me/233506624529?text=${encodeURIComponent(brief)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={18} /> Open WhatsApp
                </a>
                <button className="af-text-link" onClick={copy}>
                  {copied ? <Check size={16} /> : <Copy size={16} />}{" "}
                  {copied ? "Copied" : "Copy brief"}
                </button>
              </div>
              <p className="af-form-note" role="status">
                {copyError ||
                  (copied
                    ? "Brief copied to your clipboard."
                    : "Send the message in your email or WhatsApp app to reach the studio.")}
              </p>
              <button className="af-text-link" onClick={() => setBrief("")}>
                <ArrowLeft size={16} /> Edit your brief
              </button>
            </section>
          ) : (
            <form className="af-brief-form" onSubmit={prepare}>
              <h2>A little about your project.</h2>
              <div className="af-form-pair">
                <label>
                  Your name
                  <input
                    name="name"
                    defaultValue={draft.name}
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={100}
                    placeholder="Elisha Afari"
                  />
                </label>
                <label>
                  Email address
                  <input
                    name="email"
                    defaultValue={draft.email}
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    placeholder="you@yourbusiness.com"
                  />
                </label>
              </div>
              <label>
                Business or brand name
                <input
                  name="business"
                  defaultValue={draft.business}
                  autoComplete="organization"
                  required
                  maxLength={120}
                  placeholder="What should we call it?"
                />
              </label>
              <label>
                What are we building?
                <select
                  name="service"
                  defaultValue={
                    draft.service ||
                    (projectServices.includes(params.get("service") || "")
                      ? params.get("service")!
                      : chosen
                        ? "Website & ecommerce"
                        : "Not sure yet")
                  }
                >
                  {projectServices.map((service) => (
                    <option key={service}>{service}</option>
                  ))}
                </select>
              </label>
              <div className="af-form-pair">
                <label>
                  Your industry
                  <select
                    name="industry"
                    defaultValue={
                      draft.industry ||
                      chosen?.category ||
                      ([
                        "Food & drink",
                        "Fashion",
                        "Hospitality",
                        "Sports",
                        "Lifestyle",
                      ].includes(params.get("industry") || "")
                        ? params.get("industry")!
                        : "Other")
                    }
                  >
                    <option>Food & drink</option>
                    <option>Fashion</option>
                    <option>Hospitality</option>
                    <option>Sports</option>
                    <option>Lifestyle</option>
                    <option>Other</option>
                  </select>
                </label>
                <label>
                  Design direction
                  <select
                    name="design"
                    defaultValue={
                      draft.design || chosen?.name || "Something original"
                    }
                  >
                    <option>Something original</option>
                    {motionDesigns.map((design) => (
                      <option key={design.slug}>{design.name}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                What do you have in mind?
                <textarea
                  name="message"
                  defaultValue={draft.message}
                  required
                  minLength={20}
                  maxLength={1800}
                  rows={5}
                  placeholder="Tell us what you do, who the website is for, and any features or timing you have in mind."
                />
              </label>
              <p className="af-form-note">
                This prepares a message in your browser. You choose whether to
                send it by email or WhatsApp. We don’t save this form.
              </p>
              <button className="af-button" type="submit">
                Prepare my project brief <ArrowUpRight size={18} />
              </button>
            </form>
          )}
        </div>
      </main>
    </StudioLayout>
  );
}
