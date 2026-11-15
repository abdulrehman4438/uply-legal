'use strict';
// Optional website measurement. No requests to PostHog before explicit consent.
(() => {
  const consentKey = 'uply.websiteAnalyticsConsent.v1';
  const sessionKey = 'uply.websiteAnalyticsSession.v1';
  const endpoint = 'https://us.i.posthog.com/i/v0/e/';
  const token = 'phc_vAoWkNi6eCMZoqikTkRko7FvCt7fdnyBTSbUDKzdLWAt';
  const production = location.hostname === 'abdulrehman4438.github.io';
  const privacySignal = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  const read = (store, key) => { try { return window[store].getItem(key); } catch (_) { return null; } };
  const write = (store, key, value) => { try { window[store].setItem(key, value); } catch (_) {} };
  const remove = (store, key) => { try { window[store].removeItem(key); } catch (_) {} };
  let consent = read('localStorage', consentKey);
  let session;
  let pageCaptured = false;
  const knownPages = new Set(['', 'index.html', 'wash-to-wake.html', 'pushup-alarm.html', 'object-hunt-alarm.html', 'bedtime-app-blocker.html', 'support.html', 'stop-snoozing.html', 'about.html', 'privacy.html', 'terms.html']);
  const file = location.pathname.split('/').pop();
  const page = '/uply-legal/' + (file === 'index.html' ? '' : knownPages.has(file) ? file : 'other');
  const campaign = new URLSearchParams(location.search);
  // Only conventional campaign labels, never emails, full URLs or arbitrary query strings.
  const label = value => value && /^[a-zA-Z0-9_-]{1,80}$/.test(value) ? value : undefined;
  let referringDomain = 'direct';
  try { if (document.referrer) referringDomain = new URL(document.referrer).hostname; } catch (_) {}
  const source = label(campaign.get('utm_source')) || (referringDomain === location.hostname ? 'internal' : referringDomain);
  function getSession() {
    if (session) return session;
    try {
      const saved = JSON.parse(read('sessionStorage', sessionKey));
      if (saved && /^web_[a-f0-9-]{36}$/.test(saved.id) && Date.now() - saved.started < 1800000) session = saved;
    } catch (_) {}
    if (!session) {
      session = {id: 'web_' + crypto.randomUUID(), started: Date.now(), source, landing_page: page};
      for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
        const value = label(campaign.get(key));
        if (value) session[key] = value;
      }
      write('sessionStorage', sessionKey, JSON.stringify(session));
    }
    return session;
  }
  function capture(event, properties = {}) {
    if (!production || consent !== 'granted' || privacySignal) return;
    try {
      const current = getSession();
      const {id, started, ...attribution} = current;
      const payload = {
        api_key: token, distinct_id: id, event, timestamp: new Date().toISOString(),
        properties: {
          ...attribution, ...properties,
          surface: 'website', analytics_schema_version: 1, is_test: current.source === 'uply_qa',
          page, $pathname: page, $current_url: location.origin + page,
          $host: location.hostname, $process_person_profile: false, $geoip_disable: true
        }
      };
      // keepalive allows the App Store link to open immediately without waiting for analytics.
      fetch(endpoint, {method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload), credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true}).catch(() => {});
    } catch (_) { /* Storage/network restrictions must never break navigation. */ }
  }
  function pageview() {
    if (!pageCaptured && consent === 'granted' && !privacySignal) {
      capture('$pageview');
      pageCaptured = true;
    }
  }
  const panel = document.createElement('section');
  panel.className = 'analytics-choice';
  panel.setAttribute('aria-label', 'Optional website analytics');
  panel.hidden = consent !== null || privacySignal;
  panel.innerHTML = '<strong>Help improve Uply?</strong><p>Allow optional analytics for page visits and App Store clicks. No session recordings. <a href="privacy.html#website-analytics">Privacy details</a></p><div><button type="button" data-analytics="allow">Allow analytics</button><button type="button" data-analytics="deny">No thanks</button></div>';
  document.body.appendChild(panel);
  const settings = document.createElement('button');
  settings.type = 'button'; settings.className = 'analytics-settings'; settings.textContent = 'Analytics settings';
  const footer = document.querySelector('footer');
  (footer || document.body).appendChild(settings);
  settings.addEventListener('click', () => {
    panel.hidden = false;
    panel.querySelector('[data-analytics="allow"]').disabled = privacySignal;
    panel.querySelector('[data-analytics="deny"]').textContent = 'Disable analytics';
    panel.querySelector('[data-analytics="deny"]').focus();
  });
  panel.querySelector('[data-analytics="allow"]').addEventListener('click', () => {
    if (privacySignal) return;
    consent = 'granted'; write('localStorage', consentKey, consent); panel.hidden = true; pageview();
  });
  panel.querySelector('[data-analytics="deny"]').addEventListener('click', () => {
    consent = 'denied'; write('localStorage', consentKey, consent);
    remove('sessionStorage', sessionKey); session = null; pageCaptured = false; panel.hidden = true; settings.focus();
  });
  // Strictly allowlisted UI events; never forward arbitrary CustomEvent properties.
  window.addEventListener('uply:analytics', ({detail}) => {
    if (!detail) return;
    if (detail.name === 'app_store_click') capture('app_store_click', {placement: label(detail.placement) || 'other'});
    if (detail.name === 'routine_screen') capture('routine_screen', {screen: label(detail.screen) || 'other'});
    if (detail.name === 'faq_open') capture('faq_open');
  });
  window.addEventListener('storage', ({key, newValue}) => {
    if (key !== consentKey && key !== null) return;
    consent = key === null ? null : newValue;
    if (consent !== 'granted') { remove('sessionStorage', sessionKey); session = null; pageCaptured = false; }
  });
  pageview();
})();
