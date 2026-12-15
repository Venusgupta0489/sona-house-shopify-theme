# Sona House — Shopify theme (Dawn + custom Liquid sections)

A homepage and product page for **Sona House**, built from the Figma design as custom Liquid sections on top of Shopify's **Dawn 16.2**. No page builder apps are used.

**Live store:** https://zwcgj8-kx.myshopify.com (password shared separately)
**Product page:** https://zwcgj8-kx.myshopify.com/products/saffron-pistachio-barfi

## What was built

### Homepage (`templates/index.json`)
Every part of the design is its own section, and all text, images and links can be edited in the theme customizer:

| Section | File |
|---|---|
| Announcement strip | `sections/sh-announcement.liquid` |
| Header (transparent over the hero, mobile drawer menu, live bag count) | `sections/sh-header.liquid` |
| Hero carousel (autoplay, arrows, counter, swipe) | `sections/sh-hero-carousel.liquid` + `assets/sh-hero.js` |
| Trust badges (also used on the product page) | `sections/sh-trust-badges.liquid` |
| "Little favourites" editorial product grid | `sections/sh-editorial-products.liquid` + `snippets/sh-product-card.liquid` |
| Film feature (YouTube / Vimeo / Shopify video) | `sections/sh-film-feature.liquid` |
| Shop by collection | `sections/sh-collections.liquid` |
| Footer (menus, newsletter) | `sections/sh-footer.liquid` |

### Product page (`templates/product.json`)
`sections/sh-main-product.liquid` + `assets/sh-product.js`

- Options whose name contains "colour"/"color" show as **swatches**. All other options (for example Size) show as **buttons**.
- When the variant changes, the **price, compare-at price, image and URL (`?variant=`)** update without a page reload.
- **Sold-out** variants look disabled (greyed out, struck through, "· Sold out"), and Add to cart is disabled for them.
- **Add to cart** works over AJAX (`/cart/add.js`) and the header **bag count** updates without a reload (`assets/sh-cart.js`).
- A **sale badge** ("Sale · X% off") shows when the selected variant has a compare-at price.
- Gallery thumbnails, a quantity stepper and accordions (ingredients, storage, shipping).

### Design tokens (good to have)
Theme settings → **"Sona House design tokens"** (`config/settings_schema.json`). It holds 13 brand colours and the heading and body fonts. These become CSS variables (`--sh-color-*`, `--sh-font-*`) in `snippets/sh-theme-vars.liquid`, and every section on both pages uses them.

### Responsive
Desktop (1440 design), tablet (≤989px) and mobile (≤749px) layouts are in `assets/sh-base.css`.

## Files changed vs Dawn
- New: `sections/sh-*.liquid`, `snippets/sh-*.liquid`, `assets/sh-*.{css,js}`
- Edited: `layout/theme.liquid` (loads the tokens, CSS and cart script), `config/settings_schema.json`, `config/settings_data.json`, `sections/header-group.json`, `sections/footer-group.json`, `templates/index.json`, `templates/product.json`

## Install
Zip the theme folders (`assets config layout locales sections snippets templates`) and upload it under Online Store → Themes → Add theme → Upload zip file.
