# OFFSCRIPT

An original sneaker-brand concept for the Auraflow portfolio. A product-led motion opening, two colourways, editorial campaign, interactive design notes, real street footage and a working browser-local shopping demonstration.

## Local development

```
npm install
npm run dev -- --port 4173 --strictPort
```

Open http://127.0.0.1:4173/. Production build: `npm run build`. Preview: `npm run preview`.

## Source

- `index.html`: semantic page and native dialogs.
- `src/styles.css`: responsive design and reduced-motion styles.
- `src/main.js`: product selection, size guide, dialogs, design notes and bag UI.
- `src/catalog.js`: product catalogue, prices and defensive browser-storage validation.
- `src/motion.js`: GSAP scene choreography, pointer response, ambient motion and video visibility policy.
- `public/products`: original generated product cutouts, with alpha preserved.
- `public/campaign`: original campaign image and licensed stock film.
- `docs/creative-direction.md`: design brief and rationale.
- `docs/media-credits.md`: source attribution, asset paths and image generation prompts.

## Demo boundaries

OFFSCRIPT is fictional. Products, material descriptions, prices and sizing are illustrative. The bag is stored only in localStorage (`offscript.demo.bag.v1`). Browser storage failure leaves the current session functional. The checkout review explicitly states that no payment is collected and no order is placed. No email, customer account, backend, analytics or external service is connected.

All images, fonts and video are served locally. Ambient media pauses outside the viewport, when a dialog opens, when the tab is hidden and on user pause. Reduced motion and Data Saver prevent background film loading; explicit film playback remains available on request.

## Recording

Start at the top and allow the entrance to finish. Scroll slowly through the shoe's transition into the blue scene, continue to the collection, open a colourway, choose a size and add it to the bag. The campaign and street-film sections provide further motion shots.
