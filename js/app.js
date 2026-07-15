/* ══════════════════════════════════════════════════════════════════════════
   DUNKELBLATT — js/app.js
   ══════════════════════════════════════════════════════════════════════════

   Enthält die Ablauflogik der Website: Navigation zwischen den Seiten, Öffnen
   und Schließen der Dialoge, Warenkorb, Formulare, Shop-Filter sowie das Konto-
   und Mitgliedschaftssystem.

   Interaktionen laufen über data-Attribute (data-page, data-open-modal,
   data-add-cart, data-action …). initEventDelegation fängt die Klicks zentral ab
   und wertet diese Attribute aus.

   Kürzel:
     $(sel)   document.querySelector    (ein Element)
     $$(sel)  document.querySelectorAll (alle passenden Elemente)

   Hinweise:
   - Konto und Warenkorb werden in localStorage gespeichert und überstehen ein
     Neuladen der Seite.
   - Texte kommen aus js/language.js über window.t('schlüssel'); im HTML stehen
     nur Rückfall-Texte.
   - Dialoge halten den Tastatur-Fokus fest (Focus-Trap); Änderungen werden über
     announceToSR an Screenreader gemeldet.

   Aufbau (folgt den Abschnitts-Bannern unten):
     State / Helpers ......... globale Variablen und die $-Kürzel
     Age Gate ................ 18+-Abfrage beim ersten Besuch
     Navigation .............. Seitenwechsel (showPage)
     Modals .................. Öffnen/Schließen inkl. Fokusmanagement
     Cart .................... Warenkorb (Hinzufügen, Menge, Summe)
     Shop Filters / Tabs ..... Filterung der Produkte
     Event Delegation ........ zentrale Verarbeitung aller Klicks
     Init .................... Initialisierung beim Laden der Seite
     YouTube Lounge Player ... Video in der virtuellen Lounge
     Konto & Membership ...... Login, Konto, Mitglieds-Checkout
     Room Detail View ........ die ausklappbare Raum-Detailansicht
     Lightbox ................ vergrößerte Produkt- und Raumbilder
   ══════════════════════════════════════════════════════════════════════════ */

'use strict';

// ── State ───────────────────────────────────────────────────
let currentPage = 'home';
let cart = JSON.parse(localStorage.getItem('db-cart') || '[]');
let selectedRoom = 0;
let lastFocusedEl = null; // Fokus-Rückgabe nach Modal-Schließen

// ── Helpers ─────────────────────────────────────────────────
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function showError(inputEl, errorEl, message) {
  if (!inputEl || !errorEl) return;
  inputEl.setAttribute('aria-invalid', 'true');
  inputEl.setAttribute('aria-describedby', errorEl.id);
  errorEl.textContent = message;
  errorEl.classList.add('visible');
}

function clearAllErrors(containerEl) {
  if (!containerEl) return;
  containerEl.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
  containerEl.querySelectorAll('.form-error.visible').forEach(el => el.classList.remove('visible'));
}

// ══════════════════════════════════════════════════════════
// AGE GATE
// Zeigt beim ersten Besuch die 18+-Abfrage über der ganzen Seite und merkt
// sich die Bestätigung für die laufende Sitzung.
// ══════════════════════════════════════════════════════════
function initAgeGate() {
  const gate = $('#age-gate');
  const btn  = $('#age-confirm-btn');
  if (!gate) return;

  if (sessionStorage.getItem('db-age-ok') === '1') {
    gate.classList.add('hidden');
    return;
  }

  btn.addEventListener('click', () => {
    sessionStorage.setItem('db-age-ok', '1');
    gate.style.opacity = '0';
    gate.style.transition = 'opacity 0.4s ease';
    setTimeout(() => gate.classList.add('hidden'), 400);
  });
}

// ══════════════════════════════════════════════════════════
// FILTER-BAR BREITE = PRODUKT-GRID BREITE
// Hält die Filterleiste im Shop exakt so breit wie das Produktraster darunter.
// ══════════════════════════════════════════════════════════
function syncFilterWidth() {
  document.querySelectorAll('.shop-category.active').forEach(cat => {
    const cards   = [...cat.querySelectorAll('.product-card:not(.hidden)')];
    const filters = cat.querySelector('.shop-filters');
    if (!cards.length || !filters) return;

    // Nur Karten der ersten Zeile messen (gleiche vertikale Position)
    const firstTop      = cards[0].getBoundingClientRect().top;
    const firstRowCards = cards.filter(c => Math.abs(c.getBoundingClientRect().top - firstTop) < 5);
    const firstRect     = firstRowCards[0].getBoundingClientRect();
    const lastRect      = firstRowCards[firstRowCards.length - 1].getBoundingClientRect();
    const w = lastRect.right - firstRect.left;
    if (w > 0) {
      filters.style.width = w + 'px';
      const tabBorder = document.getElementById('shop-tab-border');
      if (tabBorder) tabBorder.style.width = w + 'px';
    }
  });
}

// ══════════════════════════════════════════════════════════
// NAVIGATION
// Wechselt zwischen den Seiten: blendet die Zielseite ein und den Rest aus,
// ohne die Seite neu zu laden (Single-Page-Prinzip).
// ══════════════════════════════════════════════════════════
function showPage(pageId) {
  if (!pageId) return;

  $$('.page-section').forEach(s => {
    s.classList.remove('active');
    s.setAttribute('aria-hidden', 'true');
  });

  const target = $(`#${pageId}-page`);
  if (target) {
    target.classList.add('active');
    target.removeAttribute('aria-hidden');
    window.scrollTo({ top: 0, behavior: 'instant' });
    // Fokus auf Seiten-Überschrift für Screenreader
    const heading = target.querySelector('h1, [role="heading"]');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  }

  currentPage = pageId;
  updateNavActive(pageId);
  closeMobileMenu();
  if (pageId === 'booking') closeRoomDetail();

  if (pageId === 'shop') {
    requestAnimationFrame(syncFilterWidth);
  }

  if (pageId === 'virtual') {
    requestAnimationFrame(positionYTOverTV);
  } else {
    hideYTFromScreen();
  }
}

function updateNavActive(pageId) {
  $$('.nav-links a, .nav-mobile a').forEach(a => {
    const isActive = a.dataset.page === pageId;
    a.classList.toggle('active', isActive);
    a.setAttribute('aria-current', isActive ? 'page' : 'false');
  });
}

// ── Navbar scroll effect ────────────────────────────────────
function initNavScroll() {
  const navbar = $('#navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
}

// ── Mobile menu ─────────────────────────────────────────────
function initMobileMenu() {
  const btn  = $('#hamburger-btn');
  const menu = $('#mobile-menu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    btn.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    const T = window.t || (k => k);
    btn.setAttribute('aria-label', open ? T('aria.menu.close') : T('aria.menu.open'));
    if (open) {
      // Fokus auf ersten Link im Menü
      const firstLink = menu.querySelector('a');
      if (firstLink) firstLink.focus();
    }
  });

  // ESC schließt Mobile-Menü und gibt Fokus zurück
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      closeMobileMenu();
      btn.focus();
    }
  });
}

function closeMobileMenu() {
  const btn  = $('#hamburger-btn');
  const menu = $('#mobile-menu');
  menu?.classList.remove('open');
  btn?.classList.remove('open');
  btn?.setAttribute('aria-expanded', 'false');
}

// ══════════════════════════════════════════════════════════
// MODALS, mit vollständigem Fokusmanagement
// Öffnet und schließt die Dialoge und hält währenddessen den Tastatur-Fokus
// im Dialog fest (Focus-Trap), damit man nicht dahinter navigiert.
// ══════════════════════════════════════════════════════════
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function trapFocus(modalEl) {
  const focusable = [...modalEl.querySelectorAll(FOCUSABLE)];
  if (!focusable.length) return;
  const first = focusable[0];
  const last  = focusable[focusable.length - 1];

  modalEl.addEventListener('keydown', function handler(e) {
    if (!modalEl.classList.contains('open')) {
      modalEl.removeEventListener('keydown', handler);
      return;
    }
    if (e.key !== 'Tab') return;
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
    }
  });
}

function openModal(id) {
  const el = $(`#${id}`);
  if (!el) return;

  // Auslösendes Element merken
  lastFocusedEl = document.activeElement;

  el.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Fokus auf ersten fokussierbaren Inhalt im Modal setzen
  const inner = el.querySelector('.modal');
  if (inner) {
    inner.scrollTop = 0;
    const body = inner.querySelector('.modal-body');
    if (body) body.scrollTop = 0;
    const focusable = inner.querySelector(FOCUSABLE);
    if (focusable) {
      setTimeout(() => focusable.focus(), 50);
    }
    trapFocus(el);
  }

  if (id === 'booking-modal') {
    setBookingDateMin();
    buildGuestOptions(typeof selectedRoom === 'number' ? selectedRoom : 0);
  }
}

function closeModal(id) {
  const el = $(`#${id}`);
  if (!el) return;
  el.classList.remove('open');

  if (!$$('.modal-backdrop.open').length) {
    document.body.style.overflow = '';
  }

  // Fokus zurück zum auslösenden Element
  if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
    setTimeout(() => { lastFocusedEl.focus(); lastFocusedEl = null; }, 50);
  }
}

function closeAllModals() {
  $$('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
  document.body.style.overflow = '';

  if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
    setTimeout(() => { lastFocusedEl.focus(); lastFocusedEl = null; }, 50);
  }
}

function initCartDelegation() {
  const modal = document.getElementById('cart-modal');
  if (!modal) return;
  modal.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('[data-remove-id]');
    const qtyBtn    = e.target.closest('[data-qty-id]');
    if (removeBtn) removeFromCart(removeBtn.dataset.removeId);
    if (qtyBtn)    changeQty(qtyBtn.dataset.qtyId, parseInt(qtyBtn.dataset.delta));
  });
}

function initModalBackdrops() {
  $$('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $$('.modal-backdrop.open').length) {
      closeAllModals();
    }
  });
}

// ── Booking Modal ───────────────────────────────────────────
const ROOMS = ['Der Salon', 'Die Bibliothek', 'The Humidor Room', 'The Cave'];
const MEMBER_ROOMS = [2, 3]; // The Humidor Room, The Cave
const ROOM_CAP = [12, 6, 4, 20]; // Salon, Bibliothek, Humidor Room, The Cave

// Personen-Auswahl auf die Kapazität des gewählten Raums begrenzen
function buildGuestOptions(roomIdx) {
  const sel = $('#booking-guests');
  if (!sel) return;
  const cap = (ROOM_CAP[roomIdx] != null) ? ROOM_CAP[roomIdx] : 12;
  const en = !!(window.getLang && window.getLang() === 'en');
  const values = [];
  for (let n = 1; n <= Math.min(6, cap); n++) values.push(n);
  for (let n = 8; n <= cap; n += 2) values.push(n);
  const prev = parseInt(sel.value, 10) || 1;
  sel.innerHTML = values.map(n => {
    const w = en ? (n === 1 ? 'person' : 'persons') : (n === 1 ? 'Person' : 'Personen');
    return '<option value="' + n + '">' + n + ' ' + w + '</option>';
  }).join('');
  sel.value = String(values.includes(prev) ? prev : values[values.length - 1]);
}

// Datumsfeld: keine Vergangenheit zulassen (nativer Kalender bleibt)
function setBookingDateMin() {
  const d = $('#booking-date');
  if (!d) return;
  const t = new Date();
  d.min = t.getFullYear() + '-' +
    String(t.getMonth() + 1).padStart(2, '0') + '-' +
    String(t.getDate()).padStart(2, '0');
}

function initBookingModal() {
  const submitBtn = $('#booking-submit-btn');
  if (!submitBtn) return;

  // Raumauswahl-Buttons (mit Member-Gating)
  $$('[data-room-select]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.roomSelect);
      if (MEMBER_ROOMS.includes(idx) && !isMembershipActive()) {
        closeModal('booking-modal');
        requireMembership(`Raum: ${ROOMS[idx]}`);
        return;
      }
      $$('[data-room-select]').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      selectedRoom = idx;
      buildGuestOptions(idx);

      const note = $('#booking-member-note');
      if (note) {
        if (MEMBER_ROOMS.includes(idx) && isMembershipActive()) {
          note.style.display = '';
          note.textContent = (window.t ? window.t('js.booking.member.note') : 'Mitgliedschaft erkannt, Anfrage für exklusiven Raum „{room}" möglich.').replace('{room}', ROOMS[idx]);
        } else {
          note.style.display = 'none';
        }
      }
    });
  });

  submitBtn.addEventListener('click', () => {
    const nameInput  = $('#booking-name');
    const dateInput  = $('#booking-date');
    const emailInput = $('#booking-email');
    const nameError  = $('#booking-name-error');
    const dateError  = $('#booking-date-error');
    const emailError = $('#booking-email-error');

    clearAllErrors($('#booking-form-view'));

    const name  = nameInput?.value?.trim();
    const date  = dateInput?.value;
    const email = emailInput?.value?.trim();

    let valid = true;
    let firstInvalid = null;

    const T = window.t || (k => k);
    if (!name) {
      showError(nameInput, nameError, T('err.name.enter'));
      valid = false;
      if (!firstInvalid) firstInvalid = nameInput;
    }
    if (!date) {
      showError(dateInput, dateError, T('err.date.req'));
      valid = false;
      if (!firstInvalid) firstInvalid = dateInput;
    }
    if (!email || !email.includes('@')) {
      showError(emailInput, emailError, T('err.email.valid'));
      valid = false;
      if (!firstInvalid) firstInvalid = emailInput;
    }

    if (!valid) {
      firstInvalid?.focus();
      return;
    }

    // Bestätigungsansicht anzeigen
    $('#booking-form-view').style.display = 'none';
    $('#booking-footer').style.display = 'none';
    const _Tb = window.t || (k => k);
    const confirmText = $('#booking-confirm-text');
    if (confirmText) {
      confirmText.innerHTML =
        _Tb('bkm.confirm.greeting').replace('{name}', name) +
        '<br>' + _Tb('bkm.confirm.line2') +
        '<br>' + _Tb('bkm.confirm.line3');
    }
    $('#booking-confirm-view').style.display = 'block';

    // Announce für Screenreader
    const live = $('#booking-live');
    if (live) live.textContent = (window.t ? window.t('js.booking.live') : 'Anfrage gesendet. Vielen Dank, {name}.').replace('{name}', name);

    setTimeout(() => {
      $('#booking-modal').addEventListener('click', resetBookingModal, { once: true });
    }, 300);
  });
}

function resetBookingModal() {
  const formView    = $('#booking-form-view');
  const confirmView = $('#booking-confirm-view');
  const footer      = $('#booking-footer');
  if (formView)    { formView.style.display = ''; clearAllErrors(formView); }
  if (confirmView)   confirmView.style.display = 'none';
  if (footer)        footer.style.display = '';
  ['#booking-name', '#booking-email', '#booking-date', '#booking-notes'].forEach(sel => {
    const el = $(sel);
    if (el) { el.value = ''; el.removeAttribute('aria-invalid'); }
  });
  const live = $('#booking-live');
  if (live) live.textContent = '';
}

function updateRoomLockState() {
  $$('[data-room-select]').forEach(btn => {
    const locked = MEMBER_ROOMS.includes(parseInt(btn.dataset.roomSelect)) && !isMembershipActive();
    btn.classList.toggle('member-locked', locked);
  });
}

function openBookingWithRoom(roomIdx) {
  const idx = (typeof roomIdx === 'number') ? roomIdx : 0;

  if (MEMBER_ROOMS.includes(idx) && !isMembershipActive()) {
    requireMembership(`Raum: ${ROOMS[idx]}`);
    return;
  }

  selectedRoom = idx;
  $$('[data-room-select]').forEach(btn => {
    const active = parseInt(btn.dataset.roomSelect) === selectedRoom;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  resetBookingModal();

  // Pre-fill name/email if logged in
  const s = getAccountState();
  if (s) {
    const ni = $('#booking-name');
    const ei = $('#booking-email');
    if (ni && !ni.value) ni.value = s.name || '';
    if (ei && !ei.value) ei.value = s.email || '';
  }

  // Member note for exclusive rooms
  const note = $('#booking-member-note');
  if (note) {
    if (MEMBER_ROOMS.includes(idx) && isMembershipActive()) {
      note.style.display = '';
      note.textContent = (window.t ? window.t('js.booking.member.note') : 'Mitgliedschaft erkannt, Anfrage für exklusiven Raum „{room}" möglich.').replace('{room}', ROOMS[idx]);
    } else {
      note.style.display = 'none';
    }
  }

  updateRoomLockState();
  openModal('booking-modal');
}

// ── Legal Modal ─────────────────────────────────────────────
const LEGAL_CONTENT = {
  impressum: {
    title: 'IMPRESSUM',
    body: `
      <h2>Angaben gemäß § 5 DDG</h2>
      <p>Dunkelblatt Cigars &amp; Spirits GmbH</p>
      <p>&nbsp;</p>
      <p><strong>Vertreten durch die Geschäftsführung:</strong><br>
      Moritz Rogner<br>
      Duhan Sentürk<br>
      Oliver Strauch</p>

      <p>&nbsp;</p>

      <address>
        Tiefenbronner Straße 65<br>
        75175 Pforzheim<br>
        Deutschland
      </address>

      <hr>

      <h2>Kontakt</h2>
      <p>Telefon: +49 (0) 7231 1913 666<br>
      E-Mail: <a href="mailto:info@dunkelblatt.de">info@dunkelblatt.de</a><br>
      Web: <a href="http://www.dunkelblatt.de" target="_blank" rel="noopener">www.dunkelblatt.de</a></p>

      <hr>

      <h2>Handelsregister</h2>
      <p>Registergericht: Amtsgericht Pforzheim<br>
      Handelsregisternummer: HRB 748392</p>

      <hr>

      <h2>Umsatzsteuer-ID</h2>
      <p>Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz:<br>
      <strong>DE347981562</strong></p>

      <hr>

      <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
      <p>Moritz Rogner<br>
      Duhan Sentürk<br>
      Oliver Strauch</p>

      <p>&nbsp;</p>

      <address>
        Tiefenbronner Straße 65<br>
        75175 Pforzheim<br>
        Deutschland
      </address>

      <hr>

      <h2>Haftung für Inhalte</h2>
      <p>Als Diensteanbieter sind wir für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Trotz sorgfältiger Erstellung und Prüfung übernehmen wir keine Gewähr für die Vollständigkeit, Aktualität oder Richtigkeit der bereitgestellten Inhalte.</p>

      <hr>

      <h2>Haftung für Links</h2>
      <p>Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Deshalb übernehmen wir für diese fremden Inhalte keine Gewähr. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber verantwortlich.</p>

      <hr>

      <h2>Urheberrecht</h2>
      <p>Die durch Dunkelblatt erstellten Inhalte, Designs, Bilder, Videos, Markenauftritte und Werke auf dieser Website unterliegen dem deutschen Urheberrecht. Jede Vervielfältigung, Bearbeitung, Verbreitung oder sonstige Verwertung außerhalb der Grenzen des Urheberrechts bedarf der vorherigen schriftlichen Zustimmung der jeweiligen Rechteinhaber.</p>

      <hr>

      <h2>Markenhinweis</h2>
      <p>„Dunkelblatt“ sowie zugehörige Logos, Designs und visuelle Markenbestandteile sind geschützte Bestandteile der Markenidentität des Projekts und dürfen ohne ausdrückliche Genehmigung nicht verwendet werden.</p>`
  },
  datenschutz: {
    title: 'DATENSCHUTZ',
    body: `
      <h2>Datenschutzerklärung</h2>

      <h3>1. Datenschutz auf einen Blick</h3>
      <p>Der Schutz Ihrer persönlichen Daten hat für Dunkelblatt höchste Priorität. Wir behandeln Ihre personenbezogenen Daten vertraulich und entsprechend der gesetzlichen Datenschutzvorschriften sowie dieser Datenschutzerklärung.</p>
      <p>Die Nutzung unserer Website ist grundsätzlich ohne Angabe personenbezogener Daten möglich. Sofern innerhalb unseres Angebots personenbezogene Daten erhoben werden, erfolgt dies stets auf freiwilliger Basis.</p>

      <hr>

      <h3>2. Verantwortlicher</h3>
      <p>Dunkelblatt Cigars &amp; Spirits GmbH</p>
      <p>Moritz Rogner<br>
      Duhan Sentürk<br>
      Oliver Strauch</p>
      <address style="font-style:normal;">
        Tiefenbronner Straße 65<br>
        75175 Pforzheim<br>
        Deutschland
      </address>
      <p>E-Mail: <a href="mailto:info@dunkelblatt.de">info@dunkelblatt.de</a></p>

      <hr>

      <h3>3. Erhebung und Speicherung personenbezogener Daten</h3>
      <p>Beim Besuch unserer Website werden automatisch Informationen durch den Browser Ihres Endgeräts an unseren Server übermittelt. Dies umfasst unter anderem:</p>
      <ul>
        <li>IP-Adresse</li>
        <li>Datum und Uhrzeit des Zugriffs</li>
        <li>Browsertyp und Browserversion</li>
        <li>verwendetes Betriebssystem</li>
        <li>Referrer-URL</li>
        <li>besuchte Seiten</li>
      </ul>
      <p>Diese Daten dienen ausschließlich der technischen Bereitstellung und Sicherheit der Website.</p>

      <hr>

      <h3>4. Kontaktformular</h3>
      <p>Wenn Sie uns per Kontaktformular oder E-Mail Anfragen zukommen lassen, werden Ihre Angaben inklusive der angegebenen Kontaktdaten zwecks Bearbeitung der Anfrage gespeichert.</p>
      <p>Eine Weitergabe dieser Daten erfolgt nicht ohne Ihre ausdrückliche Einwilligung.</p>

      <hr>

      <h3>5. Cookies</h3>
      <p>Unsere Website verwendet Cookies zur Verbesserung der Benutzerfreundlichkeit, Sicherheit und Funktionalität.</p>
      <p>Cookies richten auf Ihrem Endgerät keinen Schaden an und enthalten keine Viren.</p>
      <p>Sie können die Speicherung von Cookies jederzeit über die Einstellungen Ihres Browsers einschränken oder deaktivieren.</p>

      <hr>

      <h3>6. YouTube-Einbindungen</h3>
      <p>Unsere Website nutzt Plugins der Plattform YouTube. Betreiber ist die Google Ireland Limited.</p>
      <p>Beim Aufruf entsprechender Seiten kann eine Verbindung zu Servern von YouTube hergestellt werden. Dabei wird dem YouTube-Server mitgeteilt, welche Seiten Sie besuchen.</p>
      <p>Weitere Informationen finden Sie unter:<br>
      <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">https://policies.google.com/privacy</a></p>

      <hr>

      <h3>7. Rechte betroffener Personen</h3>
      <p>Sie haben jederzeit das Recht auf:</p>
      <ul>
        <li>Auskunft über Ihre gespeicherten Daten</li>
        <li>Berichtigung unrichtiger Daten</li>
        <li>Löschung Ihrer Daten</li>
        <li>Einschränkung der Verarbeitung</li>
        <li>Datenübertragbarkeit</li>
        <li>Widerruf erteilter Einwilligungen</li>
      </ul>

      <hr>

      <h3>8. Datensicherheit</h3>
      <p>Unsere Website verwendet moderne Sicherheitsmaßnahmen und Verschlüsselungstechnologien, um Ihre Daten bestmöglich zu schützen.`
  },
  agb: {
    // Abkürzung AGB mit <abbr> erklärt gemäß WCAG 2.2 SC 3.1.4
    title: '<abbr lang="de" title="Allgemeine Geschäftsbedingungen">AGB</abbr>',
    body: `
      <h2>Allgemeine Geschäftsbedingungen</h2>

      <h3>1. Geltungsbereich</h3>
      <p>Diese Allgemeinen Geschäftsbedingungen gelten für alle Reservierungen, Buchungen und Käufe über die Website dunkelblatt.de sowie vor Ort in der Dunkelblatt Cigars &amp; Spirits Lounge, Tiefenbronner Straße 65, 75175 Pforzheim.</p>
      <p>Mit dem Abschluss einer Reservierung oder eines Kaufvorgangs erkennt der Gast die nachfolgenden Bedingungen ausdrücklich an.</p>

      <hr>

      <h3>2. Vertragsschluss & Reservierungen</h3>
      <p>Reservierungen werden durch die ausdrückliche Bestätigung seitens Dunkelblatt verbindlich. Eine Anfrage allein verpflichtet uns nicht zur Annahme.</p>
      <p>Buchungen sind grundsätzlich an die reservierende Person gebunden und nicht übertragbar, sofern nicht ausdrücklich anders vereinbart.</p>

      <hr>

      <h3>3. Altersverifikation</h3>
      <p>Sämtliche Dienstleistungen, Produkte und Bereiche der Lounge sind ausschließlich für Personen ab 18 Jahren zugänglich. Dunkelblatt ist gesetzlich verpflichtet, das Alter zu prüfen.</p>
      <p>Bei begründetem Zweifel behalten wir uns vor, einen amtlichen Lichtbildausweis zu verlangen. Ein Zutritt ohne erfolgreiche Altersverifikation kann nicht gewährt werden.</p>

      <hr>

      <h3>4. Preise & Zahlung</h3>
      <p>Alle angegebenen Preise verstehen sich als Endpreise in Euro inklusive der gesetzlichen Mehrwertsteuer. Irrtümer und Preisänderungen bleiben vorbehalten.</p>
      <p>Die Bezahlung erfolgt vor Ort bar, per EC-Karte oder mit gängigen Kreditkarten. Online-Vorbestellungen können per Überweisung beglichen werden.</p>

      <hr>

      <h3>5. Stornierung & Rücktritt</h3>
      <p>Stornierungen sind bis zu 48 Stunden vor dem reservierten Termin kostenfrei möglich. Bei späteren Stornierungen oder Nichterscheinen behalten wir uns vor, eine Ausfallgebühr in Höhe des vereinbarten Mindestverzehrs zu berechnen.</p>
      <p>Bei Events und exklusiven Veranstaltungen können abweichende Fristen gelten, die bei der Buchung gesondert ausgewiesen werden.</p>

      <hr>

      <h3>6. Haftung</h3>
      <p>Dunkelblatt haftet nicht für Schäden, die durch unsachgemäße Nutzung der Lounge entstehen. Die Haftung für leichte Fahrlässigkeit ist, soweit gesetzlich zulässig, ausgeschlossen.</p>
      <p>Mitgebrachte persönliche Gegenstände werden nicht verwahrt. Dunkelblatt übernimmt keine Verantwortung für Verlust oder Beschädigung.</p>

      <hr>

      <h3>7. Hausordnung</h3>
      <p>Wir bitten unsere Gäste um ein gepflegtes Erscheinungsbild und rücksichtsvolles Verhalten gegenüber anderen Besuchern und Mitarbeitern. Dunkelblatt behält sich das Recht vor, Personen, die gegen die Hausordnung verstoßen, des Hauses zu verweisen.</p>
      <p>Das Hausrecht liegt ausschließlich bei Dunkelblatt Cigars &amp; Spirits.</p>

      <hr>

      <h3>8. Anwendbares Recht & Gerichtsstand</h3>
      <p>Es gilt das Recht der Bundesrepublik Deutschland. Gerichtsstand für alle Streitigkeiten ist Pforzheim, sofern der Gast keinen allgemeinen Gerichtsstand in Deutschland hat.</p>
      <p>Stand: Mai 2026</p>`
  },
  cookies: {
    title: 'COOKIE-RICHTLINIEN',
    body: `
      <h2>Cookie-Richtlinien</h2>

      <h3>1. Was sind Cookies?</h3>
      <p>Cookies sind kleine Textdateien, die beim Besuch einer Website auf Ihrem Endgerät gespeichert werden. Sie ermöglichen es, bestimmte Einstellungen oder Informationen für einen späteren Seitenaufruf bereitzuhalten.</p>
      <p>Cookies richten auf Ihrem Endgerät keinen Schaden an und enthalten keine ausführbaren Programme oder Viren.</p>

      <hr>

      <h3>2. Welche Cookies verwenden wir?</h3>
      <p>Dunkelblatt setzt ausschließlich technisch notwendige Cookies ein. Tracking-, Analyse- oder Marketing-Cookies werden nicht verwendet.</p>
      <ul>
        <li><strong>Session-Cookie:</strong> Speichert die Altersverifikation für die Dauer Ihres Besuchs</li>
        <li><strong>Warenkorb-Cookie:</strong> Erhält Ihren Warenkorb über Seitenbesuche hinweg</li>
        <li><strong>Anzeigeeinstellungen:</strong> Technische Präferenzen für eine reibungslose Nutzung</li>
      </ul>

      <hr>

      <h3>3. Technisch notwendige Cookies</h3>
      <p>Diese Cookies sind für den ordnungsgemäßen Betrieb der Website zwingend erforderlich. Sie können nicht deaktiviert werden, ohne die grundlegende Funktionalität der Seite zu beeinträchtigen.</p>
      <p>Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einem funktionsfähigen Webauftritt).</p>

      <hr>

      <h3>4. Ihre Rechte & Einstellungen</h3>
      <p>Sie können die Speicherung von Cookies in den Einstellungen Ihres Browsers jederzeit einschränken oder vorhandene Cookies löschen. Bitte beachten Sie, dass in diesem Fall einige Funktionen der Website möglicherweise nicht vollständig nutzbar sind.</p>
      <p>Weitere Informationen zu Cookie-Einstellungen finden Sie in den Hilfeseiten Ihres Browsers.</p>

      <hr>

      <h3>5. Änderungen dieser Richtlinie</h3>
      <p>Dunkelblatt behält sich vor, diese Cookie-Richtlinien bei technischen oder rechtlichen Änderungen anzupassen. Wir empfehlen, diese Seite regelmäßig aufzurufen.</p>
      <p>Stand: Mai 2026</p>`
  },
  tabak: {
    title: 'SICHERHEIT & TABAKBELEHRUNG',
    body: `
      <h2>Sicherheit & Tabakbelehrung</h2>

      <h3>1. Gesundheitshinweise</h3>
      <p>Tabakkonsum ist gesundheitsschädlich. Rauchen verursacht Krebs, Herzerkrankungen und Schädigungen der Atemwege. Diese Risiken sind wissenschaftlich belegt und durch den Gesetzgeber vorgeschrieben anzuzeigen.</p>
      <p>Der Konsum von Tabakprodukten in den Räumlichkeiten von Dunkelblatt erfolgt auf eigene Verantwortung der Gäste.</p>

      <hr>

      <h3>2. Jugendschutz & Altersverifikation</h3>
      <p>Der Verkauf, die Abgabe und der Konsum von Tabakprodukten ist in Deutschland ausschließlich Personen ab 18 Jahren gestattet (§ 10 JuSchG). Dunkelblatt hält sich strikt an diese gesetzliche Vorgabe.</p>
      <p>Beim Kauf von Tabakprodukten ist auf Verlangen ein amtlicher Lichtbildausweis vorzulegen. Bei begründetem Zweifel wird keine Abgabe erfolgen, ohne Ausnahme.</p>

      <hr>

      <h3>3. Suchtprävention</h3>
      <p>Nikotin ist eine abhängigmachende Substanz. Wenn Sie Unterstützung beim Rauchstopp suchen, stehen Ihnen folgende Anlaufstellen zur Verfügung:</p>
      <ul>
        <li>Bundeszentrale für gesundheitliche Aufklärung (BZgA): <a href="https://www.rauchfrei-info.de" target="_blank" rel="noopener">www.rauchfrei-info.de</a></li>
        <li>Telefonberatung der BZgA: 0800 8 31 31 31 (kostenlos, Mo–Do 10–22 Uhr, Fr–So 10–18 Uhr)</li>
      </ul>

      <hr>

      <h3>4. Rauchbereiche & Hausregeln</h3>
      <p>Das Rauchen ist in den Räumlichkeiten von Dunkelblatt ausschließlich in den dafür vorgesehenen Bereichen gestattet. In Anwesenheit von Minderjährigen ist das Rauchen grundsätzlich untersagt.</p>
      <p>Schwangere Gäste sowie Personen mit Atemwegserkrankungen werden gebeten, Rauchbereiche zu meiden.</p>

      <hr>

      <h3>5. Produktsicherheit & Herkunft</h3>
      <p>Alle bei Dunkelblatt angebotenen Tabakprodukte sind zertifizierte Originalprodukte renommierter Hersteller und entsprechen den geltenden deutschen und europäischen Produktsicherheitsvorschriften.</p>
      <p>Dunkelblatt lehnt die Abgabe von Produkten unbekannter Herkunft oder gefälschten Markenartikeln ausdrücklich und konsequent ab.</p>

      <hr>

      <h3>6. Aufbewahrung & Lagerung</h3>
      <p>Tabakprodukte sind außerhalb der Reichweite von Kindern und Jugendlichen aufzubewahren. Unsere Produkte werden unter kontrollierten Bedingungen gelagert, um Qualität und Frische dauerhaft zu gewährleisten.</p>
      <p>Stand: Mai 2026</p>`
  },
  widerruf: {
    title: 'WIDERRUFSBELEHRUNG',
    body: `
      <h2>Widerrufsbelehrung</h2>

      <h3>1. Widerrufsrecht</h3>
      <p>Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen. Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag, an dem Sie oder ein von Ihnen benannter Dritter, der nicht der Beförderer ist, die Ware in Besitz genommen haben bzw. hat.</p>

      <hr>

      <h3>2. Ausübung des Widerrufsrechts</h3>
      <p>Um Ihr Widerrufsrecht auszuüben, teilen Sie uns mittels einer eindeutigen Erklärung (z. B. Brief oder E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, mit:</p>
      <address>
        Dunkelblatt Cigars &amp; Spirits GmbH<br>
        Tiefenbronner Straße 65<br>
        75175 Pforzheim<br>
        E-Mail: <a href="mailto:info@dunkelblatt.de">info@dunkelblatt.de</a>
      </address>
      <p>Sie können dafür das nachstehende Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist. Zur Wahrung der Widerrufsfrist genügt es, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Frist absenden.</p>

      <hr>

      <h3>3. Folgen des Widerrufs</h3>
      <p>Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, einschließlich der Lieferkosten, unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf bei uns eingegangen ist.</p>
      <p>Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, sofern nicht ausdrücklich etwas anderes vereinbart wurde.</p>

      <hr>

      <h3>4. Rücksendung der Ware</h3>
      <p>Sie haben die Waren unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag, an dem Sie uns über den Widerruf informieren, an uns zurückzusenden oder zu übergeben. Die Frist ist gewahrt, wenn Sie die Waren vor Ablauf der vierzehn Tage absenden.</p>
      <p>Die unmittelbaren Kosten der Rücksendung tragen Sie.</p>

      <hr>

      <h3>5. Ausnahmen vom Widerrufsrecht</h3>
      <p>Das Widerrufsrecht besteht nicht bei:</p>
      <ul>
        <li>Waren, die schnell verderben können oder deren Verfallsdatum überschritten würde</li>
        <li>Versiegelten Waren, die aus Gründen des Gesundheitsschutzes nicht zur Rückgabe geeignet sind und deren Versiegelung nach der Lieferung entfernt wurde</li>
        <li>Reservierungen und Veranstaltungsbuchungen, wenn der Vertrag einen spezifischen Termin vorsieht</li>
      </ul>

      <hr>

      <h3>Muster-Widerrufsformular</h3>
      <p>Wenn Sie den Vertrag widerrufen möchten, füllen Sie dieses Formular aus und senden es an uns zurück:</p>
      <ul>
        <li>An: Dunkelblatt Cigars &amp; Spirits GmbH, Tiefenbronner Straße 65, 75175 Pforzheim / info@dunkelblatt.de</li>
        <li>Hiermit widerrufe ich den von mir abgeschlossenen Vertrag über den Kauf folgender Ware:</li>
        <li style="display:flex;align-items:baseline;gap:8px"><span style="white-space:nowrap">Bestellt am / erhalten am:</span><span style="flex:1;border-bottom:1px solid var(--text-dim);min-width:60px"></span></li>
        <li style="display:flex;align-items:baseline;gap:8px"><span style="white-space:nowrap">Name:</span><span style="flex:1;border-bottom:1px solid var(--text-dim);min-width:60px"></span></li>
        <li style="display:flex;align-items:baseline;gap:8px"><span style="white-space:nowrap">Anschrift:</span><span style="flex:1;border-bottom:1px solid var(--text-dim);min-width:60px"></span></li>
        <li style="display:flex;align-items:baseline;gap:8px"><span style="white-space:nowrap">Datum:</span><span style="flex:1;border-bottom:1px solid var(--text-dim);min-width:60px"></span></li>
      </ul>
      <p>Stand: Mai 2026</p>`
  },
  faq: {
    title: 'HÄUFIGE FRAGEN',
    body: `<strong>Muss ich Mitglied sein, um die Lounge zu nutzen?</strong><br>
Nein, Der Salon und Die Bibliothek stehen allen Gästen offen. The Humidor Room und The Cave sind exklusiv für Dunkelblatt Members reserviert. Mitglieder genießen zudem bevorzugte Reservierungen und weitere exklusive Vorteile.<br><br>
<strong>Wie weit im Voraus muss ich reservieren?</strong><br>
Wir empfehlen mindestens 48 Stunden im Voraus zu buchen, besonders am Wochenende. Bei kurzfristigen Anfragen kontaktieren Sie uns bitte direkt.<br><br>
<strong>Darf ich eigene Zigarren mitbringen?</strong><br>
Ja, eigene Zigarren sind willkommen. Unser Humidor steht Ihnen ebenfalls zur Verfügung.<br><br>
<strong>Gibt es einen Dresscode?</strong><br>
Kein formaler Dresscode, wir bitten jedoch um gepflegtes Erscheinungsbild.<br><br>
<strong>Kann ich einen Raum für eine Veranstaltung exklusiv mieten?</strong><br>
Ja. Sprechen Sie uns direkt an: info@dunkelblatt.de oder +49 7231 123 4567.<br><br>
<strong>Wie erreiche ich die Lounge?</strong><br>
Tiefenbronner Straße 65, 75175 Pforzheim. Parkplätze in der Nähe verfügbar.`
  }
};

const LEGAL_CONTENT_EN = {
  impressum: {
    title: 'LEGAL NOTICE',
    body: `
      <h2>Information pursuant to § 5 DDG</h2>
      <p>Dunkelblatt Cigars &amp; Spirits GmbH</p>
      <p>&nbsp;</p>
      <p><strong>Represented by the management:</strong><br>
      Moritz Rogner<br>
      Duhan Sentürk<br>
      Oliver Strauch</p>

      <p>&nbsp;</p>

      <address>
        Tiefenbronner Straße 65<br>
        75175 Pforzheim<br>
        Germany
      </address>

      <hr>

      <h2>Contact</h2>
      <p>Phone: +49 (0) 7231 1913 666<br>
      E-Mail: <a href="mailto:info@dunkelblatt.de">info@dunkelblatt.de</a><br>
      Web: <a href="http://www.dunkelblatt.de" target="_blank" rel="noopener">www.dunkelblatt.de</a></p>

      <hr>

      <h2>Commercial Register</h2>
      <p>Registry Court: Amtsgericht Pforzheim<br>
      Commercial Register Number: HRB 748392</p>

      <hr>

      <h2>VAT Identification Number</h2>
      <p>VAT identification number pursuant to § 27 a of the German VAT Act:<br>
      <strong>DE347981562</strong></p>

      <hr>

      <h2>Responsible for Content pursuant to § 18 para. 2 MStV</h2>
      <p>Moritz Rogner<br>
      Duhan Sentürk<br>
      Oliver Strauch</p>

      <p>&nbsp;</p>

      <address>
        Tiefenbronner Straße 65<br>
        75175 Pforzheim<br>
        Germany
      </address>

      <hr>

      <h2>Liability for Content</h2>
      <p>As a service provider, we are responsible for our own content on these pages in accordance with general law. Despite careful preparation and review, we accept no liability for the completeness, timeliness or accuracy of the content provided.</p>

      <hr>

      <h2>Liability for Links</h2>
      <p>Our website contains links to external third-party websites over whose content we have no influence. We therefore accept no liability for this third-party content. The respective provider or operator of the linked pages is always responsible for the content of those pages.</p>

      <hr>

      <h2>Copyright</h2>
      <p>The content, designs, images, videos, brand appearances and works created by Dunkelblatt on this website are subject to German copyright law. Any reproduction, editing, distribution or other exploitation beyond the limits of copyright law requires the prior written consent of the respective rights holders.</p>

      <hr>

      <h2>Trademark Notice</h2>
      <p>"Dunkelblatt" as well as associated logos, designs and visual brand elements are protected components of the project's brand identity and may not be used without express permission.</p>`
  },
  datenschutz: {
    title: 'PRIVACY POLICY',
    body: `
      <h2>Privacy Policy</h2>

      <h3>1. Privacy at a Glance</h3>
      <p>The protection of your personal data is of the highest priority for Dunkelblatt. We treat your personal data confidentially and in accordance with the applicable data protection regulations and this privacy policy.</p>
      <p>Our website can generally be used without providing personal data. Where personal data is collected within our services, this is always done on a voluntary basis.</p>

      <hr>

      <h3>2. Controller</h3>
      <p>Dunkelblatt Cigars &amp; Spirits GmbH</p>
      <p>Moritz Rogner<br>
      Duhan Sentürk<br>
      Oliver Strauch</p>
      <address style="font-style:normal;">
        Tiefenbronner Straße 65<br>
        75175 Pforzheim<br>
        Germany
      </address>
      <p>E-Mail: <a href="mailto:info@dunkelblatt.de">info@dunkelblatt.de</a></p>

      <hr>

      <h3>3. Collection and Storage of Personal Data</h3>
      <p>When you visit our website, information is automatically transmitted to our server by your device's browser. This includes, among other things:</p>
      <ul>
        <li>IP address</li>
        <li>Date and time of access</li>
        <li>Browser type and version</li>
        <li>Operating system used</li>
        <li>Referrer URL</li>
        <li>Pages visited</li>
      </ul>
      <p>This data is used exclusively for the technical provision and security of the website.</p>

      <hr>

      <h3>4. Contact Form</h3>
      <p>If you send us enquiries via contact form or e-mail, your details including the contact information provided will be stored for the purpose of processing the enquiry.</p>
      <p>This data will not be passed on without your express consent.</p>

      <hr>

      <h3>5. Cookies</h3>
      <p>Our website uses cookies to improve usability, security and functionality.</p>
      <p>Cookies do not cause any damage to your device and do not contain viruses.</p>
      <p>You can restrict or disable the storage of cookies at any time via your browser settings.</p>

      <hr>

      <h3>6. YouTube Integration</h3>
      <p>Our website uses plugins from the YouTube platform. The operator is Google Ireland Limited.</p>
      <p>When visiting the relevant pages, a connection to YouTube servers may be established. YouTube is thereby informed which pages you visit.</p>
      <p>For more information, please visit:<br>
      <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">https://policies.google.com/privacy</a></p>

      <hr>

      <h3>7. Rights of Data Subjects</h3>
      <p>You have the right at any time to:</p>
      <ul>
        <li>Information about your stored data</li>
        <li>Correction of inaccurate data</li>
        <li>Deletion of your data</li>
        <li>Restriction of processing</li>
        <li>Data portability</li>
        <li>Withdrawal of granted consent</li>
      </ul>

      <hr>

      <h3>8. Data Security</h3>
      <p>Our website uses modern security measures and encryption technologies to protect your data as best as possible.`
  },
  agb: {
    title: 'TERMS & CONDITIONS',
    body: `
      <h2>General Terms and Conditions</h2>

      <h3>1. Scope</h3>
      <p>These General Terms and Conditions apply to all reservations, bookings and purchases via the website dunkelblatt.de as well as on-site at the Dunkelblatt Cigars &amp; Spirits Lounge, Tiefenbronner Straße 65, 75175 Pforzheim.</p>
      <p>By completing a reservation or purchase, the guest expressly accepts the following conditions.</p>

      <hr>

      <h3>2. Contract Formation &amp; Reservations</h3>
      <p>Reservations become binding upon express confirmation by Dunkelblatt. An enquiry alone does not obligate us to accept it.</p>
      <p>Bookings are in principle tied to the person making the reservation and are non-transferable unless expressly agreed otherwise.</p>

      <hr>

      <h3>3. Age Verification</h3>
      <p>All services, products and areas of the lounge are exclusively accessible to persons aged 18 and over. Dunkelblatt is legally obligated to verify age.</p>
      <p>In the event of reasonable doubt, we reserve the right to require an official photo ID. Entry cannot be granted without successful age verification.</p>

      <hr>

      <h3>4. Prices &amp; Payment</h3>
      <p>All stated prices are final prices in euros including statutory VAT. Errors and price changes are reserved.</p>
      <p>Payment is made on-site in cash, by EC card or with common credit cards. Online pre-orders can be settled by bank transfer.</p>

      <hr>

      <h3>5. Cancellation &amp; Withdrawal</h3>
      <p>Cancellations are free of charge up to 48 hours before the reserved date. For later cancellations or no-shows, we reserve the right to charge a cancellation fee equal to the agreed minimum spend.</p>
      <p>For events and exclusive occasions, different notice periods may apply, which will be stated separately at the time of booking.</p>

      <hr>

      <h3>6. Liability</h3>
      <p>Dunkelblatt is not liable for damages arising from improper use of the lounge. Liability for minor negligence is excluded to the extent permitted by law.</p>
      <p>Personal belongings brought by guests are not stored. Dunkelblatt accepts no responsibility for loss or damage.</p>

      <hr>

      <h3>7. House Rules</h3>
      <p>We ask our guests to maintain a well-groomed appearance and to behave considerately towards other visitors and staff. Dunkelblatt reserves the right to remove persons who violate the house rules from the premises.</p>
      <p>The right to refuse entry rests exclusively with Dunkelblatt Cigars &amp; Spirits.</p>

      <hr>

      <h3>8. Applicable Law &amp; Jurisdiction</h3>
      <p>The law of the Federal Republic of Germany applies. The place of jurisdiction for all disputes is Pforzheim, provided the guest has no general place of jurisdiction in Germany.</p>
      <p>As of: May 2026</p>`
  },
  cookies: {
    title: 'COOKIE POLICY',
    body: `
      <h2>Cookie Policy</h2>

      <h3>1. What Are Cookies?</h3>
      <p>Cookies are small text files that are stored on your device when you visit a website. They allow certain settings or information to be retained for a subsequent page visit.</p>
      <p>Cookies do not cause any damage to your device and do not contain executable programmes or viruses.</p>

      <hr>

      <h3>2. Which Cookies Do We Use?</h3>
      <p>Dunkelblatt uses only technically necessary cookies. Tracking, analytics or marketing cookies are not used.</p>
      <ul>
        <li><strong>Session cookie:</strong> Stores age verification for the duration of your visit</li>
        <li><strong>Shopping cart cookie:</strong> Retains your shopping cart across page visits</li>
        <li><strong>Display settings:</strong> Technical preferences for smooth operation</li>
      </ul>

      <hr>

      <h3>3. Technically Necessary Cookies</h3>
      <p>These cookies are strictly required for the proper operation of the website. They cannot be disabled without affecting the basic functionality of the site.</p>
      <p>The legal basis is Art. 6 para. 1 lit. f GDPR (legitimate interest in a functioning web presence).</p>

      <hr>

      <h3>4. Your Rights &amp; Settings</h3>
      <p>You can restrict the storage of cookies in your browser settings at any time or delete existing cookies. Please note that in this case some functions of the website may not be fully available.</p>
      <p>Further information about cookie settings can be found in the help pages of your browser.</p>

      <hr>

      <h3>5. Changes to This Policy</h3>
      <p>Dunkelblatt reserves the right to adapt these cookie policies in the event of technical or legal changes. We recommend checking this page regularly.</p>
      <p>As of: May 2026</p>`
  },
  tabak: {
    title: 'SAFETY & TOBACCO NOTICE',
    body: `
      <h2>Safety &amp; Tobacco Notice</h2>

      <h3>1. Health Warnings</h3>
      <p>Tobacco consumption is harmful to health. Smoking causes cancer, heart disease and damage to the airways. These risks are scientifically proven and required by law to be disclosed.</p>
      <p>The consumption of tobacco products on Dunkelblatt premises is at the guests' own responsibility.</p>

      <hr>

      <h3>2. Youth Protection &amp; Age Verification</h3>
      <p>The sale, supply and consumption of tobacco products is permitted in Germany exclusively to persons aged 18 and over (§ 10 JuSchG). Dunkelblatt strictly adheres to this legal requirement.</p>
      <p>When purchasing tobacco products, an official photo ID must be presented upon request. In the event of reasonable doubt, no supply will take place, without exception.</p>

      <hr>

      <h3>3. Addiction Prevention</h3>
      <p>Nicotine is an addictive substance. If you are seeking support to quit smoking, the following resources are available:</p>
      <ul>
        <li>Federal Centre for Health Education (BZgA): <a href="https://www.rauchfrei-info.de" target="_blank" rel="noopener">www.rauchfrei-info.de</a></li>
        <li>BZgA telephone advice: 0800 8 31 31 31 (free of charge, Mon–Thu 10am–10pm, Fri–Sun 10am–6pm)</li>
      </ul>

      <hr>

      <h3>4. Smoking Areas &amp; House Rules</h3>
      <p>Smoking on Dunkelblatt premises is only permitted in the designated areas. Smoking is strictly prohibited in the presence of minors.</p>
      <p>Pregnant guests and persons with respiratory conditions are asked to avoid smoking areas.</p>

      <hr>

      <h3>5. Product Safety &amp; Origin</h3>
      <p>All tobacco products offered at Dunkelblatt are certified original products from reputable manufacturers and comply with applicable German and European product safety regulations.</p>
      <p>Dunkelblatt expressly and consistently refuses to supply products of unknown origin or counterfeit branded goods.</p>

      <hr>

      <h3>6. Storage &amp; Keeping</h3>
      <p>Tobacco products must be kept out of reach of children and young people. Our products are stored under controlled conditions to ensure lasting quality and freshness.</p>
      <p>As of: May 2026</p>`
  },
  widerruf: {
    title: 'RIGHT OF WITHDRAWAL',
    body: `
      <h2>Right of Withdrawal</h2>

      <h3>1. Right of Withdrawal</h3>
      <p>You have the right to withdraw from this contract within fourteen days without giving any reason. The withdrawal period is fourteen days from the day on which you or a third party designated by you, who is not the carrier, has taken possession of the goods.</p>

      <hr>

      <h3>2. Exercising the Right of Withdrawal</h3>
      <p>To exercise your right of withdrawal, you must inform us by means of a clear statement (e.g. a letter or e-mail) of your decision to withdraw from this contract:</p>
      <address>
        Dunkelblatt Cigars &amp; Spirits GmbH<br>
        Tiefenbronner Straße 65<br>
        75175 Pforzheim<br>
        E-Mail: <a href="mailto:info@dunkelblatt.de">info@dunkelblatt.de</a>
      </address>
      <p>You may use the model withdrawal form below, although this is not obligatory. To comply with the withdrawal period, it is sufficient that you send the communication concerning the exercise of the right of withdrawal before the withdrawal period has expired.</p>

      <hr>

      <h3>3. Consequences of Withdrawal</h3>
      <p>If you withdraw from this contract, we will reimburse all payments we have received from you, including delivery costs, without undue delay and no later than fourteen days from the day on which we received the notification of your withdrawal from this contract.</p>
      <p>We will carry out such reimbursement using the same means of payment as you used for the initial transaction, unless expressly agreed otherwise.</p>

      <hr>

      <h3>4. Return of Goods</h3>
      <p>You shall return or hand over the goods to us without undue delay and no later than fourteen days from the day on which you inform us of the withdrawal from this contract. The deadline is met if you send back the goods before the period of fourteen days has expired.</p>
      <p>You shall bear the direct cost of returning the goods.</p>

      <hr>

      <h3>5. Exceptions to the Right of Withdrawal</h3>
      <p>The right of withdrawal does not apply to:</p>
      <ul>
        <li>Goods which are liable to deteriorate rapidly or whose expiry date would be exceeded</li>
        <li>Sealed goods which are not suitable for return for reasons of health protection and whose seal has been removed after delivery</li>
        <li>Reservations and event bookings where the contract specifies a particular date</li>
      </ul>

      <hr>

      <h3>Model Withdrawal Form</h3>
      <p>If you wish to withdraw from the contract, please complete this form and return it to us:</p>
      <ul>
        <li>To: Dunkelblatt Cigars &amp; Spirits GmbH, Tiefenbronner Straße 65, 75175 Pforzheim / info@dunkelblatt.de</li>
        <li>I/We hereby withdraw from the contract concluded by me/us for the purchase of the following goods:</li>
        <li style="display:flex;align-items:baseline;gap:8px"><span style="white-space:nowrap">Ordered on / received on:</span><span style="flex:1;border-bottom:1px solid var(--text-dim);min-width:60px"></span></li>
        <li style="display:flex;align-items:baseline;gap:8px"><span style="white-space:nowrap">Name:</span><span style="flex:1;border-bottom:1px solid var(--text-dim);min-width:60px"></span></li>
        <li style="display:flex;align-items:baseline;gap:8px"><span style="white-space:nowrap">Address:</span><span style="flex:1;border-bottom:1px solid var(--text-dim);min-width:60px"></span></li>
        <li style="display:flex;align-items:baseline;gap:8px"><span style="white-space:nowrap">Date:</span><span style="flex:1;border-bottom:1px solid var(--text-dim);min-width:60px"></span></li>
      </ul>
      <p>As of: May 2026</p>`
  },
  faq: {
    title: 'FREQUENTLY ASKED QUESTIONS',
    body: `<strong>Do I need to be a member to use the lounge?</strong><br>
No, The Salon and The Library are open to all guests. The Humidor Room and The Cave are exclusively reserved for Dunkelblatt Members. Members also enjoy priority reservations and further exclusive benefits.<br><br>
<strong>How far in advance do I need to book?</strong><br>
We recommend booking at least 48 hours in advance, especially at weekends. For short-notice enquiries, please contact us directly.<br><br>
<strong>May I bring my own cigars?</strong><br>
Yes, personal cigars are welcome. Our humidor is also available for your use.<br><br>
<strong>Is there a dress code?</strong><br>
No formal dress code, we do, however, ask for a well-groomed appearance.<br><br>
<strong>Can I hire a room exclusively for an event?</strong><br>
Yes. Please contact us directly: info@dunkelblatt.de or +49 7231 123 4567.<br><br>
<strong>How do I get to the lounge?</strong><br>
Tiefenbronner Straße 65, 75175 Pforzheim. Parking is available nearby.`
  }
};

let _openLegalType = null;

function renderLegalContent(type) {
  const lang = (typeof window.getLang === 'function') ? window.getLang() : 'de';
  const content = (lang === 'en' ? LEGAL_CONTENT_EN[type] : null) || LEGAL_CONTENT[type];
  if (!content) return;
  // innerHTML erlaubt <abbr>-Elemente im Modal-Titel (WCAG 2.2 SC 3.1.4)
  $('#legal-modal-title').innerHTML = content.title;
  $('#legal-modal-body').innerHTML = content.body;
}

function openLegalModal(type) {
  if (!LEGAL_CONTENT[type]) return;
  _openLegalType = type;
  renderLegalContent(type);
  openModal('legal-modal');
}

// Re-render legal/FAQ modal and room detail when language is switched while open
(function () {
  var _orig = window.setLang;
  if (typeof _orig !== 'function') return;
  window.setLang = function (lang) {
    _orig(lang);
    const modal = $('#legal-modal');
    if (_openLegalType && modal && modal.classList.contains('open')) {
      renderLegalContent(_openLegalType);
    }
    if (currentRoomDetailId) {
      openRoomDetail(currentRoomDetailId);
    }
  };
})();

// ══════════════════════════════════════════════════════════
// CART
// Warenkorb: Produkte hinzufügen, Menge ändern, Summe berechnen.
// Der Inhalt wird im Browser gespeichert (localStorage) und übersteht ein Neuladen.
// ══════════════════════════════════════════════════════════
function addToCart(id, name, price) {
  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price: parseFloat(price), qty: 1 });
  }
  updateCartBadge();
  showCartNotification(name);
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  updateCartBadge();
  renderCart();
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
  updateCartBadge();
  renderCart();
}

function clearCart() {
  cart = [];
  updateCartBadge();
  renderCart();
}

function saveCart() {
  localStorage.setItem('db-cart', JSON.stringify(cart));
}

function updateCartBadge() {
  saveCart();
  const badge = $('#cart-badge');
  if (!badge) return;
  const total = cart.reduce((s, i) => s + i.qty, 0);
  badge.textContent = total;
  badge.classList.toggle('hidden', total === 0);
  // ARIA-Label für Screenreader
  const cartBtn = $('#cart-open-btn');
  if (cartBtn) {
    const _t = window.t || (k => k);
    cartBtn.setAttribute('aria-label', total > 0
      ? _t('aria.cart.count').replace('{n}', total)
      : _t('aria.cart'));
  }
}

function renderCart() {
  const body = document.querySelector('#cart-modal .modal-body');
  if (!body) return;
  const T = window.t || (k => k);

  if (cart.length === 0) {
    body.innerHTML = `
      <p class="cart-empty">${T('js.cart.empty')}</p>
      <div class="cart-total" id="cart-total" style="display:none">
        <span class="cart-total-label">${T('js.cart.total')}</span>
        <span class="cart-total-value" id="cart-total-value">0 €</span>
      </div>`;
    return;
  }

  const sum = cart.reduce((s, i) => s + i.qty * i.price, 0);
  let rows = '';
  cart.forEach(item => {
    rows += `
      <div style="display:flex;align-items:center;gap:16px;padding:14px 0;border-bottom:1px solid rgba(212,171,68,0.2);">
        <div style="flex:1;">
          <div style="font-family:var(--font-display);font-size:17px;color:#D4C7A6;margin-bottom:4px;">${item.name}</div>
          <div style="font-size:12px;color:#a09070;letter-spacing:.1em;">${item.price.toFixed(2)} € ${T('js.cart.per')}</div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <button type="button" class="cart-qty-btn" data-qty-id="${item.id}" data-delta="-1" style="width:28px;height:28px;border:1px solid rgba(212,171,68,0.3);background:none;color:#D4C7A6;cursor:pointer;border-radius:4px;font-size:16px;">−</button>
          <span style="color:#F2EAD8;min-width:22px;text-align:center;font-size:15px;">${item.qty}</span>
          <button type="button" class="cart-qty-btn" data-qty-id="${item.id}" data-delta="1" style="width:28px;height:28px;border:1px solid rgba(212,171,68,0.3);background:none;color:#D4C7A6;cursor:pointer;border-radius:4px;font-size:16px;">+</button>
        </div>
        <div style="color:#D4AB44;min-width:70px;text-align:right;font-size:14px;letter-spacing:.08em;">${(item.qty * item.price).toFixed(2)} €</div>
        <button type="button" data-remove-id="${item.id}" style="background:none;border:none;color:#777;font-size:18px;cursor:pointer;padding:4px;" aria-label="${item.name} entfernen">✕</button>
      </div>`;
  });

  body.innerHTML = `
    <div id="cart-items-container" style="margin-bottom:8px;">${rows}</div>
    <div class="cart-total" id="cart-total" style="display:flex;justify-content:space-between;align-items:center;padding-top:18px;border-top:1px solid rgba(212,171,68,0.2);">
      <span class="cart-total-label">${T('js.cart.total')}</span>
      <span class="cart-total-value" id="cart-total-value">${sum.toFixed(2)} €</span>
    </div>`;
}

function showCartNotification(name) {
  const btn = $('#cart-open-btn');
  if (!btn) return;
  btn.style.borderColor = 'var(--gold-solid)';
  btn.style.color = 'var(--gold-solid)';
  setTimeout(() => { btn.style.borderColor = ''; btn.style.color = ''; }, 800);
}

// ══════════════════════════════════════════════════════════
// SHOP FILTERS
// Blendet die Produkte nach Herkunft, Stärke, Preis und Erfahrung ein und aus.
// ══════════════════════════════════════════════════════════
const activeFilters = {
  origin: 'all',
  strength: 'all',
  price: 'all',
  level: 'all',
};

function priceMatchesFilter(card, filter) {
  if (filter === 'all') return true;
  const btn = card.querySelector('[data-add-cart][data-price]');
  const p   = btn ? parseFloat(btn.dataset.price) : NaN;
  if (isNaN(p)) return true;
  if (filter === 'unter30') return p < 30;
  if (filter === 'unter50') return p >= 30 && p < 50;
  if (filter === 'premium') return p >= 50;
  return true;
}

function applyFilters() {
  let visible = 0;
  $$('#cigars-grid .product-card').forEach(card => {
    const origin   = card.dataset.origin   || '';
    const strength = card.dataset.strength || '';
    const level    = card.dataset.level    || '';

    const show =
      (activeFilters.origin   === 'all' || origin   === activeFilters.origin) &&
      (activeFilters.strength === 'all' || strength === activeFilters.strength) &&
      priceMatchesFilter(card, activeFilters.price) &&
      (activeFilters.level    === 'all' || level    === activeFilters.level);

    card.classList.toggle('hidden', !show);
    if (show) visible++;
  });
}

function initShopFilters() {
  $$('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const group = chip.dataset.filter;
      const value = chip.dataset.value;

      $$(`[data-filter="${group}"]`).forEach(c => {
        c.classList.remove('active');
        c.setAttribute('aria-pressed', 'false');
      });
      chip.classList.add('active');
      chip.setAttribute('aria-pressed', 'true');

      activeFilters[group] = value;
      applyFilters();
    });
  });

  // Initiale aria-pressed Zustände setzen
  $$('.filter-chip.active').forEach(c => c.setAttribute('aria-pressed', 'true'));
  $$('.filter-chip:not(.active)').forEach(c => c.setAttribute('aria-pressed', 'false'));
}

// ── Shop category tabs ────────────────────────────────────
function initShopTabs() {
  $$('.shop-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const id = tab.dataset.tab;
      $$('.shop-tab').forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      $$('.shop-category').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      $(`#tab-${id}`)?.classList.add('active');
    });
  });

  // Initiale ARIA-Zustände
  $$('.shop-tab.active').forEach(t => t.setAttribute('aria-selected', 'true'));
  $$('.shop-tab:not(.active)').forEach(t => t.setAttribute('aria-selected', 'false'));
}

// ══════════════════════════════════════════════════════════
// NEWSLETTER
// Verarbeitet das Newsletter-Formular und zeigt eine kurze Rückmeldung.
// ══════════════════════════════════════════════════════════
function handleNewsletter(e) {
  e.preventDefault();
  const form  = $('#newsletter-form');
  const input = form?.querySelector('input[type="email"]');
  const feedback = $('#newsletter-feedback');

  if (!input?.value || !input.value.includes('@')) {
    if (feedback) {
      feedback.textContent = (window.t || (k => k))('err.email.valid');
      feedback.style.color = '#e07070';
    }
    input?.focus();
    return;
  }

  if (feedback) {
    feedback.textContent = (window.t || (k => k))('js.contact.confirm');
    feedback.style.color = 'var(--gold-solid)';
  }
  if (input) input.value = '';
}

// ══════════════════════════════════════════════════════════
// SHOP SLIDESHOW
// Steuert den automatischen Bildwechsel in den Produktkarten.
// ══════════════════════════════════════════════════════════
function initShopSlideshow() {
  const slides = $$('#shop-slideshow .shop-slide');
  const dots   = $$('#shop-slideshow .shop-nav-dot');
  const prev   = $('#shop-prev');
  const next   = $('#shop-next');
  if (!slides.length) return;

  let current = 0;

  function goTo(index) {
    const n = (index + slides.length) % slides.length;
    slides[current].classList.remove('active');
    slides[current].setAttribute('aria-hidden', 'true');
    dots[current].classList.remove('active');
    dots[current].setAttribute('aria-pressed', 'false');

    current = n;

    slides[current].classList.add('active');
    slides[current].setAttribute('aria-hidden', 'false');
    dots[current].classList.add('active');
    dots[current].setAttribute('aria-pressed', 'true');
  }

  dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));
  if (prev) prev.addEventListener('click', () => goTo(current - 1));
  if (next) next.addEventListener('click', () => goTo(current + 1));
}

// ══════════════════════════════════════════════════════════
// EVENT DELEGATION, alle Klicks
// Zentrale Stelle: fängt alle Klicks der Seite ab und entscheidet anhand der
// data-Attribute, was passieren soll (statt viele Einzel-Listener).
// ══════════════════════════════════════════════════════════
function initEventDelegation() {
  document.addEventListener('click', (e) => {
    const el            = e.target.closest('[data-page]');
    const modalOpenEl   = e.target.closest('[data-open-modal]');
    const modalCloseEl  = e.target.closest('[data-close-modal]');
    const cartOpenBtn   = e.target.closest('#cart-open-btn');
    const addCartBtn    = e.target.closest('[data-add-cart]');
    const clearCartBtn  = e.target.closest('#cart-clear-btn');
    const checkoutBtn   = e.target.closest('#cart-checkout-btn');
    const legalEl       = e.target.closest('[data-legal]');
    const actionEl      = e.target.closest('[data-action]');
    const roomGateBtn   = e.target.closest('[data-room-gate]');
    const eventGateBtn  = e.target.closest('[data-event-gate]');

    if (modalCloseEl) {
      e.preventDefault();
      closeModal(modalCloseEl.dataset.closeModal);
      return;
    }

    if (legalEl && legalEl.dataset.openModal === 'legal-modal') {
      e.preventDefault();
      openLegalModal(legalEl.dataset.legal);
      return;
    }

    if (modalOpenEl) {
      e.preventDefault();
      e.stopPropagation();
      const id = modalOpenEl.dataset.openModal;
      if (id === 'booking-modal') {
        openBookingWithRoom(parseInt(modalOpenEl.dataset.room ?? 0));
      } else if (id === 'legal-modal') {
        openLegalModal(modalOpenEl.dataset.legal);
      } else if (id === 'faq-modal') {
        openLegalModal('faq');
      } else {
        openModal(id);
      }
      return;
    }

    // Auth button in nav (desktop + mobile)
    if (e.target.closest('#nav-auth-btn') || e.target.closest('#nav-mobile-auth-btn')) {
      e.preventDefault();
      const btn = e.target.closest('#nav-auth-btn') || e.target.closest('#nav-mobile-auth-btn');
      closeMobileMenu();
      if (btn?.dataset.action === 'account') {
        openAccountModal();
      } else {
        openLoginModal();
      }
      return;
    }

    // data-action handlers
    if (actionEl && !actionEl.closest('[data-open-modal]')) {
      e.preventDefault();
      const action = actionEl.dataset.action;
      if (action === 'login')             { openLoginModal(); return; }
      if (action === 'account')           { openAccountModal(); return; }
      if (action === 'logout')            { handleLogout(); return; }
      if (action === 'demo-free')         { loginAsDemo('free'); return; }
      if (action === 'demo-member')       { loginAsDemo('membership'); return; }
      if (action === 'membership-checkout') { openMembershipCheckout(); return; }
      if (action === 'free-cta') {
        if (isLoggedIn()) { openAccountModal(); } else { openLoginModal('register'); }
        return;
      }
    }

    if (cartOpenBtn) {
      openModal('cart-modal');
      renderCart();
      return;
    }

    if (clearCartBtn) {
      clearCart();
      return;
    }

    if (checkoutBtn) {
      if (cart.length > 0) {
        openShopCheckout();
      }
      return;
    }

    if (addCartBtn) {
      e.stopPropagation();
      addToCart(
        addCartBtn.dataset.id,
        addCartBtn.dataset.name,
        addCartBtn.dataset.price
      );
      return;
    }

    // Room gate CTA (The Humidor Room / The Cave)
    if (roomGateBtn && roomGateBtn.dataset.roomGate !== undefined) {
      e.preventDefault();
      const roomId = parseInt(roomGateBtn.dataset.roomGate);
      if (isMembershipActive()) {
        openBookingWithRoom(roomId);
      } else {
        requireMembership(`Raum: ${ROOMS[roomId]}`);
      }
      return;
    }

    // Event gate CTA
    if (eventGateBtn) {
      e.preventDefault();
      const gate      = eventGateBtn.dataset.eventGate || '';
      const eventName = eventGateBtn.dataset.eventName || 'dieses Event';
      const memberOnly = MEMBER_ONLY_EVENTS.includes(gate);

      if (memberOnly && !isMembershipActive()) {
        // Ohne Membership → zur Membership-Seite weiterleiten
        showPage('membership');
      } else {
        openEventModal(eventName);
      }
      return;
    }

    if (el && el.dataset.page && !el.dataset.openModal) {
      e.preventDefault();
      showPage(el.dataset.page);
      return;
    }

    // Homepage "Raum ansehen" Button oder Klick auf die gesamte Raumkarte
    const gotoRoomBtn = e.target.closest('[data-goto-room]');
    if (gotoRoomBtn) {
      e.preventDefault();
      const roomId = gotoRoomBtn.dataset.gotoRoom;
      showPage('booking');
      requestAnimationFrame(() => openRoomDetail(roomId));
      return;
    }
    const roomPreviewCard = e.target.closest('.room-preview-card[data-room]');
    if (roomPreviewCard) {
      e.preventDefault();
      showPage('booking');
      requestAnimationFrame(() => openRoomDetail(roomPreviewCard.dataset.room));
      return;
    }

    // Buchungsseite "Raum ansehen" → Detailansicht direkt öffnen
    const openDetailBtn = e.target.closest('[data-open-room-detail]');
    if (openDetailBtn) {
      e.preventDefault();
      openRoomDetail(openDetailBtn.dataset.openRoomDetail);
      return;
    }

    // Shop-Kategorie-Karte → Shop öffnen + Tab aktivieren
    const gotoShopBtn = e.target.closest('[data-goto-shop]');
    if (gotoShopBtn) {
      e.preventDefault();
      const tabId = gotoShopBtn.dataset.gotoShop;
      showPage('shop');
      requestAnimationFrame(() => {
        const tab = document.querySelector(`.shop-tab[data-tab="${tabId}"]`);
        if (tab) tab.click();
      });
      return;
    }
  });
}

// ══════════════════════════════════════════════════════════
// INIT
// Startpunkt: läuft beim Laden der Seite und initialisiert alle Bereiche.
// ══════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  // Initiale aria-hidden-Zustände: inaktive Sections für Screenreader verstecken
  $$('.page-section').forEach(s => {
    if (!s.classList.contains('active')) {
      s.setAttribute('aria-hidden', 'true');
    }
  });

  initAgeGate();
  initNavScroll();
  initMobileMenu();

  // Virtual Lounge mobile: "Link an mich senden" → E-Mail-Formular einblenden
  const vmnShareBtn = $('#vmn-share-btn');
  const vmnEmailForm = $('#vmn-email-form');
  const vmnEmailInput = $('#vmn-email-input');
  const vmnEmailSubmit = $('#vmn-email-submit');
  const vmnEmailConfirm = $('#vmn-email-confirm');
  if (vmnShareBtn && vmnEmailForm) {
    vmnShareBtn.addEventListener('click', () => {
      const isVisible = vmnEmailForm.style.display !== 'none';
      vmnEmailForm.style.display = isVisible ? 'none' : '';
      if (!isVisible && vmnEmailInput) vmnEmailInput.focus();
    });
  }
  if (vmnEmailSubmit && vmnEmailInput && vmnEmailConfirm) {
    const vmnEmailError = $('#vmn-email-error');
    const setEmailError = (msg) => {
      if (!vmnEmailError) return;
      vmnEmailError.textContent = msg;
      vmnEmailError.classList.toggle('visible', !!msg);
      vmnEmailInput.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    vmnEmailInput.addEventListener('input', () => setEmailError(''));
    vmnEmailSubmit.addEventListener('click', () => {
      const email = vmnEmailInput.value.trim();
      if (!email) {
        setEmailError('Bitte geben Sie Ihre E-Mail-Adresse ein.');
        vmnEmailInput.focus();
        return;
      }
      if (!email.includes('@') || !email.includes('.') || email.indexOf('@') > email.lastIndexOf('.') - 1) {
        setEmailError('Bitte geben Sie eine gültige E-Mail-Adresse ein.');
        vmnEmailInput.focus();
        return;
      }
      setEmailError('');
      // Demo: Bestätigung anzeigen (in Produktion: Link per API senden)
      vmnEmailInput.style.display = 'none';
      vmnEmailSubmit.style.display = 'none';
      vmnEmailConfirm.style.display = '';
      setTimeout(() => {
        vmnEmailForm.style.display = 'none';
        vmnEmailInput.style.display = '';
        vmnEmailSubmit.style.display = '';
        vmnEmailConfirm.style.display = 'none';
        vmnEmailInput.value = '';
        setEmailError('');
      }, 3000);
    });
  }
  initModalBackdrops();
  initCartDelegation();
  initBookingModal();
  initLoginModal();
  initMembershipCheckout();
  initShopCheckout();
  initWiderrufRequest();
  initKuendigung();
  initEventModal();
  initEventDetailModal();
  renderHomeEvents();
  markPastEvents();
  initBillingToggle();
  initShopFilters();
  initShopTabs();
  initShopSlideshow();
  initEventDelegation();
  initRoomDetailView();

  // Mindestdatum für Buchung = heute
  const dateInput = $('#booking-date');
  if (dateInput) {
    dateInput.min = new Date().toISOString().split('T')[0];
  }

  // Auth state aus localStorage wiederherstellen
  updateAuthHeader();
  updateMembershipPage();
  updateEventButtons();
  updateMemberEventButtons();

  window.handleNewsletter = handleNewsletter;

  window.addEventListener('resize', syncFilterWidth, { passive: true });

  // Produkt-Karte: Hover-Overlay + 180°-Flip
  document.querySelectorAll('.product-card').forEach(card => {
    const category = card.querySelector('.product-category')?.textContent || '';
    const name     = card.querySelector('.product-name')?.textContent || '';
    const desc     = card.querySelector('.product-desc')?.textContent || '';
    const tagsHTML = card.querySelector('.product-tags')?.innerHTML || '';

    // Bild hover, nur visuelles Feedback, kein Overlay-Text mehr
    const imgEl = card.querySelector('.product-img');
    if (imgEl) {
      imgEl.addEventListener('mouseenter', () => card.classList.add('img-hovered'));
    }
    card.addEventListener('mouseleave', () => card.classList.remove('img-hovered'));

    // Inhalt in Vorderseite einwickeln
    const front = document.createElement('div');
    front.className = 'product-card-front';
    while (card.firstChild) front.appendChild(card.firstChild);

    // Rückseite
    const back = document.createElement('div');
    const isCohibaBehike  = name.includes('Cohiba Behike 52');
    const isDavidoff      = name.includes('Davidoff Royal Release');
    const isMontecristo   = name.includes('Montecristo No. 2');
    const isOpusX         = name.includes('Arturo Fuente Opus X');
    const isHouseBlend    = name.includes('Dunkelblatt House Blend');
    const isRomeo         = name.includes('Romeo y Julieta No. 1');

    if (isCohibaBehike) {
      const tagsDiv = front.querySelector('.product-tags');
      if (tagsDiv) {
        tagsDiv.innerHTML = `
          <span class="product-tag" data-i18n="tag.darkchoc">Dunkle Schokolade</span>
          <span class="product-tag" data-i18n="tag.coffee">Kaffee</span>
          <span class="product-tag" data-i18n="tag.leather">Leder</span>`;
      }
      back.className = 'product-card-back rich';
      back.innerHTML = `
        <div class="product-back-badge">${category}</div>
        <h3 class="product-back-rich-title">Cohiba Behike 52</h3>
        <p class="product-back-rich-intro" data-i18n="back.cohiba.intro">Die Cohiba Behike 52 gilt weltweit als eine der exklusivsten und begehrtesten Zigarren überhaupt. Gefertigt in Kuba aus streng selektierten Tabaken der besten Plantagen, vereint sie außergewöhnliche Handwerkskunst mit einer unverwechselbaren Aromentiefe.</p>
        <p class="product-back-rich-body" data-i18n="back.cohiba.body1">Ihr charakteristisches Medio Tiempo Deckblatt verleiht der Behike-Serie ihre intensive, cremige und gleichzeitig komplexe Persönlichkeit. Durch die lange Reifung von mindestens fünf Jahren entwickelt die Zigarre ein außergewöhnlich weiches Rauchverhalten mit perfekt ausbalancierten Aromen.</p>
        <p class="product-back-rich-body" data-i18n="back.cohiba.body2">Beim Anzünden entfalten sich warme Noten von dunkler Schokolade, geröstetem Kaffee und feinem Leder. Im weiteren Verlauf entwickeln sich Nuancen von Erde, Zedernholz und Kakao, begleitet von einem cremigen Rauch und einem langen, harmonischen Finish.</p>
        <div class="product-back-specs">
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.origin">Herkunft</span><span class="product-back-spec-value" data-i18n="sv.cuba">Kuba</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.strength">Stärke</span><span class="product-back-spec-value" data-i18n="sv.str.full.med">Kräftig – Mittel</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.format">Format</span><span class="product-back-spec-value">Laguito No. 4</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.length">Länge</span><span class="product-back-spec-value">119 mm</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.ring">Ringmaß</span><span class="product-back-spec-value">52</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.aging">Reifung</span><span class="product-back-spec-value" data-i18n="sv.age.5">Min. 5 Jahre</span></div>
        </div>
        <div class="product-back-pairing"><span class="product-back-spec-label" data-i18n="prod.pairing">Empfohlene Begleitung</span><br><span data-i18n="back.cohiba.pairing">Besonders harmonisch mit gereiftem Whisky, dunklem Rum oder einem kräftigen Espresso.</span></div>
        <span class="product-back-close" data-i18n="prod.back">← Zurück</span>`;
    } else if (isDavidoff) {
      const tagsDiv = front.querySelector('.product-tags');
      if (tagsDiv) {
        tagsDiv.innerHTML = `
          <span class="product-tag" data-i18n="tag.creamy">Cremig</span>
          <span class="product-tag" data-i18n="tag.vanilla">Vanille</span>
          <span class="product-tag" data-i18n="tag.roast.nuts">Geröstete Nüsse</span>`;
      }
      back.className = 'product-card-back rich';
      back.innerHTML = `
        <div class="product-back-badge">${category}</div>
        <h3 class="product-back-rich-title">Davidoff Royal Release</h3>
        <p class="product-back-rich-intro" data-i18n="back.davidoff.intro">Die Davidoff Royal Release zählt zu den edelsten und aufwendigsten Zigarren der Welt. Jede einzelne Zigarre wird ausschließlich von den erfahrensten Rollerinnen und Rollern der Davidoff Manufaktur gefertigt und durchläuft strengste Qualitätskontrollen.</p>
        <p class="product-back-rich-body" data-i18n="back.davidoff.body1">Das seltene Ecuador Connecticut Deckblatt verleiht der Royal Release ihre elegante, seidige Charakteristik. Mit einer Reifezeit von mindestens zehn Jahren entwickelt die Zigarre eine bemerkenswerte Tiefe und Raffinesse.</p>
        <p class="product-back-rich-body" data-i18n="back.davidoff.body2">Bereits die ersten Züge offenbaren feine Noten von cremiger Vanille, hellem Holz und gerösteten Nüssen. Im weiteren Verlauf entfalten sich Nuancen von Sahnekaramell, weißem Pfeffer und dezent süßlichen Röstaromen.</p>
        <div class="product-back-specs">
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.origin">Herkunft</span><span class="product-back-spec-value" data-i18n="sv.domrep">Dom. Republik</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.strength">Stärke</span><span class="product-back-spec-value" data-i18n="sv.str.mild.med">Mild – Mittel</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.format">Format</span><span class="product-back-spec-value">Robusto</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.length">Länge</span><span class="product-back-spec-value">127 mm</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.ring">Ringmaß</span><span class="product-back-spec-value">55</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.aging">Reifung</span><span class="product-back-spec-value" data-i18n="sv.age.10">Min. 10 Jahre</span></div>
        </div>
        <div class="product-back-pairing"><span class="product-back-spec-label" data-i18n="prod.pairing">Empfohlene Begleitung</span><br><span data-i18n="back.davidoff.pairing">Ideal mit mildem Single Malt Whisky, gereiftem Cognac, hellem Rum oder einem cremigen Cappuccino.</span></div>
        <span class="product-back-close" data-i18n="prod.back">← Zurück</span>`;
    } else if (isMontecristo) {
      const tagsDiv = front.querySelector('.product-tags');
      if (tagsDiv) {
        tagsDiv.innerHTML = `
          <span class="product-tag" data-i18n="tag.hazel">Haselnuss</span>
          <span class="product-tag" data-i18n="tag.coffee">Kaffee</span>
          <span class="product-tag" data-i18n="tag.dark.cocoa">Dunkler Kakao</span>`;
      }
      back.className = 'product-card-back rich';
      back.innerHTML = `
        <div class="product-back-badge">${category}</div>
        <h3 class="product-back-rich-title">Montecristo No. 2</h3>
        <p class="product-back-rich-intro" data-i18n="back.montecristo.intro">Die Montecristo No. 2 ist eine Ikone der kubanischen Zigarrenwelt und gilt bis heute als die wohl bekannteste Torpedo-Zigarre überhaupt. Seit Jahrzehnten steht sie für klassischen Havanna-Genuss, außergewöhnliche Balance und unverwechselbare Eleganz.</p>
        <p class="product-back-rich-body" data-i18n="back.montecristo.body1">Gefertigt aus sorgfältig ausgewählten kubanischen Tabaken und mindestens drei Jahre gereift, entwickelt die No. 2 ein intensives, aber harmonisches Aromenspiel. Ihr charakteristisches Torpedo-Format sorgt für einen konzentrierten Rauchfluss und eine besonders komplexe Entwicklung.</p>
        <p class="product-back-rich-body" data-i18n="back.montecristo.body2">Zu Beginn entfalten sich Noten von gerösteter Haselnuss, Erde und feinen Kräutern. Im weiteren Verlauf entwickeln sich Nuancen von Leder, Kaffee, Zedernholz und dunklem Kakao, begleitet von einer cremigen Rauchstruktur.</p>
        <div class="product-back-specs">
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.origin">Herkunft</span><span class="product-back-spec-value" data-i18n="sv.cuba">Kuba</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.strength">Stärke</span><span class="product-back-spec-value" data-i18n="sv.str.medium">Mittel</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.format">Format</span><span class="product-back-spec-value">Torpedo</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.length">Länge</span><span class="product-back-spec-value">156 mm</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.ring">Ringmaß</span><span class="product-back-spec-value">52</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.aging">Reifung</span><span class="product-back-spec-value" data-i18n="sv.age.3">Min. 3 Jahre</span></div>
        </div>
        <div class="product-back-pairing"><span class="product-back-spec-label" data-i18n="prod.pairing">Empfohlene Begleitung</span><br><span data-i18n="back.montecristo.pairing">Perfekt zu gereiftem Rum, kräftigem Espresso oder einem ausgewogenen Single Malt Whisky.</span></div>
        <span class="product-back-close" data-i18n="prod.back">← Zurück</span>`;
    } else if (isOpusX) {
      const tagsDiv = front.querySelector('.product-tags');
      if (tagsDiv) {
        tagsDiv.innerHTML = `
          <span class="product-tag" data-i18n="tag.pepper">Pfeffer</span>
          <span class="product-tag" data-i18n="tag.cocoa">Kakao</span>
          <span class="product-tag" data-i18n="tag.espresso">Espresso</span>`;
      }
      back.className = 'product-card-back rich';
      back.innerHTML = `
        <div class="product-back-badge">${category}</div>
        <h3 class="product-back-rich-title">Arturo Fuente Opus X</h3>
        <p class="product-back-rich-intro" data-i18n="back.opusx.intro">Die Arturo Fuente OpusX gehört zu den legendärsten Premium-Zigarren der Welt. Mit ihr gelang es der Familie Fuente erstmals, vollwertige Premium-Deckblätter in der Dominikanischen Republik anzubauen, ein Meilenstein in der Geschichte handgefertigter Zigarren.</p>
        <p class="product-back-rich-body" data-i18n="back.opusx.body1">Das seltene Dominican Rosado Deckblatt wird sonnengereift und verleiht der Zigarre ihre intensive Würze und außergewöhnliche Tiefe. Jede OpusX wird mit höchster Präzision gefertigt und über Jahre sorgfältig gelagert.</p>
        <p class="product-back-rich-body" data-i18n="back.opusx.body2">Beim Anzünden entfalten sich kraftvolle Noten von schwarzem Pfeffer, dunklem Kakao und reifen Beeren. Im Verlauf entwickeln sich Nuancen von Leder, geröstetem Espresso, Erde und süßlichen Gewürzen.</p>
        <div class="product-back-specs">
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.origin">Herkunft</span><span class="product-back-spec-value" data-i18n="sv.domrep">Dom. Republik</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.strength">Stärke</span><span class="product-back-spec-value" data-i18n="sv.str.full">Stark</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.format">Format</span><span class="product-back-spec-value">Premium Toro</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.length">Länge</span><span class="product-back-spec-value">165 mm</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.ring">Ringmaß</span><span class="product-back-spec-value">52</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.wrapper">Deckblatt</span><span class="product-back-spec-value">Dom. Rosado</span></div>
        </div>
        <div class="product-back-pairing"><span class="product-back-spec-label" data-i18n="prod.pairing">Empfohlene Begleitung</span><br><span data-i18n="back.opusx.pairing">Ideal mit kräftigem Bourbon, gereiftem Rum, dunklem Espresso oder einem intensiven Islay Whisky.</span></div>
        <span class="product-back-close" data-i18n="prod.back">← Zurück</span>`;
    } else if (isHouseBlend) {
      const tagsDiv = front.querySelector('.product-tags');
      if (tagsDiv) {
        tagsDiv.innerHTML = `
          <span class="product-tag" data-i18n="tag.mild">Mild</span>
          <span class="product-tag" data-i18n="tag.vanilla">Vanille</span>
          <span class="product-tag" data-i18n="tag.roast.almond">Geröstete Mandeln</span>`;
      }
      back.className = 'product-card-back rich';
      back.innerHTML = `
        <div class="product-back-badge">${category}</div>
        <h3 class="product-back-rich-title">Dunkelblatt House Blend</h3>
        <p class="product-back-rich-intro" data-i18n="back.house.intro">Die Dunkelblatt House Blend wurde speziell für unsere Lounge entwickelt und verkörpert die Handschrift unseres Hauses: ruhig, ausgewogen und stilvoll. Sie richtet sich an Genießer, die einen sanften Einstieg in die Welt hochwertiger Zigarren suchen.</p>
        <p class="product-back-rich-body" data-i18n="back.house.body1">Sorgfältig ausgewählte Tabake aus Kuba und der Karibik verleihen der House Blend ihren angenehm milden Rauch. Durch die ausgewogene Komposition entsteht eine Zigarre, die Einsteiger wie erfahrene Aficionados begleitet.</p>
        <p class="product-back-rich-body" data-i18n="back.house.body2">Bereits die ersten Züge entfalten cremige und leicht süßliche Noten mit Holz, gerösteten Mandeln und einem Hauch Vanille. Im weiteren Verlauf ein weicher, ausgewogener Charakter mit dezenten Röstaromen.</p>
        <div class="product-back-specs">
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.origin">Herkunft</span><span class="product-back-spec-value" data-i18n="sv.cuba.carib">Kuba & Karibik</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.strength">Stärke</span><span class="product-back-spec-value" data-i18n="sv.str.mild">Mild</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.format">Format</span><span class="product-back-spec-value">Classic Robusto</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.length">Länge</span><span class="product-back-spec-value">124 mm</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.ring">Ringmaß</span><span class="product-back-spec-value">50</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.special">Besonderheit</span><span class="product-back-spec-value" data-i18n="sv.excl">Exklusiv bei Dunkelblatt</span></div>
        </div>
        <div class="product-back-pairing"><span class="product-back-spec-label" data-i18n="prod.pairing">Empfohlene Begleitung</span><br><span data-i18n="back.house.pairing">Ideal zu mildem Kaffee, Vanille Cappuccino, hellem Rum oder einem sanften Whisky.</span></div>
        <span class="product-back-close" data-i18n="prod.back">← Zurück</span>`;
    } else if (isRomeo) {
      const tagsDiv = front.querySelector('.product-tags');
      if (tagsDiv) {
        tagsDiv.innerHTML = `
          <span class="product-tag" data-i18n="tag.woodleather">Holz & Leder</span>
          <span class="product-tag" data-i18n="tag.creamy">Cremig</span>
          <span class="product-tag" data-i18n="tag.roast.nuts">Geröstete Nüsse</span>`;
      }
      back.className = 'product-card-back rich';
      back.innerHTML = `
        <div class="product-back-badge">${category}</div>
        <h3 class="product-back-rich-title">Romeo y Julieta No. 1</h3>
        <p class="product-back-rich-intro" data-i18n="back.romeo.intro">Die Romeo y Julieta No. 1 zählt zu den traditionsreichsten Zigarren Kubas und steht seit Generationen für klassischen, ausgewogenen Havanna-Genuss, elegant, harmonisch und zeitlos.</p>
        <p class="product-back-rich-body" data-i18n="back.romeo.body1">Gefertigt aus sorgfältig ausgewählten kubanischen Tabaken entwickelt die No. 1 ein angenehm sanftes Rauchverhalten mit perfekter Balance zwischen Würze, Cremigkeit und feinen Holznoten. Ihr klassisches Robusto-Format sorgt für einen gleichmäßigen Abbrand.</p>
        <p class="product-back-rich-body" data-i18n="back.romeo.body2">Zu Beginn entfalten sich milde Aromen von Zedernholz, Leder und cremigen Röstaromen. Im weiteren Verlauf dezente Nuancen von gerösteten Nüssen, Erde und einer feinen natürlichen Süße.</p>
        <div class="product-back-specs">
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.origin">Herkunft</span><span class="product-back-spec-value" data-i18n="sv.cuba">Kuba</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.strength">Stärke</span><span class="product-back-spec-value" data-i18n="sv.str.medium">Mittel</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.format">Format</span><span class="product-back-spec-value">Robusto</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.length">Länge</span><span class="product-back-spec-value">140 mm</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.ring">Ringmaß</span><span class="product-back-spec-value">52</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.special">Besonderheit</span><span class="product-back-spec-value" data-i18n="sv.timeless">Zeitloser Klassiker</span></div>
        </div>
        <div class="product-back-pairing"><span class="product-back-spec-label" data-i18n="prod.pairing">Empfohlene Begleitung</span><br><span data-i18n="back.romeo.pairing">Perfekt zu mildem Rum, Espresso, Cognac oder einem ausgewogenen Single Malt Whisky.</span></div>
        <span class="product-back-close" data-i18n="prod.back">← Zurück</span>`;
    } else if (name.includes('Dunkelblatt Guillotine')) {
      back.className = 'product-card-back rich';
      back.innerHTML = `
        <div class="product-back-badge">${category}</div>
        <h3 class="product-back-rich-title">Dunkelblatt Guillotine</h3>
        <p class="product-back-rich-intro" data-i18n="back.guillotine.intro">Präzisionswerkzeug aus rostfreiem Stahl, entwickelt für den täglichen Einsatz an der Lounge und für den anspruchsvollen Genießer zu Hause.</p>
        <p class="product-back-rich-body" data-i18n="back.guillotine.body1">Die doppelte Klinge aus gehärtetem Stahl sorgt für einen sauberen, druckfreien Schnitt ohne Ausreißen des Deckblatts. Das matte Finish und die eingravierte Dunkelblatt-Signatur verleihen ihr eine zurückhaltende Eleganz, die zum Charakter des Hauses passt.</p>
        <p class="product-back-rich-body" data-i18n="back.guillotine.body2">Geeignet für alle gängigen Formate bis Ringmaß 60. Wartungsfrei und langlebig durch rostfreie Stahl-Konstruktion.</p>
        <div class="product-back-specs">
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.material">Material</span><span class="product-back-spec-value" data-i18n="sv.stainless">Rostfreier Stahl</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.blade">Klinge</span><span class="product-back-spec-value" data-i18n="sv.doublblade">Doppelklingen-System</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.ring.max">Ring bis</span><span class="product-back-spec-value" data-i18n="sv.ring60">Ringmaß 60</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.special">Besonderheit</span><span class="product-back-spec-value" data-i18n="sv.dbengrave">Dunkelblatt-Gravur</span></div>
        </div>
        <div class="product-back-pairing"><span class="product-back-spec-label" data-i18n="prod.pairing">Empfohlene Begleitung</span><br><span data-i18n="back.guillotine.pairing">Ideal zur Cohiba Behike 52, Montecristo No. 2 und allen Formaten bis Ringmaß 60.</span></div>
        <span class="product-back-close" data-i18n="prod.back">← Zurück</span>`;
    } else if (name.includes('Torchflammen-Feuerzeug')) {
      back.className = 'product-card-back rich';
      back.innerHTML = `
        <div class="product-back-badge">${category}</div>
        <h3 class="product-back-rich-title" data-i18n="back.h3.lighter">Torchflammen-Feuerzeug</h3>
        <p class="product-back-rich-intro" data-i18n="back.lighter.intro">Doppelte Torchflamme für gleichmäßiges, windbeständiges Antoasten, das richtige Werkzeug für einen perfekten Start jeder Zigarre.</p>
        <p class="product-back-rich-body" data-i18n="back.lighter.body1">Die zwei parallelen Butan-Flammen erzeugen eine konzentrierte, windresistente Hitze, die das Deckblatt gleichmäßig toastet ohne Verbrennungsrückstände. Die einstellbare Flammenhöhe erlaubt präzise Kontrolle für jedes Format.</p>
        <p class="product-back-rich-body" data-i18n="back.lighter.body2">Nachfüllbar mit handelsüblichem Butan und mit robusten Piezo-Zündung. Kompaktes Format, das in jede Jackentasche passt.</p>
        <div class="product-back-specs">
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.flame">Flammen</span><span class="product-back-spec-value" data-i18n="sv.torch2">2 Torchflammen</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.fuel">Kraftstoff</span><span class="product-back-spec-value" data-i18n="sv.butane">Butan (nachfüllbar)</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.ignition">Zündung</span><span class="product-back-spec-value" data-i18n="sv.piezo">Piezo-Zündung</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.special">Besonderheit</span><span class="product-back-spec-value" data-i18n="sv.adjflame">Einstellbare Flammenhöhe</span></div>
        </div>
        <div class="product-back-pairing"><span class="product-back-spec-label" data-i18n="prod.pairing">Empfohlene Begleitung</span><br><span data-i18n="back.lighter.pairing">Optimal für alle Zigarrenformate. Doppelflamme besonders geeignet für Toro- und Robusto-Formate.</span></div>
        <span class="product-back-close" data-i18n="prod.back">← Zurück</span>`;
    } else if (name.includes('Gravierter Flachmann')) {
      back.className = 'product-card-back rich';
      back.innerHTML = `
        <div class="product-back-badge">${category}</div>
        <h3 class="product-back-rich-title" data-i18n="back.h3.flask">Gravierter Flachmann</h3>
        <p class="product-back-rich-intro" data-i18n="back.flask.intro">Edelstahl-Flachmann mit Dunkelblatt-Signatur, für ausgesuchte Spirits im Format für unterwegs.</p>
        <p class="product-back-rich-body" data-i18n="back.flask.body1">Der Flachmann aus gebürstetem Edelstahl mit 180 ml Fassungsvermögen ist geschmacksneutral, langlebig und mit dem Dunkelblatt-Emblem auf der Vorderseite graviert. Die dichte Verschlusskappe verhindert auslaufen zuverlässig.</p>
        <p class="product-back-rich-body" data-i18n="back.flask.body2">Auf Wunsch ist eine zusätzliche persönliche Gravur auf der Rückseite möglich, ideal als Geschenk für besondere Anlässe. Befüllung mit Spirit nach Wahl auf Anfrage erhältlich.</p>
        <div class="product-back-specs">
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.material">Material</span><span class="product-back-spec-value" data-i18n="sv.steel.brushed">Edelstahl (gebürstet)</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.volume">Fassungsvermögen</span><span class="product-back-spec-value">180 ml</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.special">Besonderheit</span><span class="product-back-spec-value" data-i18n="sv.dbengrave">Dunkelblatt-Gravur</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.option">Option</span><span class="product-back-spec-value" data-i18n="sv.persengrave">Persönliche Gravur möglich</span></div>
        </div>
        <div class="product-back-pairing"><span class="product-back-spec-label" data-i18n="prod.pairing">Empfohlene Begleitung</span><br><span data-i18n="back.flask.pairing">Besonders empfohlen für gereiften Whisky, Rum oder Cognac, die klassischen Begleiter der Zigarre.</span></div>
        <span class="product-back-close" data-i18n="prod.back">← Zurück</span>`;
    } else if (name.includes('Speckstein Whiskey Set')) {
      back.className = 'product-card-back rich';
      back.innerHTML = `
        <div class="product-back-badge">${category}</div>
        <h3 class="product-back-rich-title" data-i18n="back.h3.stones">Speckstein Whiskey Set</h3>
        <p class="product-back-rich-intro" data-i18n="back.stones.intro">Sechs handpolierte Specksteine im Samtbeutel, kühlen den Whisky auf Genusstemperatur, ohne ein Tropfen Wasser hinzuzufügen.</p>
        <p class="product-back-rich-body" data-i18n="back.stones.body1">Natürliche Specksteine aus Vuolite absorbieren Kälte und geben sie gleichmäßig ab, ohne das Aromaprofil des Whiskys zu verändern oder zu verwässern. Das Ergebnis ist ein gleichmäßig gekühltes Glas von Anfang bis Ende.</p>
        <p class="product-back-rich-body" data-i18n="back.stones.body2">Einfach 3 bis 4 Stunden ins Tiefkühlfach legen, dann direkt ins Glas geben. Spülmaschinenfest und dauerhaft verwendbar. Die Steine werden im eleganten Samtbeutel geliefert.</p>
        <div class="product-back-specs">
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.contents">Inhalt</span><span class="product-back-spec-value" data-i18n="sv.stones6">6 Specksteine</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.material">Material</span><span class="product-back-spec-value" data-i18n="sv.vuolite">Vuolite-Speckstein</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.packaging">Verpackung</span><span class="product-back-spec-value" data-i18n="sv.velvetbag">Samtbeutel</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.care">Pflege</span><span class="product-back-spec-value" data-i18n="sv.dishwasher">Spülmaschinenfest</span></div>
        </div>
        <div class="product-back-pairing"><span class="product-back-spec-label" data-i18n="prod.pairing">Empfohlene Begleitung</span><br><span data-i18n="back.stones.pairing">Ideal zu Single Malt Whisky, Bourbon oder Cognac, überall dort, wo Kühlung ohne Verdünnung gefragt ist.</span></div>
        <span class="product-back-close" data-i18n="prod.back">← Zurück</span>`;
    } else if (name.includes('Connoisseur Geschenkbox')) {
      back.className = 'product-card-back rich';
      back.innerHTML = `
        <div class="product-back-badge">${category}</div>
        <h3 class="product-back-rich-title" data-i18n="back.h3.connoisseur">Connoisseur Geschenkbox</h3>
        <p class="product-back-rich-intro" data-i18n="back.connoisseur.intro">Die exklusivste Geschenkbox des Hauses, zusammengestellt für Menschen, die das Besondere zu schätzen wissen.</p>
        <p class="product-back-rich-body" data-i18n="back.connoisseur.body1">Zwei Cohiba Behike 52, zu den begehrtesten Zigarren der Welt zählend, vereint mit der Dunkelblatt Guillotine, dem Torchflammen-Feuerzeug und dem gravierten Flachmann in einer edlen Holzbox mit Samteinlage.</p>
        <p class="product-back-rich-body" data-i18n="back.connoisseur.body2">Jede Box wird mit Sorgfalt zusammengestellt und verschlossen geliefert. Ein Statement-Geschenk für Geburtstage, Jubiläen und besondere Anlässe, vollständig ausgestattet, bereit zum Genuss.</p>
        <div class="product-back-specs">
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.contents">Inhalt</span><span class="product-back-spec-value" data-i18n="sv.connoisseur.items">2× Cohiba Behike 52 · Guillotine · Feuerzeug · Flachmann</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.packaging">Verpackung</span><span class="product-back-spec-value" data-i18n="sv.woodbox">Edle Holzbox mit Samteinlage</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.value">Einzelwert</span><span class="product-back-spec-value" data-i18n="sv.264save">264 € (15 % Ersparnis)</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.occasion">Anlass</span><span class="product-back-spec-value" data-i18n="sv.occas.birthday">Geburtstag · Jubiläum · Besonderer Anlass</span></div>
        </div>
        <div class="product-back-pairing"><span class="product-back-spec-label" data-i18n="prod.pairing">Empfohlene Begleitung</span><br><span data-i18n="back.connoisseur.pairing">Die Cohiba Behike 52 harmoniert am besten mit gereiftem Whisky, dunklem Rum oder kräftigem Espresso.</span></div>
        <span class="product-back-close" data-i18n="prod.back">← Zurück</span>`;
    } else if (name.includes('Einsteiger Zigarren-Set')) {
      back.className = 'product-card-back rich';
      back.innerHTML = `
        <div class="product-back-badge">${category}</div>
        <h3 class="product-back-rich-title" data-i18n="back.h3.starter">Einsteiger Zigarren-Set</h3>
        <p class="product-back-rich-intro" data-i18n="back.starter.intro">Der ideale Einstieg in die Welt hochwertiger Zigarren, sorgfältig zusammengestellt, damit vom ersten Abend an alles stimmt.</p>
        <p class="product-back-rich-body" data-i18n="back.starter.body1">Drei Dunkelblatt House Blends, die milde, ausgewogene Hauseigenkomposition, kombiniert mit der Guillotine für den sauberen Schnitt und dem Speckstein Whisky Set für die perfekte Begleitung. Kein Vorwissen erforderlich.</p>
        <p class="product-back-rich-body" data-i18n="back.starter.body2">Alles Wesentliche in einer stimmigen Box. Geeignet als Geschenk für neugierige Entdecker oder als Einstiegsset für den ersten eigenen Abend mit Zigarre und Spirits.</p>
        <div class="product-back-specs">
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.contents">Inhalt</span><span class="product-back-spec-value" data-i18n="sv.starter.items">3× House Blend · Guillotine · Specksteine</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.packaging">Verpackung</span><span class="product-back-spec-value" data-i18n="sv.classicbox">Klassische Geschenkbox</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.value">Einzelwert</span><span class="product-back-spec-value" data-i18n="sv.160save">160 € (15 % Ersparnis)</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.occasion">Anlass</span><span class="product-back-spec-value" data-i18n="sv.occas.beginner">Einstieg · Geschenk · Einführung</span></div>
        </div>
        <div class="product-back-pairing"><span class="product-back-spec-label" data-i18n="prod.pairing">Empfohlene Begleitung</span><br><span data-i18n="back.starter.pairing">Die House Blend harmoniert ideal mit mildem Kaffee, hellem Rum oder einem sanften Single Malt Whisky.</span></div>
        <span class="product-back-close" data-i18n="prod.back">← Zurück</span>`;
    } else if (name.includes('Whisky') && name.includes('Zigarre Duo')) {
      back.className = 'product-card-back rich';
      back.innerHTML = `
        <div class="product-back-badge">${category}</div>
        <h3 class="product-back-rich-title" data-i18n="back.h3.whiskyduo">Whisky &amp; Zigarre Duo</h3>
        <p class="product-back-rich-intro" data-i18n="back.whiskyduo.intro">Zwei Klassiker in Begleitung, die Montecristo No. 2 und ein handgraviertes Whisky-Glas im eleganten Samtköfferchen.</p>
        <p class="product-back-rich-body" data-i18n="back.whiskyduo.body1">Die Montecristo No. 2, eine der bekanntesten Torpedo-Zigarren der Welt, trifft auf ein schweres, handgraviertes Whisky-Tumbler-Glas und sechs Specksteine für die perfekte Kühlung ohne Verdünnung.</p>
        <p class="product-back-rich-body" data-i18n="back.whiskyduo.body2">Im klassischen Samtköfferchen präsentiert, bereit zum Verschenken, ohne einen weiteren Handgriff. Für Whisky-Liebhaber, die auch den Rauch zu schätzen wissen.</p>
        <div class="product-back-specs">
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.contents">Inhalt</span><span class="product-back-spec-value" data-i18n="sv.duo.items">Montecristo No. 2 · Whisky-Glas · 6 Specksteine</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.packaging">Verpackung</span><span class="product-back-spec-value" data-i18n="sv.velvetcase">Samtköfferchen</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.value">Einzelwert</span><span class="product-back-spec-value" data-i18n="sv.107save">107 € (15 % Ersparnis)</span></div>
          <div class="product-back-spec"><span class="product-back-spec-label" data-i18n="prod.occasion">Anlass</span><span class="product-back-spec-value" data-i18n="sv.occas.whisky">Whisky-Liebhaber · Genuss-Duo · Besonderer Anlass</span></div>
        </div>
        <div class="product-back-pairing"><span class="product-back-spec-label" data-i18n="prod.pairing">Empfohlene Begleitung</span><br><span data-i18n="back.whiskyduo.pairing">Die Montecristo No. 2 harmoniert besonders gut mit gereiftem Rum, kräftigem Espresso oder einem ausgewogenen Single Malt Whisky.</span></div>
        <span class="product-back-close" data-i18n="prod.back">← Zurück</span>`;
    } else {
      back.className = 'product-card-back';
      back.innerHTML = `
        <div class="product-back-badge">${category}</div>
        <h3 class="product-back-name">${name}</h3>
        <p class="product-back-desc">${desc}</p>
        <div class="product-back-tags">${tagsHTML}</div>
        <span class="product-back-close" data-i18n="prod.back">← Zurück</span>`;
    }

    // CTA-Gruppe: "In den Warenkorb" + "Produktinformation" zusammen nach unten
    const productBody = front.querySelector('.product-body');
    if (productBody && back.innerHTML.includes('product-back')) {
      const cartBtn = productBody.querySelector('[data-add-cart]');
      const wrapper = document.createElement('div');
      wrapper.className = 'product-cta-group';
      const moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'product-more-btn';
      moreBtn.setAttribute('data-i18n', 'prod.info');
      moreBtn.textContent = (window.t || (k => k))('prod.info');
      moreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        card.classList.add('flipped');
        card.classList.add('keep-scaled');
      });
      if (cartBtn) {
        productBody.insertBefore(wrapper, cartBtn);
        wrapper.appendChild(cartBtn);
      }
      wrapper.appendChild(moreBtn);
    }

    // Bild-Zoom: Klick auf Produktbild öffnet Lightbox
    const productImg = front.querySelector('.product-img img');
    if (productImg) {
      productImg.style.cursor = 'zoom-in';
      productImg.addEventListener('click', (e) => {
        e.stopPropagation();
        openProductImageLightbox(productImg.src, productImg.alt);
      });
    }

    back.addEventListener('click', () => card.classList.remove('flipped'));
    card.addEventListener('mouseleave', () => {
      card.classList.remove('flipped');
      card.classList.remove('keep-scaled');
      card.classList.remove('img-hovered');
    });

    const inner = document.createElement('div');
    inner.className = 'product-card-inner';
    inner.appendChild(front);
    inner.appendChild(back);
    card.appendChild(inner);
  });


  // Event Story, Scroll Reveal
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('revealed'), i * 120);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('[data-reveal]').forEach(el => revealObserver.observe(el));

  // Event Story, Parallax
  window.addEventListener('scroll', () => {
    document.querySelectorAll('.event-row-img').forEach(img => {
      const row = img.closest('.event-row');
      if (!row) return;
      const rect = row.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const ratio = (rect.top / window.innerHeight - 0.5);
      img.style.transform = `scale(1.04) translateY(${ratio * 30}px)`;
    });
  }, { passive: true });

  // Profilbild-Lightbox bei Hover
  const backdrop = document.createElement('div');
  backdrop.className = 'about-photo-backdrop';
  document.body.appendChild(backdrop);

  let activePhotoBox = null;
  const closePhotoBox = () => {
    if (activePhotoBox) activePhotoBox.classList.remove('visible');
    backdrop.classList.remove('visible');
    activePhotoBox = null;
  };

  document.querySelectorAll('.about-member-photo').forEach(photo => {
    const img = photo.querySelector('img');
    if (!img) return;
    photo.style.cursor = 'zoom-in';
    const box = document.createElement('div');
    box.className = 'about-photo-lightbox';
    const full = document.createElement('img');
    full.src = img.src;
    full.alt = img.alt;
    box.appendChild(full);
    document.body.appendChild(box);
    photo.addEventListener('click', () => {
      if (activePhotoBox && activePhotoBox !== box) activePhotoBox.classList.remove('visible');
      box.classList.add('visible');
      backdrop.classList.add('visible');
      activePhotoBox = box;
    });
  });

  backdrop.addEventListener('click', closePhotoBox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePhotoBox();
  });

  window.applyI18n?.();
});

// ══════════════════════════════════════════════════════════
// YOUTUBE LOUNGE PLAYER  (Audio bleibt beim Seitenwechsel)
// Steuert das Video in der virtuellen Lounge; der Ton läuft beim Seitenwechsel weiter.
// ══════════════════════════════════════════════════════════
var ytLounge = null;
var ytReady  = false;

(function() {
  var tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(tag);
}());

// TV-Bildschirm als Bruchteil des nativen Hintergrundbilds (1672×941 px).
// Anpassen falls der TV im Bild visuell verschoben wirkt.
var TV_IMG = { left: 0.3567, top: 0.0674, width: 0.2866 };

function positionYTOverTV() {
  var wrap    = document.getElementById('yt-player-wrap');
  var overlay = document.querySelector('.tv-overlay');
  var img     = document.querySelector('.virtual-lounge-image');
  var stage   = document.querySelector('.virtual-lounge-stage');
  if (!wrap || !overlay || !img || !stage) return;

  var natW = img.naturalWidth;
  var natH = img.naturalHeight;
  if (!natW || !natH) { setTimeout(positionYTOverTV, 100); return; }

  var cW = stage.clientWidth;
  var cH = stage.clientHeight;

  // object-fit: cover; object-position: center 0% nachrechnen
  var scale = Math.max(cW / natW, cH / natH);
  var sW    = natW * scale;
  var sH    = natH * scale;
  var offX  = (cW - sW) / 2;
  var offY  = 0; // center 0%: Bild oben bündig, vertikaler Überlauf nach unten

  var tvL = offX + TV_IMG.left  * sW;
  var tvT = offY + TV_IMG.top   * sH;
  var tvW = TV_IMG.width * sW;
  var tvH = tvW * (9 / 16);

  overlay.style.left   = tvL + 'px';
  overlay.style.top    = tvT + 'px';
  overlay.style.width  = tvW + 'px';
  overlay.style.height = tvH + 'px';

  wrap.style.left   = tvL + 'px';
  wrap.style.top    = tvT + 'px';
  wrap.style.width  = tvW + 'px';
  wrap.style.height = tvH + 'px';
}

function hideYTFromScreen() {
  var wrap = document.getElementById('yt-player-wrap');
  if (!wrap) return;
  wrap.style.left   = '-9999px';
  wrap.style.top    = '-9999px';
  wrap.style.width  = '1px';
  wrap.style.height = '1px';
}

function syncPlayIcons(playing) {
  [['remote-icon-play','remote-icon-pause'],['af-icon-play','af-icon-pause']].forEach(function(p) {
    var a = document.getElementById(p[0]);
    var b = document.getElementById(p[1]);
    if (a) a.style.display = playing ? 'none' : '';
    if (b) b.style.display = playing ? ''     : 'none';
  });
}

function syncMuteIcons(muted) {
  [['remote-icon-sound','remote-icon-muted'],['af-icon-sound','af-icon-muted']].forEach(function(p) {
    var a = document.getElementById(p[0]);
    var b = document.getElementById(p[1]);
    if (a) a.style.display = muted ? 'none' : '';
    if (b) b.style.display = muted ? ''     : 'none';
  });
}

window.onYouTubeIframeAPIReady = function() {
  ytLounge = new YT.Player('youtube-player', {
    width: '100%',
    height: '100%',
    videoId: '1eNSWZ4x2ZU',
    playerVars: {
      list:           'PLoPLEt1InO1x_fhNUCZW2HgRI3uTUn5NY',
      rel:            0,
      modestbranding: 1,
      controls:       0,
      iv_load_policy: 3,
      playsinline:    1,
    },
    events: {
      onReady: function() {
        ytReady = true;
        var floatWrap = document.getElementById('audio-float-ctrl');
        if (floatWrap) floatWrap.classList.add('af-visible');
        if (typeof currentPage !== 'undefined' && currentPage === 'virtual') {
          positionYTOverTV();
        }
      },
      onStateChange: function(e) {
        syncPlayIcons(e.data === YT.PlayerState.PLAYING);
      }
    }
  });
};

window.ytTogglePlay = function() {
  if (!ytLounge || !ytReady) return;
  if (ytLounge.getPlayerState() === YT.PlayerState.PLAYING) {
    ytLounge.pauseVideo();
  } else {
    ytLounge.playVideo();
  }
};

window.ytToggleMute = function() {
  if (!ytLounge || !ytReady) return;
  if (ytLounge.isMuted()) {
    ytLounge.unMute();
    syncMuteIcons(false);
  } else {
    ytLounge.mute();
    syncMuteIcons(true);
  }
};

window.ytVolumeUp   = function() { if (ytLounge && ytReady) ytLounge.setVolume(Math.min(100, ytLounge.getVolume() + 15)); };
window.ytVolumeDown = function() { if (ytLounge && ytReady) ytLounge.setVolume(Math.max(0,   ytLounge.getVolume() - 15)); };

var _afDragOccurred = false;

window.toggleAudioFloat = function() {
  if (_afDragOccurred) { _afDragOccurred = false; return; }
  var wrap = document.getElementById('audio-float-ctrl');
  if (wrap) wrap.classList.toggle('af-open');
};

// ── Audio-Widget Drag + Magnetismus ────────────────────────
(function initAudioDrag() {
  var wrap = document.getElementById('audio-float-ctrl');
  if (!wrap) return;

  var tab = wrap.querySelector('.af-tab');
  if (!tab) return;

  // Auf Touch-Geräten kein Drag, CSS-Positionierung übernimmt
  var isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

  function isMobile() { return window.innerWidth <= 900; }

  function clearInlinePosition() {
    wrap.style.left = wrap.style.top = wrap.style.right = wrap.style.bottom = '';
  }

  var SNAP_THRESHOLD = 56;
  var SNAP_PAD       = 24;
  var FOOTER_PAD     = 88; // Abstand über Footer-Leiste
  var isDragging     = false;
  var hasMoved       = false;
  var startMouseX, startMouseY, startLeft, startBottom;

  function getLeft()   { return parseFloat(wrap.style.left)   || 0; }
  function getBottom() { return parseFloat(wrap.style.bottom) || FOOTER_PAD; }

  // Setzt initiale left/bottom-Position (bottom-Anker bleibt immer aktiv,
  // damit das Panel nach oben wächst und der Tab sichtbar bleibt)
  function initPosition() {
    if (isMobile()) return;
    wrap.style.right = 'auto';
    wrap.style.top   = 'auto';
    var w = wrap.offsetWidth || 44;
    if (!wrap.style.left || wrap.style.left === 'auto') {
      wrap.style.left   = (window.innerWidth - w - SNAP_PAD) + 'px';
      wrap.style.bottom = FOOTER_PAD + 'px';
    }
  }

  // Position sobald Widget sichtbar wird
  var posInit = false;
  var observer = new MutationObserver(function() {
    if (!posInit && wrap.classList.contains('af-visible')) {
      posInit = true;
      if (isMobile()) { clearInlinePosition(); } else { initPosition(); }
      observer.disconnect();
    }
  });
  observer.observe(wrap, { attributes: true, attributeFilter: ['class'] });

  // Drag nur auf Nicht-Touch-Desktops
  if (!isTouchDevice) {
    tab.addEventListener('mousedown', function(e) {
      if (e.button !== 0 || isMobile()) return;
      isDragging  = true;
      hasMoved    = false;
      startMouseX = e.clientX;
      startMouseY = e.clientY;
      wrap.classList.add('af-dragging');
      tab.style.cursor = 'grabbing';
      e.preventDefault();
    });

    document.addEventListener('mousemove', function(e) {
      if (!isDragging) return;
      var dx = e.clientX - startMouseX;
      var dy = e.clientY - startMouseY;

      if (!hasMoved && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
        hasMoved = true;
        // Erst beim echten Drag-Start: Startposition einfrieren
        initPosition();
        startLeft   = getLeft();
        startBottom = getBottom();
        startMouseX = e.clientX;
        startMouseY = e.clientY;
        dx = 0; dy = 0;
      }
      if (!hasMoved) return;

      var w    = wrap.offsetWidth;
      var h    = wrap.offsetHeight;
      var newL = Math.max(0, Math.min(startLeft   + dx, window.innerWidth  - w));
      // dy > 0 = Maus nach unten → bottom nimmt ab (Element bewegt sich nach unten)
      var newB = Math.max(0, Math.min(startBottom - dy, window.innerHeight - h));

      wrap.style.left   = newL + 'px';
      wrap.style.bottom = newB + 'px';
    });

    document.addEventListener('mouseup', function() {
      if (!isDragging) return;
      isDragging = false;
      wrap.classList.remove('af-dragging');
      tab.style.cursor = 'grab';

      if (!hasMoved) return;
      _afDragOccurred = true;

      var w      = wrap.offsetWidth;
      var h      = wrap.offsetHeight;
      var left   = getLeft();
      var bottom = getBottom();

      if (left < SNAP_THRESHOLD)                              left = SNAP_PAD;
      else if (left + w > window.innerWidth - SNAP_THRESHOLD) left = window.innerWidth - w - SNAP_PAD;

      if (bottom < SNAP_THRESHOLD)                              bottom = FOOTER_PAD;
      else if (bottom + h > window.innerHeight - SNAP_THRESHOLD) bottom = window.innerHeight - h - SNAP_PAD;

      wrap.style.transition = 'left 0.22s cubic-bezier(0.25,0.46,0.45,0.94), bottom 0.22s cubic-bezier(0.25,0.46,0.45,0.94), opacity 0.3s ease';
      wrap.style.left   = left   + 'px';
      wrap.style.bottom = bottom + 'px';

      setTimeout(function() { wrap.style.transition = 'opacity 0.3s ease'; }, 280);
    });
  }

  // Bei Resize auf Mobile: Inline-Position zurücksetzen, CSS übernimmt
  window.addEventListener('resize', function() {
    if (isMobile()) clearInlinePosition();
  }, { passive: true });
})();

window.addEventListener('scroll', function() {
  // No JS repositioning required; the gif / player container scales with the lounge stage.
}, { passive: true });

window.addEventListener('resize', function() {
  if (typeof currentPage !== 'undefined' && currentPage === 'virtual') {
    positionYTOverTV();
  }
}, { passive: true });

window.addEventListener('fullscreenchange', function() {
  // Fullscreen scaling is handled by responsive CSS and stage-relative positioning.
});

// ══════════════════════════════════════════════════════════
// KONTO- & MEMBERSHIP-SYSTEM
// Login, Konto und der Checkout für die Mitgliedschaft.
// ══════════════════════════════════════════════════════════

// ── Demo-Accounts ─────────────────────────────────────────
const DEMO_ACCOUNTS = {
  'konto@dunkelblatt.local': {
    password: 'demo1234',
    accountType: 'free',
    name: 'Demo Nutzer'
  },
  'member@dunkelblatt.local': {
    password: 'demo1234',
    accountType: 'membership',
    name: 'Demo Member',
    billingCycle: 'yearly',
    activeSince: '2026-01-15'
  }
};

// ── State Helpers ─────────────────────────────────────────
function getAccountState() {
  try { return JSON.parse(localStorage.getItem('db-account') || 'null'); } catch(e) { return null; }
}
function setAccountState(state) {
  localStorage.setItem('db-account', JSON.stringify(state));
}
function clearAccountState() {
  localStorage.removeItem('db-account');
}
function isLoggedIn() {
  const s = getAccountState();
  return !!(s && s.isLoggedIn);
}
function isFreeAccount() {
  const s = getAccountState();
  return !!(s && s.isLoggedIn && s.accountType === 'free');
}
function isMembershipActive() {
  const s = getAccountState();
  return !!(s && s.isLoggedIn && s.accountType === 'membership');
}
function requireMembership(reason) {
  if (!isLoggedIn()) {
    openLoginModal();
    announceToSR(`Bitte melden Sie sich an. ${reason || 'Dieser Bereich ist exklusiv für Members.'}`);
    return;
  }
  const reasonEl = $('#membership-gate-reason');
  if (reasonEl) reasonEl.textContent = reason || '';
  openModal('membership-gate-modal');
}

function updateRoomButtons() {
  const T = window.t || (k => k);
  $$('.room-gate-cta').forEach(btn => {
    if (isMembershipActive()) {
      btn.textContent = T('js.room.reserve');
      btn.classList.remove('btn-outline');
      btn.classList.add('btn-primary');
    } else {
      btn.textContent = T('js.view.mem');
      btn.classList.remove('btn-primary');
      btn.classList.add('btn-outline');
    }
  });
}

// Member-only Events (hier definiert damit updateEventButtons darauf zugreifen kann)
const MEMBER_ONLY_EVENTS = ['members-evening', 'meet-greet'];

function updateEventButtons() {
  const T = window.t || (k => k);
  const isMember = isMembershipActive();
  $$('.event-gate-cta').forEach(btn => {
    const gate = btn.dataset.eventGate || '';
    const memberOnly = MEMBER_ONLY_EVENTS.includes(gate);
    if (memberOnly) {
      btn.textContent = isMember ? T('js.request') : T('js.view.mem');
    } else {
      btn.textContent = T('js.request');
    }
  });
}

// ── Announce to Screenreader ──────────────────────────────
function announceToSR(msg) {
  const live = $('#sr-announcer');
  if (!live) return;
  live.textContent = '';
  setTimeout(() => { live.textContent = msg; }, 50);
}

// ── Member-only Event Buttons ─────────────────────────────
function updateMemberEventButtons() {
  const T = window.t || (k => k);
  const isMember = isMembershipActive();
  MEMBER_ONLY_EVENTS.forEach(gate => {
    const btn = document.querySelector(`.event-row-btn[data-event-gate="${gate}"]`);
    if (!btn) return;
    btn.textContent = isMember ? T('js.request') : T('js.view.mem');
  });
}

// ── Auth Header Update ────────────────────────────────────
function updateAuthHeader() {
  const btn   = $('#nav-auth-btn');
  const label = $('#nav-auth-label');
  if (!btn) return;
  const T = window.t || (k => k);
  const setLabel = (text) => { if (label) label.textContent = text; else btn.childNodes[btn.childNodes.length - 1].textContent = text; };
  const mobileBtn   = $('#nav-mobile-auth-btn');
  const mobileLabel = $('#nav-mobile-auth-label');
  const setMobileLabel = (text) => { if (mobileLabel) mobileLabel.textContent = text; };
  if (isMembershipActive()) {
    const s = getAccountState();
    setLabel(T('js.member.lbl'));
    btn.dataset.action = 'account';
    btn.setAttribute('aria-label', `${T('js.member.lbl')}, ${s.name}`);
    btn.classList.add('nav-auth-member');
    btn.classList.remove('nav-auth-free');
    if (mobileBtn) { mobileBtn.dataset.action = 'account'; mobileBtn.classList.add('nav-auth-member'); }
    setMobileLabel(T('js.member.lbl'));
  } else if (isFreeAccount()) {
    const s = getAccountState();
    setLabel(T('js.account.lbl'));
    btn.dataset.action = 'account';
    btn.setAttribute('aria-label', `${T('js.account.lbl')}, ${s.name}`);
    btn.classList.add('nav-auth-free');
    btn.classList.remove('nav-auth-member');
    if (mobileBtn) { mobileBtn.dataset.action = 'account'; mobileBtn.classList.remove('nav-auth-member'); }
    setMobileLabel(T('js.account.lbl'));
  } else {
    setLabel(T('js.login.lbl'));
    btn.dataset.action = 'login';
    btn.setAttribute('aria-label', T('js.login.lbl'));
    btn.classList.remove('nav-auth-member', 'nav-auth-free');
    if (mobileBtn) { mobileBtn.dataset.action = 'login'; mobileBtn.classList.remove('nav-auth-member'); }
    setMobileLabel(T('js.login.lbl'));
  }
  updateRoomButtons();
  updateEventButtons();
}

// ── Membership Page State ─────────────────────────────────
function updateMembershipPage() {
  const T = window.t || (k => k);
  $$('[id="membership-activate-btn"], [data-action="membership-checkout"]').forEach(btn => {
    if (btn.id === 'membership-activate-btn' || btn.dataset.action === 'membership-checkout') {
      if (isMembershipActive()) {
        btn.textContent = T('mem.status.active');
        btn.disabled = true;
        btn.setAttribute('aria-disabled', 'true');
      } else {
        btn.disabled = false;
        btn.removeAttribute('aria-disabled');
        if (btn.id === 'membership-activate-btn') {
          btn.textContent = T('mem.cta.activate');
        }
      }
    }
  });
  updateRoomButtons();
  updateEventButtons();
}

// ── Modal Openers ─────────────────────────────────────────
function openLoginModal(view) {
  // Öffnet standardmäßig den Anmelden-Tab; mit view='register' den Konto-erstellen-Tab
  switchLoginView(view === 'register' ? 'register' : 'login');
  clearAllErrors($('#login-form'));
  clearAllErrors($('#reg-form'));
  openModal('login-modal');
}
function openAccountModal() {
  updateAccountModal();
  openModal('account-modal');
}
function openMembershipCheckout() {
  updateMembershipCheckout();
  closeAllModals();
  openModal('membership-checkout-modal');
}
function openShopCheckout() {
  // Pre-fill if logged in
  const s = getAccountState();
  if (s) {
    const ni = $('#shop-checkout-name');
    const ei = $('#shop-checkout-email');
    if (ni && !ni.value) ni.value = s.name || '';
    if (ei && !ei.value) ei.value = s.email || '';
  }
  const sum = cart.reduce((t, i) => t + i.qty * i.price, 0);
  const totalEl = $('#shop-checkout-total');
  if (totalEl) totalEl.textContent = sum.toFixed(2) + ' €';

  $('#shop-checkout-form').style.display = '';
  const sc = $('#shop-checkout-confirm');
  if (sc) sc.style.display = 'none';
  const sf = $('#shop-checkout-footer');
  if (sf) sf.style.display = '';

  closeAllModals();
  openModal('shop-checkout-modal');
}

// ── Login View Switch ─────────────────────────────────────
function switchLoginView(view) {
  const loginView    = $('#login-form-view');
  const registerView = $('#register-form-view');
  const submitBtn    = $('#login-submit-btn');
  const tabs         = $$('[data-login-view]');

  const T = window.t || (k => k);
  if (view === 'register') {
    if (loginView)    { loginView.style.visibility = 'hidden'; loginView.setAttribute('inert', ''); }
    if (registerView) { registerView.style.visibility = ''; registerView.removeAttribute('inert'); }
    if (submitBtn)    submitBtn.textContent = T('js.register.btn');
    tabs.forEach(t => {
      const active = t.dataset.loginView === 'register';
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  } else {
    if (loginView)    { loginView.style.visibility = ''; loginView.removeAttribute('inert'); }
    if (registerView) { registerView.style.visibility = 'hidden'; registerView.setAttribute('inert', ''); }
    if (submitBtn)    submitBtn.textContent = T('js.login.btn');
    tabs.forEach(t => {
      const active = t.dataset.loginView === 'login';
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }
}

// ── Login Modal Init ──────────────────────────────────────
function initLoginModal() {
  // Tab switching
  $$('[data-login-view]').forEach(tab => {
    tab.addEventListener('click', () => switchLoginView(tab.dataset.loginView));
  });

  // Submit button (login or register depending on active view)
  const submitBtn = $('#login-submit-btn');
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const registerView = $('#register-form-view');
      if (registerView && registerView.style.display !== 'none') {
        handleRegister();
      } else {
        handleLogin();
      }
    });
  }
}

// ── Auth Handlers ─────────────────────────────────────────
function handleLogin() {
  const emailInput = $('#login-email');
  const passInput  = $('#login-password');
  const emailErr   = $('#login-email-error');
  const passErr    = $('#login-pass-error');
  const T = window.t || (k => k);

  clearAllErrors($('#login-form'));

  const email = emailInput?.value?.trim().toLowerCase();
  const pass  = passInput?.value;

  let valid = true, first = null;
  if (!email || !email.includes('@')) {
    showError(emailInput, emailErr, T('err.email.enter'));
    valid = false; first = emailInput;
  }
  if (!pass) {
    showError(passInput, passErr, T('err.pass.enter'));
    valid = false; if (!first) first = passInput;
  }
  if (!valid) { first?.focus(); return; }

  const demo = DEMO_ACCOUNTS[email];
  if (demo && demo.password === pass) {
    applyLogin(demo, email);
  } else {
    showError(passInput, passErr, T('err.login.invalid'));
    passInput?.focus();
  }
}

function loginAsDemo(type) {
  if (type === 'membership') {
    applyLogin(DEMO_ACCOUNTS['member@dunkelblatt.local'], 'member@dunkelblatt.local');
  } else {
    applyLogin(DEMO_ACCOUNTS['konto@dunkelblatt.local'], 'konto@dunkelblatt.local');
  }
}

function applyLogin(demo, email) {
  const state = {
    isLoggedIn: true,
    accountType: demo.accountType,
    name: demo.name,
    email: email,
    billingCycle: demo.billingCycle || 'monthly',
    activeSince: demo.activeSince || new Date().toISOString().split('T')[0]
  };
  setAccountState(state);
  closeAllModals();
  updateAuthHeader();
  updateMembershipPage();
  updateMemberEventButtons();
  announceToSR(demo.accountType === 'membership'
    ? `Willkommen, ${demo.name}. Member-Account aktiv.`
    : `Angemeldet als ${demo.name}.`);
}

function handleRegister() {
  const nameInput  = $('#reg-name');
  const emailInput = $('#reg-email');
  const passInput  = $('#reg-password');
  const checkInput = $('#reg-proto-check');
  const nameErr    = $('#reg-name-error');
  const emailErr   = $('#reg-email-error');
  const passErr    = $('#reg-pass-error');
  const checkErr   = $('#reg-check-error');

  clearAllErrors($('#reg-form'));

  const name  = nameInput?.value?.trim();
  const email = emailInput?.value?.trim();
  const pass  = passInput?.value;

  const T = window.t || (k => k);
  let valid = true, first = null;
  if (!name)                   { showError(nameInput, nameErr, T('err.name.enter')); valid = false; first = nameInput; }
  if (!email || !email.includes('@')) { showError(emailInput, emailErr, T('err.email.valid')); valid = false; if (!first) first = emailInput; }
  if (!pass || pass.length < 6) { showError(passInput, passErr, T('err.pass.short')); valid = false; if (!first) first = passInput; }
  if (!checkInput?.checked)    { showError(checkInput, checkErr, T('err.terms')); valid = false; if (!first) first = checkInput; }
  if (!valid) { first?.focus(); return; }

  setAccountState({
    isLoggedIn: true,
    accountType: 'free',
    name: name,
    email: email,
    billingCycle: 'monthly',
    activeSince: new Date().toISOString().split('T')[0]
  });
  closeAllModals();
  updateAuthHeader();
  updateMembershipPage();
  updateMemberEventButtons();
  announceToSR(`Konto erstellt. Willkommen, ${name}.`);
}

function handleLogout() {
  clearAccountState();
  closeAllModals();
  updateAuthHeader();
  updateMembershipPage();
  updateMemberEventButtons();
  announceToSR('Sie wurden abgemeldet.');
}

// ── Account Modal Update ──────────────────────────────────
function updateAccountModal() {
  const s = getAccountState();
  if (!s) return;
  const nameEl   = $('#account-name');
  const emailEl  = $('#account-email');
  const statusEl = $('#account-status');
  const freeP    = $('#account-free-panel');
  const memP     = $('#account-member-panel');

  if (nameEl)  nameEl.textContent  = s.name;
  if (emailEl) emailEl.textContent = s.email;

  if (isMembershipActive()) {
    if (statusEl) statusEl.textContent = (window.t || (k => k))('js.account.status.member');
    if (freeP) freeP.style.display = 'none';
    if (memP)  memP.style.display  = '';
    const cycleEl = $('#account-billing-cycle');
    const priceEl = $('#account-price');
    const sinceEl = $('#account-since');
    const _T = window.t || (k => k);
    if (cycleEl) cycleEl.textContent = s.billingCycle === 'yearly' ? _T('account.billing.yearly') : _T('account.billing.monthly');
    if (priceEl) priceEl.textContent = s.billingCycle === 'yearly' ? _T('price.yearly') : _T('price.monthly');
    if (sinceEl) sinceEl.textContent = s.activeSince || '—';
  } else {
    if (statusEl) statusEl.textContent = (window.t || (k => k))('mem.mat.th.free');
    if (freeP) freeP.style.display = '';
    if (memP)  memP.style.display  = 'none';
  }
}

// ── Billing Toggle (Membership Page) ─────────────────────
function initBillingToggle() {
  $$('[name="billing-cycle"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const yearly   = radio.value === 'yearly';
      const priceEl  = $('#membership-price-display');
      const periodEl = $('#membership-period-display');
      const savingEl = $('#membership-savings');
      if (priceEl)  priceEl.textContent  = yearly ? '1.390 €' : '129 €';
      if (periodEl) periodEl.textContent = yearly ? '/ Jahr'  : '/ Monat';
      if (savingEl) {
        savingEl.textContent = yearly ? '158 € gegenüber monatlicher Zahlung sparen' : '';
      }
    });
  });
}

// ── Membership Checkout ───────────────────────────────────
function updateMembershipCheckout() {
  // Read selected billing cycle from page toggle (default monthly)
  const pageRadio = [...($$('[name="billing-cycle"]') || [])].find(r => r.checked);
  const cycle = pageRadio?.value || 'monthly';
  const yearly = cycle === 'yearly';

  // Sync checkout billing radios
  $$('[name="checkout-billing"]').forEach(r => {
    r.checked = r.value === cycle;
  });

  const cycleEl = $('#checkout-mem-cycle');
  const priceEl = $('#checkout-mem-price');
  const _T = window.t || (k => k);
  if (cycleEl) cycleEl.textContent = yearly ? _T('checkout.yearly') : _T('checkout.monthly');
  if (priceEl) priceEl.textContent = yearly ? _T('price.yearly') : _T('price.monthly');

  // Pre-fill if logged in
  const s = getAccountState();
  if (s) {
    const ni = $('#checkout-mem-name');
    const ei = $('#checkout-mem-email');
    if (ni && !ni.value) ni.value = s.name  || '';
    if (ei && !ei.value) ei.value = s.email || '';
  }

  // Reset to form view
  const form = $('#checkout-mem-form');
  const conf = $('#checkout-mem-confirm');
  const foot = $('#checkout-mem-footer');
  if (form) form.style.display = '';
  if (conf) conf.style.display = 'none';
  if (foot) foot.style.display = '';
  clearAllErrors(form);
}

function initMembershipCheckout() {
  // Checkout billing radios update summary
  $$('[name="checkout-billing"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const yearly  = radio.value === 'yearly';
      const cycleEl = $('#checkout-mem-cycle');
      const priceEl = $('#checkout-mem-price');
      const _T = window.t || (k => k);
      if (cycleEl) cycleEl.textContent = yearly ? _T('checkout.yearly') : _T('checkout.monthly');
      if (priceEl) priceEl.textContent = yearly ? _T('price.yearly') : _T('price.monthly');
    });
  });

  const submitBtn = $('#checkout-mem-submit');
  if (submitBtn) {
    submitBtn.addEventListener('click', handleMembershipCheckoutSubmit);
  }
}

function handleMembershipCheckoutSubmit() {
  const nameInput  = $('#checkout-mem-name');
  const emailInput = $('#checkout-mem-email');
  const checkInput = $('#checkout-mem-proto-check');
  const nameErr    = $('#checkout-mem-name-error');
  const emailErr   = $('#checkout-mem-email-error');
  const checkErr   = $('#checkout-mem-check-error');
  const form       = $('#checkout-mem-form');

  clearAllErrors(form);
  const name  = nameInput?.value?.trim();
  const email = emailInput?.value?.trim();
  let valid = true, first = null;
  const TC = window.t || (k => k);
  if (!name)                    { showError(nameInput, nameErr, TC('err.name.req')); valid = false; first = nameInput; }
  if (!email || !email.includes('@')) { showError(emailInput, emailErr, TC('err.email.req')); valid = false; if (!first) first = emailInput; }
  if (!checkInput?.checked)     { showError(checkInput, checkErr, TC('err.confirm.req')); valid = false; if (!first) first = checkInput; }
  if (!valid) { first?.focus(); return; }

  const cycleRadio = [...($$('[name="checkout-billing"]') || [])].find(r => r.checked);
  const cycle = cycleRadio?.value || 'monthly';

  const existing = getAccountState() || {};
  setAccountState({
    ...existing,
    isLoggedIn: true,
    accountType: 'membership',
    name: name,
    email: email,
    billingCycle: cycle,
    activeSince: new Date().toISOString().split('T')[0]
  });

  updateAuthHeader();
  updateMembershipPage();

  if (form) form.style.display = 'none';
  const foot = $('#checkout-mem-footer');
  if (foot) foot.style.display = 'none';
  const conf = $('#checkout-mem-confirm');
  if (conf) conf.style.display = '';

  announceToSR('Mitgliedschaft aktiviert. Willkommen als Dunkelblatt Member.');
}

// ── Event Detail Data ─────────────────────────────────────
const EVENT_DETAILS = {
  'whisky-tasting': {
    title: 'Grand Whisky Tasting Night', badge: 'TASTING',
    img: 'assets/Events/Grand%20Whisky%20Tasting%20Night/ChatGPT%20Image.png',
    datum: '16. Juni 2026', uhrzeit: '19:30 – 23:00 Uhr',
    ort: 'The Cave', format: 'Geführtes Whisky-Tasting', zugang: 'Members & Gäste auf Anfrage',
    intro: 'Ein kuratierter Abend für Liebhaber gereifter Whiskys. Verkostet werden ausgewählte Abfüllungen aus Schottland, Irland und Japan – begleitet von ruhig abgestimmten Zigarren aus der Dunkelblatt-Selektion. Der Fokus liegt auf Herkunft, Reifung, Fasscharakter und einem entspannten Austausch in kleiner Runde.',
    highlights: ['Über 20 ausgewählte Whiskys', 'Geführte Verkostung mit Hintergrundwissen', 'Passende Zigarrenempfehlungen', 'Ruhige Atmosphäre im kleinen Kreis'],
    ablauf: [
      { zeit: '19:30 Uhr', text: 'Ankommen & Aperitif' },
      { zeit: '20:00 Uhr', text: 'Einführung in Herkunft und Fassreifung' },
      { zeit: '20:30 Uhr', text: 'Geführte Verkostung' },
      { zeit: '22:00 Uhr', text: 'Freier Austausch in der Lounge' },
    ],
    begleitung: 'Gereifte Single Malts, japanische Whiskys und ausgewählte Zigarren mit Noten von Holz, Kakao und Kaffee.',
  },
  'cuban-night': {
    title: 'Cuban Night', badge: 'LOUNGE EVENT',
    img: 'assets/Events/Cuban%20Night/ChatGPT%20Image.png',
    datum: '22. Juni 2026', uhrzeit: '20:00 – 00:00 Uhr',
    ort: 'Main Lounge', format: 'Themenabend', zugang: 'Members & Gäste auf Anfrage',
    intro: 'Die Cuban Night bringt karibische Ruhe, klassische Drinks und ausgewählte Zigarren in die Dunkelblatt Lounge. Der Abend ist bewusst entspannt gestaltet: warme Musik, hochwertige Drinks und Gespräche in ruhiger Atmosphäre.',
    highlights: ['Kubanisch inspirierte Drinks', 'Ausgewählte Zigarren aus Kuba und der Dominikanischen Republik', 'Lounge-Musik und gedimmtes Licht', 'Entspannter Abend ohne festes Programm'],
    ablauf: [
      { zeit: '20:00 Uhr', text: 'Empfang in der Main Lounge' },
      { zeit: '20:30 Uhr', text: 'Drink-Empfehlung des Hauses' },
      { zeit: '21:00 Uhr', text: 'Zigarren- und Pairing-Vorstellung' },
      { zeit: 'Ab 22:00 Uhr', text: 'Freier Lounge-Abend' },
    ],
    begleitung: 'Mojitos, dunkler Rum, milde bis mittelkräftige Zigarren und kleine salzige Snacks.',
  },
  'members-evening': {
    title: 'Members Evening', badge: 'MEMBERS EVENING',
    img: 'assets/Events/Members%20Only%20Night/ChatGPT%20Image.png',
    datum: '5. Juli 2026', uhrzeit: '19:00 – 22:30 Uhr',
    ort: 'Der Salon', format: 'Members-only Abend', zugang: 'Nur für aktive Members',
    intro: 'Ein ruhiger Abend für Dunkelblatt Members. Im Mittelpunkt stehen neue Zugänge aus dem Humidor, ausgewählte Spirits-Raritäten und der persönliche Austausch in kleiner Runde.',
    highlights: ['Exklusiver Zugang zum Humidor Room', 'Vorstellung neuer Zigarren', 'Kleine Auswahl seltener Spirits', 'Persönlicher Austausch mit anderen Members'],
    ablauf: [
      { zeit: '19:00 Uhr', text: 'Empfang im Humidor Room' },
      { zeit: '19:30 Uhr', text: 'Vorstellung neuer Selektionen' },
      { zeit: '20:15 Uhr', text: 'Gemeinsames Pairing' },
      { zeit: 'Ab 21:00 Uhr', text: 'Offene Runde' },
    ],
    begleitung: 'Raritäten aus dem Humidor, gereifter Rum, Cognac und ausgewählte kräftigere Zigarren.',
  },
  'gentlemans-evening': {
    title: 'The Gentleman\'s Evening', badge: 'GENTLEMAN NIGHT',
    img: 'assets/Events/Gentlemans%20Evening/ChatGPT%20Image.png',
    datum: '12. Juli 2026', uhrzeit: '19:30 – 23:30 Uhr',
    ort: 'Die Bibliothek', format: 'Lounge-Abend', zugang: 'Members & Gäste auf Anfrage',
    intro: 'Ein Abend für ruhige Gespräche, klassische Drinks und gepflegte Atmosphäre. The Gentleman\'s Evening verbindet Lounge-Kultur, Schach, Diskurs und ausgewählte Zigarren des Hauses.',
    highlights: ['Ruhige Gesprächsatmosphäre', 'Schach- und Kartentische', 'Klassische Drinks', 'Ausgewählte Zigarrenempfehlungen'],
    ablauf: [
      { zeit: '19:30 Uhr', text: 'Empfang' },
      { zeit: '20:00 Uhr', text: 'Eröffnung der Lounge-Tische' },
      { zeit: '20:30 Uhr', text: 'Zigarrenempfehlung des Abends' },
      { zeit: 'Ab 21:00 Uhr', text: 'Freier Abend mit Gesprächen und Spielen' },
    ],
    begleitung: 'Klassische Drinks, Espresso, dunkler Rum und mittelkräftige Zigarren mit Holz- und Ledernoten.',
  },
  'business-dinner': {
    title: 'Business Dinner & Cigars', badge: 'BUSINESS EVENT',
    img: 'assets/Events/Business%20Dinner%20Night/ChatGPT%20Image%209.%20Mai%202026%2C%2009_47_21.png',
    datum: '25. Juli 2026', uhrzeit: '18:30 – 23:00 Uhr',
    ort: 'The Cave', format: 'Private Business Dinner', zugang: 'Auf Anfrage',
    intro: 'The Cave bietet einen privaten Rahmen für geschäftliche Abendessen, vertrauliche Gespräche und stilvolle Gastgebermomente. Das Event richtet sich an kleine Gruppen, die eine ruhige und hochwertige Umgebung suchen.',
    highlights: ['Privater Bereich für bis zu 20 Personen', 'Individuelle Tischanordnung', 'Aperitif- und Digestif-Konzept', 'Optionales Zigarren-Pairing nach dem Dinner'],
    ablauf: [
      { zeit: '18:30 Uhr', text: 'Empfang & Aperitif' },
      { zeit: '19:00 Uhr', text: 'Dinner im privaten Bereich' },
      { zeit: '21:00 Uhr', text: 'Digestif & Zigarrenempfehlung' },
      { zeit: 'Ab 22:00 Uhr', text: 'Ausklang in The Cave' },
    ],
    begleitung: 'Gereifte Spirituosen, Espresso, dunkle Schokolade und dezente Zigarrenempfehlungen nach Wunsch.',
  },
  'meet-greet': {
    title: 'Members Meet & Greet', badge: 'MEET &amp; GREET',
    img: 'assets/Events/Members%20Meet%20and%20Greet/ChatGPT%20Image.png',
    datum: '10. August 2026', uhrzeit: '19:00 – 22:00 Uhr',
    ort: 'Main Lounge', format: 'Members-only Austausch', zugang: 'Nur für aktive Members',
    intro: 'Ein entspannter Abend für bestehende und neue Dunkelblatt Members. Im Vordergrund stehen Austausch, Neuigkeiten aus dem Haus und ein ruhiges Kennenlernen innerhalb der Community.',
    highlights: ['Austausch mit anderen Members', 'Kurze Neuigkeiten aus der Lounge', 'Vorstellung kommender Events', 'Entspannter Abend ohne festen Dresscode'],
    ablauf: [
      { zeit: '19:00 Uhr', text: 'Ankommen' },
      { zeit: '19:30 Uhr', text: 'Begrüßung & kurze Hausnews' },
      { zeit: '20:00 Uhr', text: 'Offene Gesprächsrunden' },
      { zeit: 'Ab 21:00 Uhr', text: 'Freier Lounge-Ausklang' },
    ],
    begleitung: 'Leichte Drinks, alkoholfreie Alternativen, Espresso und dezente Zigarrenempfehlungen.',
  },
};

// ══════════════════════════════════════════════════════════
// ROOM DETAIL VIEW
// Füllt und zeigt die ausklappbare Raum-Detailansicht (Galerie, Kennzahlen,
// Ausstattung); die Inhalte werden erst hier gesetzt.
// ══════════════════════════════════════════════════════════

const ROOM_DETAILS = {
  salon: {
    roomIdx: 0,
    title: 'Der Salon',
    meta: 'GESELLSCHAFTSRAUM · BIS 12 PERSONEN',
    desc: 'Der Salon ist der großzügigste Raum von Dunkelblatt. Kaminfeuer, dunkles Holz, Ledersofas und Barregal schaffen einen warmen Rahmen für Abende, bei denen Gespräch und Genuss im Mittelpunkt stehen.\n\nMit 38 m² und Platz für bis zu 12 Personen eignet sich der Salon für private Runden, Tastings, kleine Feiern und Dinner.',
    capacity: '12 Personen',
    area: '38 m²',
    entrance: 'Gesellschaftsraum mit Kamin',
    accessType: 'Frei anfragbar',
    memberOnly: false,
    amenities: ['Kaminbereich', 'Ledersofas und Sessel', 'Barregal', 'Großzügige Sitzordnung', 'Großer Tischbereich', 'Dimmbares Licht', 'Schachbrett'],
    atmosphere: ['Gesellig', 'Warm', 'Klassisch', 'Offen'],
    suitableFor: ['Private Abende und größere Runden', 'Tastings', 'Kleine Feiern', 'Lounge-Dinner'],
    specialText: 'Mit direktem Barregal, Kamin und großzügiger Sitzordnung ist der Salon der geselligste der vier Räume. Für Abende, bei denen Raum für Gespräch und Genuss gleichermaßen wichtig ist.',
    images: [
      'assets/raeume/Der%20Salon/ChatGPT%20Image.png',
      'assets/raeume/Der%20Salon/Salon_2.png',
      'assets/raeume/Der%20Salon/Salon_3.png',
    ],
    imgAlts: ['Der Salon mit Kamin, Ledersesseln und Barbereich', 'Der Salon, Sitzbereich', 'Der Salon, Atmosphäre und Details'],
  },
  bibliothek: {
    roomIdx: 1,
    title: 'Die Bibliothek',
    meta: 'GESPRÄCHSRAUM · BIS 6 PERSONEN',
    desc: 'Die Bibliothek ist der zurückgezogenste Raum von Dunkelblatt. Holzvertäfelung, Bücherwand und gedämpftes Licht schaffen einen stillen Rahmen für Gespräche, die ungestört bleiben sollen.\n\nMit 22 m² und Platz für bis zu 6 Personen eignet sich der Raum für persönliche Treffen, ruhige Verkostungen und vertrauliche Gespräche.',
    capacity: '6 Personen',
    area: '22 m²',
    entrance: 'Diskreter Gesprächsraum',
    accessType: 'Frei anfragbar',
    memberOnly: false,
    amenities: ['Holzvertäfelung', 'Bücherwand', 'Ledersessel', 'Bar-Trolley', 'Dimmbares Licht', 'Schachbrett', 'Leseplatz', 'Interner Zugang'],
    atmosphere: ['Ruhig', 'Vertraulich', 'Diskret', 'Fokussiert'],
    suitableFor: ['Vertrauliche Gespräche', 'Kleine Gruppen bis 6 Personen', 'Persönliche Treffen', 'Ruhige Verkostungen'],
    specialText: 'Der zurückgezogenste Raum von Dunkelblatt. Ideal, wenn Diskretion und Fokus im Vordergrund stehen, weniger Bühne, mehr Rückzug.',
    images: [
      'assets/raeume/Bibliothek/ChatGPT%20Image.png',
      'assets/raeume/Bibliothek/Bibliothek_2.png',
      'assets/raeume/Bibliothek/Bibliothek_3.png',
    ],
    imgAlts: ['Die Bibliothek mit Bücherwand und Sitzgruppe', 'Die Bibliothek, Holzvertäfelung und Lesebereich', 'Die Bibliothek, Details und Atmosphäre'],
  },
  humidor: {
    roomIdx: 2,
    title: 'The Humidor Room',
    meta: 'ZIGARRENRAUM · MITGLIEDER',
    desc: 'The Humidor Room stellt die Zigarrenauswahl in den Mittelpunkt. Glaswände und raumhohe Regale schaffen einen konzentrierten Rahmen für persönliche Beratung, Auswahl und Verkostung direkt an der Kollektion.\n\nDer Raum ist Mitgliedern vorbehalten und eignet sich für kleine Gruppen bis 4 Personen, die sich Zeit für ihre Auswahl nehmen möchten.',
    capacity: '4 Personen',
    area: '18 m²',
    entrance: 'Kuratierter Zigarrenraum',
    accessType: 'Mitglied',
    memberOnly: true,
    amenities: ['Raumhohe Zigarrenregale', 'Glaswände', 'Beratungstisch', 'Sitzgruppe', 'Warme Präsentationsbeleuchtung', 'Klimatisiert', 'Kuratierte Auswahl', 'Members-Service'],
    atmosphere: ['Konzentriert', 'Kennerhaft', 'Ruhig', 'Persönlich'],
    suitableFor: ['Zigarrenauswahl und Beratung', 'Kleine Verkostungen', 'Private Genussrunden', 'Persönliche Empfehlungen'],
    specialText: 'Direkter Zugang zur Kollektion. Kein Katalog, sondern persönliche Beratung am Regal. Für Mitglieder, die sich Zeit für ihre Auswahl nehmen.',
    images: [
      'assets/raeume/Humidor%20Room/Image1.png',
      'assets/raeume/Humidor%20Room/Humidor_2.png',
      'assets/raeume/Humidor%20Room/Humidor_3.png',
    ],
    imgAlts: ['The Humidor Room mit Zigarrenregalen und Glaswänden', 'The Humidor Room, Beratungsbereich', 'The Humidor Room, Details der Kollektion'],
  },
  cave: {
    roomIdx: 3,
    title: 'The Cave',
    meta: 'GEWÖLBELOUNGE · MITGLIEDER',
    desc: 'The Cave ist der abgeschirmte Members-Raum für größere private Buchungen. Backsteingewölbe, private Bar und großzügige Sitzordnung schaffen eine Clubatmosphäre, die bewusst vom offenen Lounge-Bereich getrennt ist.\n\nMit 52 m² und Platz für bis zu 20 Personen eignet sich The Cave für private Dinner, eigene Tastings und besondere Anlässe. Der Raum ist Mitgliedern vorbehalten.',
    capacity: '20 Personen',
    area: '52 m²',
    entrance: 'Abgeschirmte Gewölbelounge',
    accessType: 'Mitglied',
    memberOnly: true,
    amenities: ['Backsteingewölbe', 'Private Bar', 'Großzügige Sitzordnung', 'Flexible Bestuhlung', 'Lounge-Sitzplätze', 'Dimmbares Licht', 'Zigarrenschrank', 'Separater Eingang'],
    atmosphere: ['Abgeschirmt', 'Dunkel', 'Clubartig', 'Privat'],
    suitableFor: ['Private Dinner', 'Eigene Tastings', 'Mitglieder-Buchungen', 'Private Feiern und besondere Anlässe'],
    specialText: 'The Cave bietet die größte Kapazität und die abgeschlossenste Atmosphäre. Private Bar, Gewölbe und flexible Bestuhlung machen ihn zur richtigen Wahl für eigene Abende im Mitgliederkreis.',
    images: [
      'assets/raeume/The%20Cave/ChatGPT%20Image.png',
      'assets/raeume/The%20Cave/Cave_2.png',
      'assets/raeume/The%20Cave/Cave_3.png',
    ],
    imgAlts: ['The Cave mit Backsteingewölbe und privater Bar', 'The Cave, Sitzbereich', 'The Cave, Atmosphäre und Details'],
  },
};

let currentRoomDetailId = null;

function openRoomDetail(roomId) {
  const baseRoom = ROOM_DETAILS[roomId];
  if (!baseRoom) return;
  const lang = window.getLang ? window.getLang() : 'de';
  const room = (lang === 'en' && window.I18N_ROOMS_EN && window.I18N_ROOMS_EN[roomId])
    ? Object.assign({}, baseRoom, window.I18N_ROOMS_EN[roomId]) : baseRoom;
  currentRoomDetailId = roomId;

  // Breadcrumb
  const nameEl = $('#rdv-room-name');
  if (nameEl) nameEl.textContent = room.title;

  // Header
  const metaEl = $('#rdv-meta');
  if (metaEl) metaEl.textContent = room.meta;
  const titleEl = $('#rdv-title');
  if (titleEl) titleEl.textContent = room.title;
  const descEl = $('#rdv-desc');
  if (descEl) descEl.textContent = room.desc;

  // Stats
  [['#rdv-capacity', room.capacity], ['#rdv-area', room.area], ['#rdv-entrance', room.entrance], ['#rdv-access', room.accessType]]
    .forEach(([sel, val]) => { const el = $(sel); if (el) el.textContent = val; });

  // Amenities (2-column grid, injected as <li>)
  const amenEl = $('#rdv-amenities');
  if (amenEl) amenEl.innerHTML = room.amenities.map(a => `<li>${a}</li>`).join('');

  // Atmosphere chips
  const atmosEl = $('#rdv-atmosphere');
  if (atmosEl) atmosEl.innerHTML = room.atmosphere.map(a => `<span class="rdv-chip">${a}</span>`).join('');

  // Suitable for
  const suitEl = $('#rdv-suitable');
  if (suitEl) suitEl.innerHTML = room.suitableFor.map(s => `<li>${s}</li>`).join('');

  // Special text
  const specEl = $('#rdv-special');
  if (specEl) specEl.textContent = room.specialText;

  // Gallery, main image
  const mainImg = $('#rdv-main-img');
  if (mainImg) { mainImg.src = room.images[0]; mainImg.alt = room.imgAlts[0] || room.title; }

  // Gallery, side images (images 1 & 2)
  const sideEl = $('#rdv-gallery-side');
  if (sideEl) {
    if (room.images.length > 1) {
      sideEl.innerHTML = room.images.slice(1, 3).map((img, i) =>
        `<img class="rdv-gallery-side-img" src="${img}" alt="${room.imgAlts[i + 1] || room.title}" data-rdv-thumb="${i + 1}" loading="lazy" decoding="async">`
      ).join('');
      sideEl.style.display = '';
    } else {
      sideEl.innerHTML = '';
      sideEl.style.display = 'none';
    }
  }

  // Gallery, thumbnail row
  const thumbsRow = $('#rdv-thumbs-row');
  if (thumbsRow) {
    thumbsRow.innerHTML = room.images.map((img, i) =>
      `<img class="rdv-thumb${i === 0 ? ' active' : ''}" src="${img}" alt="${room.imgAlts[i] || room.title}" data-rdv-thumb="${i}" loading="lazy" decoding="async" role="listitem">`
    ).join('');
  }

  // Falls Test-Modus aktiv: alte Badges im Modal entfernen und neu injizieren
  // (Nicht nur ergänzen – der Raum kann gewechselt worden sein, altes Badge bleibt sonst stehen)
  if (typeof _a11yModeActive !== 'undefined' && _a11yModeActive) {
    const rdvModal = document.getElementById('room-detail-view');
    if (rdvModal) {
      rdvModal.querySelectorAll('.db-a11y-badge').forEach(function(b) { b.remove(); });
      rdvModal.querySelectorAll('img').forEach(injectA11yBadge);
    }
  }

  // Reserve button + Member-Gate Logik
  const reserveBtn  = $('#rdv-reserve-btn');
  const actionsEl   = $('#rdv-actions');
  const memberGate  = $('#rdv-member-gate');

  // CTAs immer sichtbar, Inhalt und Verhalten werden angepasst
  if (actionsEl) actionsEl.style.display = '';

  const T = window.t || (k => k);
  if (room.memberOnly && !isMembershipActive()) {
    // Mitglieder-Raum ohne Membership → ruhige Notiz + CTA zu Membership
    if (memberGate) memberGate.style.display = '';
    if (reserveBtn) {
      reserveBtn.textContent = T('js.view.mem');
      reserveBtn.onclick = (e) => { e.stopPropagation(); showPage('membership'); };
    }
  } else {
    // Öffentlicher Raum oder Mitglied eingeloggt → normaler Buchungsfluss
    if (memberGate) memberGate.style.display = 'none';
    if (reserveBtn) {
      reserveBtn.textContent = T('js.reserve');
      reserveBtn.onclick = (e) => { e.stopPropagation(); openBookingWithRoom(room.roomIdx); };
    }
  }

  // Toggle visibility
  const overview = $('#booking-overview');
  if (overview) overview.style.display = 'none';
  const detailView = $('#room-detail-view');
  if (detailView) { detailView.style.display = ''; detailView.removeAttribute('aria-hidden'); }

  // Scroll booking page back to top
  $('#booking-page')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closeRoomDetail() {
  const overview = $('#booking-overview');
  if (overview) overview.style.display = '';
  const detailView = $('#room-detail-view');
  if (detailView) { detailView.style.display = 'none'; detailView.setAttribute('aria-hidden', 'true'); }
  currentRoomDetailId = null;
}

function initRoomDetailView() {
  // Back button handlers
  const backBtn = $('#rdv-back-btn');
  if (backBtn) backBtn.addEventListener('click', closeRoomDetail);
  // back-bottom-btn entfernt, back-top-btn ist jetzt #rdv-back-btn (oben)

  // Gallery image switching (delegated)
  document.addEventListener('click', (e) => {
    const thumb = e.target.closest('[data-rdv-thumb]');
    if (!thumb) return;
    const idx = parseInt(thumb.dataset.rdvThumb);
    const room = ROOM_DETAILS[currentRoomDetailId];
    if (!room || isNaN(idx)) return;
    const mainImg = $('#rdv-main-img');
    if (mainImg) { mainImg.src = room.images[idx]; mainImg.alt = room.imgAlts[idx] || room.title; }
    $$('.rdv-thumb').forEach(t => t.classList.toggle('active', parseInt(t.dataset.rdvThumb) === idx));
  });

  // Room card click → open detail view (but not if a button inside was clicked)
  document.addEventListener('click', (e) => {
    if (e.target.closest('.btn, [data-open-modal], [data-room-gate]')) return;
    const card = e.target.closest('[data-room-detail]');
    if (!card) return;
    openRoomDetail(card.dataset.roomDetail);
  });

  // Keyboard: Enter / Space on booking room cards
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('[data-room-detail]');
    if (!card) return;
    e.preventDefault();
    openRoomDetail(card.dataset.roomDetail);
  });

  // Keyboard: Enter / Space on homepage preview cards
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('.room-preview-card[data-room]');
    if (!card) return;
    e.preventDefault();
    showPage('booking');
    requestAnimationFrame(() => openRoomDetail(card.dataset.room));
  });

  // Lightbox
  initLightbox();
}

// ══════════════════════════════════════════════════════════
// LIGHTBOX
// Zeigt Produkt- und Raumbilder vergrößert in einer Overlay-Ansicht.
// ══════════════════════════════════════════════════════════
let lightboxImages = [];
let lightboxIndex  = 0;

function openLightbox(images, startIdx) {
  lightboxImages = images;
  lightboxIndex  = startIdx;
  renderLightbox();
  const lb = $('#rdv-lightbox');
  if (lb) { lb.style.display = ''; document.body.style.overflow = 'hidden'; }
}

function closeLightbox() {
  const lb = $('#rdv-lightbox');
  if (lb) { lb.style.display = 'none'; document.body.style.overflow = ''; }
}

// ── Produkt-Bild-Lightbox ─────────────────────────────────
(function initProductImageLightbox() {
  const lb = document.createElement('div');
  lb.id = 'product-img-lightbox';
  lb.className = 'pil-backdrop';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  const _pilT = window.t || (k => k);
  lb.setAttribute('aria-label', _pilT('aria.product.zoom'));
  lb.innerHTML = `
    <button class="pil-close" aria-label="${_pilT('aria.close')}">✕</button>
    <img class="pil-img" src="" alt="">`;
  lb.style.display = 'none';
  document.body.appendChild(lb);

  lb.addEventListener('click', (e) => {
    if (e.target === lb || e.target.classList.contains('pil-close')) {
      lb.style.display = 'none';
      document.body.style.overflow = '';
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lb.style.display !== 'none') {
      lb.style.display = 'none';
      document.body.style.overflow = '';
    }
  });
}());

window.openProductImageLightbox = function(src, alt) {
  const lb  = document.getElementById('product-img-lightbox');
  const img = lb?.querySelector('.pil-img');
  if (!lb || !img) return;
  img.src = src;
  img.alt = alt || '';
  lb.style.display = 'flex';
  document.body.style.overflow = 'hidden';
};

function renderLightbox() {
  const img     = $('#rdv-lightbox-img');
  const counter = $('#rdv-lightbox-counter');
  const prev    = $('#rdv-lightbox-prev');
  const next    = $('#rdv-lightbox-next');
  const room    = ROOM_DETAILS[currentRoomDetailId];
  if (!room || !img) return;

  img.src = lightboxImages[lightboxIndex];
  img.alt = room.imgAlts[lightboxIndex] || room.title;

  if (counter) counter.textContent = `${lightboxIndex + 1} / ${lightboxImages.length}`;
  if (prev) prev.classList.toggle('hidden', lightboxIndex === 0);
  if (next) next.classList.toggle('hidden', lightboxIndex === lightboxImages.length - 1);
}

function initLightbox() {
  // Klick auf Hauptbild → Lightbox öffnen
  document.addEventListener('click', (e) => {
    const mainWrap = e.target.closest('.rdv-gallery-main-wrap');
    if (!mainWrap) return;
    const room = ROOM_DETAILS[currentRoomDetailId];
    if (!room) return;
    const currentSrc = $('#rdv-main-img')?.src || '';
    const idx = room.images.findIndex(p => currentSrc.includes(decodeURIComponent(p.split('/').pop())));
    openLightbox(room.images, Math.max(0, idx));
  });

  // Klick auf Seitenbild → Lightbox öffnen
  document.addEventListener('click', (e) => {
    const sideImg = e.target.closest('.rdv-gallery-side-img');
    if (!sideImg) return;
    const room = ROOM_DETAILS[currentRoomDetailId];
    if (!room) return;
    const idx = parseInt(sideImg.dataset.rdvThumb ?? '1');
    openLightbox(room.images, isNaN(idx) ? 0 : idx);
  });

  // Schließen per Button
  const closeBtn = $('#rdv-lightbox-close');
  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

  // Schließen per Klick auf Backdrop
  const lb = $('#rdv-lightbox');
  if (lb) lb.addEventListener('click', (e) => {
    if (e.target === lb) closeLightbox();
  });

  // Pfeile
  const prevBtn = $('#rdv-lightbox-prev');
  const nextBtn = $('#rdv-lightbox-next');
  if (prevBtn) prevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (lightboxIndex > 0) { lightboxIndex--; renderLightbox(); }
  });
  if (nextBtn) nextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (lightboxIndex < lightboxImages.length - 1) { lightboxIndex++; renderLightbox(); }
  });

  // Tastatur: Escape + Pfeiltasten
  document.addEventListener('keydown', (e) => {
    const lb = $('#rdv-lightbox');
    if (!lb || lb.style.display === 'none') return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft'  && lightboxIndex > 0) { lightboxIndex--; renderLightbox(); }
    if (e.key === 'ArrowRight' && lightboxIndex < lightboxImages.length - 1) { lightboxIndex++; renderLightbox(); }
  });
}

const MONTHS_DE = { Januar:0, Februar:1, März:2, April:3, Mai:4, Juni:5, Juli:6, August:7, September:8, Oktober:9, November:10, Dezember:11 };

function parseEventDate(dateStr) {
  const parts = dateStr.replace('.', '').trim().split(' ');
  return new Date(parseInt(parts[2]), MONTHS_DE[parts[1]], parseInt(parts[0]));
}

function isEventPast(id) {
  const ev = EVENT_DETAILS[id];
  if (!ev) return false;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return parseEventDate(ev.datum) < today;
}

function markPastEvents() {
  const T = window.t || (k => k);
  $$('[data-event-id]').forEach(row => {
    const id = row.dataset.eventId;
    if (!isEventPast(id)) return;
    row.classList.add('event-row--past');
    row.removeAttribute('tabindex');
    const btn = row.querySelector('.event-gate-cta');
    if (btn) { btn.disabled = true; btn.textContent = T('js.event.ended'); }
  });
}

function renderHomeEvents() {
  const grid = $('#home-events-grid');
  if (!grid) return;
  const T = window.t || (k => k);
  const lang = window.getLang ? window.getLang() : 'de';
  const baseEvents = EVENT_DETAILS;
  const upcoming = Object.entries(baseEvents)
    .filter(([id]) => !isEventPast(id))
    .sort(([, a], [, b]) => parseEventDate(a.datum) - parseEventDate(b.datum))
    .slice(0, 3);
  grid.innerHTML = upcoming.map(([id, ev]) => {
    const locEv = (lang === 'en' && window.I18N_EVENTS_EN && window.I18N_EVENTS_EN[id])
      ? Object.assign({}, ev, window.I18N_EVENTS_EN[id]) : ev;
    return `<div class="event-card db-card" data-event-id="${id}" tabindex="0" role="button" aria-label="${locEv.title} – ${T('events.card.more')}">
      <div class="event-img-placeholder db-card__image has-img">
        <img src="${locEv.img}" alt="${locEv.title}" loading="lazy" decoding="async">
        <div class="news-type-badge">${locEv.badge}</div>
      </div>
      <div class="event-card-body db-card__body">
        <div class="event-meta db-card__meta">${locEv.datum} · ${locEv.uhrzeit}</div>
        <h3 class="event-name db-card__title">${locEv.title}</h3>
        <span class="event-card-more" aria-hidden="true">${T('events.card.more')} <span class="event-card-more-arrow">→</span></span>
      </div>
    </div>`;
  }).join('');
}

function buildEventDetailBody(ev) {
  const T = window.t || (k => k);
  const chips = [
    { label: T('evdetail.datum'),   value: ev.datum },
    { label: T('evdetail.uhrzeit'), value: ev.uhrzeit },
    { label: T('evdetail.ort'),     value: ev.ort },
    { label: T('evdetail.format'),  value: ev.format },
    { label: T('evdetail.zugang'),  value: ev.zugang },
  ];
  const chipsHtml     = chips.map(c => `<div class="ed-chip"><span class="ed-chip-label">${c.label}</span><span class="ed-chip-value">${c.value}</span></div>`).join('');
  const highlightsHtml = ev.highlights.map(h => `<li>${h}</li>`).join('');
  const ablaufHtml    = ev.ablauf.map(a => `<div class="ed-timeline-item"><span class="ed-timeline-time">${a.zeit}</span><span class="ed-timeline-text">${a.text}</span></div>`).join('');
  return `<p class="ed-intro">${ev.intro}</p>
<div class="ed-chips">${chipsHtml}</div>
<p class="ed-section-title">${T('evdetail.what')}</p>
<ul class="ed-highlights">${highlightsHtml}</ul>
<p class="ed-section-title">${T('evdetail.schedule')}</p>
<div class="ed-timeline">${ablaufHtml}</div>
<p class="ed-section-title">${T('evdetail.pairing')}</p>
<p class="ed-begleitung">${ev.begleitung}</p>
<div class="ed-hinweis">${T('evdetail.hint')}</div>`;
}

function openEventDetailModal(id) {
  const baseEv = EVENT_DETAILS[id];
  if (!baseEv) return;
  const T = window.t || (k => k);
  const lang = window.getLang ? window.getLang() : 'de';
  const ev = (lang === 'en' && window.I18N_EVENTS_EN && window.I18N_EVENTS_EN[id])
    ? Object.assign({}, baseEv, window.I18N_EVENTS_EN[id]) : baseEv;

  const titleEl = $('#event-detail-title');
  const bodyEl  = $('#event-detail-body');
  if (titleEl) titleEl.textContent = ev.title;
  if (bodyEl)  bodyEl.innerHTML = buildEventDetailBody(ev);

  const restricted = MEMBER_ONLY_EVENTS.includes(id) && !isMembershipActive();
  const anfragenBtn = $('#event-detail-anfragen-btn');
  if (anfragenBtn) {
    anfragenBtn.textContent = restricted ? T('js.view.mem') : T('js.request');
    anfragenBtn.dataset.restricted = restricted ? '1' : '';
  }
  if (restricted && bodyEl) {
    const notice = document.createElement('div');
    notice.className = 'ed-member-notice';
    notice.textContent = T('evdetail.member.notice');
    bodyEl.appendChild(notice);
  }
  openModal('event-detail-modal');
}

function initEventDetailModal() {
  let currentEventId = null;

  document.addEventListener('click', e => {
    if (e.target.closest('.event-gate-cta')) return;
    const row = e.target.closest('[data-event-id]');
    if (!row) return;
    e.preventDefault();
    const id = row.dataset.eventId;
    if (isEventPast(id)) return;
    currentEventId = id;
    openEventDetailModal(currentEventId);
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const row = e.target.closest('[data-event-id]');
    if (!row || e.target.closest('.event-gate-cta')) return;
    e.preventDefault();
    const id = row.dataset.eventId;
    if (isEventPast(id)) return;
    currentEventId = id;
    openEventDetailModal(currentEventId);
  });

  const anfragenBtn = $('#event-detail-anfragen-btn');
  if (anfragenBtn) {
    anfragenBtn.addEventListener('click', () => {
      const restricted = anfragenBtn.dataset.restricted === '1';
      closeModal('event-detail-modal');
      if (restricted) {
        setTimeout(() => showPage('membership'), 120);
      } else {
        const ev = EVENT_DETAILS[currentEventId];
        if (ev) setTimeout(() => openEventModal(ev.title), 120);
      }
    });
  }
}

// ── Event Modal ───────────────────────────────────────────
function openEventModal(eventName) {
  const nameEl = $('#event-modal-event-name');
  if (nameEl) nameEl.textContent = eventName || '';

  const formView = $('#event-form-view');
  const confirmView = $('#event-confirm-view');
  const footer = $('#event-modal-footer');
  if (formView) formView.style.display = '';
  if (confirmView) confirmView.style.display = 'none';
  if (footer) footer.style.display = '';

  const s = getAccountState();
  if (s) {
    const ni = $('#event-name');
    const ei = $('#event-email');
    if (ni && !ni.value) ni.value = s.name || '';
    if (ei && !ei.value) ei.value = s.email || '';
  }

  clearAllErrors($('#event-form-view'));
  openModal('event-modal');
}

function initEventModal() {
  const submitBtn = $('#event-submit-btn');
  if (!submitBtn) return;
  submitBtn.addEventListener('click', () => {
    const nameInput = $('#event-name');
    const emailInput = $('#event-email');
    const nameErr = $('#event-name-error');
    const emailErr = $('#event-email-error');
    clearAllErrors($('#event-form-view'));
    const name = nameInput?.value?.trim();
    const email = emailInput?.value?.trim();
    let valid = true, first = null;
    const TE = window.t || (k => k);
    if (!name) { showError(nameInput, nameErr, TE('err.name.enter')); valid = false; first = nameInput; }
    if (!email || !email.includes('@')) { showError(emailInput, emailErr, TE('err.email.valid')); valid = false; if (!first) first = emailInput; }
    if (!valid) { first?.focus(); return; }

    $('#event-form-view').style.display = 'none';
    $('#event-modal-footer').style.display = 'none';
    $('#event-confirm-view').style.display = '';
    const live = $('#event-modal-live');
    const _tE = window.t || (k => k);
    if (live) live.textContent = _tE('js.event.req.sent');
    announceToSR(_tE('js.event.req.sr'));
  });
}

// ── Shop Checkout ─────────────────────────────────────────
function initShopCheckout() {
  const submitBtn = $('#shop-checkout-submit');
  if (submitBtn) {
    submitBtn.addEventListener('click', handleShopCheckoutSubmit);
  }
}

function handleShopCheckoutSubmit() {
  const nameInput  = $('#shop-checkout-name');
  const emailInput = $('#shop-checkout-email');
  const ageInput   = $('#shop-checkout-age-check');
  const checkInput = $('#shop-checkout-proto-check');
  const nameErr    = $('#shop-checkout-name-error');
  const emailErr   = $('#shop-checkout-email-error');
  const ageErr     = $('#shop-checkout-age-error');
  const checkErr   = $('#shop-checkout-check-error');
  const form       = $('#shop-checkout-form');

  clearAllErrors(form);
  const name  = nameInput?.value?.trim();
  const email = emailInput?.value?.trim();
  let valid = true, first = null;
  const TS = window.t || (k => k);
  if (!name)                         { showError(nameInput, nameErr, TS('err.name.req')); valid = false; first = nameInput; }
  if (!email || !email.includes('@')) { showError(emailInput, emailErr, TS('err.email.req')); valid = false; if (!first) first = emailInput; }
  if (!ageInput?.checked)            { showError(ageInput, ageErr, TS('err.age.confirm')); valid = false; if (!first) first = ageInput; }
  if (!checkInput?.checked)          { showError(checkInput, checkErr, TS('err.confirm.req')); valid = false; if (!first) first = checkInput; }
  if (!valid) { first?.focus(); return; }

  if (form) form.style.display = 'none';
  const foot = $('#shop-checkout-footer');
  if (foot) foot.style.display = 'none';
  const conf = $('#shop-checkout-confirm');
  if (conf) conf.style.display = '';

  clearCart();
  announceToSR((window.t || (k => k))('js.order.announce'));
}

// ── Widerruf Request Modal ─────────────────────────────────
function resetWiderrufForm() {
  const form = $('#widerruf-req-form');
  const conf = $('#widerruf-req-confirm');
  const foot = $('#widerruf-req-footer');
  if (form) {
    form.style.display = '';
    form.querySelectorAll('input, textarea, select').forEach(el => { el.value = ''; el.classList.remove('input-error'); });
  }
  if (conf) conf.style.display = 'none';
  if (foot) foot.style.display = '';
  $$('#widerruf-req-form .form-error').forEach(el => el.textContent = '');
}

function initWiderrufRequest() {
  const btn = $('#widerruf-req-submit');
  if (btn) btn.addEventListener('click', handleWiderrufSubmit);

  document.addEventListener('click', e => {
    if (e.target.closest('[data-open-modal="widerruf-request-modal"]')) resetWiderrufForm();
  }, true);
}

function handleWiderrufSubmit() {
  const nameInput     = $('#widerruf-name');
  const emailInput    = $('#widerruf-email');
  const contractInput = $('#widerruf-contract');
  const nameErr       = $('#widerruf-name-error');
  const emailErr      = $('#widerruf-email-error');
  const contractErr   = $('#widerruf-contract-error');
  const form          = $('#widerruf-req-form');

  [nameErr, emailErr, contractErr].forEach(el => { if (el) el.textContent = ''; });
  [nameInput, emailInput, contractInput].forEach(el => el?.classList.remove('input-error'));

  const name  = nameInput?.value?.trim();
  const email = emailInput?.value?.trim();
  const contract = contractInput?.value;
  let valid = true, first = null;

  const TW = window.t || (k => k);
  if (!name)                         { showError(nameInput, nameErr, TW('err.name.req')); valid = false; first = nameInput; }
  if (!email || !email.includes('@')) { showError(emailInput, emailErr, TW('err.email.req')); valid = false; if (!first) first = emailInput; }
  if (!contract)                     { showError(contractInput, contractErr, TW('err.contract.req')); valid = false; if (!first) first = contractInput; }
  if (!valid) { first?.focus(); return; }

  if (form) form.style.display = 'none';
  const foot = $('#widerruf-req-footer');
  if (foot) foot.style.display = 'none';
  const conf = $('#widerruf-req-confirm');
  if (conf) conf.style.display = '';
  announceToSR('Widerruf im Demo-Modus erfasst.');
}

// ── Kündigung Modal ────────────────────────────────────────
function initKuendigung() {
  const btn = $('#kuendigung-submit');
  if (btn) btn.addEventListener('click', handleKuendigungSubmit);
}

function handleKuendigungSubmit() {
  const nameInput  = $('#kuendigung-name');
  const emailInput = $('#kuendigung-email');
  const nameErr    = $('#kuendigung-name-error');
  const emailErr   = $('#kuendigung-email-error');
  const form       = $('#kuendigung-form');

  [nameErr, emailErr].forEach(el => { if (el) el.textContent = ''; });
  [nameInput, emailInput].forEach(el => el?.classList.remove('input-error'));

  const name  = nameInput?.value?.trim();
  const email = emailInput?.value?.trim();
  let valid = true, first = null;

  const TK = window.t || (k => k);
  if (!name)                         { showError(nameInput, nameErr, TK('err.name.req')); valid = false; first = nameInput; }
  if (!email || !email.includes('@')) { showError(emailInput, emailErr, TK('err.email.req')); valid = false; if (!first) first = emailInput; }
  if (!valid) { first?.focus(); return; }

  if (form) form.style.display = 'none';
  const foot = $('#kuendigung-footer');
  if (foot) foot.style.display = 'none';
  const conf = $('#kuendigung-confirm');
  if (conf) conf.style.display = '';
  announceToSR('Kündigung erfasst.');
}

// ══════════════════════════════════════════════════════════
// E-MAIL-DOMAIN-AUTOCOMPLETE
// Zeigt Domain-Vorschläge (z. B. gmx.de, gmail.com) sobald
// der Nutzer „@" in ein E-Mail-Feld tippt.
// ══════════════════════════════════════════════════════════
(function initEmailSuggest() {
  // Beliebteste deutsche und internationale E-Mail-Domains
  var DOMAINS = [
    'gmx.de', 'web.de', 't-online.de', 'freenet.de', 'posteo.de',
    'mail.de', 'gmx.net', 'gmx.at', 'gmx.ch',
    'outlook.de', 'hotmail.de', 'yahoo.de',
    'gmail.com', 'outlook.com', 'hotmail.com', 'yahoo.com',
    'icloud.com', 'me.com', 'protonmail.com'
  ];

  // Ein einzelnes Dropdown-Element, das für alle Felder wiederverwendet wird
  var dropdown = document.createElement('div');
  dropdown.className = 'db-email-suggest';
  dropdown.setAttribute('role', 'listbox');
  dropdown.setAttribute('aria-label', 'E-Mail-Domain-Vorschläge');
  dropdown.style.display = 'none';
  document.body.appendChild(dropdown);

  var activeInput = null;
  var activeIndex = -1;
  var currentSuggestions = [];

  function positionDropdown(input) {
    var rect = input.getBoundingClientRect();
    dropdown.style.top  = (rect.bottom + 2) + 'px';
    dropdown.style.left = rect.left + 'px';
    dropdown.style.width = rect.width + 'px';
  }

  function showDropdown(input, suggestions) {
    currentSuggestions = suggestions;
    activeIndex = -1;
    dropdown.innerHTML = '';
    suggestions.forEach(function(domain, i) {
      var item = document.createElement('div');
      item.className = 'db-email-suggest-item';
      item.setAttribute('role', 'option');
      item.setAttribute('id', 'db-email-opt-' + i);
      item.setAttribute('aria-selected', 'false');
      item.textContent = domain;
      item.addEventListener('mousedown', function(e) {
        e.preventDefault(); // Blur verhindern
        applySuggestion(input, domain);
      });
      dropdown.appendChild(item);
    });
    positionDropdown(input);
    dropdown.style.display = 'block';
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'true');
  }

  function hideDropdown() {
    dropdown.style.display = 'none';
    if (activeInput) {
      activeInput.setAttribute('aria-expanded', 'false');
      activeInput.removeAttribute('aria-activedescendant');
    }
    activeIndex = -1;
    currentSuggestions = [];
  }

  function applySuggestion(input, domain) {
    var val = input.value;
    var at  = val.indexOf('@');
    if (at === -1) return;
    input.value = val.slice(0, at + 1) + domain;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    hideDropdown();
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }

  function setActiveItem(index) {
    var items = dropdown.querySelectorAll('.db-email-suggest-item');
    items.forEach(function(item, i) {
      var on = (i === index);
      item.classList.toggle('db-active', on);
      item.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (index >= 0 && activeInput) {
      activeInput.setAttribute('aria-activedescendant', 'db-email-opt-' + index);
    } else if (activeInput) {
      activeInput.removeAttribute('aria-activedescendant');
    }
  }

  function handleInput(e) {
    var input = e.target;
    activeInput = input;
    var val = input.value;
    var at  = val.indexOf('@');

    if (at === -1) { hideDropdown(); return; }

    var typed    = val.slice(at + 1).toLowerCase();
    var filtered = typed
      ? DOMAINS.filter(function(d) { return d.startsWith(typed); })
      : DOMAINS.slice();

    // Dropdown schließen, wenn Domain exakt getippt oder keine Treffer
    if (filtered.length === 0 ||
        (filtered.length === 1 && filtered[0].toLowerCase() === typed)) {
      hideDropdown();
      return;
    }

    showDropdown(input, filtered);
  }

  function handleKeydown(e) {
    if (dropdown.style.display === 'none') return;
    var items = dropdown.querySelectorAll('.db-email-suggest-item');

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = Math.min(activeIndex + 1, items.length - 1);
      setActiveItem(activeIndex);
      if (items[activeIndex]) items[activeIndex].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = Math.max(activeIndex - 1, -1);
      setActiveItem(activeIndex);
      if (activeIndex >= 0 && items[activeIndex]) items[activeIndex].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      if (activeIndex >= 0 && currentSuggestions[activeIndex]) {
        e.preventDefault();
        applySuggestion(activeInput, currentSuggestions[activeIndex]);
      } else {
        hideDropdown();
      }
    } else if (e.key === 'Escape') {
      hideDropdown();
    }
  }

  function handleBlur() {
    // Delay, damit mousedown auf dem Dropdown-Item noch verarbeitet werden kann
    setTimeout(hideDropdown, 160);
  }

  function handleFocus(e) {
    activeInput = e.target;
    // Dropdown wiederherstellen, wenn bereits „@" im Feld steht
    if (e.target.value.indexOf('@') !== -1) {
      handleInput({ target: e.target });
    }
  }

  // Dropdown bei Scroll oder Resize neu positionieren
  window.addEventListener('scroll', function() {
    if (activeInput && dropdown.style.display !== 'none') {
      positionDropdown(activeInput);
    }
  }, { passive: true });

  window.addEventListener('resize', function() {
    if (activeInput && dropdown.style.display !== 'none') {
      positionDropdown(activeInput);
    }
  }, { passive: true });

  // Alle input[type="email"] anbinden (auch nachträglich per Modal geöffnete)
  function attach() {
    document.querySelectorAll('input[type="email"]').forEach(function(input) {
      if (input.dataset.emailSuggest) return;
      input.dataset.emailSuggest = '1';
      input.addEventListener('input',   handleInput);
      input.addEventListener('keydown', handleKeydown);
      input.addEventListener('blur',    handleBlur);
      input.addEventListener('focus',   handleFocus);
    });
  }

  attach();

  // MutationObserver für Inputs, die erst beim Öffnen von Modals im DOM erscheinen
  var mo = new MutationObserver(attach);
  mo.observe(document.body, { childList: true, subtree: true });
})();

// ══════════════════════════════════════════════════════════
// ACCESSIBILITY TESTMODUS
// Ermöglicht das visuelle Testen von Textalternativen (WCAG 1.1.1).
// Blendet Bilder, Videos, Canvas und dekorative SVGs aus und
// ersetzt sie durch farbige Badges, die den Alt-Text anzeigen:
//   Gold (gestrichelt) = Alt-Text vorhanden – korrekt
//   Gold (verblasst)   = Dekorativ + aria-hidden – korrekt
//   Rot                = Kein Alt-Text, kein aria-hidden – WCAG-Verstoß
// ══════════════════════════════════════════════════════════

var _a11yModeActive   = false;
var _a11yDragOccurred = false; // verhindert Panel-Toggle nach einem Drag

// Öffnet oder schließt das Zahnrad-Panel.
// Wird nach einem Drag-Vorgang übersprungen (hasMoved = true).
function toggleA11yPanel() {
  if (_a11yDragOccurred) { _a11yDragOccurred = false; return; }

  var wrap = document.getElementById('a11y-float-ctrl');
  var tab  = wrap && wrap.querySelector('.a11y-tab');
  if (!wrap) return;

  var open = wrap.classList.toggle('a11y-open');
  if (tab) tab.setAttribute('aria-expanded', open ? 'true' : 'false');
}

// Badge für ein einzelnes <img> erzeugen und einsetzen (kein Duplikat wenn schon vorhanden)
function injectA11yBadge(img) {
  if (img.nextSibling && img.nextSibling.classList && img.nextSibling.classList.contains('db-a11y-badge')) return;
  var T = window.t || function (k) { return k; };
  var badge = document.createElement('span');
  if (img.alt && img.alt.trim() !== '') {
    badge.className = 'db-a11y-badge';
    badge.textContent = img.alt;
  } else if (img.getAttribute('aria-hidden') === 'true') {
    badge.className = 'db-a11y-badge db-a11y-deco';
    badge.textContent = T('a11y.badge.deco');
  } else {
    badge.className = 'db-a11y-badge db-a11y-missing';
    badge.textContent = T('a11y.badge.missing');
  }
  img.insertAdjacentElement('afterend', badge);
}

// Schaltet den Bild-Deaktivierungsmodus ein oder aus
function toggleA11yMode() {
  _a11yModeActive = !_a11yModeActive;

  var btn      = document.getElementById('a11y-toggle-btn');
  var label    = document.getElementById('a11y-btn-label');
  var iconOn   = document.getElementById('a11y-icon-on');
  var iconOff  = document.getElementById('a11y-icon-off');

  if (_a11yModeActive) {
    // ── Testmodus AKTIVIEREN ──────────────────────────────

    // Für jedes <img>: Badge mit Alt-Text einfügen, Bild ausblenden
    document.querySelectorAll('img').forEach(injectA11yBadge);

    // CSS-Klasse aktiviert display:none auf img, canvas, video, svg[aria-hidden]
    document.body.classList.add('db-textonly');

    // UI-Zustand aktualisieren
    if (btn)     btn.classList.add('a11y-active');
    if (btn)     btn.setAttribute('aria-pressed', 'true');
    if (label)   label.textContent = window.t ? window.t('a11y.btn.off') : 'BILDER AUS';
    if (iconOn)  iconOn.style.display  = 'none';
    if (iconOff) iconOff.style.display = '';

  } else {
    // ── Testmodus DEAKTIVIEREN ────────────────────────────

    // Alle eingefügten Badges wieder entfernen
    document.querySelectorAll('.db-a11y-badge').forEach(function(b) { b.remove(); });

    // CSS-Klasse entfernt die display:none-Regeln
    document.body.classList.remove('db-textonly');

    // UI-Zustand zurücksetzen
    if (btn)     btn.classList.remove('a11y-active');
    if (btn)     btn.setAttribute('aria-pressed', 'false');
    if (label)   label.textContent = window.t ? window.t('a11y.btn.on') : 'BILDER AN';
    if (iconOn)  iconOn.style.display  = '';
    if (iconOff) iconOff.style.display = 'none';
  }
}

// ── A11y-Widget Drag + Magnetismus ─────────────────────────
// Identische Logik wie initAudioDrag(), aber für den Zahnrad-Button
// links unten. Snap-Schwelle und Padding sind gleich.
(function initA11yDrag() {
  var wrap = document.getElementById('a11y-float-ctrl');
  if (!wrap) return;

  var tab = wrap.querySelector('.a11y-tab');
  if (!tab) return;

  var isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  function isMobile() { return window.innerWidth <= 900; }

  var SNAP_THRESHOLD = 56;
  var SNAP_PAD       = 24;
  var FOOTER_PAD     = 88; // Abstand über Footer-Leiste
  var isDragging     = false;
  var hasMoved       = false;
  var startMouseX, startMouseY, startLeft, startBottom;

  function getLeft()   { return parseFloat(wrap.style.left)   || SNAP_PAD; }
  function getBottom() { return parseFloat(wrap.style.bottom) || FOOTER_PAD; }

  function clearInlinePosition() {
    wrap.style.left = wrap.style.top = wrap.style.right = wrap.style.bottom = '';
  }

  // Setzt initiale left/bottom-Position (bottom-Anker bleibt immer aktiv,
  // damit das Panel nach oben wächst und der Tab sichtbar bleibt)
  function initPosition() {
    if (isMobile()) return;
    wrap.style.right = 'auto';
    wrap.style.top   = 'auto';
    if (!wrap.style.left || wrap.style.left === 'auto') {
      wrap.style.left   = SNAP_PAD + 'px';
      wrap.style.bottom = FOOTER_PAD + 'px';
    }
  }

  // Drag nur auf Desktop mit Maus
  if (!isTouchDevice) {
    tab.addEventListener('mousedown', function(e) {
      if (e.button !== 0 || isMobile()) return;
      isDragging  = true;
      hasMoved    = false;
      startMouseX = e.clientX;
      startMouseY = e.clientY;
      // initPosition() wird erst beim echten Drag-Start aufgerufen (in mousemove),
      // damit ein einfacher Klick die bottom-Positionierung nicht auf top umstellt
      e.preventDefault();
    });

    document.addEventListener('mousemove', function(e) {
      if (!isDragging) return;
      var dx = e.clientX - startMouseX;
      var dy = e.clientY - startMouseY;

      if (!hasMoved && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
        hasMoved = true;
        // Erst beim echten Drag-Start: Startposition einfrieren
        initPosition();
        startLeft   = getLeft();
        startBottom = getBottom();
        startMouseX = e.clientX;
        startMouseY = e.clientY;
        dx = 0; dy = 0;
        wrap.classList.add('a11y-dragging');
      }
      if (!hasMoved) return;

      var w    = wrap.offsetWidth;
      var h    = wrap.offsetHeight;
      var newL = Math.max(0, Math.min(startLeft   + dx, window.innerWidth  - w));
      // dy > 0 = Maus nach unten → bottom nimmt ab (Element bewegt sich nach unten)
      var newB = Math.max(0, Math.min(startBottom - dy, window.innerHeight - h));

      wrap.style.left   = newL + 'px';
      wrap.style.bottom = newB + 'px';
    });

    document.addEventListener('mouseup', function() {
      if (!isDragging) return;
      isDragging = false;
      wrap.classList.remove('a11y-dragging');

      if (!hasMoved) return;
      _a11yDragOccurred = true; // unterdrückt den folgenden click → toggleA11yPanel

      var w      = wrap.offsetWidth;
      var h      = wrap.offsetHeight;
      var left   = getLeft();
      var bottom = getBottom();

      // Magnet-Snap an nächstgelegenen Bildschirmrand
      if (left < SNAP_THRESHOLD)                               left = SNAP_PAD;
      else if (left + w > window.innerWidth - SNAP_THRESHOLD)  left = window.innerWidth - w - SNAP_PAD;

      if (bottom < SNAP_THRESHOLD)                             bottom = FOOTER_PAD;
      else if (bottom + h > window.innerHeight - SNAP_THRESHOLD) bottom = window.innerHeight - h - SNAP_PAD;

      // Smooth-Animation zum Snap-Ziel
      wrap.style.transition = 'left 0.22s cubic-bezier(0.25,0.46,0.45,0.94), bottom 0.22s cubic-bezier(0.25,0.46,0.45,0.94)';
      wrap.style.left   = left   + 'px';
      wrap.style.bottom = bottom + 'px';

      setTimeout(function() { wrap.style.transition = ''; }, 250);
    });
  }

  // Auf Mobile: Inline-Position löschen, CSS übernimmt
  window.addEventListener('resize', function() {
    if (isMobile()) clearInlinePosition();
  }, { passive: true });
})();
