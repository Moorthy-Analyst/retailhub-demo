// ============================================================
// RetailHub — Shared DataLayer Library
// Used by every page. Handles: consent, product catalogue,
// basket state, and all DataLayer push helpers.
// ============================================================

window.dataLayer = window.dataLayer || [];

// ── Product catalogue (single source of truth) ───────────────────────────
const PRODUCTS = {
  SKU001: {
    item_id: 'SKU001', item_name: 'Hydrating Face Serum 30ml',
    item_brand: 'RetailHub', item_category: 'Skincare',
    item_category2: 'Serums', price: 18.00, currency: 'GBP',
    item_variant: '30ml', quantity: 1,
    average_review_score: 4.5, review_count: 128,
    item_stock_level: 'in_stock', item_list_name: 'All Products'
  },
  SKU002: {
    item_id: 'SKU002', item_name: 'Vitamin D3 1000IU — 90 Tablets',
    item_brand: 'RetailHub', item_category: 'Health',
    item_category2: 'Vitamins', price: 6.49, currency: 'GBP',
    item_variant: '90 Tablets', quantity: 1,
    average_review_score: 4.7, review_count: 312,
    item_stock_level: 'in_stock', item_list_name: 'All Products'
  },
  SKU003: {
    item_id: 'SKU003', item_name: 'Wireless Earbuds Pro',
    item_brand: 'RetailHub', item_category: 'Electronics',
    item_category2: 'Audio', price: 49.99, currency: 'GBP',
    item_variant: 'Black', quantity: 1,
    average_review_score: 4.3, review_count: 87,
    item_stock_level: 'in_stock', item_list_name: 'All Products'
  },
  SKU004: {
    item_id: 'SKU004', item_name: 'Electric Toothbrush Sonic+',
    item_brand: 'RetailHub', item_category: 'Health',
    item_category2: 'Oral Care', price: 34.00, currency: 'GBP',
    item_variant: 'White', quantity: 1,
    average_review_score: 4.6, review_count: 204,
    item_stock_level: 'in_stock', item_list_name: 'All Products'
  }
};
window.PRODUCTS = PRODUCTS;

// ── Consent management ────────────────────────────────────────────────────
function getConsent() {
  return localStorage.getItem('rh_consent') || 'pending';
}
function setConsent(status) {
  localStorage.setItem('rh_consent', status);
  window.dataLayer.push({
    event: 'consent_update',
    consent_status: status,
    timestamp: new Date().toISOString()
  });
  renderMonitor();
}
window.getConsent  = getConsent;
window.setConsent  = setConsent;

// ── Basket (localStorage) ─────────────────────────────────────────────────
function getBasket() {
  try { return JSON.parse(localStorage.getItem('rh_basket') || '[]'); }
  catch { return []; }
}
function saveBasket(basket) {
  localStorage.setItem('rh_basket', JSON.stringify(basket));
  updateBasketBadge();
}
function basketTotal(basket) {
  return basket.reduce((s, i) => s + (i.price * i.quantity), 0);
}
function updateBasketBadge() {
  const basket = getBasket();
  const total  = basket.reduce((s, i) => s + i.quantity, 0);
  document.querySelectorAll('.basket-badge').forEach(el => {
    el.textContent = total > 0 ? total : '';
    el.style.display = total > 0 ? 'inline' : 'none';
  });
}
window.getBasket   = getBasket;
window.saveBasket  = saveBasket;
window.basketTotal = basketTotal;

// ── User session ──────────────────────────────────────────────────────────
function getUser() {
  try { return JSON.parse(localStorage.getItem('rh_user') || 'null'); }
  catch { return null; }
}
function setUser(u) { localStorage.setItem('rh_user', JSON.stringify(u)); }
window.getUser = getUser;
window.setUser = setUser;

// ── DataLayer push helpers ────────────────────────────────────────────────
function dlPush(obj) {
  window.dataLayer.push(obj);
  renderMonitor();
}
window.dlPush = dlPush;

function pushPageView(meta) {
  dlPush({
    event: 'page_view',
    page_type:        meta.page_type,
    page_title:       document.title,
    page_location:    window.location.href,
    page_referrer:    document.referrer || '',
    environment:      'production',
    user_type:        getUser() ? 'logged_in' : 'guest',
    user_id:          getUser() ? getUser().user_id : '',
    consent_status:   getConsent(),
    language:         navigator.language || 'en-GB',
    ...meta
  });
}
window.pushPageView = pushPageView;

function pushViewItemList(items, listName) {
  if (getConsent() !== 'granted') return;
  dlPush({
    event: 'view_item_list',
    ecommerce: {
      item_list_name: listName,
      currency: 'GBP',
      items: items.map((p, idx) => ({
        item_id:       p.item_id,
        item_name:     p.item_name,
        item_brand:    p.item_brand,
        item_category: p.item_category,
        item_category2:p.item_category2,
        item_variant:  p.item_variant,
        price:         p.price,
        currency:      'GBP',
        index:         idx + 1,
        item_list_name: listName,
        item_stock_level: p.item_stock_level,
        average_review_score: p.average_review_score,
        review_count:  p.review_count
      }))
    }
  });
}
window.pushViewItemList = pushViewItemList;

function pushViewItem(product) {
  if (getConsent() !== 'granted') return;
  dlPush({
    event: 'view_item',
    ecommerce: {
      currency: 'GBP',
      value:    product.price,
      items: [{
        item_id:       product.item_id,
        item_name:     product.item_name,
        item_brand:    product.item_brand,
        item_category: product.item_category,
        item_category2:product.item_category2,
        item_variant:  product.item_variant,
        price:         product.price,
        currency:      'GBP',
        quantity:      1,
        item_list_name: product.item_list_name,
        item_stock_level: product.item_stock_level,
        average_review_score: product.average_review_score,
        review_count:  product.review_count
      }]
    }
  });
}
window.pushViewItem = pushViewItem;

function pushAddToCart(product, qty) {
  if (getConsent() !== 'granted') return;
  dlPush({
    event: 'add_to_cart',
    ecommerce: {
      currency: 'GBP',
      value:    product.price * qty,
      items: [{
        item_id:       product.item_id,
        item_name:     product.item_name,
        item_brand:    product.item_brand,
        item_category: product.item_category,
        item_category2:product.item_category2,
        item_variant:  product.item_variant,
        price:         product.price,
        currency:      'GBP',
        quantity:      qty,
        item_list_name: product.item_list_name,
        item_stock_level: product.item_stock_level
      }]
    }
  });
}
window.pushAddToCart = pushAddToCart;

function pushRemoveFromCart(product, qty) {
  if (getConsent() !== 'granted') return;
  dlPush({
    event: 'remove_from_cart',
    ecommerce: {
      currency: 'GBP',
      value:    product.price * qty,
      items: [{
        item_id:    product.item_id,
        item_name:  product.item_name,
        item_brand: product.item_brand,
        item_category: product.item_category,
        item_variant:  product.item_variant,
        price:      product.price,
        currency:   'GBP',
        quantity:   qty
      }]
    }
  });
}
window.pushRemoveFromCart = pushRemoveFromCart;

function pushViewCart(basket) {
  if (getConsent() !== 'granted') return;
  dlPush({
    event: 'view_cart',
    ecommerce: {
      currency: 'GBP',
      value:    basketTotal(basket),
      items: basket.map(i => ({
        item_id:    i.item_id,
        item_name:  i.item_name,
        item_brand: i.item_brand,
        item_category: i.item_category,
        item_variant:  i.item_variant,
        price:      i.price,
        currency:   'GBP',
        quantity:   i.quantity
      }))
    }
  });
}
window.pushViewCart = pushViewCart;

function pushBeginCheckout(basket, coupon) {
  if (getConsent() !== 'granted') return;
  dlPush({
    event: 'begin_checkout',
    ecommerce: {
      currency: 'GBP',
      value:    basketTotal(basket),
      coupon:   coupon || '',
      items: basket.map(i => ({
        item_id:    i.item_id,
        item_name:  i.item_name,
        item_brand: i.item_brand,
        item_category: i.item_category,
        item_variant:  i.item_variant,
        price:      i.price,
        currency:   'GBP',
        quantity:   i.quantity
      }))
    }
  });
}
window.pushBeginCheckout = pushBeginCheckout;

function pushAddShippingInfo(basket, shippingTier) {
  if (getConsent() !== 'granted') return;
  dlPush({
    event: 'add_shipping_info',
    ecommerce: {
      currency:      'GBP',
      value:         basketTotal(basket),
      shipping_tier: shippingTier,
      items: basket.map(i => ({
        item_id:    i.item_id,
        item_name:  i.item_name,
        item_brand: i.item_brand,
        item_category: i.item_category,
        item_variant:  i.item_variant,
        price:      i.price,
        currency:   'GBP',
        quantity:   i.quantity
      }))
    }
  });
}
window.pushAddShippingInfo = pushAddShippingInfo;

function pushAddPaymentInfo(basket, paymentType) {
  if (getConsent() !== 'granted') return;
  dlPush({
    event: 'add_payment_info',
    ecommerce: {
      currency:     'GBP',
      value:        basketTotal(basket),
      payment_type: paymentType,
      items: basket.map(i => ({
        item_id:    i.item_id,
        item_name:  i.item_name,
        item_brand: i.item_brand,
        item_category: i.item_category,
        item_variant:  i.item_variant,
        price:      i.price,
        currency:   'GBP',
        quantity:   i.quantity
      }))
    }
  });
}
window.pushAddPaymentInfo = pushAddPaymentInfo;

function pushPurchase(basket, orderId, shipping, coupon, paymentType) {
  if (getConsent() !== 'granted') return;
  const subtotal = basketTotal(basket);
  dlPush({
    event: 'purchase',
    ecommerce: {
      transaction_id: orderId,
      currency:       'GBP',
      value:          subtotal + shipping,
      shipping:       shipping,
      tax:            parseFloat(((subtotal + shipping) * 0.20).toFixed(2)),
      coupon:         coupon || '',
      payment_type:   paymentType,
      items: basket.map(i => ({
        item_id:    i.item_id,
        item_name:  i.item_name,
        item_brand: i.item_brand,
        item_category: i.item_category,
        item_variant:  i.item_variant,
        price:      i.price,
        currency:   'GBP',
        quantity:   i.quantity
      }))
    }
  });
}
window.pushPurchase = pushPurchase;

function pushLogin(method, success, userId) {
  dlPush({
    event: success ? 'login' : 'login_fail',
    method: method,
    user_id: userId || '',
    consent_status: getConsent()
  });
}
window.pushLogin = pushLogin;

function pushSignUp(method, userId) {
  dlPush({
    event: 'sign_up',
    method: method,
    user_id: userId,
    consent_status: getConsent()
  });
}
window.pushSignUp = pushSignUp;

function pushSelectItem(product, listName, index) {
  if (getConsent() !== 'granted') return;
  dlPush({
    event: 'select_item',
    ecommerce: {
      item_list_name: listName,
      items: [{
        item_id:       product.item_id,
        item_name:     product.item_name,
        item_brand:    product.item_brand,
        item_category: product.item_category,
        item_variant:  product.item_variant,
        price:         product.price,
        currency:      'GBP',
        index:         index,
        item_list_name: listName
      }]
    }
  });
}
window.pushSelectItem = pushSelectItem;

function pushViewPromotion(promotionId, promotionName, creativeName) {
  if (getConsent() !== 'granted') return;
  dlPush({
    event: 'view_promotion',
    ecommerce: {
      items: [{
        promotion_id:   promotionId,
        promotion_name: promotionName,
        creative_name:  creativeName,
        creative_slot:  'homepage_hero'
      }]
    }
  });
}
window.pushViewPromotion = pushViewPromotion;

// ── Live DataLayer monitor ────────────────────────────────────────────────
function renderMonitor() {
  const el = document.getElementById('dl-monitor-output');
  if (!el) return;
  const events = window.dataLayer.slice(-5).reverse();
  el.innerHTML = events.map(e => {
    const ts = new Date().toLocaleTimeString();
    return `<div class="dl-event">
      <span class="dl-ts">[${ts}]</span>
      <span class="dl-evname"> event: "${e.event}"</span>
      ${Object.entries(e).filter(([k]) => k !== 'event').map(([k,v]) =>
        `\n  <span class="dl-key">${k}:</span> <span class="dl-val">${JSON.stringify(v)}</span>`
      ).join('')}
    </div>`;
  }).join('\n');
}
window.renderMonitor = renderMonitor;

// ── Cookie banner logic ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateBasketBadge();
  const banner = document.getElementById('cookie-banner');
  if (banner) {
    if (getConsent() === 'pending') {
      banner.style.display = 'flex';
    } else {
      banner.style.display = 'none';
    }
    document.getElementById('btn-accept').addEventListener('click', () => {
      setConsent('granted');
      banner.style.display = 'none';
      if (window.__pageInit) window.__pageInit();
    });
    document.getElementById('btn-decline').addEventListener('click', () => {
      setConsent('declined');
      banner.style.display = 'none';
    });
  }
  renderMonitor();
});
