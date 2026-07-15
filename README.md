# Dunkelblatt — Cigars & Spirits

Exklusive Zigarren- und Spirituosenlounge in Pforzheim. Single-Page-Applikation in Vanilla HTML, CSS und JavaScript — kein Build-Schritt, keine Frameworks.

## Aufbau

| Datei | Inhalt |
|-------|--------|
| `index.html` | Gesamte SPA (alle Seiten + Modals in einer Datei) |
| `css/styles.css` | Design-System mit CSS Custom Properties |
| `js/app.js` | Navigation, Modals, Warenkorb, Auth-State, Formulare |
| `js/language.js` | Sprachumschaltung DE/EN (i18n) |
| `js/smoke.js` | WebGL2-Rauch-Animation im Hero |
| `assets/` | Bilder, Logo, Icons |

## Starten

Kein Build nötig — `index.html` direkt im Browser öffnen oder lokal servieren.

## Technische Grenzen

Die Website ist ein **Frontend-Prototyp**. Nicht implementiert:

- **Kein Backend** — keine Datenbank, kein Server, keine API
- **Kein echter Login** — Auth-State wird clientseitig über `localStorage` simuliert
- **Keine echte Zahlung** — Zahlungsarten sind reine UI-Auswahl ohne Verarbeitung
- **Kein echter Vertrag** — Membership-Aktivierung setzt nur einen `localStorage`-Eintrag
- **Keine Datenübertragung** — Formulare senden nichts ab; Bestätigungen sind rein UI-seitig
- **Zugriffsbeschränkungen nur UI-seitig** — Raum- und Event-Gating wird im Browser geprüft; produktiv wäre serverseitige Autorisierung nötig

## Demo-Zugänge (intern)

| E-Mail | Passwort | Typ |
|--------|---------|-----|
| `konto@dunkelblatt.local` | `demo1234` | Kostenloses Konto |
| `member@dunkelblatt.local` | `demo1234` | Dunkelblatt Membership (jährlich) |

Hinterlegt in `js/app.js` unter `DEMO_ACCOUNTS`, clientseitig geprüft.
