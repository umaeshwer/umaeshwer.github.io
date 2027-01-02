// Homepage demo: a port of backend/pricing.py from
// https://github.com/umaeshwer/DynamicPricingApp
// Keep the constants in step with that file.
(() => {
  const demo = document.getElementById('pricing-demo');
  if (!demo) return;

  const MIN_MULTIPLIER = 0.85;
  const MAX_MULTIPLIER = 2.0;
  const NEUTRAL_LOW = 0.3;
  const NEUTRAL_HIGH = 0.7;
  const EVENT_WEIGHTS = { page_view: 1.0, cart_add: 2.5, checkout: 4.0 };

  const BASE_PRICE = 40;
  const MAX_TRAFFIC = 200;

  function multiplierFor(ratio) {
    if (ratio < NEUTRAL_LOW) {
      return MIN_MULTIPLIER + (ratio / NEUTRAL_LOW) * (1 - MIN_MULTIPLIER);
    }
    if (ratio <= NEUTRAL_HIGH) return 1;
    return 1 + ((ratio - NEUTRAL_HIGH) / (1 - NEUTRAL_HIGH)) * (MAX_MULTIPLIER - 1);
  }

  function zoneFor(ratio) {
    if (ratio < NEUTRAL_LOW) return 'discount';
    return ratio <= NEUTRAL_HIGH ? 'neutral' : 'surge';
  }

  // Chart coordinates: must match the curve drawn in index.html
  const x = ratio => 10 + ratio * 580;
  const y = multiplier => 250 - ((multiplier - 0.85) / 1.15) * 210;

  const price = document.getElementById('demo-price');
  const detail = document.getElementById('demo-detail');
  const dot = document.getElementById('demo-dot');
  const drop = document.getElementById('demo-drop');
  const words = { discount: 'discounted', neutral: 'at base price', surge: 'surging' };
  const colors = { discount: 'var(--discount)', neutral: 'var(--ink)', surge: 'var(--surge)' };
  let traffic = 0;

  function render() {
    const ratio = Math.min(1, traffic / MAX_TRAFFIC);
    const m = multiplierFor(ratio);
    const zone = zoneFor(ratio);
    price.textContent = '$' + (BASE_PRICE * m).toFixed(2);
    price.className = zone;
    detail.textContent = `${m.toFixed(2)}x, ${words[zone]} at ${Math.round(ratio * 100)}% of peak traffic`;
    dot.setAttribute('cx', x(ratio));
    dot.setAttribute('cy', y(m));
    dot.style.fill = colors[zone];
    drop.setAttribute('x1', x(ratio));
    drop.setAttribute('x2', x(ratio));
    drop.setAttribute('y1', y(m));
    drop.style.stroke = colors[zone];
  }

  demo.querySelectorAll('[data-event]').forEach(button => {
    button.addEventListener('click', () => {
      const added = Number(button.dataset.count) * EVENT_WEIGHTS[button.dataset.event];
      traffic = Math.min(MAX_TRAFFIC, traffic + added);
      render();
    });
  });
  document.getElementById('demo-reset').addEventListener('click', () => { traffic = 0; render(); });

  demo.querySelector('.actions').hidden = false;
  render();
})();
