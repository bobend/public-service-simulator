// Google-login for hosted udgave af DPS-simulatoren (Firebase Authentication).
// Lokalt (hvor window.DPS_AUTH_CONFIG er null) foretager denne fil intet.
(function () {
  const FIREBASE_VERSION = '11.10.0';
  const FIREBASE_BASE = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/`;

  function normaliserEmail(email) {
    return String(email || '')
      .trim()
      .toLowerCase();
  }

  async function sha256Hex(tekst) {
    const data = new TextEncoder().encode(tekst);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
  }

  async function erTilladtBruger(email, cfg) {
    const ren = normaliserEmail(email);
    if (!ren || !ren.includes('@')) return false;
    if (cfg.allowAnyGoogleAccount) return true;

    const hashes = Array.isArray(cfg.allowedEmailHashes) ? cfg.allowedEmailHashes : [];
    const domaeneHashes = Array.isArray(cfg.allowedDomainHashes) ? cfg.allowedDomainHashes : [];
    if (!hashes.length && !domaeneHashes.length) return false;

    const emailHash = await sha256Hex(ren);
    if (hashes.includes(emailHash)) return true;

    const domaene = '@' + ren.split('@').pop();
    const domaeneHash = await sha256Hex(domaene);
    return domaeneHashes.includes(domaeneHash);
  }

  // Eksponér hjælpefunktioner til enhedstests
  window.DPS_AUTH = { normaliserEmail, sha256Hex, erTilladtBruger };

  const cfg = window.DPS_AUTH_CONFIG;
  if (!cfg || !cfg.apiKey || !cfg.projectId) return;

  // Skjul simulatoren med det samme før første tegning, så intet blinker frem
  document.documentElement?.classList?.add('auth-laast');

  const escAuth = s =>
    String(s ?? '').replace(
      /[&<>"']/g,
      c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );

  const DPS_LOGO_SVG =
    '<svg viewBox="0 0 120 120" width="52" height="52" aria-hidden="true">' +
    '<rect width="120" height="120" rx="22" fill="#8e1230"/>' +
    '<path d="M38 20A40 40 0 0 1 38 100Z" fill="#fff6e8"/>' +
    '</svg>';

  const GOOGLE_IKON_SVG =
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">' +
    '<path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"/>' +
    '<path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.88-3c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.94H1.3v3.09A12 12 0 0 0 12 24Z"/>' +
    '<path fill="#FBBC05" d="M5.3 14.3a7.21 7.21 0 0 1 0-4.6V6.61H1.3a12 12 0 0 0 0 10.78l4-3.09Z"/>' +
    '<path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.61l4 3.09c.94-2.83 3.58-4.94 6.7-4.94Z"/>' +
    '</svg>';

  let portEl = null;
  let authInst = null;
  let authMod = null;

  function fejlTekst(err) {
    const kode = err?.code || '';
    if (kode === 'auth/unauthorized-domain') {
      return 'Domænet er endnu ikke tilføjet under Authorized domains i Firebase Authentication.';
    }
    if (kode === 'auth/network-request-failed') {
      return 'Kunne ikke kontakte Google-login. Kontrollér din netforbindelse og prøv igen.';
    }
    if (kode === 'auth/popup-blocked') {
      return 'Browseren blokerede login-vinduet. Tillad pop-ups, eller prøv igen.';
    }
    return 'Login mislykkedes. Prøv igen om et øjeblik.';
  }

  function sørgForPort() {
    if (portEl) return portEl;
    portEl = document.createElement('div');
    portEl.id = 'auth-port';
    portEl.setAttribute('role', 'dialog');
    portEl.setAttribute('aria-modal', 'true');
    portEl.setAttribute('aria-labelledby', 'auth-titel');
    document.body.appendChild(portEl);
    return portEl;
  }

  function visTilstand(tilstand, info = {}) {
    const el = sørgForPort();
    el.hidden = false;
    document.documentElement?.classList?.add('auth-laast');

    const logudKnap = document.getElementById('auth-logud');
    if (logudKnap) logudKnap.hidden = true;

    if (tilstand === 'henter') {
      el.innerHTML = `<div class="auth-kort">
        <div class="auth-maerke">${DPS_LOGO_SVG}</div>
        <h1 id="auth-titel">DPS-simulator</h1>
        <p class="auth-status">Tjekker adgang…</p>
      </div>`;
      return;
    }

    if (tilstand === 'login') {
      el.innerHTML = `<div class="auth-kort">
        <div class="auth-maerke">${DPS_LOGO_SVG}</div>
        <h1 id="auth-titel">DPS-simulator</h1>
        <p class="auth-tekst">Dansk Public Service-simulatoren kræver login med en godkendt Google-konto.</p>
        ${info.fejl ? `<p class="auth-fejl" role="alert">${escAuth(info.fejl)}</p>` : ''}
        <button type="button" class="auth-google" id="auth-login-knap">
          ${GOOGLE_IKON_SVG}
          <span>Log ind med Google</span>
        </button>
      </div>`;
      const knap = document.getElementById('auth-login-knap');
      knap?.addEventListener('click', () => startLogin(knap));
      return;
    }

    if (tilstand === 'afvist') {
      el.innerHTML = `<div class="auth-kort">
        <div class="auth-maerke">${DPS_LOGO_SVG}</div>
        <h1 id="auth-titel">Ingen adgang</h1>
        <p class="auth-tekst">Kontoen <strong>${escAuth(info.email || '')}</strong> står ikke på adgangslisten til denne udgave af simulatoren.</p>
        <div class="auth-handlinger">
          <button type="button" class="auth-google" id="auth-skift-knap">
            ${GOOGLE_IKON_SVG}
            <span>Skift Google-konto</span>
          </button>
          <button type="button" class="auth-sek" id="auth-afvist-logud">Log ud</button>
        </div>
      </div>`;
      document.getElementById('auth-skift-knap')?.addEventListener('click', async e => {
        const knap = e.currentTarget;
        knap.disabled = true;
        try {
          await authMod.signOut(authInst);
        } catch {
          /* fortsæt til login */
        }
        await startLogin(knap);
      });
      document.getElementById('auth-afvist-logud')?.addEventListener('click', () => logUd());
      return;
    }

    if (tilstand === 'fejl') {
      el.innerHTML = `<div class="auth-kort">
        <div class="auth-maerke">${DPS_LOGO_SVG}</div>
        <h1 id="auth-titel">Kunne ikke indlæse login</h1>
        <p class="auth-fejl" role="alert">${escAuth(info.fejl || 'Ukendt fejl ved opstart af Firebase Auth.')}</p>
        <button type="button" class="auth-sek" id="auth-genindlaes">Prøv igen</button>
      </div>`;
      const genKnap = document.getElementById('auth-genindlaes');
      genKnap?.addEventListener('click', () => window.location.reload());
    }
  }

  function laasOp(bruger) {
    if (portEl) portEl.hidden = true;
    document.documentElement?.classList?.remove('auth-laast');
    const logudKnap = document.getElementById('auth-logud');
    if (logudKnap) {
      logudKnap.hidden = false;
      logudKnap.textContent = 'Log ud';
      logudKnap.title = `Logget ind som ${bruger.email || 'Google-bruger'}`;
      logudKnap.setAttribute('aria-label', `Log ud (${bruger.email || 'Google-bruger'})`);
    }
  }

  async function startLogin(knap) {
    if (!authInst || !authMod) return;
    if (knap) knap.disabled = true;
    const provider = new authMod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await authMod.signInWithPopup(authInst, provider);
    } catch (err) {
      const kode = err?.code || '';
      if (kode === 'auth/popup-closed-by-user' || kode === 'auth/cancelled-popup-request') {
        if (knap) knap.disabled = false;
        return;
      }
      if (
        kode === 'auth/popup-blocked' ||
        kode === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await authMod.signInWithRedirect(authInst, provider);
          return;
        } catch (redirectErr) {
          visTilstand('login', { fejl: fejlTekst(redirectErr) });
          return;
        }
      }
      visTilstand('login', { fejl: fejlTekst(err) });
    }
  }

  async function logUd() {
    if (!authInst || !authMod) return;
    try {
      await authMod.signOut(authInst);
    } catch (err) {
      console.error('Fejl ved log ud:', err);
    }
  }

  async function start() {
    visTilstand('henter');

    const logudKnap = document.getElementById('auth-logud');
    logudKnap?.addEventListener('click', () => logUd());

    try {
      const [appMod, importedAuthMod] = await Promise.all([
        import(`${FIREBASE_BASE}firebase-app.js`),
        import(`${FIREBASE_BASE}firebase-auth.js`),
      ]);
      authMod = importedAuthMod;

      const app = appMod.getApps().length
        ? appMod.getApp()
        : appMod.initializeApp({
            apiKey: cfg.apiKey,
            authDomain: cfg.authDomain,
            projectId: cfg.projectId,
            appId: cfg.appId,
          });
      authInst = authMod.getAuth(app);

      try {
        await authMod.getRedirectResult(authInst);
      } catch (redirectErr) {
        visTilstand('login', { fejl: fejlTekst(redirectErr) });
      }

      authMod.onAuthStateChanged(authInst, async bruger => {
        if (!bruger) {
          visTilstand('login');
          return;
        }
        if (!bruger.emailVerified) {
          visTilstand('afvist', { email: bruger.email });
          return;
        }
        const ok = await erTilladtBruger(bruger.email, cfg);
        if (ok) {
          laasOp(bruger);
        } else {
          visTilstand('afvist', { email: bruger.email });
        }
      });
    } catch (err) {
      console.error('Firebase Auth fejl:', err);
      visTilstand('fejl', {
        fejl: 'Kunne ikke forbinde til Google-login. Kontrollér din netforbindelse.',
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
