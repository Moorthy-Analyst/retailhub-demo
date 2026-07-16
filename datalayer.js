// ============================================================
//  RetailHub — Shared DataLayer + Cookie Consent
//  Included on every page. Mirrors a GTM-style implementation.
// ============================================================

window.dataLayer = window.dataLayer || [];

// ── Consent state (persisted in sessionStorage for demo) ──
function getConsent() {
  return sessionStorage.getItem('rh_consent') || 'pending';
}

// ── Base page_view push (fires on every page load) ──
function pushPageView(pageType, pageTitle, extra) {
  var payload = {
    event: 'page_view',
    page_type: pageType,
    page_title: pageTitle,
    environment: 'production',
    user_type: 'guest',
    consent_status: getConsent()
  };
  if (extra) { for (var k in extra) { payload[k] = extra[k]; } }
  window.dataLayer.push(payload);
}

// ── Cookie banner ──
function initCookieBanner() {
  if (getConsent() !== 'pending') {
    var banner = document.getElementById('cookie-banner');
    if (banner) banner.style.display = 'none';
    return;
  }
}

function handleAccept() {
  sessionStorage.setItem('rh_consent', 'granted');
  document.getElementById('cookie-banner').style.display = 'none';
  window.dataLayer.push({
    event: 'consent_update',
    consent_status: 'granted',
    analytics_storage: 'granted',
    ad_storage: 'granted',
    functionality_storage: 'granted'
  });
}

function handleDecline() {
  sessionStorage.setItem('rh_consent', 'denied');
  document.getElementById('cookie-banner').style.display = 'none';
  window.dataLayer.push({
    event: 'consent_update',
    consent_status: 'denied',
    analytics_storage: 'denied',
    ad_storage: 'denied',
    functionality_storage: 'denied'
  });
}

// ── Live dataLayer monitor (visible on page for demo effect) ──
(function () {
  var originalPush = window.dataLayer.push.bind(window.dataLayer);
  window.dataLayer.push = function () {
    var result = originalPush.apply(this, arguments);
    try { logToMonitor(arguments[0]); } catch (e) {}
    return result;
  };
})();

function logToMonitor(obj) {
  var log = document.getElementById('dl-log');
  if (!log || !obj) return;
  var entry = document.createElement('div');
  entry.className = 'dl-entry';
  var html = '<span class="dl-ts">[' + new Date().toLocaleTimeString() + ']</span> ';
  if (obj.event) html += '<span class="dl-event">event: "' + obj.event + '"</span><br>';
  Object.keys(obj).forEach(function (k) {
    if (k !== 'event' && k !== 'ecommerce') {
      html += '&nbsp;&nbsp;<span class="dl-key">' + k + '</span>: <span class="dl-val">' + JSON.stringify(obj[k]) + '</span><br>';
    }
  });
  if (obj.ecommerce) {
    html += '&nbsp;&nbsp;<span class="dl-key">ecommerce</span>: <span class="dl-val">' + JSON.stringify(obj.ecommerce) + '</span><br>';
  }
  entry.innerHTML = html;
  log.appendChild(entry);
  log.scrollTop = log.scrollHeight;
}
