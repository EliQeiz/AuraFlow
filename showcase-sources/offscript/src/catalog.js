export const products = {
  alloy: { id: 'alloy', name: 'OS–01 Alloy', colour: 'Alloy', description: 'Silver / Cloud / Cobalt', image: '/showcases/offscript/products/alloy.webp', price: 145 },
  graphite: { id: 'graphite', name: 'OS–01 Graphite', colour: 'Graphite', description: 'Carbon / Gunmetal / Cobalt', image: '/showcases/offscript/products/graphite.webp', price: 145 },
};
export const sizes = Array.from({ length: 11 }, (_, index) => 36 + index);
export const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
const storageKey = 'offscript.demo.bag.v1';

// Only known products and sizes can enter state, including from browser storage.
export function loadBag() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(stored)) return [];
    const result = [];
    for (const item of stored.slice(0, 22)) {
      if (!item || !Object.hasOwn(products, item.product) || !sizes.includes(item.size) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 9) continue;
      const existing = result.find(row => row.product === item.product && row.size === item.size);
      if (existing) existing.quantity = Math.min(9, existing.quantity + item.quantity);
      else result.push({ product: item.product, size: item.size, quantity: item.quantity });
    }
    return result;
  } catch { return []; }
}
export function saveBag(bag) {
  try { localStorage.setItem(storageKey, JSON.stringify(bag)); } catch { /* The session still works if storage is blocked. */ }
}
