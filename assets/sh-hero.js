(() => {
  if (customElements.get('sh-hero-carousel')) return;

  class ShHeroCarousel extends HTMLElement {
    connectedCallback() {
      this.slides = [...this.querySelectorAll('.sh-hero__slide')];
      this.current = 0;
      this.counter = this.querySelector('[data-sh-hero-current]');
      this.querySelector('[data-sh-hero-prev]')?.addEventListener('click', () => this.go(this.current - 1, true));
      this.querySelector('[data-sh-hero-next]')?.addEventListener('click', () => this.go(this.current + 1, true));

      // Swipe on touch screens
      let startX = null;
      this.addEventListener('touchstart', (e) => (startX = e.touches[0].clientX), { passive: true });
      this.addEventListener('touchend', (e) => {
        if (startX === null) return;
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 40) this.go(this.current + (dx < 0 ? 1 : -1), true);
        startX = null;
      });

      this.addEventListener('mouseenter', () => this.stop());
      this.addEventListener('mouseleave', () => this.start());
      this.addEventListener('focusin', () => this.stop());

      // Theme editor: jump to the selected slide block
      document.addEventListener('shopify:block:select', (e) => {
        const i = this.slides.findIndex((s) => s.contains(e.target) || s === e.target);
        if (i > -1) {
          this.stop();
          this.go(i);
        }
      });

      this.start();
    }

    disconnectedCallback() {
      this.stop();
    }

    start() {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (this.dataset.autoplay !== 'true' || this.slides.length < 2 || reduce || window.Shopify?.designMode) return;
      this.stop();
      this.timer = setInterval(() => this.go(this.current + 1), Number(this.dataset.speed) || 6000);
    }

    stop() {
      clearInterval(this.timer);
    }

    go(index, user) {
      const n = this.slides.length;
      if (!n) return;
      this.current = (index + n) % n;
      this.slides.forEach((s, i) => {
        const active = i === this.current;
        s.classList.toggle('is-active', active);
        s.setAttribute('aria-hidden', active ? 'false' : 'true');
        s.querySelectorAll('a, button').forEach((el) => (active ? el.removeAttribute('tabindex') : el.setAttribute('tabindex', '-1')));
      });
      if (this.counter) this.counter.textContent = String(this.current + 1).padStart(2, '0');
      if (user) this.start();
    }
  }

  customElements.define('sh-hero-carousel', ShHeroCarousel);
})();
