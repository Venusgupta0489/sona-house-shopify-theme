/* Sona House product page: variant picking, gallery, AJAX add to cart. No page reloads. */
(() => {
  if (customElements.get('sh-product')) return;

  const pad = (n) => String(n).padStart(2, '0');

  function formatMoney(cents, format) {
    if (typeof cents === 'string') cents = cents.replace('.', '');
    const fmt = format || '₹{{amount}}';
    const re = /\{\{\s*(\w+)\s*\}\}/;
    const withDelims = (num, precision, thousands = ',', decimal = '.') => {
      if (isNaN(num) || num == null) return '0';
      const fixed = (num / 100).toFixed(precision);
      const [whole, dec] = fixed.split('.');
      const w = whole.replace(/(\d)(?=(\d\d\d)+(?!\d))/g, `$1${thousands}`);
      return dec ? w + decimal + dec : w;
    };
    const match = fmt.match(re);
    if (!match) return fmt;
    let value;
    switch (match[1]) {
      case 'amount_no_decimals': value = withDelims(cents, 0); break;
      case 'amount_with_comma_separator': value = withDelims(cents, 2, '.', ','); break;
      case 'amount_no_decimals_with_comma_separator': value = withDelims(cents, 0, '.', ','); break;
      case 'amount_with_apostrophe_separator': value = withDelims(cents, 2, "'", '.'); break;
      case 'amount_with_space_separator': value = withDelims(cents, 2, ' ', ','); break;
      default: value = withDelims(cents, 2);
    }
    // Match Liquid's money_without_trailing_zeros
    value = value.replace(/[.,]00$/, '');
    const tmp = document.createElement('textarea');
    tmp.innerHTML = fmt.replace(re, value);
    return tmp.value;
  }

  class ShProduct extends HTMLElement {
    connectedCallback() {
      this.variants = JSON.parse(this.querySelector('[data-sh-variants]').textContent);
      this.moneyFormat = this.dataset.moneyFormat;
      this.form = this.querySelector('[data-sh-product-form]');
      this.idInput = this.querySelector('[data-sh-variant-id]');
      this.atc = this.querySelector('[data-sh-atc]');
      this.atcLabel = this.querySelector('[data-sh-atc-label]');
      this.message = this.querySelector('[data-sh-form-message]');
      this.fieldsets = [...this.querySelectorAll('[data-sh-option]')];

      this.fieldsets.forEach((fs) => fs.addEventListener('change', () => this.onOptionChange()));
      this.querySelectorAll('.sh-gallery__thumb').forEach((btn) =>
        btn.addEventListener('click', () => this.showMedia(btn.dataset.mediaId))
      );
      this.querySelectorAll('[data-sh-qty]').forEach((btn) =>
        btn.addEventListener('click', () => this.stepQty(Number(btn.dataset.shQty)))
      );
      if (this.form) this.form.addEventListener('submit', (e) => this.onSubmit(e));

      this.currentVariant = this.variants.find((v) => String(v.id) === this.idInput.value);
      this.updateAvailability();
    }

    selectedOptions() {
      return this.fieldsets.map((fs) => {
        const checked = fs.querySelector('input:checked');
        return checked ? checked.value : null;
      });
    }

    onOptionChange() {
      const selected = this.selectedOptions();
      this.fieldsets.forEach((fs, i) => {
        const label = fs.querySelector('[data-sh-option-selected]');
        if (label) label.textContent = selected[i];
      });
      this.currentVariant = this.variants.find((v) => v.options.every((o, i) => o === selected[i]));
      this.updateAvailability();
      this.render();
    }

    /* Disabled look for values that would land on a sold-out / missing variant */
    updateAvailability() {
      const selected = this.selectedOptions();
      const soldText = this.dataset.soldOutText;
      this.fieldsets.forEach((fs, index) => {
        fs.querySelectorAll('input').forEach((input) => {
          const combo = [...selected];
          combo[index] = input.value;
          const match = this.variants.find((v) => v.options.every((o, i) => o === combo[i]));
          const available = Boolean(match && match.available);
          const label = fs.querySelector(`label[for="${input.id}"]`);
          if (!label) return;
          label.classList.toggle('is-unavailable', !available);
          const suffix = label.querySelector('[data-sh-sold-suffix]');
          if (suffix) suffix.textContent = available ? '' : ` · ${match ? soldText : this.dataset.unavailableText}`;
        });
      });
    }

    render() {
      const v = this.currentVariant;
      const priceEl = this.querySelector('[data-sh-price-current]');
      const compareEl = this.querySelector('[data-sh-price-compare]');
      const badge = this.querySelector('[data-sh-sale-badge]');
      const atcPrice = this.querySelector('[data-sh-atc-price]');
      this.hideMessage();

      if (!v) {
        this.atc.disabled = true;
        this.atcLabel.textContent = this.dataset.unavailableText;
        compareEl.hidden = true;
        badge.hidden = true;
        return;
      }

      // Price + sale badge
      priceEl.textContent = formatMoney(v.price, this.moneyFormat);
      atcPrice.textContent = formatMoney(v.price, this.moneyFormat);
      const onSale = v.compare_at_price && v.compare_at_price > v.price;
      compareEl.hidden = !onSale;
      badge.hidden = !onSale;
      if (onSale) {
        compareEl.textContent = formatMoney(v.compare_at_price, this.moneyFormat);
        const percent = Math.round(((v.compare_at_price - v.price) * 100) / v.compare_at_price);
        badge.textContent = this.dataset.badgeFormat.replace('[percent]', percent);
      }

      // Form + button
      this.idInput.value = v.id;
      this.atc.disabled = !v.available;
      this.atcLabel.textContent = v.available ? this.dataset.addText : this.dataset.soldOutText;

      // Image
      if (v.featured_media) this.showMedia(v.featured_media.id);

      // URL (no reload)
      const url = new URL(window.location.href);
      url.searchParams.set('variant', v.id);
      window.history.replaceState({ variant: v.id }, '', url.toString());

      document.dispatchEvent(new CustomEvent('sh:variant-change', { detail: { variant: v } }));
    }

    showMedia(mediaId) {
      const slides = [...this.querySelectorAll('.sh-gallery__slide[data-media-id]')];
      const target = slides.find((s) => s.dataset.mediaId === String(mediaId));
      if (!target) return;
      slides.forEach((s) => s.classList.toggle('is-active', s === target));
      this.querySelectorAll('.sh-gallery__thumb').forEach((t) => {
        const active = t.dataset.mediaId === String(mediaId);
        t.classList.toggle('is-active', active);
        if (active) t.setAttribute('aria-current', 'true');
        else t.removeAttribute('aria-current');
      });
      const count = this.querySelector('[data-sh-gallery-count]');
      const alt = this.querySelector('[data-sh-gallery-alt]');
      if (count) count.textContent = `${pad(target.dataset.index)} / ${pad(slides.length)}`;
      if (alt) alt.textContent = target.dataset.alt;
    }

    stepQty(delta) {
      const input = this.querySelector('.sh-qty__input');
      const next = Math.max(1, (parseInt(input.value, 10) || 1) + delta);
      input.value = next;
    }

    showMessage(text, isError) {
      this.message.textContent = text;
      this.message.hidden = false;
      this.message.classList.toggle('is-error', Boolean(isError));
    }

    hideMessage() {
      if (this.message) this.message.hidden = true;
    }

    async onSubmit(event) {
      event.preventDefault();
      if (this.atc.disabled) return;
      this.atc.disabled = true;
      this.atc.classList.add('is-loading');
      this.hideMessage();

      try {
        const res = await fetch(`${window.Shopify?.routes?.root || '/'}cart/add.js`, {
          method: 'POST',
          headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
          body: new FormData(this.form),
        });
        const data = await res.json();
        if (!res.ok || data.status) {
          this.showMessage(data.description || data.message || 'Could not add to bag.', true);
          return;
        }
        await window.ShCart?.refreshCount();
        this.atcLabel.textContent = this.dataset.addedText;
        this.atc.classList.add('is-added');
        setTimeout(() => {
          this.atc.classList.remove('is-added');
          if (this.currentVariant?.available) this.atcLabel.textContent = this.dataset.addText;
        }, 2200);
      } catch (e) {
        this.showMessage('Something went wrong. Please try again.', true);
      } finally {
        this.atc.classList.remove('is-loading');
        this.atc.disabled = !(this.currentVariant && this.currentVariant.available);
      }
    }
  }

  customElements.define('sh-product', ShProduct);
})();
