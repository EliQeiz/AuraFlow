# Jollof Vibes — verification

15 November 2026. Tested locally in installed Chrome via Playwright. The story is landing page → dish and heat selection → catalogue-calculated price → browser-local basket → honest demo review. There is no API, database or payment boundary in this concept.

## Passed

- Production Vite build and successful local HTTP response.
- No uncaught browser errors or failed HTTP responses during the main flow.
- Hero entrance and desktop scroll reveal render with visible content.
- Three catalogue dishes and category filters.
- Preferred heat carries from the flavour section into the customiser.
- Example: two GH₵85 chicken plates with GH₵10 plantain and GH₵5 sauce each total GH₵200; adding one GH₵95 beef plate gives GH₵295.
- Quantity adjustment, separate dish combinations, reload persistence, removal and empty basket navigation.
- Review makes clear that no order has been placed.
- Mobile navigation, scrolling modal, native Escape dismissal and focus handling.
- No horizontal overflow at 320, 390, 768, 1024, 1440 and 1920px.
- Additional checks at 450, 500 and 600px confirmed the platter and supporting copy remain separate; 320px customisation and a 1440×700 non-pinned layout also passed.
- Visible flame video plays; manual pause and dialog opening pause it.
- Reduced motion and Data Saver produce no background video request.
- Invalid basket entries are discarded. Blocked localStorage retains a usable session basket and shows a notice.
- Failed video loading retains the poster.
- FAQ and concept disclosure open and close.
- Red darkened to #ad2c1c for 4.54:1 contrast against #ffcf55, improving small text legibility.

## Visual review

Inspected desktop hero, yellow scroll scene, three-dish menu, customiser, live-fire section, campaign, and mobile hero. Removed a caption obscured by the oversized platter and made mobile hero height respond to viewport width. Mobile uses normal vertical scrolling; short desktop windows also avoid pinning. Recorded the real browser walkthrough and inspected an extracted frame from the exported MP4.

## Limits

Verified in Chrome, not a full Safari/Firefox or physical-device matrix. This is a static portfolio demonstration with illustrative prices and generated food photography. Real fulfilment, restaurant ingredient verification, delivery fees, payment processing and order handling are not connected.
