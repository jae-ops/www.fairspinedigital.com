(function () {
  'use strict';

  var STORAGE_KEY = 'fairspine_cookie_consent';
  var CONSENT_VERSION = '1';

  function readConsent() {
    try {
      var value = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (value && value.version === CONSENT_VERSION) return value;
    } catch (error) {}
    return null;
  }

  function writeConsent(value) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch (error) {}
  }

  function updateConsent(analytics, marketing) {
    if (typeof window.gtag !== 'function') return;
    window.gtag('consent', 'update', {
      analytics_storage: analytics ? 'granted' : 'denied',
      ad_storage: marketing ? 'granted' : 'denied',
      ad_user_data: marketing ? 'granted' : 'denied',
      ad_personalization: marketing ? 'granted' : 'denied',
      personalization_storage: marketing ? 'granted' : 'denied',
      functionality_storage: 'granted',
      security_storage: 'granted'
    });
  }

  function saveChoice(analytics, marketing) {
    var consent = {
      version: CONSENT_VERSION,
      necessary: true,
      analytics: !!analytics,
      marketing: !!marketing,
      updatedAt: new Date().toISOString()
    };
    writeConsent(consent);
    updateConsent(consent.analytics, consent.marketing);
    window.dispatchEvent(new CustomEvent('fairspine:consentchange', { detail: consent }));
  }

  function closeBanner() {
    var banner = document.getElementById('cookie-banner');
    if (banner) banner.hidden = true;
  }

  function closeSettings() {
    var panel = document.getElementById('cookie-settings');
    if (panel) panel.hidden = true;
  }

  function openSettings() {
    var panel = document.getElementById('cookie-settings');
    if (!panel) return;
    var consent = readConsent();
    document.getElementById('analytics-toggle').checked = !!(consent && consent.analytics);
    document.getElementById('marketing-toggle').checked = !!(consent && consent.marketing);
    panel.hidden = false;
    document.getElementById('close-cookie-settings').focus();
  }

  window.fairspineCookieConsent = {
    open: openSettings,
    read: readConsent
  };

  var existing = readConsent();
  if (existing) updateConsent(existing.analytics, existing.marketing);

  var banner = document.createElement('div');
  banner.id = 'cookie-banner';
  banner.className = 'cookie-banner';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Cookie consent');
  banner.innerHTML = '<div>' +
    '<h2>Cookie preferences</h2>' +
    '<p>We use essential cookies and, with your permission, analytics and advertising cookies. <a href="/privacy-policy">Privacy policy</a></p>' +
    '</div>' +
    '<div class="cookie-actions">' +
    '<button class="cookie-button" type="button" data-cookie-action="settings">Cookie settings</button>' +
    '<button class="cookie-button" type="button" data-cookie-action="reject">Reject optional</button>' +
    '<button class="cookie-button cookie-button-primary" type="button" data-cookie-action="accept">Accept all</button>' +
    '</div>';

  var settings = document.createElement('div');
  settings.id = 'cookie-settings';
  settings.className = 'cookie-settings';
  settings.hidden = true;
  settings.setAttribute('role', 'dialog');
  settings.setAttribute('aria-modal', 'true');
  settings.setAttribute('aria-labelledby', 'cookie-settings-title');
  settings.innerHTML = '<div class="cookie-settings-panel">' +
    '<h2 id="cookie-settings-title">Cookie settings</h2>' +
    '<p>Choose optional cookies. Essential cookies are always active.</p>' +
    '<div class="cookie-option"><div><strong>Essential</strong><span>Required for core website functionality</span></div><input class="cookie-toggle" type="checkbox" checked disabled aria-label="Essential cookies"></div>' +
    '<div class="cookie-option"><div><strong>Analytics</strong><span>Helps us understand website usage</span></div><input class="cookie-toggle" id="analytics-toggle" type="checkbox" aria-label="Analytics cookies"></div>' +
    '<div class="cookie-option"><div><strong>Marketing</strong><span>Supports advertising measurement and personalization</span></div><input class="cookie-toggle" id="marketing-toggle" type="checkbox" aria-label="Marketing cookies"></div>' +
    '<div class="cookie-settings-actions">' +
    '<button class="cookie-button" id="close-cookie-settings" type="button">Cancel</button>' +
    '<button class="cookie-button cookie-button-primary" type="button" data-cookie-action="save">Save preferences</button>' +
    '</div></div>';

  document.body.appendChild(banner);
  document.body.appendChild(settings);

  if (existing) {
    banner.hidden = true;
  } else {
    banner.hidden = false;
  }

  banner.addEventListener('click', function (event) {
    var action = event.target.getAttribute('data-cookie-action');
    if (!action) return;
    if (action === 'settings') {
      openSettings();
    } else if (action === 'accept') {
      saveChoice(true, true);
      closeBanner();
    } else if (action === 'reject') {
      saveChoice(false, false);
      closeBanner();
    }
  });

  settings.addEventListener('click', function (event) {
    if (event.target === settings) closeSettings();
    var action = event.target.getAttribute('data-cookie-action');
    if (action === 'save') {
      saveChoice(document.getElementById('analytics-toggle').checked, document.getElementById('marketing-toggle').checked);
      closeSettings();
      closeBanner();
    }
  });

  document.getElementById('close-cookie-settings').addEventListener('click', closeSettings);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeSettings();
  });
})();
