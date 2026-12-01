import { useEffect, useRef, useState } from "react";
import type { PropsWithChildren } from "react";
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Menu,
  Pause,
  Play,
  X,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import type { MotionDesign } from "../../data/motionDesigns";
import { useReducedMotion } from "./useMotionPreferences";
import { RibbonMark } from "../shared/RibbonMark";
import { ProfessionalLinks } from "../portfolio/ProfessionalLinks";
import "../../styles/motion-studio.css";
import "../../styles/motion-cinematic.css";
import "../../styles/motion-atelier.css";
import "../../styles/motion-exhibits.css";

export function FlowMark() {
  return <RibbonMark />;
}
export function StudioLogo() {
  return (
    <Link to="/" className="af-logo" aria-label="AuraFlow home">
      <FlowMark />
      <span className="af-wordmark">
        Aura<strong>Flow</strong>
        <b>.</b>
      </span>
    </Link>
  );
}

export function StudioLayout({
  children,
  immersive = false,
}: PropsWithChildren<{ immersive?: boolean }>) {
  const location = useLocation();
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    menu.current?.close();
  }, [location.pathname, location.hash]);
  useEffect(() => {
    if (!location.hash) return;
    const timer = setTimeout(
      () =>
        document
          .getElementById(location.hash.slice(1))
          ?.scrollIntoView({ block: "start" }),
      200,
    );
    return () => clearTimeout(timer);
  }, [location.hash, location.pathname]);
  const links = [
    ["Explore designs", "/showcase"],
    ["Research labs", "/work?category=research"],
    ["What we do", "/#expertise"],
    ["Our process", "/#process"],
  ] as const;
  return (
    <div className={`af-studio ${immersive ? "af-immersive" : ""}`}>
      <a className="af-skip" href="#studio-main">
        Skip to content
      </a>
      <header className="af-nav">
        <StudioLogo />
        <nav aria-label="Studio navigation">
          {links.map(([name, to]) => (
            <Link
              className={
                location.pathname + location.search === to ? "is-current" : ""
              }
              key={to}
              to={to}
            >
              {name}
            </Link>
          ))}
        </nav>
        <div className="af-nav-actions">
          <Link to="/start-project" className="af-button af-button-small">
            Let’s talk <ArrowUpRight size={17} />
          </Link>
          <button
            className="af-icon-button af-menu-toggle"
            aria-label="Open navigation"
            onClick={() => menu.current?.showModal()}
          >
            <Menu />
          </button>
        </div>
      </header>
      {children}
      <footer className="af-footer">
        <div className="af-footer-top">
          <div>
            <p>Good ideas deserve to become something real.</p>
            <h2>
              Your next
              <br />
              big move.
            </h2>
          </div>
          <Link
            to="/start-project"
            className="af-round-link"
            aria-label="Start a project with AuraFlow"
          >
            <ArrowUpRight />
          </Link>
        </div>
        <div className="af-footer-links">
          <StudioLogo />
          <div>
            <a href="mailto:elishaafari0@gmail.com">
              Email the studio <ArrowUpRight size={15} />
            </a>
            <a
              href="https://wa.me/233506624529"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp <ArrowUpRight size={15} />
            </a>
            <Link to="/work">Software & other work</Link>
            <Link to="/login">Client sign in</Link>
          </div>
        </div>
        <ProfessionalLinks className="af-profile-links" />
        <div className="af-footer-bottom">
          <span>
            © {new Date().getFullYear()} AuraFlow. Built in Ghana. Open to the
            world.
          </span>
          <div>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
          </div>
        </div>
      </footer>
      <dialog
        className="af-menu-dialog"
        ref={menu}
        aria-label="Studio navigation"
      >
        <div className="af-dialog-head">
          <StudioLogo />
          <button
            className="af-icon-button"
            aria-label="Close navigation"
            onClick={() => menu.current?.close()}
          >
            <X />
          </button>
        </div>
        <nav>
          {links.map(([name, to]) => (
            <Link key={to} to={to}>
              {name}
              <ArrowUpRight />
            </Link>
          ))}
          <Link to="/start-project">
            Start a project
            <ArrowUpRight />
          </Link>
        </nav>
        <p>Good ideas deserve to be seen.</p>
      </dialog>
    </div>
  );
}

export function MotionMedia({
  design,
  auto = false,
  enabled = true,
  priority = false,
}: {
  design: MotionDesign;
  auto?: boolean;
  enabled?: boolean;
  priority?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const reduced = useReducedMotion();
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;
  const allowed =
    enabled &&
    !reduced &&
    !connection?.saveData &&
    visible &&
    !hidden &&
    (auto || hovered) &&
    !failed;
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.15 },
    );
    if (root.current) observer.observe(root.current);
    const visibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (allowed) void element.play().catch(() => setPlaying(false));
    else element.pause();
    return () => {
      element.pause();
    };
  }, [allowed, design.film]);
  return (
    <div
      className="af-media"
      ref={root}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <img
        src={design.poster}
        alt={`${design.name} website preview`}
        width="1200"
        height="750"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
      />
      {design.film && (allowed || started) && (
        <video
          ref={video}
          src={design.film}
          className={playing ? "is-playing" : ""}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          onPlaying={() => {
            setStarted(true);
            setPlaying(true);
          }}
          onPause={() => setPlaying(false)}
          onError={() => {
            setFailed(true);
            setPlaying(false);
          }}
        />
      )}
      <span className="af-preview-hint">
        <Play size={12} fill="currentColor" />{" "}
        {playing ? "In motion" : "Explore live"}
      </span>
    </div>
  );
}

export function DesignCard({
  design,
  saved,
  onSave,
  motion = true,
}: {
  design: MotionDesign;
  saved: boolean;
  onSave: () => void;
  motion?: boolean;
}) {
  return (
    <article className="af-design-card">
      <div className="af-card-screen">
        <Link
          to={`/showcase/${design.slug}`}
          aria-label={`Preview ${design.name}`}
        >
          <MotionMedia design={design} enabled={motion} />
        </Link>
        <button
          className={`af-save ${saved ? "is-saved" : ""}`}
          aria-label={`${saved ? "Unsave" : "Save"} ${design.name}`}
          aria-pressed={saved}
          onClick={onSave}
        >
          {saved ? <Check size={18} /> : <Bookmark size={18} />}
        </button>
      </div>
      <div className="af-card-heading">
        <h3>
          <Link to={`/showcase/${design.slug}`}>{design.name}</Link>
        </h3>
        <span>{design.category}</span>
      </div>
      <p>{design.description}</p>
      <div className="af-card-bottom">
        <span>Interactive concept</span>
        <Link to={`/showcase/${design.slug}`}>
          Explore design <ArrowUpRight size={17} />
        </Link>
      </div>
    </article>
  );
}

export function MotionToggle({
  enabled,
  onToggle,
}: {
  enabled: boolean;
  onToggle: () => void;
}) {
  const reduced = useReducedMotion();
  return (
    <button
      className="af-motion-toggle"
      onClick={onToggle}
      disabled={reduced}
      aria-pressed={reduced || !enabled}
      aria-label={
        reduced
          ? "Motion reduced by device preference"
          : enabled
            ? "Pause preview motion"
            : "Play preview motion"
      }
    >
      {enabled ? <Pause size={13} /> : <Play size={13} />}
      <span>
        {reduced ? "Motion reduced" : `Motion ${enabled ? "on" : "off"}`}
      </span>
    </button>
  );
}
