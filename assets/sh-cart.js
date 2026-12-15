/* Sona House: cart count + mobile menu. Loaded on every page. */
(() => {
  const root = () => window.Shopify?.routes?.root || '/';

  window.ShCart = {
    setCount(count) {
      document.querySelectorAll('[data-sh-cart-count]').forEach((el) => {
        el.textContent = count;
      });
      document.documentElement.classList.toggle('sh-cart-has-items', count > 0);
    },
    async refreshCount() {
      const res = await fetch(`${root()}cart.js`, { headers: { Accept: 'application/json' } });
      const cart = await res.json();
      this.setCount(cart.item_count);
      document.dispatchEvent(new CustomEvent('sh:cart-updated', { detail: { cart } }));
      return cart;
    },
  };

  document.addEventListener('DOMContentLoaded', () => {
    // Keep the bag count in sync when Dawn's own cart UI (cart page) changes quantities.
    if (typeof subscribe === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') {
      subscribe(PUB_SUB_EVENTS.cartUpdate, () => window.ShCart.refreshCount());
    }

    // Mobile menu
    const openBtn = document.querySelector('[data-sh-menu-open]');
    const menu = document.querySelector('[data-sh-mobile-menu]');
    if (!openBtn || !menu) return;
    const closeBtn = menu.querySelector('[data-sh-menu-close]');
    const open = () => {
      menu.hidden = false;
      openBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => menu.classList.add('is-open'));
      closeBtn?.focus();
    };
    const close = () => {
      menu.classList.remove('is-open');
      openBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      setTimeout(() => (menu.hidden = true), 250);
      openBtn.focus();
    };
    openBtn.addEventListener('click', open);
    closeBtn?.addEventListener('click', close);
    menu.addEventListener('click', (e) => {
      if (e.target === menu) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) close();
    });
  });

  // Back/forward cache can show a stale count.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) window.ShCart.refreshCount();
  });
})();
