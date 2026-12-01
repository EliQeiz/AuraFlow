import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

export function setupMotion(reduced) {
  const video = document.querySelector(".fire-scene video");
  const scene = document.querySelector(".fire-scene");
  const toggle = document.querySelector(".motion-toggle");
  const connection = navigator.connection;
  const reveal = document.querySelector(".flavour-reveal");
  const heroCopy = document.querySelector(".hero-copy");
  const header = document.querySelector(".header");
  let paused = false;
  let videoFailed = false;
  let pending = false;
  let ticker;
  let float;
  let refreshTimer;
  const visible = (element) => {
    const box = element.getBoundingClientRect();
    return box.bottom > 0 && box.top < innerHeight;
  };
  const allowed = () =>
    !paused &&
    !reduced.matches &&
    !document.hidden &&
    !document.querySelector("dialog[open]");
  const filmAllowed = () =>
    allowed() && !connection?.saveData && visible(scene) && !videoFailed;
  function sync() {
    toggle.hidden = reduced.matches;
    ticker?.paused(!allowed() || !visible(document.querySelector(".ticker")));
    float?.paused(
      !allowed() ||
        !visible(document.querySelector(".hero-stage")) ||
        scrollY > 30,
    );
    if (!filmAllowed()) {
      video.pause();
      return;
    }
    if (!video.getAttribute("src")) {
      video.src = video.dataset.src;
      video.load();
    }
    if (pending || !video.paused) return;
    pending = true;
    video
      .play()
      .then(() => {
        if (!filmAllowed()) video.pause();
        else scene.classList.add("is-ready");
      })
      .catch(() => {
        if (video.readyState < 2) scene.classList.remove("is-ready");
      })
      .finally(() => {
        pending = false;
      });
  }
  video.addEventListener("error", () => {
    videoFailed = true;
    scene.classList.remove("is-ready");
  });
  video.addEventListener("playing", () => {
    if (!filmAllowed()) video.pause();
    else scene.classList.add("is-ready");
  });
  const observer = new IntersectionObserver(sync, { threshold: [0, 0.1] });
  [
    scene,
    document.querySelector(".hero-stage"),
    document.querySelector(".ticker"),
  ].forEach((element) => observer.observe(element));
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
  connection?.addEventListener("change", sync);
  toggle.addEventListener("click", () => {
    paused = !paused;
    toggle.setAttribute("aria-pressed", String(paused));
    toggle.setAttribute(
      "aria-label",
      paused ? "Play ambient motion" : "Pause ambient motion",
    );
    toggle.querySelector(".motion-label").textContent = paused
      ? "Motion off"
      : "Motion on";
    toggle.querySelector(".motion-glyph").textContent = paused ? "▷" : "Ⅱ";
    sync();
  });
  function headerState() {
    header.classList.toggle("is-scrolled", scrollY > 35);
  }
  window.addEventListener("scroll", headerState, { passive: true });
  headerState();
  async function animate() {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 1800)),
    ]);
    const match = gsap.matchMedia();
    match.add(
      {
        desktop: "(min-width: 901px) and (min-height: 760px)",
        motion: "(prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const { desktop, motion } = context.conditions;
        if (!motion) return;
        if (scrollY < 50) {
          gsap
            .timeline({ defaults: { ease: "power3.out" } })
            .from(
              ".hero h1",
              {
                clipPath: "inset(0 0 100% 0)",
                duration: 1.1,
                clearProps: "clipPath",
              },
              0.1,
            )
            .from(
              ".plate-intro",
              {
                scale: 0.7,
                rotation: -35,
                opacity: 0,
                duration: 1.4,
                clearProps: "transform,opacity",
              },
              0.1,
            )
            .from(
              ".hero-sticker",
              {
                scale: 0,
                duration: 0.6,
                ease: "back.out(1.5)",
                clearProps: "scale",
              },
              0.9,
            );
        }
        float = gsap.to(".hero-plate", {
          rotation: 4,
          duration: 4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: 1.5,
        });
        ticker = gsap.to(".ticker-track", {
          xPercent: -50,
          duration: 26,
          repeat: -1,
          ease: "none",
        });
        if (desktop) {
          const timeline = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: ".hero",
              pin: ".hero-stage",
              start: "top top",
              end: () => `+=${innerHeight * 1.05}`,
              scrub: 0.8,
              invalidateOnRefresh: true,
              onUpdate(self) {
                const active = self.progress > 0.58;
                reveal.inert = !active;
                reveal.setAttribute("aria-hidden", String(!active));
                heroCopy.inert = self.progress > 0.3;
                sync();
              },
            },
          });
          timeline
            .to(".hero-copy", { x: -80, autoAlpha: 0, duration: 0.3 }, 0)
            .to(
              ".hero-sticker, .scroll-cue",
              { autoAlpha: 0, duration: 0.2 },
              0,
            )
            .to(
              ".hero-stage",
              { backgroundColor: "#ffcf55", duration: 0.55 },
              0.1,
            )
            .to(
              ".hero-platter",
              {
                x: () => -innerWidth * 0.43,
                y: () => innerHeight * 0.01,
                scale: 0.92,
                rotation: 65,
                duration: 0.8,
                ease: "power2.inOut",
              },
              0.05,
            )
            .fromTo(
              ".flavour-reveal",
              { autoAlpha: 0, x: 45 },
              { autoAlpha: 1, x: 0, duration: 0.35 },
              0.58,
            )
            .to(".hero-progress i", { scaleX: 1, duration: 1 }, 0)
            .to({}, { duration: 0.15 });
        }
        gsap.fromTo(
          ".company-photo",
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: ".company-section",
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          },
        );
        gsap.fromTo(
          ".company-stamp",
          { rotation: -10 },
          {
            rotation: 15,
            ease: "none",
            scrollTrigger: {
              trigger: ".company-section",
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          },
        );
        sync();
        return () => {
          ticker = null;
          float = null;
          reveal.inert = true;
          reveal.setAttribute("aria-hidden", "true");
          heroCopy.inert = false;
        };
      },
    );
    ScrollTrigger.refresh();
    sync();
  }
  animate();
  sync();
  return {
    sync,
    refresh() {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 120);
    },
  };
}
