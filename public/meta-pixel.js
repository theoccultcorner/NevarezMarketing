(() => {
  'use strict';
  if (window.__nmMetaPrivacy) return;
  window.__nmMetaPrivacy = true;
  const ID = '431996459833238';
  const KEY = 'nm-marketing-choice-v1';
  const production = ['www.nevarezmarketing.com', 'nevarezmarketing.com'].includes(location.hostname);
  const policyPage = /^\/(privacy-policy|terms-of-service)(\.html)?\/?$/.test(location.pathname);
  let choice = null;
  let initialized = false;
  let sent = false;
  let panel, manage, status, allow;
  const optedOut = () => navigator.globalPrivacyControl === true;
  try { choice = localStorage.getItem(KEY); } catch (_) {}
  if (optedOut()) choice = 'declined';

  // Never load the advertising library before the visitor opts in.
  // Do not send contact details, chat content, calendar data or conversion claims.
  function startPixel() {
    if (!production || policyPage || optedOut() || choice !== 'accepted' || sent) return;
    if (!initialized) {
      if (!window.fbq) {
        const q = function () { q.callMethod ? q.callMethod.apply(q, arguments) : q.queue.push(arguments); };
        window.fbq = q;
        if (!window._fbq) window._fbq = q;
        q.push = q; q.loaded = true; q.version = '2.0'; q.queue = [];
        const s = document.createElement('script');
        s.async = true;
        s.src = 'https://connect.facebook.net/en_US/fbevents.js';
        document.head.appendChild(s);
      }
      window.fbq('consent', 'grant');
      window.fbq('set', 'autoConfig', false, ID);
      window.fbq('init', ID);
      initialized = true;
    } else {
      window.fbq('consent', 'grant');
    }
    window.fbq('trackSingle', ID, 'PageView');
    sent = true;
  }

  function removePixelCookies() {
    ['_fbp', '_fbc'].forEach(name => {
      document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax';
      document.cookie = name + '=; Max-Age=0; path=/; domain=.nevarezmarketing.com; SameSite=Lax';
    });
  }

  function save(value) {
    choice = optedOut() ? 'declined' : value;
    try { localStorage.setItem(KEY, choice); } catch (_) {}
    if (choice === 'accepted') startPixel();
    else {
      if (initialized && window.fbq) window.fbq('consent', 'revoke');
      removePixelCookies();
      // Reload after revocation to remove the third-party script from this document.
      if (initialized) { location.reload(); return; }
    }
    panel.hidden = true;
    manage.hidden = false;
    manage.focus({preventScroll:true});
  }

  function openSettings() {
    status.textContent = optedOut() ? 'Your browser’s Global Privacy Control is on. Advertising tracking is disabled.' :
      choice === 'accepted' ? 'Advertising measurement is currently allowed.' :
      choice === 'declined' ? 'Advertising measurement is currently declined.' :
      'Choose whether to allow optional advertising measurement.';
    allow.disabled = optedOut();
    panel.hidden = false;
    manage.hidden = true;
  }

  function mount() {
    const root = document.createElement('div');
    root.id = 'nm-privacy-controls';
    root.innerHTML = '<button type="button" class="nm-privacy-manage" hidden>Privacy choices</button>' +
      '<section class="nm-privacy-panel" aria-label="Advertising privacy choices" hidden>' +
      '<strong>Privacy choices</strong><p>With your permission, we use Meta Pixel and advertising cookies to measure visits and improve ads. You can decline and still use the site.</p>' +
      '<p class="nm-privacy-status" aria-live="polite"></p><div class="nm-privacy-actions">' +
      '<button type="button" data-choice="declined">Decline</button><button type="button" data-choice="accepted">Allow advertising</button></div>' +
      '<a href="/privacy-policy">Privacy policy</a></section>';
    document.body.appendChild(root);
    panel = root.querySelector('section');
    manage = root.querySelector('.nm-privacy-manage');
    status = root.querySelector('.nm-privacy-status');
    allow = root.querySelector('[data-choice="accepted"]');
    manage.addEventListener('click', openSettings);
    root.querySelectorAll('[data-choice]').forEach(btn => btn.addEventListener('click', () => save(btn.dataset.choice)));
    if (choice === 'accepted' || choice === 'declined' || policyPage) manage.hidden = false;
    else openSettings();
    if (optedOut()) removePixelCookies();
    startPixel();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true});
  else mount();
})();
