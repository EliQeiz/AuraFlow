import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { products, sizes, money, loadBag, saveBag } from './catalog.js';
import { setupMotion } from './motion.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const menu = $('#menu');
const productDialog = $('#product-dialog');
const bagDialog = $('#bag');
const guide = $('#guide');
const filmDialog = $('#film');
const menuTrigger = $('.menu-trigger');
const focusReturns = new WeakMap();
const motion = setupMotion(reduced);
let bag = loadBag();
let activeProduct = 'alloy';
let activeSize = null;

function announce(message) { $('.announcer').textContent = message; }
function openDialog(dialog, source, stack = false) {
  if (!stack) $$('dialog[open]').forEach(open => open.close());
  focusReturns.set(dialog, source || document.activeElement);
  dialog.showModal();
  motion.sync();
  if (dialog === menu) menuTrigger.setAttribute('aria-expanded', 'true');
  if (!reduced.matches) {
    if (dialog === bagDialog) gsap.fromTo(dialog, { xPercent: 100 }, { xPercent: 0, duration: .5, ease: 'power3.out', clearProps: 'transform' });
    else if (dialog === menu) gsap.fromTo(dialog, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)', duration: .6, ease: 'power3.inOut', clearProps: 'clipPath' });
    else gsap.fromTo(dialog, { y: 15, opacity: 0 }, { y: 0, opacity: 1, duration: .3, clearProps: 'transform,opacity' });
  }
}
$$('dialog').forEach(dialog => {
  $$('[data-close]', dialog).forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog === menu) menuTrigger.setAttribute('aria-expanded', 'false');
    if (dialog === filmDialog) $('video', filmDialog).pause();
    motion.sync();
    const source = focusReturns.get(dialog);
    const topDialog = $$('dialog[open]').at(-1);
    if (source?.isConnected && (!topDialog || topDialog.contains(source)) && !source.closest('dialog:not([open])')) source.focus({ preventScroll: true });
  });
});
menuTrigger.addEventListener('click', () => openDialog(menu, menuTrigger));
$$('nav a', menu).forEach(link => link.addEventListener('click', () => menu.close()));
$$('[data-guide]').forEach(button => button.addEventListener('click', () => openDialog(guide, button, true)));
$('[data-about]').addEventListener('click', event => openDialog($('#about'), event.currentTarget));
$('.back-top').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' });
  $('.header .wordmark').focus({ preventScroll: true });
});

function selectProduct(id, animate = false) {
  if (!Object.hasOwn(products, id)) return;
  activeProduct = id;
  const product = products[id];
  $('#product-title').textContent = product.name.toUpperCase();
  $('#product-image').src = product.image;
  $('#product-image').alt = `${product.name}, ${product.description}`;
  $('#colour-name').textContent = product.colour;
  $$('.colour-swatch').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.colour === id)));
  if (animate && !reduced.matches) gsap.fromTo('#product-image', { opacity: .2, x: 15 }, { opacity: 1, x: 0, duration: .4, clearProps: 'opacity,transform' });
}
sizes.forEach(size => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = String(size);
  button.setAttribute('aria-label', `EU ${size}`);
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    activeSize = size;
    $$('.sizes button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    $('.size-error').textContent = '';
  });
  $('.sizes').append(button);
});
$$('[data-product]').forEach(button => button.addEventListener('click', () => {
  activeSize = null;
  $$('.sizes button').forEach(size => size.setAttribute('aria-pressed', 'false'));
  $('.size-error').textContent = '';
  selectProduct(button.dataset.product);
  openDialog(productDialog, button);
  productDialog.scrollTop = 0;
}));
$$('[data-colour]').forEach(button => button.addEventListener('click', () => selectProduct(button.dataset.colour, true)));

function bagCount() { return bag.reduce((sum, item) => sum + item.quantity, 0); }
function bagTotal() { return bag.reduce((sum, item) => sum + item.quantity * products[item.product].price, 0); }
function renderBag() {
  const count = bagCount();
  $$('[data-cart-count]').forEach(element => { element.textContent = String(count); });
  $('.bag-trigger').setAttribute('aria-label', `Open bag, ${count} ${count === 1 ? 'item' : 'items'}`);
  const container = $('.bag-items');
  container.replaceChildren();
  bag.forEach(item => {
    const product = products[item.product];
    const row = document.createElement('article');
    row.className = 'bag-item';
    // All interpolated values come from the static catalogue or validated numeric state.
    row.innerHTML = `<div class="bag-item-image"><img src="${product.image}" alt="${product.name}"></div><div><h3>${product.name}</h3><p>EU ${item.size} / ${product.colour}</p><span class="bag-item-price">${money(product.price * item.quantity)}</span><div class="bag-item-controls"><div class="quantity"><button data-quantity="-1" aria-label="Decrease ${product.name} size ${item.size} quantity">−</button><span>${item.quantity}</span><button data-quantity="1" aria-label="Increase ${product.name} size ${item.size} quantity" ${item.quantity >= 9 ? 'disabled' : ''}>+</button></div><button class="remove-item">Remove</button></div></div>`;
    const update = (delta, remove = false) => {
      const nextQuantity = remove ? 0 : Math.min(9, item.quantity + delta);
      if (nextQuantity <= 0) bag = bag.filter(entry => entry !== item);
      else item.quantity = nextQuantity;
      saveBag(bag);
      renderBag();
      announce(`${product.name} ${nextQuantity ? `quantity ${nextQuantity}` : 'removed from bag'}.`);
      $('.close-button', bagDialog).focus({ preventScroll: true });
    };
    $$('[data-quantity]', row).forEach(button => button.addEventListener('click', () => update(Number(button.dataset.quantity))));
    $('.remove-item', row).addEventListener('click', () => update(0, true));
    container.append(row);
  });
  $('.bag-empty').hidden = count > 0;
  $('.bag-summary').hidden = count === 0;
  $('#bag-total').textContent = money(bagTotal());
}
renderBag();
$$('[data-bag]').forEach(button => button.addEventListener('click', () => { renderBag(); openDialog(bagDialog, menu.contains(button) ? menuTrigger : button); }));
$('.add-to-bag').addEventListener('click', () => {
  if (!activeSize) {
    $('.size-error').textContent = 'Choose your EU size before adding to your bag.';
    $('.sizes button').focus();
    return;
  }
  const existing = bag.find(item => item.product === activeProduct && item.size === activeSize);
  if (existing?.quantity >= 9) { $('.size-error').textContent = 'This demo allows up to 9 pairs of each colour and size.'; return; }
  if (existing) existing.quantity += 1;
  else bag.push({ product: activeProduct, size: activeSize, quantity: 1 });
  saveBag(bag);
  renderBag();
  announce(`${products[activeProduct].name}, EU ${activeSize}, added to your bag.`);
  openDialog(bagDialog, $('.bag-trigger'));
});
$('[data-browse]').addEventListener('click', () => {
  bagDialog.close();
  $('#collection').scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
});
$('#review-order').addEventListener('click', event => {
  if (!bag.length) return;
  const lines = $('.review-lines');
  lines.replaceChildren();
  bag.forEach(item => {
    const row = document.createElement('div');
    row.className = 'review-line';
    const label = document.createElement('span');
    label.textContent = `${products[item.product].name} / EU ${item.size} × ${item.quantity}`;
    const price = document.createElement('strong');
    price.textContent = money(products[item.product].price * item.quantity);
    row.append(label, price);
    lines.append(row);
  });
  $('.review-total').textContent = `Demo subtotal: ${money(bagTotal())} USD`;
  openDialog($('#review'), $('.bag-trigger'));
});

const detailPanels = $$('.design-notes details');
function markDetail(id) { $$('.hotspot').forEach(button => button.classList.toggle('is-active', button.dataset.detail === id)); }
detailPanels.forEach(panel => panel.addEventListener('toggle', () => {
  if (panel.open) {
    detailPanels.forEach(other => { if (other !== panel) other.open = false; });
    markDetail(panel.id);
  } else if (!detailPanels.some(other => other.open)) markDetail(null);
}));
$$('[data-detail]').forEach(button => button.addEventListener('click', () => {
  const panel = document.getElementById(button.dataset.detail);
  panel.open = true;
  markDetail(panel.id);
  if (innerWidth < 701) panel.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'center' });
}));
markDetail('mesh');
$('[data-film-open]').addEventListener('click', event => {
  const video = $('video', filmDialog);
  if (!video.src) video.src = '/showcases/offscript/campaign/street.mp4';
  openDialog(filmDialog, event.currentTarget);
  video.play().catch(() => { /* Native playback controls remain available. */ });
});
window.addEventListener('storage', event => {
  if (event.key === 'offscript.demo.bag.v1' || event.key === null) { bag = loadBag(); renderBag(); }
});
