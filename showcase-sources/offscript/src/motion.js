import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function setupMotion(reduced) {
  const video = document.querySelector('.motion-film video');
  const filmContainer = document.querySelector('.motion-film');
  const toggle = document.querySelector('.motion-toggle');
  const connection = navigator.connection;
  let paused = false;
  let videoFailed = false;
  let pending = false;
  let ticker;
  let heroFloat;
  function visible(element) {
    const bounds = element.getBoundingClientRect();
    return bounds.bottom > 0 && bounds.top < innerHeight && bounds.width > 0;
  }
  const backgroundAllowed = () => !paused && !reduced.matches && !document.hidden && !document.querySelector('dialog[open]');
  const filmAllowed = () => backgroundAllowed() && !connection?.saveData && visible(filmContainer) && !videoFailed;
  function sync() {
    toggle.hidden = reduced.matches;
    ticker?.paused(!backgroundAllowed() || !visible(document.querySelector('.ticker')));
    heroFloat?.paused(!backgroundAllowed() || !visible(document.querySelector('.hero-stage')) || scrollY > 45);
    if (!filmAllowed()) { video.pause(); return; }
    if (!video.getAttribute('src')) { video.src = video.dataset.src; video.load(); }
    if (pending || !video.paused) return;
    pending = true;
    video.play().then(() => {
      if (!filmAllowed()) video.pause();
      else filmContainer.classList.add('is-ready');
    }).catch(() => { if (video.readyState < 2) filmContainer.classList.remove('is-ready'); }).finally(() => { pending = false; });
  }
  video.addEventListener('error', () => { videoFailed = true; filmContainer.classList.remove('is-ready'); });
  video.addEventListener('playing', () => { if (!filmAllowed()) video.pause(); else filmContainer.classList.add('is-ready'); });
  const observer = new IntersectionObserver(sync, { threshold: [0, .1] });
  [filmContainer, document.querySelector('.hero-stage'), document.querySelector('.ticker')].forEach(element => observer.observe(element));
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  connection?.addEventListener('change', sync);
  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.setAttribute('aria-label', paused ? 'Play ambient motion' : 'Pause ambient motion');
    toggle.querySelector('.motion-label').textContent = paused ? 'Motion off' : 'Motion on';
    toggle.querySelector('.motion-glyph').textContent = paused ? '▷' : 'Ⅱ';
    sync();
  });
  async function animate() {
    await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 1800))]);
    const match = gsap.matchMedia();
    match.add({ desktop: '(min-width: 701px)', mobile: '(max-width: 700px)', motion: '(prefers-reduced-motion: no-preference)', pointer: '(pointer: fine)' }, context => {
      const { desktop, motion, pointer } = context.conditions;
      if (!motion) return;
      if (scrollY < 80) {
        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .from('.hero-title', { clipPath: 'inset(0 0 100% 0)', y: 30, duration: 1.1, clearProps: 'clipPath,transform' }, .1)
          .from('.product-tilt', { y: -75, rotation: -12, scale: .84, opacity: 0, duration: 1.4 }, .15)
          .from('.hero-sticker', { scale: 0, rotation: -30, duration: .7, ease: 'back.out(1.3)' }, .9)
          .from('.hero-bottom > *, .hero-kicker > *', { y: 16, opacity: 0, duration: .7, clearProps: 'opacity,transform' }, .6);
      }
      heroFloat = gsap.to('.hero-shoe', { y: -10, duration: 2.6, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 1.5 });
      const scroll = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { id: 'product-opening', trigger: '.hero', pin: '.hero-stage', start: 'top top', end: () => `+=${innerHeight * (desktop ? 1.4 : 1.1)}`, scrub: .8, invalidateOnRefresh: true, onUpdate: sync } });
      scroll.to('.hero-go', { xPercent: -80, autoAlpha: 0, duration: .45 }, 0)
        .to('.hero-offscript', { xPercent: 40, autoAlpha: 0, duration: .5 }, 0)
        .to('.hero-bottom, .hero-kicker, .hero-sticker', { autoAlpha: 0, duration: .18 }, 0)
        .to('.blue-field', { opacity: 1, duration: .4 }, .12)
        .to('.hero-product', { x: () => desktop ? -innerWidth * .29 : -innerWidth * .06, y: () => desktop ? innerHeight * .04 : innerHeight * .28, scale: desktop ? .92 : .9, rotation: desktop ? -23 : -4, duration: .7, ease: 'power2.inOut' }, .08)
        .to('.shoe-shadow', { autoAlpha: 0, duration: .2 }, .1)
        .fromTo('.second-scene', { x: 45, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .33 }, .58)
        .to('.scene-progress i', { scaleX: 1, duration: 1 }, 0)
        .to({}, { duration: .15 });
      ticker = gsap.to('.ticker>div', { xPercent: -50, duration: 24, repeat: -1, ease: 'none' });
      gsap.fromTo('.campaign-image', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.campaign', start: 'top bottom', end: 'bottom top', scrub: .8 } });
      gsap.fromTo('.campaign-content', { y: 30 }, { y: -30, ease: 'none', scrollTrigger: { trigger: '.campaign', start: 'top bottom', end: 'bottom top', scrub: .8 } });
      gsap.fromTo('.detail-product', { rotation: 10, y: 25 }, { rotation: -7, y: -15, ease: 'none', scrollTrigger: { trigger: '.design', start: 'top 85%', end: 'bottom 15%', scrub: .8 } });
      const hero = document.querySelector('.hero-stage');
      const tilt = document.querySelector('.product-tilt');
      const rx = gsap.quickTo(tilt, 'rotationX', { duration: .8, ease: 'power3.out' });
      const ry = gsap.quickTo(tilt, 'rotationY', { duration: .8, ease: 'power3.out' });
      const track = event => {
        if (!pointer || !backgroundAllowed()) return;
        rx((.5 - event.clientY / innerHeight) * 8);
        ry((event.clientX / innerWidth - .5) * 10);
      };
      const reset = () => { rx(0); ry(0); };
      hero.addEventListener('pointermove', track);
      hero.addEventListener('pointerleave', reset);
      sync();
      return () => { hero.removeEventListener('pointermove', track); hero.removeEventListener('pointerleave', reset); ticker = null; heroFloat = null; };
    });
    ScrollTrigger.refresh();
    sync();
  }
  animate();
  sync();
  return { sync };
}
