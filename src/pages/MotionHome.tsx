import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import BrandSculpture from "../components/motion/BrandSculpture";
import {
  FlowMark,
  MotionMedia,
  MotionToggle,
  StudioLayout,
} from "../components/motion/StudioShared";
import { useReducedMotion } from "../components/motion/useMotionPreferences";
import { motionDesigns } from "../data/motionDesigns";
import { SEOHead } from "../components/shared/SEOHead";
import ProductGalleries, {
  StudioFAQ,
} from "../components/motion/ProductGalleries";
import WorldShowroom from "../components/motion/WorldShowroom";

gsap.registerPlugin(ScrollTrigger);
const chapterCopy = [
  {
    eyebrow: "01 / FOOD & CULTURE",
    headline: "A little heat.\nA lot of soul.",
    body: "A taste of Ghana, served with bold colour, playful interactions, and a craving for more.",
    label: "Jollof Vibes",
    className: "food",
  },
  {
    eyebrow: "02 / FASHION & COMMERCE",
    headline: "Built to break\nthe ordinary.",
    body: "Sculptural sneakers. An electric attitude. A storefront with its own rhythm.",
    label: "OFFSCRIPT",
    className: "fashion",
  },
  {
    eyebrow: "03 / TRAVEL & HOSPITALITY",
    headline: "Some places\nstay with you.",
    body: "An unhurried escape told through cinematic spaces, warm light, and considered detail.",
    label: "Lincoln Hotel",
    className: "hotel",
  },
];

export default function MotionHome() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const scrollTween = useRef<gsap.core.Tween | null>(null);
  const reduced = useReducedMotion();
  const [motion, setMotion] = useState(true);
  const [active, setActive] = useState(0);
  const [showroomReady, setShowroomReady] = useState(false);
  const progress = useRef(0);
  const [wide, setWide] = useState(
    () => matchMedia("(min-width: 1001px)").matches,
  );
  const moving = motion && !reduced;

  useEffect(() => {
    const query = matchMedia("(min-width: 1001px)");
    const sync = () => setWide(query.matches);
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!root.current || !moving) return;
    const context = gsap.context(() => {
      gsap.from(".ax-hero-line > span", {
        yPercent: 110,
        duration: 1.1,
        stagger: 0.13,
        ease: "power4.out",
      });
      gsap.from(".ax-hero-intro, .ax-hero-bottom", {
        opacity: 0,
        y: 20,
        duration: 0.8,
        delay: 0.35,
      });
      gsap.utils.toArray<HTMLElement>(".ax-reveal").forEach((element) => {
        gsap.from(element, {
          y: 40,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 92%", once: true },
        });
      });
    }, root);
    return () => context.revert();
  }, [moving]);

  useEffect(() => {
    const media = gsap.matchMedia();
    if (moving)
      media.add("(min-width: 1001px)", () => {
        gsap.fromTo(
          ".ax-dashboard-scene",
          { "--dashboard-tilt": "13deg" },
          {
            "--dashboard-tilt": "0deg",
            ease: "none",
            scrollTrigger: {
              trigger: ".ax-dashboard-scene",
              start: "top 95%",
              end: "top 25%",
              scrub: 1,
            },
          },
        );
        gsap.fromTo(
          ".ax-mobile-stage",
          { "--phone-y": "20deg", "--phone-z": "-6deg" },
          {
            "--phone-y": "-14deg",
            "--phone-z": "7deg",
            ease: "none",
            scrollTrigger: {
              trigger: ".ax-mobile-stage",
              start: "top 95%",
              end: "top 10%",
              scrub: 1,
            },
          },
        );
        gsap.fromTo(
          ".ax-ai-stage",
          { "--assistant-tilt": "-8deg" },
          {
            "--assistant-tilt": "0deg",
            ease: "none",
            scrollTrigger: {
              trigger: ".ax-ai-stage",
              start: "top 95%",
              end: "top 25%",
              scrub: 1,
            },
          },
        );
      });
    return () => media.revert();
  }, [moving]);

  useEffect(() => {
    const media = gsap.matchMedia();
    if (moving)
      media.add("(min-width: 1001px)", () => {
        const tween = gsap.to(rail.current, {
          x: () =>
            -(
              (rail.current?.scrollWidth ?? 0) -
              (stage.current?.clientWidth ?? 0)
            ),
          ease: "none",
          scrollTrigger: {
            trigger: stage.current,
            start: "top 78px",
            end: () => `+=${innerWidth * 2.15}`,
            pin: true,
            scrub: 0.7,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              progress.current = self.progress;
              setActive(Math.round(self.progress * 2));
            },
          },
        });
        scrollTween.current = tween;
        return () => {
          scrollTween.current = null;
        };
      });
    return () => media.revert();
  }, [moving]);

  const goToChapter = (index: number) => {
    const next = Math.max(0, Math.min(2, index));
    const trigger = scrollTween.current?.scrollTrigger;
    if (trigger)
      window.scrollTo({
        top: trigger.start + ((trigger.end - trigger.start) * next) / 2,
        behavior: moving ? "smooth" : "instant",
      });
    else
      document.getElementById(`world-${next}`)?.scrollIntoView({
        behavior: moving ? "smooth" : "instant",
        block: "start",
      });
    setActive(next);
  };

  return (
    <StudioLayout immersive>
      <main
        id="studio-main"
        ref={root}
        className={`ax-home ${moving ? "ax-moving" : "ax-still"}`}
      >
        <SEOHead
          title="AuraFlow — Websites with presence"
          description="Distinctive websites and memorable digital experiences. Explore original restaurant, fashion, and hotel concepts, then build your own with AuraFlow."
        />
        <section className="ax-hero" aria-labelledby="hero-title">
          <div className="ax-hero-grid" aria-hidden="true" />
          <div className="ax-hero-intro">
            <span className="ax-kicker">
              <i /> Design + engineering studio
            </span>
            <span className="ax-location">GHANA ↗ EVERYWHERE</span>
          </div>
          <div className="ax-hero-content">
            <h1 id="hero-title">
              <span className="ax-hero-line">
                <span>Make them</span>
              </span>
              <span className="ax-hero-line ax-orange">
                <span>look twice.</span>
              </span>
            </h1>
            <p>
              Websites. Apps. Intelligent software.
              <br />
              Ideas that deserve to be experienced.
            </p>
            <Link className="ax-cta" to="/showcase">
              <span>Find your next website</span>
              <span className="ax-cta-icon">
                <ArrowUpRight size={23} />
              </span>
            </Link>
          </div>
          <div className="ax-art">
            <BrandSculpture moving={moving} />
            <span className="ax-art-caption">A NEW DIMENSION OF DIGITAL.</span>
            <span className="ax-orbit-text">
              DESIGNED TO MAKE AN IMPRESSION
            </span>
          </div>
          <div className="ax-hero-bottom">
            <a href="#selected" className="ax-scroll">
              <span>
                <ArrowDown size={18} />
              </span>{" "}
              Scroll into the possibilities
            </a>
            <span className="ax-hero-note">
              Design with character.
              <br />
              Development with purpose.
            </span>
            <MotionToggle
              enabled={moving}
              onToggle={() => setMotion((value) => !value)}
            />
          </div>
        </section>
        <div
          className={`ax-ticker ${moving ? "" : "is-paused"}`}
          aria-hidden="true"
        >
          <div>
            {Array.from({ length: 4 }, (_, i) => (
              <span key={i}>
                GOOD DESIGN IS GOOD BUSINESS <FlowMark /> MAKE YOURSELF
                UNMISSABLE <FlowMark />
              </span>
            ))}
          </div>
        </div>
        <section id="expertise" className="ax-studio-intro">
          <span>Design meets engineering.</span>
          <div>
            <h2>From a first impression to a smarter way of working.</h2>
            <p>
              AuraFlow is a digital design and development studio in Ghana. We
              bring brand experiences, useful applications, and intelligent
              systems together—built around the people who use them.
            </p>
            <div className="ax-offering-nav">
              <a href="#selected">
                Web experiences <ArrowDown size={14} />
              </a>
              <a href="#data-gallery">
                Data & ML <ArrowDown size={14} />
              </a>
              <a href="#mobile-gallery">
                Mobile apps <ArrowDown size={14} />
              </a>
              <a href="#ai-gallery">
                AI software <ArrowDown size={14} />
              </a>
            </div>
          </div>
        </section>
        <section id="selected" className="ax-selected-intro">
          <div className="ax-section-label">
            <span>WEB EXPERIENCES / THE DESIGN COLLECTION</span>
            <span>001 — 003</span>
          </div>
          <div className="ax-intro-row ax-reveal">
            <h2>
              Pick a world.
              <br />
              <em>Make it yours.</em>
            </h2>
            <div>
              <p>
                Different businesses. Entirely different personalities. Explore
                our first three interactive concepts, then let’s shape one
                around you.
              </p>
              <Link to="/showcase" className="ax-text-link">
                Explore the collection <ArrowUpRight size={21} />
              </Link>
            </div>
          </div>
        </section>
        <section
          className={`ax-worlds ${showroomReady && moving && wide ? "ax-gl-ready" : ""}`}
          ref={stage}
          style={{ backgroundColor: ["#692314", "#dfe6f2", "#173b32"][active] }}
          aria-label="Featured website concepts"
        >
          <div className="ax-world-controls">
            <span>
              SELECTED CONCEPTS <b>0{active + 1} / 03</b>
            </span>
            <div>
              {chapterCopy.map((chapter, i) => (
                <button
                  key={chapter.label}
                  onClick={() => goToChapter(i)}
                  aria-label={`View ${chapter.label} chapter`}
                  aria-pressed={active === i}
                >
                  <span />
                </button>
              ))}
            </div>
            <div className="ax-world-arrows">
              <button
                aria-label="Previous concept"
                onClick={() => goToChapter(active - 1)}
                disabled={active === 0}
              >
                <ArrowLeft size={20} />
              </button>
              <button
                aria-label="Next concept"
                onClick={() => goToChapter(active + 1)}
                disabled={active === 2}
              >
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
          {moving && wide && (
            <WorldShowroom progress={progress} onReady={setShowroomReady} />
          )}
          <div className="ax-world-rail" ref={rail}>
            {motionDesigns.map((design, i) => (
              <article
                className={`ax-world ax-world-${chapterCopy[i].className}`}
                id={`world-${i}`}
                key={design.slug}
                inert={moving && wide && active !== i}
              >
                <div className="ax-world-copy">
                  <span className="ax-kicker">{chapterCopy[i].eyebrow}</span>
                  <h3>
                    {chapterCopy[i].headline.split("\n").map((line) => (
                      <span key={line}>
                        {line}
                        <br />
                      </span>
                    ))}
                  </h3>
                  <p>{chapterCopy[i].body}</p>
                  <Link
                    to={`/showcase/${design.slug}`}
                    className="ax-world-link"
                  >
                    Enter the experience <ArrowUpRight size={22} />
                  </Link>
                  <span className="ax-world-note">
                    Original concept / Interactive demo
                  </span>
                </div>
                <Link
                  className="ax-world-screen"
                  to={`/showcase/${design.slug}`}
                  aria-label={`Explore ${design.name} live`}
                >
                  <MotionMedia
                    design={design}
                    auto
                    enabled={moving && !showroomReady}
                  />
                  <span className="ax-enter-circle">
                    <ArrowUpRight size={30} />
                  </span>
                </Link>
                <div className="ax-world-bottom">
                  <strong>{design.name}</strong>
                  <span>
                    {design.category} <i /> DESIGN + MOTION + DEVELOPMENT
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
        <ProductGalleries moving={moving} />
        <section id="capabilities" className="ax-capabilities">
          <div className="ax-section-label">
            <span>MORE THAN A GOOD FIRST LOOK</span>
            <span>BUILT FOR YOUR BUSINESS</span>
          </div>
          <div className="ax-capability-grid">
            <div className="ax-reveal">
              <h2>
                Beautiful is
                <br />
                just the
                <br />
                <em>beginning.</em>
              </h2>
              <p>
                The work behind the experience matters just as much. We connect
                design, engineering, and your business goals from the beginning.
              </p>
              <Link to="/start-project" className="ax-text-link">
                Let’s make something great <ArrowUpRight size={21} />
              </Link>
            </div>
            <div className="ax-service-list">
              {[
                [
                  "01",
                  "Strategy & direction",
                  "Start with the problem, the people, and the outcome. We define the product scope and visual direction before committing to a build.",
                  "DISCOVERY / PRODUCT STRATEGY / ART DIRECTION",
                ],
                [
                  "02",
                  "Experiences with presence",
                  "Distinctive interfaces, thoughtful interactions, and purposeful motion. We prototype the important journeys before building them.",
                  "UX / UI / INTERACTION / MOTION",
                ],
                [
                  "03",
                  "Engineering that connects",
                  "Frontend, backend, APIs, and data integrations shaped around your actual requirements. For AI and ML, that includes evaluation and human oversight.",
                  "SOFTWARE / DATA / INTEGRATIONS / AI",
                ],
                [
                  "04",
                  "Ready for what’s next",
                  "Test the important journeys, document the system, and prepare the handover. Agree monitoring, maintenance, and the next phase as your product grows.",
                  "VERIFICATION / LAUNCH / HANDOVER / SUPPORT",
                ],
              ].map(([number, title, body, tags], i) => (
                <details key={number} open={i === 0}>
                  <summary>
                    <span>{number}</span>
                    <h3>{title}</h3>
                    <Plus size={24} />
                  </summary>
                  <div>
                    <p>{body}</p>
                    <span>{tags}</span>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section id="process" className="ax-process">
          <div className="ax-process-heading ax-reveal">
            <span className="ax-kicker">FROM “WHAT IF” TO “IT’S LIVE”</span>
            <h2>
              Your ambition.
              <br />
              Our next project.
            </h2>
            <p>
              Start with a concept you love, a business problem, or a completely
              blank canvas. We’ll work out the right direction together.
            </p>
            <Link to="/start-project" className="ax-cta">
              <span>Tell us what you’re thinking</span>
              <span className="ax-cta-icon">
                <ArrowUpRight size={23} />
              </span>
            </Link>
          </div>
          <ol className="ax-steps">
            <li>
              <span>01</span>
              <div>
                <h3>Find the direction.</h3>
                <p>
                  Understand your business, users, constraints, and the outcome
                  worth building for.
                </p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <h3>Make it your own.</h3>
                <p>
                  Explore the visual direction and prototype the important
                  journeys, with clear review points.
                </p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <h3>Build with intention.</h3>
                <p>
                  Develop in working increments. Connect the right services,
                  evaluate the behaviour, and test the complete experience.
                </p>
              </div>
            </li>
            <li>
              <span>04</span>
              <div>
                <h3>Make your entrance.</h3>
                <p>
                  Prepare the release, document the handover, and agree what
                  support and growth look like next.
                </p>
              </div>
            </li>
          </ol>
        </section>
        <StudioFAQ />
        <div className="ax-studio-signoff">
          <FlowMark />
          <span>Independent thinking. Intentional design.</span>
          <span>From Ghana, with ambition. ↗</span>
        </div>
      </main>
    </StudioLayout>
  );
}
