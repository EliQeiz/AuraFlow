// Films are progressively enhanced. The poster is always usable without playback.
export function createFilmController(reducedMotion) {
  const button = document.querySelector('.motion-control');
  const connection = navigator.connection;
  let userPaused = false;
  const films = [...document.querySelectorAll('.film')].map(element => ({
    element, video: element.querySelector('video'), failed: false, pending: false,
  })).filter(film => film.video);
  const restricted = () => reducedMotion.matches || connection?.saveData;
  function visible(film) {
    if (film.element.closest('[hidden]')) return false;
    const rect = film.element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight;
  }
  const allowed = film => !restricted() && !userPaused && !document.hidden && !document.querySelector('dialog[open]') && visible(film);
  function sync() {
    button.hidden = restricted();
    films.forEach(film => {
      const { video, element } = film;
      if (!allowed(film) || film.failed) { video.pause(); return; }
      if (!video.getAttribute('src')) {
        video.src = innerWidth <= 700 && video.dataset.mobile ? video.dataset.mobile : video.dataset.src;
        video.load();
      }
      if (film.pending || !video.paused) return;
      film.pending = true;
      video.play().then(() => {
        if (!allowed(film)) video.pause();
        else element.classList.add('is-ready');
      }).catch(() => {
        // A blocked autoplay or interrupted play leaves the still visible.
        if (video.readyState < 2) element.classList.remove('is-ready');
      }).finally(() => { film.pending = false; });
    });
  }
  const observer = new IntersectionObserver(sync, { threshold: [0, .02, .15] });
  films.forEach(film => {
    observer.observe(film.element);
    film.video.addEventListener('error', () => {
      film.failed = true;
      film.element.classList.remove('is-ready');
      film.video.pause();
    });
    film.video.addEventListener('playing', () => {
      if (!allowed(film)) film.video.pause();
      else film.element.classList.add('is-ready');
    });
  });
  button.addEventListener('click', () => {
    userPaused = !userPaused;
    button.setAttribute('aria-pressed', String(userPaused));
    button.setAttribute('aria-label', userPaused ? 'Play background films' : 'Pause background films');
    button.querySelector('span').textContent = userPaused ? 'Play films' : 'Pause films';
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  connection?.addEventListener('change', sync);
  window.addEventListener('resize', sync);
  sync();
  return { sync };
}
