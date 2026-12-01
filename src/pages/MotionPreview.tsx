import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  ExternalLink,
  Monitor,
  Smartphone,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { SEOHead } from "../components/shared/SEOHead";
import { useSavedDesigns } from "../components/motion/useMotionPreferences";
import { motionDesigns } from "../data/motionDesigns";

export default function MotionPreview() {
  const { slug } = useParams();
  const design = motionDesigns.find((item) => item.slug === slug);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [loaded, setLoaded] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const [bounds, setBounds] = useState({ width: 0, height: 0 });
  useEffect(() => {
    if (!frame.current) return;
    const observer = new ResizeObserver(([entry]) =>
      setBounds({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }),
    );
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, [slug]);
  const scaledDesktop =
    device === "desktop" && bounds.width > 0 && bounds.width < 1100;
  const scale = bounds.width / 1280;
  const { saved, toggle } = useSavedDesigns();
  if (!design)
    return (
      <main className="af-studio af-missing">
        <h1>That design isn’t in the collection.</h1>
        <p>Explore the available live concepts to find your next direction.</p>
        <Link to="/showcase" className="af-button">
          Back to designs <ArrowLeft size={18} />
        </Link>
      </main>
    );
  return (
    <main className="af-studio af-preview-page" id="studio-main">
      <SEOHead
        title={`${design.name} — Live design preview`}
        description={design.description}
        path={`/showcase/${design.slug}`}
        image={design.poster}
      />
      <header className="af-preview-toolbar">
        <div className="af-preview-identity">
          <Link
            to="/showcase"
            className="af-icon-button"
            aria-label="Back to design collection"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1>{design.name}</h1>
            <span>{design.category} / Live concept</span>
          </div>
        </div>
        <div
          className="af-device-controls"
          role="group"
          aria-label="Preview screen size"
        >
          <button
            aria-label="Desktop preview"
            aria-pressed={device === "desktop"}
            onClick={() => setDevice("desktop")}
          >
            <Monitor size={18} />
            <span>Desktop</span>
          </button>
          <button
            aria-label="Mobile preview"
            aria-pressed={device === "mobile"}
            onClick={() => setDevice("mobile")}
          >
            <Smartphone size={17} />
            <span>Mobile</span>
          </button>
        </div>
        <div className="af-preview-actions">
          <button
            className="af-icon-button"
            aria-label={`${saved.includes(design.slug) ? "Unsave" : "Save"} ${design.name}`}
            aria-pressed={saved.includes(design.slug)}
            onClick={() => toggle(design.slug)}
          >
            {saved.includes(design.slug) ? (
              <Check size={19} />
            ) : (
              <Bookmark size={19} />
            )}
          </button>
          <a
            href={design.preview}
            className="af-icon-button"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open full website in a new tab"
          >
            <ExternalLink size={18} />
          </a>
          <Link
            to={`/start-project?design=${design.slug}`}
            className="af-button af-button-small"
          >
            Make it yours <ArrowUpRight size={17} />
          </Link>
        </div>
      </header>
      <div className={`af-preview-canvas is-${device}`}>
        <div className="af-preview-frame" ref={frame}>
          {!loaded && (
            <div className="af-frame-loading" role="status">
              Opening {design.name}…
            </div>
          )}
          <iframe
            src={design.preview}
            title={`${design.name} interactive website`}
            style={
              scaledDesktop
                ? {
                    width: 1280,
                    height: bounds.height / scale,
                    transform: `scale(${scale})`,
                    transformOrigin: "top left",
                  }
                : undefined
            }
            onLoad={() => setLoaded(true)}
            allow="autoplay"
            sandbox="allow-scripts allow-same-origin allow-downloads allow-forms"
          />
        </div>
      </div>
      <footer className="af-preview-caption">
        <span>
          Explore the real interactions. Sample brands and prices; no real
          orders or bookings.
        </span>
        <span>{design.features[0]}</span>
      </footer>
    </main>
  );
}
