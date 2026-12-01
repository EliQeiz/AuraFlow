import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createFilmController } from './films.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const films = createFilmController(reducedMotion);
const menu = $('#menu-dialog');
const planner = $('#planner');
const dining = $('#dining');
const form = $('#stay-form');
const menuButton = $('.menu-button');
const returnFocus = new WeakMap();

function openDialog(dialog, source) {
  $$('dialog[open]').forEach(open => open.close());
  returnFocus.set(dialog, source || document.activeElement);
  dialog.showModal();
  films.sync();
  if (dialog === menu) {
    menuButton.setAttribute('aria-expanded', 'true');
    if (!reducedMotion.matches) {
      gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .65, ease: 'power3.inOut', clearProps: 'clipPath' });
      gsap.fromTo($$('nav a', menu), { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .7, stagger: .07, delay: .2, clearProps: 'all' });
    }
  }
}
$$('dialog').forEach(dialog => {
  $('[data-close]', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    menuButton.setAttribute('aria-expanded', 'false');
    films.sync();
    const focusTarget = returnFocus.get(dialog);
    if (!$('dialog[open]') && focusTarget?.isConnected) focusTarget.focus({ preventScroll: true });
  });
});
menuButton.addEventListener('click', () => openDialog(menu, menuButton));
$$('nav a', menu).forEach(link => link.addEventListener('click', () => menu.close()));
$('[data-dining]').addEventListener('click', event => openDialog(dining, event.currentTarget));

// Each tab has a real panel; only the selected room can play or receive focus.
const tabs = $$('[data-tab]');
let currentRoom = 'terrace';
let changingRoom = false;
function selectRoom(name, focus = false) {
  if (currentRoom === name || changingRoom) return;
  const applyRoom = () => {
    currentRoom = name;
    tabs.forEach(tab => {
      const active = tab.dataset.tab === name;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
      if (active && focus) tab.focus({ preventScroll: true });
    });
    films.sync();
  };
  if (reducedMotion.matches) { applyRoom(); return; }
  changingRoom = true;
  gsap.timeline({ onComplete: () => { changingRoom = false; } })
    .set('.room-wipe', { transformOrigin: 'left' })
    .to('.room-wipe', { scaleX: 1, duration: .35, ease: 'power3.inOut' })
    .call(applyRoom)
    .set('.room-wipe', { transformOrigin: 'right' })
    .to('.room-wipe', { scaleX: 0, duration: .55, ease: 'power3.inOut' });
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectRoom(tab.dataset.tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    selectRoom(tabs[next].dataset.tab, true);
  });
});
$('.next-room').addEventListener('click', () => selectRoom(currentRoom === 'terrace' ? 'suite' : 'terrace'));

const dateString = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const addDay = value => { const date = new Date(`${value}T12:00:00`); date.setDate(date.getDate() + 1); return dateString(date); };
function refreshDates() {
  form.elements.arrival.min = dateString(new Date());
  form.elements.departure.min = addDay(form.elements.arrival.value || form.elements.arrival.min);
}
refreshDates();
form.elements.arrival.addEventListener('change', refreshDates);
let itinerary = '';
$$('[data-plan]').forEach(button => button.addEventListener('click', () => {
  if (button.dataset.room) form.elements.room.value = button.dataset.room;
  refreshDates();
  form.hidden = false;
  $('.itinerary').hidden = true;
  $('.form-error').textContent = '';
  openDialog(planner, menu.contains(button) ? menuButton : button);
}));
form.addEventListener('submit', event => {
  event.preventDefault();
  refreshDates();
  if (!form.reportValidity()) return;
  const { arrival, departure, room, guests } = form.elements;
  if (!arrival.value || !departure.value || departure.value <= arrival.value || arrival.value < dateString(new Date())) {
    $('.form-error').textContent = 'Choose an arrival from today onward and a departure after arrival.';
    return;
  }
  const nights = Math.round((Date.parse(departure.value) - Date.parse(arrival.value)) / 86400000);
  const format = value => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${value}T12:00:00`));
  const roomName = room.value === 'suite' ? 'The Lincoln Suite' : 'The Terrace Room';
  const summary = `${format(arrival.value)} – ${format(departure.value)}. ${nights} ${nights === 1 ? 'night' : 'nights'} in ${roomName}, for ${guests.value} ${guests.value === '1' ? 'guest' : 'guests'}.`;
  $('.itinerary-text').textContent = summary;
  itinerary = `LINCOLN HOTEL\nA slower kind of stay.\n\n${summary}\nAgona Swedru, Ghana\n\nSAMPLE ITINERARY ONLY\nThis is an independent hospitality design concept by Auraflow. No reservation has been made. No availability or pricing has been confirmed.\n`;
  form.hidden = true;
  $('.itinerary').hidden = false;
  $('#download-plan').focus({ preventScroll: true });
});
$('.edit-plan').addEventListener('click', () => {
  $('.itinerary').hidden = true;
  form.hidden = false;
  form.elements.arrival.focus();
});
$('#download-plan').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([itinerary], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'lincoln-sample-itinerary.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$('.back-top').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  $('.site-header .brand').focus({ preventScroll: true });
});

async function choreograph() {
  // Font metrics must settle before the SVG letter window and pinned scene are measured.
  await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 1800))]);
  const match = gsap.matchMedia();
  match.add({ desktop: '(min-width: 701px)', mobile: '(max-width: 700px)', motion: '(prefers-reduced-motion: no-preference)' }, context => {
    const { desktop, motion } = context.conditions;
    if (!motion) return;
    if (window.scrollY < 100) {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.hero-film', { scale: 1.11, duration: 1.8 }, 0)
        .from('.hero-word span', { yPercent: 115, duration: 1.25, stagger: .055 }, .12)
        .from('.hero-copy, .hero-location', { y: 24, autoAlpha: 0, duration: .9 }, .5)
        .from('.site-header, .hero-bottom', { autoAlpha: 0, duration: .8 }, .75);
    }
    gsap.set('.word-window', { scale: 5.5 });
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { id: 'opening', trigger: '.opening', pin: '.opening-stage', start: 'top top', end: () => `+=${window.innerHeight * (desktop ? 1.65 : 1.05)}`, scrub: .75, invalidateOnRefresh: true },
    })
      .to('.hero-copy, .hero-location, .hero-bottom, .hero-word', { autoAlpha: 0, y: -45, duration: .2 }, 0)
      .to('.hero-shade', { autoAlpha: 0, duration: .3 }, .05)
      .to('.word-window', { autoAlpha: 1, duration: .1 }, .14)
      .to('.word-window', { scale: 1, duration: .72, ease: 'power2.inOut' }, .15)
      .to('.window-caption', { autoAlpha: 1, duration: .2 }, .78)
      .to({}, { duration: .18 });
    gsap.fromTo('.story-photo-left', { y: desktop ? 100 : 25, rotation: -12 }, { y: desktop ? -70 : -20, rotation: -4, ease: 'none', scrollTrigger: { trigger: '.story-composition', start: 'top bottom', end: 'bottom top', scrub: 1 } });
    gsap.fromTo('.story-photo-right', { y: desktop ? -75 : -20, rotation: 12 }, { y: desktop ? 65 : 20, rotation: 4, ease: 'none', scrollTrigger: { trigger: '.story-composition', start: 'top bottom', end: 'bottom top', scrub: 1 } });
    gsap.fromTo('.sun-symbol', { rotation: 0 }, { rotation: 120, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: 1 } });
    gsap.fromTo('.room-gallery', { clipPath: 'inset(0 8% 0 8%)' }, { clipPath: 'inset(0 0% 0 0%)', ease: 'none', scrollTrigger: { trigger: '.room-gallery', start: 'top 90%', end: 'top 25%', scrub: .7 } });
    gsap.fromTo('.table-script', { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: '.table-section', start: 'top bottom', end: 'bottom top', scrub: 1 } });
    gsap.fromTo('.closing-film', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.last-light', start: 'top bottom', end: 'bottom top', scrub: .7 } });
  });
  ScrollTrigger.refresh();
}
choreograph();
