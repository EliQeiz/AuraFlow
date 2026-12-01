import "./styles.css";
import {
  dishes,
  heats,
  extras,
  money,
  getDish,
  getHeat,
  unitPrice,
  rowKey,
  validateBasket,
} from "./catalog.js";
import { setupMotion } from "./motion.js";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const icon = (name) =>
  `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const storageKey = "jollofvibes.demo.basket.v1";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let preferredHeat = "medium";
let quantity = 1;
let selectedDish = dishes[0];
let basket = [];
let storageAvailable = true;
let returnFocus;
let motion;
try {
  basket = validateBasket(JSON.parse(localStorage.getItem(storageKey) || "[]"));
} catch {
  basket = [];
}

function announce(message) {
  $("#announcement").textContent = "";
  requestAnimationFrame(() => {
    $("#announcement").textContent = message;
  });
}
function showDialog(id, preserveFocus = false) {
  if (!preserveFocus) returnFocus = document.activeElement;
  $$("dialog[open]").forEach((dialog) => dialog.close());
  const dialog = $(id);
  dialog.showModal();
  dialog.scrollTop = 0;
  motion?.sync();
}
function closeDialog(dialog) {
  dialog.close();
}
$$("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target.closest("[data-close]")) closeDialog(dialog);
    else if (event.target === dialog) {
      const box = dialog.getBoundingClientRect();
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      )
        closeDialog(dialog);
    }
  });
  dialog.addEventListener("close", () => {
    if (!$("dialog[open]") && returnFocus?.isConnected)
      returnFocus.focus({ preventScroll: true });
    motion?.sync();
  });
});

function menuCard(dish) {
  return `<article class="menu-card" data-category="${dish.id}" style="--dish-colour:${dish.colour}">
    <button class="dish-art" data-dish="${dish.id}" aria-label="Customise ${dish.name}"><img src="${dish.image}" alt="${dish.name}: ${dish.category.toLowerCase()} jollof with plantain and slaw" width="900" height="900" loading="lazy"/><span class="dish-tag">${dish.category}</span><span class="dish-open">${icon("plus")}</span></button>
    <h3>${dish.name}</h3><p class="dish-description">${dish.description}</p><div class="dish-bottom"><span class="dish-price">${money(dish.price)}</span><button class="dish-customise" data-dish="${dish.id}" aria-label="Choose ${dish.name}">Make it yours ${icon("up")}</button></div></article>`;
}
$("#menu-grid").innerHTML = dishes.map(menuCard).join("");
$$("[data-filter]").forEach((button) =>
  button.addEventListener("click", () => {
    $$("[data-filter]").forEach((item) =>
      item.setAttribute("aria-pressed", String(item === button)),
    );
    $$(".menu-card").forEach((card) => {
      card.hidden =
        button.dataset.filter !== "all" &&
        card.dataset.category !== button.dataset.filter;
    });
    announce(
      button.dataset.filter === "all"
        ? "Showing all three plates."
        : `Showing ${button.textContent.toLowerCase()} plates.`,
    );
    motion?.refresh();
  }),
);

function setHeat(id) {
  const heat = getHeat(id);
  if (!heat) return;
  preferredHeat = id;
  $$("[data-heat]").forEach((button) =>
    button.setAttribute("aria-pressed", String(button.dataset.heat === id)),
  );
  $("#heat-title").textContent = heat.title;
  $("#heat-description").textContent = heat.description;
}
$$("[data-heat]").forEach((button) =>
  button.addEventListener("click", () => setHeat(button.dataset.heat)),
);

function selection() {
  const data = new FormData($("#dish-form"));
  return {
    dish: selectedDish.id,
    heat: data.get("heat") || "medium",
    extras: data.getAll("extras").sort(),
    quantity,
  };
}
function updateDishTotal() {
  $("#dish-quantity").textContent = String(quantity);
  $("#dish-total").textContent = money(unitPrice(selection()) * quantity);
  $('[data-dish-quantity="-1"]').disabled = quantity <= 1;
  $('[data-dish-quantity="1"]').disabled = quantity >= 20;
}
function openDish(id) {
  const dish = getDish(id);
  if (!dish) return;
  selectedDish = dish;
  quantity = 1;
  $("#dish-title").textContent = dish.name;
  $("#dish-description").textContent = dish.description;
  $("#dish-image").src = dish.image;
  $("#dish-image").alt =
    `${dish.name}, ${dish.category.toLowerCase()} jollof with plantain and slaw`;
  $(".dish-visual").style.backgroundColor = dish.colour;
  $("#dish-heat").innerHTML = heats
    .map(
      (heat) =>
        `<label><input type="radio" name="heat" value="${heat.id}" ${heat.id === preferredHeat ? "checked" : ""}/><span>${heat.name}</span></label>`,
    )
    .join("");
  $("#dish-extras").innerHTML = extras
    .map(
      (extra) =>
        `<label class="extra-option"><input type="checkbox" name="extras" value="${extra.id}"/><span>${extra.name}</span><span class="extra-price">+${money(extra.price)}</span></label>`,
    )
    .join("");
  updateDishTotal();
  showDialog("#dish-dialog");
}
document.addEventListener("click", (event) => {
  const dishButton = event.target.closest("[data-dish]");
  if (dishButton) openDish(dishButton.dataset.dish);
});
$("#dish-form").addEventListener("change", updateDishTotal);
$$("[data-dish-quantity]").forEach((button) =>
  button.addEventListener("click", () => {
    quantity = Math.max(
      1,
      Math.min(20, quantity + Number(button.dataset.dishQuantity)),
    );
    updateDishTotal();
  }),
);

function total() {
  return basket.reduce((sum, row) => sum + unitPrice(row) * row.quantity, 0);
}
function optionsText(row) {
  return [
    getHeat(row.heat).name,
    ...row.extras.map((id) => extras.find((extra) => extra.id === id).name),
  ].join(" · ");
}
function saveBasket() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(basket));
  } catch {
    storageAvailable = false;
  }
  renderBasket();
}
function renderBasket() {
  const count = basket.reduce((sum, row) => sum + row.quantity, 0);
  $$("[data-count]").forEach((element) => {
    element.textContent = String(count);
  });
  $$("[data-basket]").forEach((element) =>
    element.setAttribute(
      "aria-label",
      `Open basket, ${count} ${count === 1 ? "item" : "items"}`,
    ),
  );
  $("#basket-summary").hidden = !basket.length;
  $("#storage-note").hidden = storageAvailable;
  $("#basket-total").textContent = money(total());
  if (!basket.length) {
    $("#basket-items").innerHTML =
      `<div class="basket-empty">${icon("bag")}<h3>A little empty. For now.</h3><p>Your next favourite plate is waiting.</p><button class="button button-red" id="browse-menu">Explore the menu</button></div>`;
    return;
  }
  $("#basket-items").innerHTML = basket
    .map((row, index) => {
      const dish = getDish(row.dish);
      const label = `${dish.name}, ${optionsText(row)}`;
      return `<article class="basket-row"><img src="${dish.image}" width="88" height="88" alt="${dish.name}"/><div><div class="basket-row-top"><h3>${dish.name}</h3><strong>${money(unitPrice(row) * row.quantity)}</strong></div><p>${optionsText(row)}</p><div class="basket-row-controls"><div class="quantity-control"><button data-change="-1" data-index="${index}" aria-label="Decrease ${label} quantity" ${row.quantity <= 1 ? "disabled" : ""}>${icon("minus")}</button><output aria-label="${label} quantity">${row.quantity}</output><button data-change="1" data-index="${index}" aria-label="Increase ${label} quantity" ${row.quantity >= 20 ? "disabled" : ""}>${icon("plus")}</button></div><button class="remove-item" data-remove="${index}" aria-label="Remove ${label}">Remove</button></div></div></article>`;
    })
    .join("");
}
$("#dish-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const row = selection();
  const existing = basket.find((item) => rowKey(item) === rowKey(row));
  const capped = existing && existing.quantity + row.quantity > 20;
  if (existing)
    existing.quantity = Math.min(20, existing.quantity + row.quantity);
  else basket.push(row);
  saveBasket();
  showDialog("#basket", true);
  announce(
    capped
      ? "This plate has reached the demo limit of 20. Your basket has been updated."
      : `${getDish(row.dish).name} added to your basket.`,
  );
});
$("#basket-items").addEventListener("click", (event) => {
  const update = event.target.closest("[data-change]");
  const remove = event.target.closest("[data-remove]");
  if (update) {
    const index = Number(update.dataset.index);
    if (!basket[index]) return;
    basket[index].quantity = Math.max(
      1,
      Math.min(20, basket[index].quantity + Number(update.dataset.change)),
    );
    const change = update.dataset.change;
    saveBasket();
    const next = $(
      `#basket-items [data-index="${index}"][data-change="${change}"]`,
    );
    (next?.disabled
      ? $(`#basket-items [data-index="${index}"]:not(:disabled)`)
      : next
    )?.focus();
    announce(`Basket updated. Subtotal ${money(total())}.`);
  }
  if (remove) {
    const index = Number(remove.dataset.remove);
    if (!basket[index]) return;
    const name = getDish(basket[index].dish).name;
    basket.splice(index, 1);
    saveBasket();
    (
      $(
        `#basket-items [data-remove="${Math.min(index, basket.length - 1)}"]`,
      ) || $("#browse-menu")
    )?.focus();
    announce(`${name} removed. Subtotal ${money(total())}.`);
  }
  if (event.target.closest("#browse-menu")) {
    $("#basket").close();
    location.hash = "menu";
    requestAnimationFrame(() =>
      $("#menu-title").focus({ preventScroll: true }),
    );
  }
});
$("#menu-title").setAttribute("tabindex", "-1");
$$("[data-basket]").forEach((button) =>
  button.addEventListener("click", () => {
    renderBasket();
    showDialog("#basket");
  }),
);
$("#review-button").addEventListener("click", () => {
  if (!basket.length) return;
  $("#review-lines").innerHTML = basket
    .map(
      (row) =>
        `<div class="review-line"><span>${row.quantity} × ${getDish(row.dish).name}<small>${optionsText(row)}</small></span><strong>${money(unitPrice(row) * row.quantity)}</strong></div>`,
    )
    .join("");
  $(".review-total").textContent = `Demo subtotal: ${money(total())}`;
  showDialog("#review", true);
});
$$("[data-navigation]").forEach((button) =>
  button.addEventListener("click", () => showDialog("#navigation")),
);
$$("#navigation nav a").forEach((link) =>
  link.addEventListener("click", () => $("#navigation").close()),
);
$$("[data-about]").forEach((button) =>
  button.addEventListener("click", () => showDialog("#about")),
);
$$(".questions details").forEach((detail) =>
  detail.addEventListener("toggle", () => {
    if (detail.open)
      $$(".questions details").forEach((other) => {
        if (other !== detail) other.open = false;
      });
    motion?.refresh();
  }),
);
window.addEventListener("storage", (event) => {
  if (event.key !== storageKey && event.key !== null) return;
  try {
    basket = validateBasket(JSON.parse(event.newValue || "[]"));
  } catch {
    basket = [];
  }
  renderBasket();
});
$("#year").textContent = String(new Date().getFullYear());
renderBasket();
motion = setupMotion(reduced);
