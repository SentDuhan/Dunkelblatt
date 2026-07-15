/* ══════════════════════════════════════════════════════════════════════════
   DUNKELBLATT — js/language.js   (Deutsch / Englisch)
   ══════════════════════════════════════════════════════════════════════════

   Enthält alle Texte der Website in beiden Sprachen. Wird vor app.js geladen,
   weil app.js die Texte von hier abruft.

   Aufbau:
     STRINGS = { de: { … }, en: { … } }
   Jeder Text hat einen Schlüssel (z. B. 'nav.shop'), und zu jedem Schlüssel gibt
   es einen deutschen UND einen englischen Eintrag. Beide Tabellen führen dieselben
   Schlüssel. Dazu kommen längere Event-Beschreibungen als verschachtelte Objekte.

   Die Mechanik (unten unter „Core i18n functions"):
     window.t('schlüssel')  liefert den Text in der aktiven Sprache; fehlt er,
                            wird Deutsch genommen, sonst der Schlüssel selbst.
     window.setLang('en')   Sprache umschalten und die Seite neu beschriften.
     window.applyI18n()     läuft durch alle Elemente mit data-i18n (bzw.
                            -html / -placeholder / -aria-label) und setzt die Texte.

   Eine neue Übersetzung hinzufügen:
     1. In der de-Tabelle 'mein.schluessel': 'Deutscher Text', ergänzen.
     2. In der en-Tabelle denselben Schlüssel mit dem englischen Text.
     3. Im HTML data-i18n="mein.schluessel" setzen.
   (Deutsch steht bewusst doppelt: hier und als Rückfalltext direkt im HTML.)
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var STRINGS = {
    de: {
      'age.text': 'Diese Website enthält Inhalte über Tabakprodukte und alkoholische Getränke.<br>Bitte bestätigen Sie, dass Sie das gesetzliche Mindestalter erreicht haben.',
      'age.confirm': 'Ich bin 18 Jahre oder älter',
      'age.warning': 'Rauchen gefährdet Ihre Gesundheit. Nur für Erwachsene.',
      'nav.home': 'Startseite', 'nav.booking': 'Lounge reservieren', 'nav.virtual': 'Virtuelle Lounge',
      'nav.shop': 'Shop', 'nav.membership': 'Mitgliedschaft', 'nav.news': 'News & Events',
      'nav.about': 'Über uns', 'nav.cart': 'Warenkorb', 

      'hero.tagline': 'Ein Ort für Ruhe, Genuss<br>und guten Geschmack.',
      'hero.cta.book': 'Raum reservieren', 'hero.cta.member': 'Mitgliedschaft', 'hero.scroll': 'ENTDECKEN',
      'home.intro.title': 'Wo Zeit sich verlangsamt und Genuss zur Kunst wird',
      'home.intro.text': 'Dunkelblatt ist mehr als eine Lounge. Es ist ein Rückzugsort für Menschen, die das Besondere schätzen. Ausgewählte Zigarren, hochwertige Spirits und Räume, die Geschichten erzählen.',
      'home.rooms.title': 'Räume mit eigenem Charakter',
      'home.rooms.intro': 'Vom offenen Salon bis zur abgeschirmten Gewölbelounge: Jeder Raum folgt einer eigenen Atmosphäre.<br>Weitere Details und Reservierungsoptionen finden Sie in der Raumübersicht.',
      'home.rooms.cta': 'Zur Raumübersicht →',
      'room.salon.meta': 'Gesellschaftsraum · Bis 12 Personen', 'room.salon.name': 'Der Salon',
      'room.salon.desc': 'Kaminfeuer, Barregal und großzügige Sitzbereiche machen den Salon zum Raum für private Abende, Tastings und Gespräche in größerer Runde.',
      'room.salon.aria': 'Der Salon, Details ansehen',
      'room.bibliothek.meta': 'Gesprächsraum · Bis 6 Personen', 'room.bibliothek.name': 'Die Bibliothek',
      'room.bibliothek.desc': 'Holzvertäfelung, Bücherwand und warmes Licht schaffen einen zurückgezogenen Rahmen für Gespräche im kleinen Kreis.',
      'room.bibliothek.aria': 'Die Bibliothek, Details ansehen',
      'room.cave.meta': 'Gewölbelounge · Bis 20 Personen', 'room.cave.name': 'The Cave',
      'room.cave.desc': 'Unter dem Backsteingewölbe entsteht ein abgeschirmter Members-Raum für private Dinner, eigene Tastings und besondere Anlässe im größeren Kreis.',
      'room.cave.aria': 'The Cave, Details ansehen',
      'room.badge.member': 'Mitglied', 'room.cta.view': 'Raum ansehen',
      'shop.title': 'Zigarren, Sets & Zubehör', 'shop.pagetitle': 'Shop',
      'shop.desc': 'Für den Genuss außerhalb der Lounge: ausgewählte Zigarren, kuratierte Geschenksets und Zubehör für Anschnitt, Feuer und Aufbewahrung.',
      'shop.cta': 'Zum Shop',
      'shop.cat.cigars.title': 'Zigarren', 'shop.cat.cigars.desc': 'Ausgewählte Formate, Herkunft und Stärke klar sortiert.', 'shop.cat.cigars.link': 'Zigarren ansehen →',
      'shop.cat.sets.title': 'Geschenksets', 'shop.cat.sets.desc': 'Kuratierte Zusammenstellungen für Einstieg, Geschenk und Anlass.', 'shop.cat.sets.link': 'Sets ansehen →',
      'shop.cat.acc.title': 'Zubehör', 'shop.cat.acc.desc': 'Cutter, Feuerzeuge und Begleiter für Vorbereitung und Aufbewahrung.', 'shop.cat.acc.link': 'Zubehör ansehen →',
      'events.title': 'News & Events', 'events.cta': 'Alle Events →', 'events.card.more': 'Mehr erfahren',
      'membership.title': 'Mitgliedschaft',
      'membership.desc': 'Als Mitglied genießen Sie bevorzugte Reservierungen, Zugang zu exklusiven Räumen und kuratierten Events. Ideal für Gäste, die Dunkelblatt regelmäßig nutzen und besondere Vorteile schätzen.',
      'membership.cta': 'Mehr erfahren',
      'footer.brand': 'Ein Ort für Ruhe, Genuss und guten Geschmack.<br>PFORZHEIM · EST. 2026',
      // Abkürzungen mit <abbr title="..."> erklärt gemäß WCAG 2.2 (SC 3.1.4 Abkürzungen)
      // FAQ = Frequently Asked Questions | AGB = Allgemeine Geschäftsbedingungen | VIP = Very Important Person
      'footer.info.title': 'INFORMATIONEN', 'footer.info.about': 'Über Uns', 'footer.info.faq': '<abbr lang="en" title="Frequently Asked Questions">FAQ</abbr>', 'footer.info.contact': 'Kontakt & Anfahrt',
      'footer.nav.title': 'NAVIGATION', 'footer.nav.booking': 'Lounge reservieren', 'footer.nav.virtual': 'Virtuelle Lounge',
      'footer.nav.shop': 'Shop', 'footer.nav.membership': 'Mitgliedschaft', 'footer.nav.news': 'News & Events',
      'footer.legal.title': 'RECHTLICHES', 'footer.legal.impressum': 'Impressum', 'footer.legal.datenschutz': 'Datenschutz',
      'footer.legal.agb': '<abbr lang="de" title="Allgemeine Geschäftsbedingungen">AGB</abbr>', 'footer.legal.cookies': 'Cookie-Richtlinien', 'footer.legal.tabak': 'Sicherheit & Tabakbelehrung',
      'footer.legal.widerruf': 'Widerrufsbelehrung', 'footer.legal.cancel': 'Vertrag widerrufen', 'footer.legal.kuend': 'Mitgliedschaft kündigen',
      'footer.copy': '© 2026 DUNKELBLATT CIGARS & SPIRITS PFORZHEIM. ALLE RECHTE VORBEHALTEN.',
      'footer.age': 'Verantwortungsvoller Genuss · Verkauf und Abgabe nur an Personen ab 18 Jahren · Tabakkonsum ist gesundheitsschädlich',
      'booking.title': 'Lounge reservieren',
      'booking.subtitle': 'Vier Räume für Gespräche, Tastings und Genuss im eigenen Kreis.',
      'booking.note': 'Der Salon und Die Bibliothek sind frei anfragbar. The Humidor Room und The Cave sind Mitgliedern vorbehalten.',

      


      

      'shop.tab.cigars': 'Zigarren', 'shop.tab.acc': 'Zubehör', 
      'shop.filter.all': 'Alle', 
      'mem.title': 'Mitgliedschaft',
      'mem.subtitle': 'Die Dunkelblatt Mitgliedschaft gibt Ihnen exklusiven Zugang zu Räumen nur für Mitglieder, persönlichem Humidor-Service und einer Gemeinschaft, die Qualität versteht.',

      
      'mem.cta.activate': 'Mitgliedschaft aktivieren', 'mem.status.active': 'Mitgliedschaft aktiv ✓',
      'news.title': 'News & Events',

      'news.cta.request': 'Teilnahme anfragen', 'news.cta.member': 'Mitgliedschaft ansehen', 'news.row.info': 'Mehr Informationen',
      'evrow.month.mai': 'MAI', 'evrow.month.juni': 'JUNI', 'evrow.month.juli': 'JULI', 'evrow.month.august': 'AUGUST',
      'evrow.meetgreet.excerpt': 'Entspanntes Beisammensein mit anderen Members. Neuigkeiten aus dem Haus, offene Runde am Tisch.',
      'evrow.meetgreet.date': '10. August 2026', 'evrow.meetgreet.aria': 'Members Meet & Greet – Details anzeigen',
      'evrow.business.excerpt': 'The Cave als privater Rahmen für Geschäftsessen. Reservierung auf Anfrage, bis zu 20 Personen.',
      'evrow.business.date': '25. Juli 2026', 'evrow.business.aria': 'Business Dinner & Cigars – Details anzeigen',
      'evrow.gentleman.excerpt': 'Diskurs, Schach und die besten Zigarren des Hauses. Ein Abend für Menschen, die das gepflegte Gespräch schätzen.',
      'evrow.gentleman.date': '12. Juli 2026', 'evrow.gentleman.aria': "The Gentleman's Evening – Details anzeigen",
      'evrow.members.excerpt': 'Neuzugänge aus dem Humidor, ausgewählte Spirits-Rarities und ein Abend im kleinen Kreis.',
      'evrow.members.date': '5. Juli 2026', 'evrow.members.aria': 'Members Evening – Details anzeigen',
      'evrow.cuban.excerpt': 'Kubanische Rhythmen, Cohiba Zigarren und handgemischte Mojitos. Ein Abend mit dichtem Rauch und ruhiger Atmosphäre.',
      'evrow.cuban.date': '22. Juni 2026', 'evrow.cuban.aria': 'Cuban Night – Details anzeigen',
      'evrow.whisky.excerpt': 'Über 20 Whiskys aus Schottland, Irland und Japan, begleitet von ausgewählten Zigarren unserer Selektion.',
      'evrow.whisky.date': '16. Juni 2026', 'evrow.whisky.aria': 'Grand Whisky Tasting Night – Details anzeigen',
      'about.title': 'Über uns', 
      'cart.title': 'WARENKORB', 'cart.empty': 'Ihr Warenkorb ist leer.', 'cart.total': 'GESAMT',
      'cart.checkout': 'Zur Kasse', 
      'login.title': 'ANMELDEN', 

      

      'account.title': 'MEIN KONTO', 

      'account.since': 'Aktiv seit', 'account.billing': 'Abrechnung',
      'account.billing.monthly': 'Monatlich', 'account.billing.yearly': 'Jährlich',
      'account.logout': 'Abmelden', 

      

      

      

      

      'bkm.confirm.greeting': 'Vielen Dank, {name}.',
      'bkm.confirm.line2': 'Wir bestätigen Ihre Reservierung innerhalb von 24 Stunden per E-Mail.',
      'bkm.confirm.line3': 'Wir freuen uns auf Ihren Besuch.',

      

      

      

      

      

      

      

      

      

      

      'evdetail.label': 'EVENT DOSSIER', 

      'evdetail.what': 'WAS SIE ERWARTET', 'evdetail.schedule': 'ABLAUF DES ABENDS',
      'evdetail.pairing': 'EMPFOHLENE BEGLEITUNG',
      'evdetail.hint': 'Die Teilnahme ist Gästen mit aktiver Dunkelblatt Mitgliedschaft vorbehalten.',
      'evdetail.member.notice': 'Dieses Event ist ausschließlich für aktive Dunkelblatt Members zugänglich.',
      'evdetail.datum': 'DATUM', 'evdetail.uhrzeit': 'UHRZEIT', 'evdetail.ort': 'ORT', 'evdetail.format': 'FORMAT', 'evdetail.zugang': 'ZUGANG',
      'contact.title': 'KONTAKT & ANFAHRT', 

      

      'widerruf.title': 'VERTRAG WIDERRUFEN', 

      
      'widerruf.submit': 'Widerruf bestätigen', 
      'widerruf.confirm.title': 'Widerruf erfasst',

      'widerruf.c.shop': 'Shop-Bestellung (Zigarren / Spirituosen / Zubehör)', 'widerruf.c.mem': 'Dunkelblatt Mitgliedschaft',
      'widerruf.c.booking': 'Lounge-Reservierung / Raummiete', 'widerruf.c.event': 'Veranstaltungsbuchung', 'widerruf.c.other': 'Sonstiges',

      'kuend.title': 'MITGLIEDSCHAFT KÜNDIGEN', 

      
      'kuend.submit': 'Kündigung bestätigen', 
      'kuend.confirm.title': 'Kündigung erfasst',

      

      'js.reserve': 'Jetzt reservieren', 'js.view.mem': 'Mitgliedschaft ansehen',
      'js.request': 'Teilnahme anfragen', 'js.event.ended': 'Event beendet',
      'js.member.lbl': 'Member', 'js.account.lbl': 'Konto', 'js.login.lbl': 'Anmelden',
      'js.login.btn': 'Anmelden', 'js.register.btn': 'Konto erstellen',
      'js.room.reserve': 'Reservierung anfragen', 'js.cart.empty': 'Ihr Warenkorb ist leer.',
      'js.cart.per': '/ Stück', 'js.cart.total': 'GESAMT', 

      

      'err.email.enter': 'Bitte geben Sie Ihre E-Mail ein.',
      'err.pass.enter': 'Bitte geben Sie Ihr Passwort ein.',
      'err.login.invalid': 'E-Mail oder Passwort ungültig. Bitte überprüfen Sie Ihre Eingaben oder nutzen Sie einen Beispielzugang.',
      'err.name.enter': 'Bitte geben Sie Ihren Namen ein.',
      'err.email.valid': 'Bitte geben Sie eine gültige E-Mail ein.',
      'err.pass.short': 'Passwort muss mindestens 6 Zeichen haben.',
      'err.terms': 'Bitte stimmen Sie den Nutzungsbedingungen zu.',
      'err.name.req': 'Name erforderlich.', 'err.email.req': 'Gültige E-Mail erforderlich.',
      'err.confirm.req': 'Bitte bestätigen Sie.', 'err.contract.req': 'Bitte wählen Sie einen Vertragstyp.',
      'err.date.req': 'Datum erforderlich.', 
      'err.age.confirm': 'Bitte bestätigen Sie Ihr Alter.',
      'prod.info': 'Produktinformation', 'prod.back': '← Zurück',
      'prod.origin': 'Herkunft', 'prod.strength': 'Stärke', 'prod.format': 'Format',
      'prod.length': 'Länge', 'prod.ring': 'Ringmaß', 'prod.aging': 'Reifung',
      'prod.wrapper': 'Deckblatt', 'prod.special': 'Besonderheit', 'prod.pairing': 'Empfohlene Begleitung',
      'prod.material': 'Material', 'prod.blade': 'Klinge', 'prod.ring.max': 'Ring bis',
      'prod.flame': 'Flammen', 'prod.fuel': 'Kraftstoff', 'prod.ignition': 'Zündung',
      'prod.volume': 'Fassungsvermögen', 'prod.option': 'Option', 'prod.care': 'Pflege',
      'prod.contents': 'Inhalt', 'prod.packaging': 'Verpackung', 'prod.value': 'Einzelwert', 'prod.occasion': 'Anlass',
      'aria.lang': 'Auf Englisch wechseln', 'aria.close': 'Dialog schließen',
      'aria.cart': 'Warenkorb öffnen', 'aria.cart.count': 'Warenkorb öffnen ({n} Artikel)',
      'aria.menu.open': 'Menü öffnen', 'aria.menu.close': 'Menü schließen', 
      'aria.product.zoom': 'Produktbild vergrößert',
      'rdv.gallery.meta': 'Galerie · Bild anklicken zum Vergrößern',
      'js.booking.live': 'Anfrage gesendet. Vielen Dank, {name}.',
      'js.booking.member.note': 'Mitgliedschaft erkannt, Anfrage für exklusiven Raum „{room}" möglich.',
      'js.contact.confirm': 'Vielen Dank! Sie erhalten in Kürze eine Bestätigung.',
      'js.order.announce': 'Bestellung im Demo-Modus erfasst. Vielen Dank.',
      'js.mem.req.sent': 'Ihre Mitgliedschaftsanfrage wurde gesendet.',
      'js.account.status.member': 'Dunkelblatt Mitgliedschaft',
      'js.event.req.sent': 'Event-Anfrage gesendet.',
      'js.event.req.sr': 'Ihre Event-Anfrage wurde gesendet.',
      'modal.close.aria': 'Dialog schließen', 'modal.close.btn': 'Schließen', 'modal.cancel': 'Abbrechen', 'modal.back': 'Zurück',
      'form.email.label': 'E-MAIL', 'form.email.ph': 'ihre@email.de',
      'form.pass.label': 'PASSWORT', 'form.pass.hint': '(mind. 6 Zeichen)',
      'form.name.label': 'IHR NAME', 'form.name.ph': 'Max Mustermann', 'form.name.short': 'NAME',
      'form.terms.check': 'Ich stimme den Nutzungsbedingungen zu und möchte ein kostenloses Konto erstellen.',
      'form.privacy.check': 'Meine Angaben sind korrekt. Ich stimme der Verarbeitung meiner Daten gemäß der Datenschutzerklärung zu.',
      'form.age.check': 'Ich bestätige, mindestens 18 Jahre alt zu sein.',
      'form.age.note': 'Tabak- und Spirituosenprodukte werden ausschließlich an Personen ab 18 Jahren abgegeben.',
      'form.legal.check': 'Meine Angaben sind korrekt. Ich habe die <a href="#" data-open-modal="legal-modal" data-legal="agb" style="color:var(--gold-solid)"><abbr lang="de" title="Allgemeine Geschäftsbedingungen">AGB</abbr></a>, die <a href="#" data-open-modal="legal-modal" data-legal="datenschutz" style="color:var(--gold-solid)">Datenschutzerklärung</a> und die <a href="#" data-open-modal="legal-modal" data-legal="widerruf" style="color:var(--gold-solid)">Widerrufsbelehrung</a> gelesen und stimme zu.',
      'form.optional': '(optional)', 'form.please.choose': '— Bitte wählen —',
      'login.demo.label': 'BEISPIELZUGÄNGE', 'login.demo.mem': 'Mitgliedschaft testen',
      'account.free.text': 'Kein aktiver Mitgliedschafts-Status. Upgraden Sie auf die Dunkelblatt Mitgliedschaft, um exklusive Räume und Vorteile zu erhalten.',
      'account.amount': 'BETRAG',
      'account.ben1': 'Bevorzugte Reservierungen aktiv', 'account.ben2': 'The Humidor Room & The Cave zugänglich',
      'account.ben3': 'Kostenlose Tastings', 'account.ben4': 'Exklusive Members-Events',
      'gate.title': 'EXKLUSIVER RAUM', 'gate.required': 'Mitgliedschaft erforderlich',
      'gate.text': 'Dieser Bereich ist Gästen mit aktiver Dunkelblatt Mitgliedschaft vorbehalten.',
      'checkout.billing.chosen': 'AUSGEWÄHLTE ZAHLWEISE', 'checkout.monthly': 'monatlich',
      'checkout.billing.choose': 'ZAHLWEISE WÄHLEN',
      'checkout.option.monthly': 'Monatlich, 129 € / Monat', 'checkout.option.yearly': 'Jährlich, 1.390 € / Jahr',
      'checkout.option.yearly.save': '(158 € sparen)',
      'checkout.payment.label': 'ZAHLUNGSART', 'checkout.payment.invoice': 'Rechnung', 'checkout.payment.cash': 'Bar / vor Ort klären',
      'checkout.mem.confirm.title': 'Mitgliedschaft aktiviert',
      'checkout.mem.confirm.text': 'Willkommen als Dunkelblatt Member.<br>Ihr Konto wurde aktualisiert. Exklusive Räume und alle Vorteile stehen jetzt zur Verfügung.',
      'checkout.shop.title': 'BESTELLUNG AUFGEBEN', 'checkout.shop.total.label': 'BESTELLSUMME',
      'checkout.shop.address.label': 'LIEFERADRESSE',
      'checkout.shop.street.ph': 'Straße und Hausnummer', 'checkout.shop.plz.ph': 'PLZ', 'checkout.shop.city.ph': 'Stadt',
      'checkout.shop.confirm.title': 'Vielen Dank für Ihre Bestellung',
      'checkout.shop.confirm.text': 'Wir bestätigen Ihnen den Eingang in Kürze per E-Mail.',
      'checkout.shop.submit': 'Zahlungspflichtig bestellen',
      'event.req.title': 'EVENT ANFRAGEN', 'event.req.persons.label': 'PERSONEN',
      'event.req.p1': '1 Person', 'event.req.p2': '2 Personen', 'event.req.p3': '3–4 Personen',
      'event.req.p4': '5–6 Personen', 'event.req.p5': 'Mehr als 6 Personen',
      'event.req.notes.label': 'ANMERKUNGEN', 'event.req.notes.ph': 'Besondere Wünsche, Fragen...',
      'event.req.confirm.title': 'Anfrage gesendet',
      'event.req.confirm.text': 'Vielen Dank für Ihre Anfrage.<br>Wir melden uns innerhalb von 24 Stunden bei Ihnen.',
      'event.req.submit': 'Anfrage senden',
      'rdv.back': '← Zurück zur Übersicht',
      'rdv.stat.cap': 'Kapazität', 'rdv.stat.area': 'Fläche', 'rdv.stat.char': 'Charakter', 'rdv.stat.access': 'Zugang',
      'rdv.amenities.label': 'Ausstattung', 'rdv.member.gate': 'Dieser Raum ist Mitgliedern vorbehalten.',
      'rdv.advise.btn': 'Beratung', 'rdv.atmo.label': 'Atmosphäre', 'rdv.suit.label': 'Geeignet für', 'rdv.special.label': 'Besonderheiten',
      'booking.cmp.title': 'Welcher Raum passt zu welchem Anlass?',
      'booking.cmp.th.room': 'Raum', 'booking.cmp.th.access': 'Zugang', 'booking.cmp.th.cap': 'Kapazität',
      'booking.cmp.th.char': 'Charakter', 'booking.cmp.th.suit': 'Geeignet für', 'booking.cmp.open': 'Frei anfragbar',
      'booking.cmp.salon.cap': 'bis 12 Personen', 'booking.cmp.salon.char': 'Kamin, Barregal, große Sitzrunde', 'booking.cmp.salon.suit': 'Größere Runden, Tastings, kleine Feiern',
      'booking.cmp.bib.cap': 'bis 6 Personen', 'booking.cmp.bib.char': 'Bücherwand, Holzvertäfelung', 'booking.cmp.bib.suit': 'Vertrauliche Gespräche, kleine Gruppen',
      'booking.cmp.hum.cap': 'bis 4 Personen', 'booking.cmp.hum.char': 'Glaswände, Zigarrenregale', 'booking.cmp.hum.suit': 'Beratung, Auswahl, kleine Verkostung',
      'booking.cmp.cave.cap': 'bis 20 Personen', 'booking.cmp.cave.char': 'Backsteingewölbe, Private Bar', 'booking.cmp.cave.suit': 'Dinner, eigene Tastings, besondere Anlässe',
      'booking.flow.title': 'So läuft die Anfrage ab',
      'booking.flow.s1': 'Raum wählen', 'booking.flow.s2': 'Angaben ergänzen', 'booking.flow.s3': 'Anfrage senden', 'booking.flow.s4': 'Rückmeldung erhalten',
      'booking.flow.note': 'Bestätigung per E-Mail innerhalb von 24 Stunden. Kurzfristige Anfragen bitte direkt per Telefon.',
      'booking.cta.title': 'Nicht sicher, welcher Raum passt?',
      'booking.cta.text': 'Wir empfehlen den passenden Raum nach Anlass, Gruppengröße und gewünschter Atmosphäre.',
      'booking.cta.btn': 'Beratung anfragen',
      'booking.salon.aria': 'Details zu Der Salon anzeigen', 'booking.bib.aria': 'Details zu Die Bibliothek anzeigen',
      'booking.hum.aria': 'Details zu The Humidor Room anzeigen', 'booking.cave.aria': 'Details zu The Cave anzeigen',
      'booking.salon.cap': 'Gesellschaftsraum · Bis 12 Personen', 'booking.salon.desc': 'Kaminfeuer, Barregal und großzügige Sitzordnung schaffen den Rahmen für gesellige Abende, Tastings und Gespräche in größerer Runde.',
      'booking.salon.am1': 'Kaminbereich', 'booking.salon.am2': 'Große Sitzrunde', 'booking.salon.am3': 'Private Abende',
      'booking.bib.cap': 'Gesprächsraum · Bis 6 Personen', 'booking.bib.name': 'Die Bibliothek', 'booking.bib.desc': 'Holzvertäfelung, Bücherwand und gedämpftes Licht bilden einen ruhigen Rahmen für Gespräche, die ungestört bleiben sollen.',
      'booking.bib.am1': 'Bücherwand', 'booking.bib.am2': 'Kleiner Kreis', 'booking.bib.am3': 'Vertrauliche Gespräche',
      'booking.hum.cap': 'Zigarrenraum · Bis 4 Personen', 'booking.hum.name': 'The Humidor Room', 'booking.hum.desc': 'Glaswände und raumhohe Zigarrenregale schaffen einen konzentrierten Rahmen für Beratung und Auswahl direkt an der Kollektion.',
      'booking.hum.am1': 'Zigarrenregale', 'booking.hum.am2': 'Auswahlberatung', 'booking.hum.am3': 'Kleine Verkostung',
      'booking.cave.cap': 'Gewölbelounge · Bis 20 Personen', 'booking.cave.name': 'The Cave', 'booking.cave.desc': 'Backsteingewölbe, private Bar und großzügige Sitzordnung bilden eine abgeschirmte Clubatmosphäre für private Anlässe im größeren Kreis.',
      'booking.cave.am1': 'Backsteingewölbe', 'booking.cave.am2': 'Private Bar', 'booking.cave.am3': 'Eigene Tastings',
      'booking.salon.name': 'Der Salon',
      'shop.subtitle': 'Zigarren, Geschenksets und Zubehör für den Genuss außerhalb der Lounge.',
      'shop.age': 'Verkauf und Abgabe nur an Personen ab 18 Jahren.',
      'shop.tab.gifts': 'Geschenksets',
      'shop.filter.origin': 'HERKUNFT', 'shop.filter.strength': 'STÄRKE', 'shop.filter.price': 'PREIS', 'shop.filter.exp': 'ERFAHRUNG',
      'shop.chip.mittel': 'Mittelkräftig', 'shop.chip.kraeftig': 'Kräftig',
      'shop.chip.unter30': 'Unter 30 €', 'shop.chip.unter50': '30 – 50 €', 'shop.chip.premium': 'Über 50 €',
      'shop.chip.anfaenger': 'Anfänger', 'shop.chip.fortgeschritten': 'Fortgeschritten', 'shop.chip.kenner': 'Aficionado',
      'shop.add.cart': 'In den Warenkorb',
      'mem.activate.btn': 'Mitgliedschaft aktivieren',
      'mem.mat.title': 'Was ist in welchem Zugang enthalten?',
      'mem.mat.th.func': 'Funktion', 'mem.mat.th.guest': 'Gast', 'mem.mat.th.free': 'Kostenloses Konto',
      'mem.mat.f1': 'Shop & Bestellung', 'mem.mat.f2': 'Der Salon & Die Bibliothek reservierbar',
      'mem.mat.f3': 'Reservierungsfelder vorausgefüllt', 'mem.mat.f4': 'The Humidor Room & The Cave',
      'mem.mat.f5': 'Exklusive Events & Tastings', 'mem.mat.f6': 'Bevorzugte Reservierungen',
      'mem.mat.f8': 'Diskreter persönlicher Kontakt',
      'mem.mat.yes': 'Ja', 'mem.mat.no': 'Nein',
      'mem.free.label': 'KOSTENLOSES KONTO', 'mem.free.period': '/ dauerhaft',
      'mem.free.b1': 'Shop & Online-Bestellung', 'mem.free.b2': 'Der Salon & Die Bibliothek reservieren',
      'mem.free.b3': 'Formularfelder automatisch vorausgefüllt',
      'mem.free.b4': 'Kein Zugang zu The Humidor Room / The Cave', 'mem.free.b5': 'Kein Zugang zu exklusiven Events',
      'mem.free.cta': 'Kostenloses Konto testen', 'mem.free.create': 'Kostenloses Konto erstellen',
      'mem.paid.label': 'DUNKELBLATT MITGLIEDSCHAFT', 'mem.paid.period': '/ Monat',
      'mem.paid.b1': 'Alles aus dem kostenlosen Konto', 'mem.paid.b2': 'VIP-Räume & exklusive Event-Einladungen',
      'mem.paid.b3': 'Bevorzugte Reservierung, kostenlose Tastings & persönlicher Service', 'mem.paid.b4': 'Persönliche Pairing-Empfehlungen', 'mem.paid.b5': 'Diskreter persönlicher Kontakt',
      'mem.benefits.title': 'Was die Mitgliedschaft ausmacht',
      'mem.flow.title': 'So werden Sie Mitglied', 'mem.flow.s1': 'Angaben', 'mem.flow.s2': 'Zahlweise wählen', 'mem.flow.s3': 'Bestätigen', 'mem.flow.s4': 'Sofort Zugang',
      'mem.flow.note': 'Monatlich oder jährlich, jederzeit kündbar. Alle Räume und Events stehen ab sofort offen.',
      'mem.closing.title': 'Bevor Sie sich entscheiden', 'mem.closing.text': 'Wir, Ihre Gastgeber, nehmen uns gerne Zeit für Ihre Fragen. Diskret, hochwertig und persönlich, so wie ein Abend bei Dunkelblatt.', 'mem.closing.cta': 'Persönlich sprechen',
      'mem.ben.rooms.title': 'The Humidor Room & The Cave', 'mem.ben.rooms.desc': 'Exklusiver Zugang zu den beiden <abbr lang="en" title="Very Important Person">VIP</abbr>-Räumen der Lounge, Mitgliedern vorbehalten.',
      'mem.ben.events.title': 'Exklusive Event-Einladungen', 'mem.ben.events.desc': 'Persönliche Einladungen zu Gentleman Nights und exklusiven Eventabenden.',
      'mem.ben.prio.title': 'Bevorzugte Reservierung', 'mem.ben.prio.desc': 'Priorität bei allen Reservierungen. Kein Warten, kein Engpass an beliebten Terminen.',
      'mem.ben.pairing.title': 'Tastings ohne Aufpreis', 'mem.ben.pairing.desc': 'Ausgewählte Tastings sind für Mitglieder kostenfrei zugänglich.',
      'mem.ben.contact.title': 'Exklusiver Service', 'mem.ben.contact.desc': 'Persönliche Betreuung und Empfehlungen des Hauses, direkt und diskret.',
      'mem.ben.circle.title': 'Der Kreis', 'mem.ben.circle.desc': 'Meet & Greet Abende und Zusammenkünfte im kleinen, ausgewählten Rahmen.',
      'news.subtitle': 'Kuratierte Tastings, ausgewählte Neuigkeiten und ruhige Abende aus der Dunkelblatt Welt.',
      'news.mem.note': 'Die Teilnahme an Events ist Gästen mit aktiver Dunkelblatt Mitgliedschaft vorbehalten.',
      'news.nl.title': 'Neuigkeiten per Newsletter',
      'news.nl.subtitle': 'Erhalten Sie Hinweise zu neuen Tastings, ausgewählten Abenden und besonderen Terminen direkt per E-Mail.',
      'news.nl.email.label': 'E-Mail-Adresse', 'news.nl.placeholder': 'Ihre E-Mail-Adresse', 'news.nl.btn': 'Newsletter abonnieren',
      'about.hosts.label': 'IHRE GASTGEBER',
      'about.moritz.role': 'Mitgründer & Geschäftsführer', 'about.moritz.bio': 'Leidenschaftlicher Zigarrenliebhaber und Visionär hinter der Dunkelblatt Lounge. Moritz vereint klassische Gastgeberkultur mit einem Gespür für außergewöhnliche Qualität.',
      'about.duhan.role': 'Mitgründer & Kreativdirektor', 'about.duhan.bio': 'Duhan ist verantwortlich für das unverwechselbare Ambiente und die Markenidentität von Dunkelblatt, ein Ort, der Ästhetik und Genuss auf höchstem Niveau verbindet.',
      'about.oliver.role': 'Mitgründer & Betriebsleiter', 'about.oliver.bio': 'Oliver sorgt dafür, dass jeder Besuch in der Dunkelblatt Lounge ein unvergessliches Erlebnis wird, vom ersten Empfang bis zur letzten Zigarre des Abends.',
      'about.lead': 'Dunkelblatt ist mehr als nur eine Lounge.<br>Es ist ein Ort für Menschen, die Wert auf Atmosphäre, Qualität und besondere Momente legen.',
      'about.body1': 'Entstanden aus der Leidenschaft für Zigarren, edlen Whisky und stilvolle Abende verbindet Dunkelblatt klassische Gentleman-Kultur mit modernem Design und exklusivem Ambiente. Zwischen dunklem Holz, warmem Licht und ausgewählten Spirituosen entsteht ein Rückzugsort fern vom Alltag, ruhig, elegant und bewusst entschleunigt.',
      'about.body2': 'Hinter Dunkelblatt stehen drei Gründer mit einer gemeinsamen Vision: einen Ort zu schaffen, an dem Genuss, Ästhetik und Gemeinschaft aufeinandertreffen. Jeder Bereich der Lounge wurde mit Liebe zum Detail gestaltet, von der Auswahl der Zigarren bis hin zur Atmosphäre unserer Räume.',
      'about.body3': 'Ob entspannter Abend mit Freunden, private Lounge-Erlebnisse oder besondere Events, Dunkelblatt steht für Stil, Charakter und echte Gastfreundschaft.',
      'cart.clear': 'Warenkorb leeren',
      'contact.address.label': 'ADRESSE', 'contact.address.text': 'Dunkelblatt Cigars & Spirits<br>Tiefenbronner Straße 65<br>75175 Pforzheim<br>Deutschland',
      'contact.hours.label': 'ÖFFNUNGSZEITEN', 'contact.hours.text': 'Di – Do: 17:00 – 23:00<br>Fr – Sa: 16:00 – 01:00<br>So: 15:00 – 22:00<br>Mo: Geschlossen',
      'contact.contact.label': 'KONTAKT',
      'widerruf.ordernr': 'BESTELL- / VERTRAGSNUMMER', 'widerruf.contract.label': 'BETROFFENER VERTRAG',
      'widerruf.notes.ph': 'Weitere Hinweise zu Ihrem Widerruf...',
      'widerruf.confirm.text': 'Ihr Widerruf wurde erfasst.<br>Wir bestätigen Ihnen den Eingang in Kürze per E-Mail.',
      'kuend.membernr': 'MITGLIEDSNUMMER', 'kuend.reason.label': 'KÜNDIGUNGSGRUND',
      'kuend.reason.ph': 'Teilen Sie uns optional mit, warum Sie kündigen möchten...',
      'kuend.confirm.text': 'Die Kündigung wurde erfasst.<br>Wir bestätigen Ihnen den Eingang in Kürze per E-Mail.',
      'bkm.title': 'RAUM RESERVIEREN', 'bkm.room.choose': 'RAUM WÄHLEN',
      'bkm.salon.cap': 'bis 12 Personen', 'bkm.bib.cap': 'bis 6 Personen', 'bkm.hum.cap': 'bis 4 Personen', 'bkm.cave.cap': 'bis 20 Personen',
      'bkm.date.label': 'DATUM', 'bkm.time.label': 'UHRZEIT',
      'bkm.email.label': 'E-MAIL FÜR BESTÄTIGUNG',
      'bkm.notes.ph': 'Besondere Wünsche, Anlässe, gewünschte Zigarren...',
      'bkm.p1': '1 Person', 'bkm.p2': '2 Personen', 'bkm.p3': '3 Personen', 'bkm.p4': '4 Personen',
      'bkm.p5': '5 Personen', 'bkm.p6': '6 Personen', 'bkm.p8': '8 Personen', 'bkm.p10': '10 Personen', 'bkm.p12': '12 Personen',
      'bkm.submit': 'Reservierung anfragen',
      // Produktbeschreibungen (Vorderseite)
      'prod.desc.cohiba': 'Das seltene Medio Tiempo Blatt, nur beim obersten Wuchs weniger Tabakpflanzen gebildet, verleiht der Behike ihre dichte Cremigkeit. Mindestens fünf Jahre Reifung, streng limitierte Produktion.',
      'prod.desc.davidoff': 'Ecuador-Connecticut-Deckblatt, über zehn Jahre gereift. Seidiger Rauch mit außergewöhnlicher Konsistenz, eine der aufwendigsten Zigarren der Davidoff-Linie.',
      'prod.desc.montecristo': 'Kubanischer Colorado-Maduro-Wrapper, mindestens drei Jahre gereift. Klassische Torpedo-Form für konzentrierten Rauchfluss und ein charakteristisches, erdiges Aromaprofil.',
      'prod.desc.opusx': 'Erster Premium-Dominikaner mit eigenem Rosado-Deckblatt, sonnengereift auf der Chateau de la Fuente-Plantage. Kräftig, komplex und bis heute eine der begehrtesten Zigarren der Welt.',
      'prod.desc.house': 'Exklusiv für Dunkelblatt entwickelt aus kubanischen und karibischen Tabaken. Mild, ausgewogen und aromatisch, der ideale Einstieg in die Welt handgefertigter Premiumzigarren.',
      'prod.desc.romeo': 'Seit 1875 eine Ikone der kubanischen Zigarrenkultur. Gleichmäßiger Abbrand, ausgewogenes Rauchverhalten und die typische Cremigkeit, die den Romeo-y-Julieta-Charakter seit Generationen definiert.',
      'prod.desc.guillotine': 'Präzisionsschnitt aus rostfreiem Stahl. Graviert mit dem Dunkelblatt-Emblem.',
      'prod.desc.lighter': 'Doppelte Torchflamme für gleichmäßiges Antoasten. Nachfüllbar.',
      'prod.desc.flask': 'Edelstahl, 180ml. Mit Dunkelblatt-Gravur. Füllung nach Wahl möglich.',
      'prod.desc.stones': '6 handpolierte Specksteine im Samtbeutel. Kühlt ohne zu verwässern.',
      'prod.desc.connoisseur': '2 Cohiba Behike, Guillotine, Torchflammen-Feuerzeug, Gravierter Flachmann, in edler Holzbox.',
      'prod.desc.starter': '3 Dunkelblatt House Blends, Guillotine, Whiskeystein-Set, perfekt zum Entdecken.',
      'prod.desc.whiskyduo': 'Montecristo No. 2, Graviertes Whisky-Glas und Speckstein-Set im Samtköfferchen.',
      // Produkt-Tags
      'tag.darkchoc': 'Dunkle Schokolade', 'tag.coffee': 'Kaffee', 'tag.leather': 'Leder',
      'tag.creamy': 'Cremig', 'tag.vanilla': 'Vanille', 'tag.roast.nuts': 'Geröstete Nüsse',
      'tag.hazel': 'Haselnuss', 'tag.dark.cocoa': 'Dunkler Kakao',
      'tag.pepper': 'Pfeffer', 'tag.cocoa': 'Kakao', 'tag.espresso': 'Espresso',
      'tag.mild': 'Mild', 'tag.roast.almond': 'Geröstete Mandeln', 'tag.woodleather': 'Holz & Leder',
      // Spec-Werte, Zigarren
      'sv.cuba': 'Kuba', 'sv.domrep': 'Dom. Republik', 'sv.cuba.carib': 'Kuba & Karibik',
      'sv.str.full.med': 'Kräftig – Mittel', 'sv.str.mild.med': 'Mild – Mittel',
      'sv.str.medium': 'Mittel', 'sv.str.full': 'Stark', 'sv.str.mild': 'Mild',
      'sv.age.5': 'Min. 5 Jahre', 'sv.age.10': 'Min. 10 Jahre', 'sv.age.3': 'Min. 3 Jahre',
      'sv.excl': 'Exklusiv bei Dunkelblatt', 'sv.timeless': 'Zeitloser Klassiker',
      // Spec-Werte, Zubehör
      'sv.stainless': 'Rostfreier Stahl', 'sv.doublblade': 'Doppelklingen-System',
      'sv.ring60': 'Ringmaß 60', 'sv.dbengrave': 'Dunkelblatt-Gravur',
      'sv.torch2': '2 Torchflammen', 'sv.butane': 'Butan (nachfüllbar)',
      'sv.piezo': 'Piezo-Zündung', 'sv.adjflame': 'Einstellbare Flammenhöhe',
      'sv.steel.brushed': 'Edelstahl (gebürstet)', 'sv.persengrave': 'Persönliche Gravur möglich',
      'sv.stones6': '6 Specksteine', 'sv.vuolite': 'Vuolite-Speckstein',
      'sv.velvetbag': 'Samtbeutel', 'sv.dishwasher': 'Spülmaschinenfest',
      // Spec-Werte, Geschenksets
      'sv.connoisseur.items': '2× Cohiba Behike 52 · Guillotine · Feuerzeug · Flachmann',
      'sv.woodbox': 'Edle Holzbox mit Samteinlage', 'sv.264save': '264 € (15 % Ersparnis)',
      'sv.occas.birthday': 'Geburtstag · Jubiläum · Besonderer Anlass',
      'sv.starter.items': '3× House Blend · Guillotine · Specksteine',
      'sv.classicbox': 'Klassische Geschenkbox', 'sv.160save': '160 € (15 % Ersparnis)',
      'sv.occas.beginner': 'Einstieg · Geschenk · Einführung',
      'sv.duo.items': 'Montecristo No. 2 · Whisky-Glas · 6 Specksteine',
      'sv.velvetcase': 'Samtköfferchen', 'sv.107save': '107 € (15 % Ersparnis)',
      'sv.occas.whisky': 'Whisky-Liebhaber · Genuss-Duo · Besonderer Anlass',
      // Produktinfo-Rückseite Texte
      'back.cohiba.intro': 'Die Cohiba Behike 52 gilt weltweit als eine der exklusivsten und begehrtesten Zigarren überhaupt. Gefertigt in Kuba aus streng selektierten Tabaken der besten Plantagen, vereint sie außergewöhnliche Handwerkskunst mit einer unverwechselbaren Aromentiefe.',
      'back.cohiba.body1': 'Ihr charakteristisches Medio Tiempo Deckblatt verleiht der Behike-Serie ihre intensive, cremige und gleichzeitig komplexe Persönlichkeit. Durch die lange Reifung von mindestens fünf Jahren entwickelt die Zigarre ein außergewöhnlich weiches Rauchverhalten mit perfekt ausbalancierten Aromen.',
      'back.cohiba.body2': 'Beim Anzünden entfalten sich warme Noten von dunkler Schokolade, geröstetem Kaffee und feinem Leder. Im weiteren Verlauf entwickeln sich Nuancen von Erde, Zedernholz und Kakao, begleitet von einem cremigen Rauch und einem langen, harmonischen Finish.',
      'back.cohiba.pairing': 'Besonders harmonisch mit gereiftem Whisky, dunklem Rum oder einem kräftigen Espresso.',
      'back.davidoff.intro': 'Die Davidoff Royal Release zählt zu den edelsten und aufwendigsten Zigarren der Welt. Jede einzelne Zigarre wird ausschließlich von den erfahrensten Rollerinnen und Rollern der Davidoff Manufaktur gefertigt und durchläuft strengste Qualitätskontrollen.',
      'back.davidoff.body1': 'Das seltene Ecuador Connecticut Deckblatt verleiht der Royal Release ihre elegante, seidige Charakteristik. Mit einer Reifezeit von mindestens zehn Jahren entwickelt die Zigarre eine bemerkenswerte Tiefe und Raffinesse.',
      'back.davidoff.body2': 'Bereits die ersten Züge offenbaren feine Noten von cremiger Vanille, hellem Holz und gerösteten Nüssen. Im weiteren Verlauf entfalten sich Nuancen von Sahnekaramell, weißem Pfeffer und dezent süßlichen Röstaromen.',
      'back.davidoff.pairing': 'Ideal mit mildem Single Malt Whisky, gereiftem Cognac, hellem Rum oder einem cremigen Cappuccino.',
      'back.montecristo.intro': 'Die Montecristo No. 2 ist eine Ikone der kubanischen Zigarrenwelt und gilt bis heute als die wohl bekannteste Torpedo-Zigarre überhaupt. Seit Jahrzehnten steht sie für klassischen Havanna-Genuss, außergewöhnliche Balance und unverwechselbare Eleganz.',
      'back.montecristo.body1': 'Gefertigt aus sorgfältig ausgewählten kubanischen Tabaken und mindestens drei Jahre gereift, entwickelt die No. 2 ein intensives, aber harmonisches Aromenspiel. Ihr charakteristisches Torpedo-Format sorgt für einen konzentrierten Rauchfluss und eine besonders komplexe Entwicklung.',
      'back.montecristo.body2': 'Zu Beginn entfalten sich Noten von gerösteter Haselnuss, Erde und feinen Kräutern. Im weiteren Verlauf entwickeln sich Nuancen von Leder, Kaffee, Zedernholz und dunklem Kakao, begleitet von einer cremigen Rauchstruktur.',
      'back.montecristo.pairing': 'Perfekt zu gereiftem Rum, kräftigem Espresso oder einem ausgewogenen Single Malt Whisky.',
      'back.opusx.intro': 'Die Arturo Fuente OpusX gehört zu den legendärsten Premium-Zigarren der Welt. Mit ihr gelang es der Familie Fuente erstmals, vollwertige Premium-Deckblätter in der Dominikanischen Republik anzubauen, ein Meilenstein in der Geschichte handgefertigter Zigarren.',
      'back.opusx.body1': 'Das seltene Dominican Rosado Deckblatt wird sonnengereift und verleiht der Zigarre ihre intensive Würze und außergewöhnliche Tiefe. Jede OpusX wird mit höchster Präzision gefertigt und über Jahre sorgfältig gelagert.',
      'back.opusx.body2': 'Beim Anzünden entfalten sich kraftvolle Noten von schwarzem Pfeffer, dunklem Kakao und reifen Beeren. Im Verlauf entwickeln sich Nuancen von Leder, geröstetem Espresso, Erde und süßlichen Gewürzen.',
      'back.opusx.pairing': 'Ideal mit kräftigem Bourbon, gereiftem Rum, dunklem Espresso oder einem intensiven Islay Whisky.',
      'back.house.intro': 'Die Dunkelblatt House Blend wurde speziell für unsere Lounge entwickelt und verkörpert die Handschrift unseres Hauses: ruhig, ausgewogen und stilvoll. Sie richtet sich an Genießer, die einen sanften Einstieg in die Welt hochwertiger Zigarren suchen.',
      'back.house.body1': 'Sorgfältig ausgewählte Tabake aus Kuba und der Karibik verleihen der House Blend ihren angenehm milden Rauch. Durch die ausgewogene Komposition entsteht eine Zigarre, die Einsteiger wie erfahrene Aficionados begleitet.',
      'back.house.body2': 'Bereits die ersten Züge entfalten cremige und leicht süßliche Noten mit Holz, gerösteten Mandeln und einem Hauch Vanille. Im weiteren Verlauf ein weicher, ausgewogener Charakter mit dezenten Röstaromen.',
      'back.house.pairing': 'Ideal zu mildem Kaffee, Vanille Cappuccino, hellem Rum oder einem sanften Whisky.',
      'back.romeo.intro': 'Die Romeo y Julieta No. 1 zählt zu den traditionsreichsten Zigarren Kubas und steht seit Generationen für klassischen, ausgewogenen Havanna-Genuss, elegant, harmonisch und zeitlos.',
      'back.romeo.body1': 'Gefertigt aus sorgfältig ausgewählten kubanischen Tabaken entwickelt die No. 1 ein angenehm sanftes Rauchverhalten mit perfekter Balance zwischen Würze, Cremigkeit und feinen Holznoten. Ihr klassisches Robusto-Format sorgt für einen gleichmäßigen Abbrand.',
      'back.romeo.body2': 'Zu Beginn entfalten sich milde Aromen von Zedernholz, Leder und cremigen Röstaromen. Im weiteren Verlauf dezente Nuancen von gerösteten Nüssen, Erde und einer feinen natürlichen Süße.',
      'back.romeo.pairing': 'Perfekt zu mildem Rum, Espresso, Cognac oder einem ausgewogenen Single Malt Whisky.',
      'back.guillotine.intro': 'Präzisionswerkzeug aus rostfreiem Stahl, entwickelt für den täglichen Einsatz an der Lounge und für den anspruchsvollen Genießer zu Hause.',
      'back.guillotine.body1': 'Die doppelte Klinge aus gehärtetem Stahl sorgt für einen sauberen, druckfreien Schnitt ohne Ausreißen des Deckblatts. Das matte Finish und die eingravierte Dunkelblatt-Signatur verleihen ihr eine zurückhaltende Eleganz, die zum Charakter des Hauses passt.',
      'back.guillotine.body2': 'Geeignet für alle gängigen Formate bis Ringmaß 60. Wartungsfrei und langlebig durch rostfreie Stahl-Konstruktion.',
      'back.guillotine.pairing': 'Ideal zur Cohiba Behike 52, Montecristo No. 2 und allen Formaten bis Ringmaß 60.',
      'back.h3.lighter': 'Torchflammen-Feuerzeug',
      'back.lighter.intro': 'Doppelte Torchflamme für gleichmäßiges, windbeständiges Antoasten, das richtige Werkzeug für einen perfekten Start jeder Zigarre.',
      'back.lighter.body1': 'Die zwei parallelen Butan-Flammen erzeugen eine konzentrierte, windresistente Hitze, die das Deckblatt gleichmäßig toastet ohne Verbrennungsrückstände. Die einstellbare Flammenhöhe erlaubt präzise Kontrolle für jedes Format.',
      'back.lighter.body2': 'Nachfüllbar mit handelsüblichem Butan und mit robusten Piezo-Zündung. Kompaktes Format, das in jede Jackentasche passt.',
      'back.lighter.pairing': 'Optimal für alle Zigarrenformate. Doppelflamme besonders geeignet für Toro- und Robusto-Formate.',
      'back.h3.flask': 'Gravierter Flachmann',
      'back.flask.intro': 'Edelstahl-Flachmann mit Dunkelblatt-Signatur, für ausgesuchte Spirits im Format für unterwegs.',
      'back.flask.body1': 'Der Flachmann aus gebürstetem Edelstahl mit 180 ml Fassungsvermögen ist geschmacksneutral, langlebig und mit dem Dunkelblatt-Emblem auf der Vorderseite graviert. Die dichte Verschlusskappe verhindert auslaufen zuverlässig.',
      'back.flask.body2': 'Auf Wunsch ist eine zusätzliche persönliche Gravur auf der Rückseite möglich, ideal als Geschenk für besondere Anlässe. Befüllung mit Spirit nach Wahl auf Anfrage erhältlich.',
      'back.flask.pairing': 'Besonders empfohlen für gereiften Whisky, Rum oder Cognac, die klassischen Begleiter der Zigarre.',
      'back.h3.stones': 'Speckstein Whiskey Set',
      'back.stones.intro': 'Sechs handpolierte Specksteine im Samtbeutel, kühlen den Whisky auf Genusstemperatur, ohne ein Tropfen Wasser hinzuzufügen.',
      'back.stones.body1': 'Natürliche Specksteine aus Vuolite absorbieren Kälte und geben sie gleichmäßig ab, ohne das Aromaprofil des Whiskys zu verändern oder zu verwässern. Das Ergebnis ist ein gleichmäßig gekühltes Glas von Anfang bis Ende.',
      'back.stones.body2': 'Einfach 3 bis 4 Stunden ins Tiefkühlfach legen, dann direkt ins Glas geben. Spülmaschinenfest und dauerhaft verwendbar. Die Steine werden im eleganten Samtbeutel geliefert.',
      'back.stones.pairing': 'Ideal zu Single Malt Whisky, Bourbon oder Cognac, überall dort, wo Kühlung ohne Verdünnung gefragt ist.',
      'back.h3.connoisseur': 'Connoisseur Geschenkbox',
      'back.connoisseur.intro': 'Die exklusivste Geschenkbox des Hauses, zusammengestellt für Menschen, die das Besondere zu schätzen wissen.',
      'back.connoisseur.body1': 'Zwei Cohiba Behike 52, zu den begehrtesten Zigarren der Welt zählend, vereint mit der Dunkelblatt Guillotine, dem Torchflammen-Feuerzeug und dem gravierten Flachmann in einer edlen Holzbox mit Samteinlage.',
      'back.connoisseur.body2': 'Jede Box wird mit Sorgfalt zusammengestellt und verschlossen geliefert. Ein Statement-Geschenk für Geburtstage, Jubiläen und besondere Anlässe, vollständig ausgestattet, bereit zum Genuss.',
      'back.connoisseur.pairing': 'Die Cohiba Behike 52 harmoniert am besten mit gereiftem Whisky, dunklem Rum oder kräftigem Espresso.',
      'back.h3.starter': 'Einsteiger Zigarren-Set',
      'back.starter.intro': 'Der ideale Einstieg in die Welt hochwertiger Zigarren, sorgfältig zusammengestellt, damit vom ersten Abend an alles stimmt.',
      'back.starter.body1': 'Drei Dunkelblatt House Blends, die milde, ausgewogene Hauseigenkomposition, kombiniert mit der Guillotine für den sauberen Schnitt und dem Speckstein Whisky Set für die perfekte Begleitung. Kein Vorwissen erforderlich.',
      'back.starter.body2': 'Alles Wesentliche in einer stimmigen Box. Geeignet als Geschenk für neugierige Entdecker oder als Einstiegsset für den ersten eigenen Abend mit Zigarre und Spirits.',
      'back.starter.pairing': 'Die House Blend harmoniert ideal mit mildem Kaffee, hellem Rum oder einem sanften Single Malt Whisky.',
      'back.h3.whiskyduo': 'Whisky & Zigarre Duo',
      'back.whiskyduo.intro': 'Zwei Klassiker in Begleitung, die Montecristo No. 2 und ein handgraviertes Whisky-Glas im eleganten Samtköfferchen.',
      'back.whiskyduo.body1': 'Die Montecristo No. 2, eine der bekanntesten Torpedo-Zigarren der Welt, trifft auf ein schweres, handgraviertes Whisky-Tumbler-Glas und sechs Specksteine für die perfekte Kühlung ohne Verdünnung.',
      'back.whiskyduo.body2': 'Im klassischen Samtköfferchen präsentiert, bereit zum Verschenken, ohne einen weiteren Handgriff. Für Whisky-Liebhaber, die auch den Rauch zu schätzen wissen.',
      'back.whiskyduo.pairing': 'Die Montecristo No. 2 harmoniert besonders gut mit gereiftem Rum, kräftigem Espresso oder einem ausgewogenen Single Malt Whisky.',
      // Virtuelle Lounge, Mobile-Hinweis
      'vmn.label': 'NUR AM DESKTOP',
      'vmn.title': 'Virtuelle Lounge',
      'vmn.desc': 'Die virtuelle Lounge ist auf mobilen Geräten derzeit nicht verfügbar. Bitte verwenden Sie ein Desktop-Gerät, um das volle Erlebnis zu genießen.',
      'vmn.rec.label': 'EMPFOHLEN',
      'vmn.rec.value': 'Desktop · Tablet im Querformat',
      'vmn.btn.home': 'ZURÜCK ZUR STARTSEITE',
      'vmn.btn.share': 'LINK AN MICH SENDEN',
      // Shop, Produktkategorien (Vorderseite)
      'pcat.cohiba': 'KUBA · KRÄFTIG-MITTEL · PREMIUM', 'pcat.davidoff': 'DOM. REPUBLIK · MILD-MITTEL · ROBUSTO',
      'pcat.montecristo': 'KUBA · MITTEL · TORPEDO', 'pcat.opusx': 'DOM. REPUBLIK · STARK · PREMIUM',
      'pcat.house': 'KUBA · MILD · HAUSMISCHUNG', 'pcat.romeo': 'KUBA · MITTEL · ROBUSTO',
      'pcat.guillotine': 'ZUBEHÖR · SCHNITT', 'pcat.lighter': 'ZUBEHÖR · FEUER',
      'pcat.flask': 'ZUBEHÖR · FLASK', 'pcat.stones': 'ZUBEHÖR · SPIRITS',
      'pcat.connoisseur': 'GESCHENKSET · PREMIUM', 'pcat.starter': 'GESCHENKSET · EINSTEIGER', 'pcat.whiskyduo': 'GESCHENKSET · SPIRITS',
      // Shop, fehlende Produkt-Tags
      'tag.wood': 'Holz', 'tag.herbs': 'Kräuter', 'tag.earth': 'Erde',
      'tag.berries': 'Beeren', 'tag.sweet': 'Süßlich', 'tag.beginner': 'Anfänger',
      // Shop, Produktnamen (übersetzbar)
      'pname.lighter': 'Torchflammen-Feuerzeug', 'pname.flask': 'Gravierter Flachmann',
      'pname.stones': 'Speckstein Whiskey Set', 'pname.connoisseur': 'Connoisseur Geschenkbox',
      'pname.starter': 'Einsteiger Zigarren-Set', 'pname.whiskyduo': 'Whisky & Zigarre Duo',
      // Mitgliedschafts-Matrix Spalte
      'mem.col.mem': 'Mitgliedschaft',
      // Preise / Abrechnung
      'price.monthly': '129 € / Monat', 'price.yearly': '1.390 € / Jahr',
      'checkout.yearly': 'jährlich', 'checkout.mem.line': 'Dunkelblatt Mitgliedschaft',
      // Reservierungs-Modal Uhrzeiten & Personen
      'bkm.t18': '18:00 Uhr', 'bkm.t19': '19:00 Uhr', 'bkm.t20': '20:00 Uhr', 'bkm.t21': '21:00 Uhr',
      'bkm.p12plus': 'Mehr als 12 Personen',
      // A11y-Testmodus Widget
      'a11y.panel.title': 'TEST<br>MODUS',
      'a11y.btn.on': 'BILDER AN', 'a11y.btn.off': 'BILDER AUS',
      'a11y.btn.hint': 'Alt-Texte & Badges sichtbar machen',
      'a11y.tab.aria': 'Barrierefreiheit-Testmodus öffnen',
      'a11y.tab.txt': 'TEST MODUS',
      'a11y.badge.deco': '[Dekorativ – korrekt verborgen]',
      'a11y.badge.missing': '[Kein Alternativtext – WCAG-Verstoß]',
      // Bild-Alt-Texte (data-i18n-alt)
      'alt.logo.agegate': 'Dunkelblatt Logo',
      'alt.logo.nav': 'Dunkelblatt-Logo',
      'alt.logo.footer': 'Dunkelblatt-Logo',
      'alt.social.ig': 'Dunkelblatt auf Instagram',
      'alt.social.fb': 'Dunkelblatt auf Facebook',
      'alt.social.li': 'Dunkelblatt auf LinkedIn',
      'alt.home.salon': 'Der Salon, Kaminzimmer mit Ledersesseln',
      'alt.home.bib': 'Die Bibliothek, Holzvertäfelung und Bücherwand',
      'alt.home.cave': 'The Cave, Backsteingewölbe mit privater Bar',
      'alt.shop.cigars': 'Zigarren-Auswahl im Dunkelblatt Shop',
      'alt.shop.sets': 'Elegantes Zigarren-Geschenkset',
      'alt.shop.acc': 'Zigarren-Zubehör im Dunkelblatt Shop',
      'alt.virtual': 'Virtuelle Dunkelblatt Lounge',
      'alt.room.salon': 'Der Salon mit Kamin, Ledersesseln und Barbereich',
      'alt.room.bib': 'Die Bibliothek mit Bücherwand und Sitzgruppe',
      'alt.room.humidor': 'The Humidor Room mit Zigarrenregalen und Glaswänden',
      'alt.room.cave': 'The Cave mit Backsteingewölbe und privater Bar',
      'alt.event.meetgreet': 'Eventbild: Members Meet & Greet',
      'alt.event.business': 'Eventbild: Business Dinner & Cigars',
      'alt.event.gentleman': "Eventbild: The Gentleman's Evening",
      'alt.event.members': 'Eventbild: Members Evening',
      'alt.event.cuban': 'Eventbild: Cuban Night',
      'alt.event.whisky': 'Eventbild: Grand Whisky Tasting Night',
      'alt.about.entrance': 'Eingang der Dunkelblatt Lounge',
      'alt.moritz': 'Porträt von Moritz Rogner, Mitgründer',
      'alt.moritz.sig': 'Handschriftliche Unterschrift von Moritz Rogner',
      'alt.duhan': 'Porträt von Duhan Sentürk, Mitgründer',
      'alt.duhan.sig': 'Handschriftliche Unterschrift von Duhan Sentürk',
      'alt.oliver': 'Porträt von Oliver Strauch, Mitgründer',
      'alt.oliver.sig': 'Handschriftliche Unterschrift von Oliver Strauch',
    },

    en: {
      'age.text': 'This website contains content about tobacco products and alcoholic beverages.<br>Please confirm that you have reached the legal minimum age.',
      'age.confirm': 'I am 18 years of age or older',
      'age.warning': 'Smoking is harmful to your health. Adults only.',
      'nav.home': 'Home', 'nav.booking': 'Reserve a room', 'nav.virtual': 'Virtual Lounge',
      'nav.shop': 'Shop', 'nav.membership': 'Membership', 'nav.news': 'News & Events',
      'nav.about': 'About Us', 'nav.cart': 'Cart', 

      'hero.tagline': 'A place for calm, pleasure<br>and fine taste.',
      'hero.cta.book': 'Reserve a room', 'hero.cta.member': 'Membership', 'hero.scroll': 'DISCOVER',
      'home.intro.title': 'Where time slows down and pleasure becomes an art',
      'home.intro.text': 'Dunkelblatt is more than a lounge. It is a retreat for those who appreciate the extraordinary. Selected cigars, premium spirits, and rooms that tell stories.',
      'home.rooms.title': 'Rooms with their own character',
      'home.rooms.intro': 'From the open salon to the secluded vault lounge: each room follows its own atmosphere.<br>Further details and reservation options are available in the room overview.',
      'home.rooms.cta': 'Room overview →',
      'room.salon.meta': 'Social room · Up to 12 persons', 'room.salon.name': 'The Salon',
      'room.salon.desc': 'A fireplace, bar shelf, and generous seating make the Salon the room for private evenings, tastings, and conversations in larger groups.',
      'room.salon.aria': 'The Salon, view details',
      'room.bibliothek.meta': 'Conversation room · Up to 6 persons', 'room.bibliothek.name': 'The Library',
      'room.bibliothek.desc': 'Wood panelling, a bookcase, and warm lighting create a secluded setting for conversations in a small group.',
      'room.bibliothek.aria': 'The Library, view details',
      'room.cave.meta': 'Vault lounge · Up to 20 persons', 'room.cave.name': 'The Cave',
      'room.cave.desc': 'Beneath the brick vault, a secluded members room for private dinners, private tastings, and special occasions in larger groups.',
      'room.cave.aria': 'The Cave, view details',
      'room.badge.member': 'Member', 'room.cta.view': 'View room',
      'shop.title': 'Cigars, Sets & Accessories', 'shop.pagetitle': 'Shop',
      'shop.desc': 'For enjoyment outside the lounge: selected cigars, curated gift sets, and accessories for cutting, lighting, and storage.',
      'shop.cta': 'Go to Shop',
      'shop.cat.cigars.title': 'Cigars', 'shop.cat.cigars.desc': 'Selected formats, origins, and strengths clearly sorted.', 'shop.cat.cigars.link': 'View cigars →',
      'shop.cat.sets.title': 'Gift Sets', 'shop.cat.sets.desc': 'Curated selections for beginners, gifts, and special occasions.', 'shop.cat.sets.link': 'View sets →',
      'shop.cat.acc.title': 'Accessories', 'shop.cat.acc.desc': 'Cutters, lighters, and companions for preparation and storage.', 'shop.cat.acc.link': 'View accessories →',
      'events.title': 'News & Events', 'events.cta': 'All events →', 'events.card.more': 'Learn more',
      'membership.title': 'Membership',
      'membership.desc': 'As a member you enjoy priority reservations, access to exclusive rooms, and curated events. Ideal for guests who visit Dunkelblatt regularly and appreciate special benefits.',
      'membership.cta': 'Learn more',
      'footer.brand': 'A place for calm, pleasure and fine taste.<br>PFORZHEIM · EST. 2026',
            // Abkürzungen mit <abbr title="..."> erklärt gemäß WCAG 2.2 (SC 3.1.4 Abkürzungen)
      'footer.info.title': 'INFORMATION', 'footer.info.about': 'About Us', 'footer.info.faq': '<abbr lang="en" title="Frequently Asked Questions">FAQ</abbr>', 'footer.info.contact': 'Contact & Directions',
      'footer.nav.title': 'NAVIGATION', 'footer.nav.booking': 'Reserve a room', 'footer.nav.virtual': 'Virtual Lounge',
      'footer.nav.shop': 'Shop', 'footer.nav.membership': 'Membership', 'footer.nav.news': 'News & Events',
      'footer.legal.title': 'LEGAL', 'footer.legal.impressum': 'Imprint', 'footer.legal.datenschutz': 'Privacy Policy',
      'footer.legal.agb': 'Terms & Conditions', 'footer.legal.cookies': 'Cookie Policy', 'footer.legal.tabak': 'Safety & Tobacco Notice',
      'footer.legal.widerruf': 'Right of Withdrawal', 'footer.legal.cancel': 'Withdraw contract', 'footer.legal.kuend': 'Cancel membership',
      'footer.copy': '© 2026 DUNKELBLATT CIGARS & SPIRITS PFORZHEIM. ALL RIGHTS RESERVED.',
      'footer.age': 'Responsible enjoyment · Sale and supply to persons aged 18 and over only · Tobacco consumption is harmful to health',
      'booking.title': 'Reserve the lounge',
      'booking.subtitle': 'Four rooms for conversation, tastings, and pleasure in your own circle.',
      'booking.note': 'The Salon and The Library are available on request. The Humidor Room and The Cave are reserved for members.',

      


      

      'shop.tab.cigars': 'Cigars', 'shop.tab.acc': 'Accessories', 
      'shop.filter.all': 'All', 
      'mem.title': 'Membership',
      'mem.subtitle': 'The Dunkelblatt Membership gives you exclusive access to members-only rooms, personal humidor service, and a community that understands quality.',

      
      'mem.cta.activate': 'Activate membership', 'mem.status.active': 'Membership active ✓',
      'news.title': 'News & Events',

      'news.cta.request': 'Request participation', 'news.cta.member': 'View membership', 'news.row.info': 'More Information',
      'evrow.month.mai': 'MAY', 'evrow.month.juni': 'JUNE', 'evrow.month.juli': 'JULY', 'evrow.month.august': 'AUGUST',
      'evrow.meetgreet.excerpt': 'Relaxed gathering with other members. News from the house, open round at the table.',
      'evrow.meetgreet.date': 'August 10, 2026', 'evrow.meetgreet.aria': 'Members Meet & Greet – View details',
      'evrow.business.excerpt': 'The Cave as a private setting for business dinners. Reservation on request, up to 20 persons.',
      'evrow.business.date': 'July 25, 2026', 'evrow.business.aria': 'Business Dinner & Cigars – View details',
      'evrow.gentleman.excerpt': 'Discourse, chess, and the finest house cigars. An evening for those who appreciate good conversation.',
      'evrow.gentleman.date': 'July 12, 2026', 'evrow.gentleman.aria': "The Gentleman's Evening – View details",
      'evrow.members.excerpt': 'New arrivals from the humidor, selected spirit rarities, and an evening in a small gathering.',
      'evrow.members.date': 'July 5, 2026', 'evrow.members.aria': 'Members Evening – View details',
      'evrow.cuban.excerpt': 'Cuban rhythms, Cohiba cigars, and hand-mixed mojitos. An evening of dense smoke and a calm atmosphere.',
      'evrow.cuban.date': 'June 22, 2026', 'evrow.cuban.aria': 'Cuban Night – View details',
      'evrow.whisky.excerpt': 'Over 20 whiskies from Scotland, Ireland, and Japan, paired with selected cigars from our collection.',
      'evrow.whisky.date': 'June 16, 2026', 'evrow.whisky.aria': 'Grand Whisky Tasting Night – View details',
      'about.title': 'About Us', 
      'cart.title': 'SHOPPING CART', 'cart.empty': 'Your cart is empty.', 'cart.total': 'TOTAL',
      'cart.checkout': 'Checkout', 
      'login.title': 'SIGN IN', 

      

      'account.title': 'MY ACCOUNT', 

      'account.since': 'Active since', 'account.billing': 'Billing',
      'account.billing.monthly': 'Monthly', 'account.billing.yearly': 'Yearly',
      'account.logout': 'Sign Out', 

      

      

      

      

      'bkm.confirm.greeting': 'Thank you, {name}.',
      'bkm.confirm.line2': 'We will confirm your reservation within 24 hours by e-mail.',
      'bkm.confirm.line3': 'We look forward to welcoming you.',

      

      

      

      

      

      

      

      

      

      

      'evdetail.label': 'EVENT DOSSIER', 

      'evdetail.what': 'WHAT TO EXPECT', 'evdetail.schedule': 'EVENING SCHEDULE',
      'evdetail.pairing': 'RECOMMENDED PAIRING',
      'evdetail.hint': 'Participation is reserved for guests with an active Dunkelblatt Membership.',
      'evdetail.member.notice': 'This event is exclusively for active Dunkelblatt Members.',
      'evdetail.datum': 'DATE', 'evdetail.uhrzeit': 'TIME', 'evdetail.ort': 'LOCATION', 'evdetail.format': 'FORMAT', 'evdetail.zugang': 'ACCESS',
      'contact.title': 'CONTACT & DIRECTIONS', 

      

      'widerruf.title': 'WITHDRAW CONTRACT', 

      
      'widerruf.submit': 'Confirm withdrawal', 
      'widerruf.confirm.title': 'Withdrawal recorded',

      'widerruf.c.shop': 'Shop order (cigars / spirits / accessories)', 'widerruf.c.mem': 'Dunkelblatt Membership',
      'widerruf.c.booking': 'Lounge reservation / room rental', 'widerruf.c.event': 'Event booking', 'widerruf.c.other': 'Other',

      'kuend.title': 'CANCEL MEMBERSHIP', 

      
      'kuend.submit': 'Confirm cancellation', 
      'kuend.confirm.title': 'Cancellation recorded',

      

      'js.reserve': 'Reserve now', 'js.view.mem': 'View membership',
      'js.request': 'Request participation', 'js.event.ended': 'Event ended',
      'js.member.lbl': 'Member', 'js.account.lbl': 'Account', 'js.login.lbl': 'Sign In',
      'js.login.btn': 'Sign In', 'js.register.btn': 'Create Account',
      'js.room.reserve': 'Request reservation', 'js.cart.empty': 'Your cart is empty.',
      'js.cart.per': '/ item', 'js.cart.total': 'TOTAL', 

      

      'err.email.enter': 'Please enter your e-mail.',
      'err.pass.enter': 'Please enter your password.',
      'err.login.invalid': 'Invalid e-mail or password. Please check your details or use a demo account.',
      'err.name.enter': 'Please enter your name.',
      'err.email.valid': 'Please enter a valid e-mail.',
      'err.pass.short': 'Password must be at least 6 characters.',
      'err.terms': 'Please agree to the terms of use.',
      'err.name.req': 'Name required.', 'err.email.req': 'Valid e-mail required.',
      'err.confirm.req': 'Please confirm.', 'err.contract.req': 'Please select a contract type.',
      'err.date.req': 'Date required.', 
      'err.age.confirm': 'Please confirm your age.',
      'prod.info': 'Product information', 'prod.back': '← Back',
      'prod.origin': 'Origin', 'prod.strength': 'Strength', 'prod.format': 'Format',
      'prod.length': 'Length', 'prod.ring': 'Ring gauge', 'prod.aging': 'Ageing',
      'prod.wrapper': 'Wrapper', 'prod.special': 'Special feature', 'prod.pairing': 'Recommended pairing',
      'prod.material': 'Material', 'prod.blade': 'Blade', 'prod.ring.max': 'Max. ring gauge',
      'prod.flame': 'Flames', 'prod.fuel': 'Fuel', 'prod.ignition': 'Ignition',
      'prod.volume': 'Volume', 'prod.option': 'Option', 'prod.care': 'Care',
      'prod.contents': 'Contents', 'prod.packaging': 'Packaging', 'prod.value': 'Individual value', 'prod.occasion': 'Occasion',
      'aria.lang': 'Switch to German', 'aria.close': 'Close dialog',
      'aria.cart': 'Open cart', 'aria.cart.count': 'Open cart ({n} items)',
      'aria.menu.open': 'Open menu', 'aria.menu.close': 'Close menu', 
      'aria.product.zoom': 'Product image enlarged',
      'rdv.gallery.meta': 'Gallery · Click image to enlarge',
      'js.booking.live': 'Request sent. Thank you, {name}.',
      'js.booking.member.note': 'Membership detected, request for exclusive room "{room}" available.',
      'js.contact.confirm': 'Thank you! You will receive a confirmation shortly.',
      'js.order.announce': 'Demo order captured. Thank you.',
      'js.mem.req.sent': 'Your membership request has been sent.',
      'js.account.status.member': 'Dunkelblatt Membership',
      'js.event.req.sent': 'Event request sent.',
      'js.event.req.sr': 'Your event request has been sent.',
      'modal.close.aria': 'Close dialog', 'modal.close.btn': 'Close', 'modal.cancel': 'Cancel', 'modal.back': 'Back',
      'form.email.label': 'E-MAIL', 'form.email.ph': 'your@email.com',
      'form.pass.label': 'PASSWORD', 'form.pass.hint': '(min. 6 characters)',
      'form.name.label': 'YOUR NAME', 'form.name.ph': 'John Smith', 'form.name.short': 'NAME',
      'form.terms.check': 'I agree to the terms of use and would like to create a free account.',
      'form.privacy.check': 'My details are correct. I consent to the processing of my data in accordance with the privacy policy.',
      'form.age.check': 'I confirm that I am at least 18 years of age.',
      'form.age.note': 'Tobacco and spirits products are supplied exclusively to persons aged 18 and over.',
      'form.legal.check': 'My details are correct. I have read the <a href="#" data-open-modal="legal-modal" data-legal="agb" style="color:var(--gold-solid)">Terms & Conditions</a>, the <a href="#" data-open-modal="legal-modal" data-legal="datenschutz" style="color:var(--gold-solid)">Privacy Policy</a> and the <a href="#" data-open-modal="legal-modal" data-legal="widerruf" style="color:var(--gold-solid)">Right of Withdrawal</a> and agree.',
      'form.optional': '(optional)', 'form.please.choose': '— Please select —',
      'login.demo.label': 'DEMO ACCOUNTS', 'login.demo.mem': 'Test Membership',
      'account.free.text': 'No active membership status. Upgrade to Dunkelblatt Membership to access exclusive rooms and benefits.',
      'account.amount': 'AMOUNT',
      'account.ben1': 'Priority reservations active', 'account.ben2': 'The Humidor Room & The Cave accessible',
      'account.ben3': 'Complimentary tastings', 'account.ben4': 'Exclusive Members events',
      'gate.title': 'EXCLUSIVE ROOM', 'gate.required': 'Membership required',
      'gate.text': 'This area is reserved for guests with an active Dunkelblatt Membership.',
      'checkout.billing.chosen': 'SELECTED BILLING', 'checkout.monthly': 'monthly',
      'checkout.billing.choose': 'CHOOSE BILLING',
      'checkout.option.monthly': 'Monthly, €129 / month', 'checkout.option.yearly': 'Yearly, €1,390 / year',
      'checkout.option.yearly.save': '(save €158)',
      'checkout.payment.label': 'PAYMENT METHOD', 'checkout.payment.invoice': 'Invoice', 'checkout.payment.cash': 'Cash / to be arranged on site',
      'checkout.mem.confirm.title': 'Membership activated',
      'checkout.mem.confirm.text': 'Welcome as a Dunkelblatt Member.<br>Your account has been updated. Exclusive rooms and all benefits are now available.',
      'checkout.shop.title': 'PLACE ORDER', 'checkout.shop.total.label': 'ORDER TOTAL',
      'checkout.shop.address.label': 'DELIVERY ADDRESS',
      'checkout.shop.street.ph': 'Street and house number', 'checkout.shop.plz.ph': 'Postcode', 'checkout.shop.city.ph': 'City',
      'checkout.shop.confirm.title': 'Thank you for your order',
      'checkout.shop.confirm.text': 'We will confirm receipt by e-mail shortly.',
      'checkout.shop.submit': 'Place binding order',
      'event.req.title': 'REQUEST EVENT', 'event.req.persons.label': 'PERSONS',
      'event.req.p1': '1 Person', 'event.req.p2': '2 Persons', 'event.req.p3': '3–4 Persons',
      'event.req.p4': '5–6 Persons', 'event.req.p5': 'More than 6 persons',
      'event.req.notes.label': 'NOTES', 'event.req.notes.ph': 'Special requests, questions...',
      'event.req.confirm.title': 'Request sent',
      'event.req.confirm.text': 'Thank you for your request.<br>We will get back to you within 24 hours.',
      'event.req.submit': 'Send request',
      'rdv.back': '← Back to overview',
      'rdv.stat.cap': 'Capacity', 'rdv.stat.area': 'Area', 'rdv.stat.char': 'Character', 'rdv.stat.access': 'Access',
      'rdv.amenities.label': 'Amenities', 'rdv.member.gate': 'This room is reserved for members.',
      'rdv.advise.btn': 'Consultation', 'rdv.atmo.label': 'Atmosphere', 'rdv.suit.label': 'Suitable for', 'rdv.special.label': 'Special features',
      'booking.cmp.title': 'Which room suits which occasion?',
      'booking.cmp.th.room': 'Room', 'booking.cmp.th.access': 'Access', 'booking.cmp.th.cap': 'Capacity',
      'booking.cmp.th.char': 'Character', 'booking.cmp.th.suit': 'Suitable for', 'booking.cmp.open': 'Open to request',
      'booking.cmp.salon.cap': 'up to 12 persons', 'booking.cmp.salon.char': 'Fireplace, bar shelf, generous seating', 'booking.cmp.salon.suit': 'Larger groups, tastings, small celebrations',
      'booking.cmp.bib.cap': 'up to 6 persons', 'booking.cmp.bib.char': 'Bookcase, wood panelling', 'booking.cmp.bib.suit': 'Confidential conversations, small groups',
      'booking.cmp.hum.cap': 'up to 4 persons', 'booking.cmp.hum.char': 'Glass walls, cigar shelves', 'booking.cmp.hum.suit': 'Consultation, selection, small tasting',
      'booking.cmp.cave.cap': 'up to 20 persons', 'booking.cmp.cave.char': 'Brick vault, private bar', 'booking.cmp.cave.suit': 'Dinner, private tastings, special occasions',
      'booking.flow.title': 'How the request works',
      'booking.flow.s1': 'Choose room', 'booking.flow.s2': 'Fill in details', 'booking.flow.s3': 'Send request', 'booking.flow.s4': 'Receive confirmation',
      'booking.flow.note': 'Confirmation by e-mail within 24 hours. For last-minute requests please call us directly.',
      'booking.cta.title': 'Not sure which room suits you?',
      'booking.cta.text': 'We recommend the right room based on occasion, group size, and desired atmosphere.',
      'booking.cta.btn': 'Request consultation',
      'booking.salon.aria': 'View details for The Salon', 'booking.bib.aria': 'View details for The Library',
      'booking.hum.aria': 'View details for The Humidor Room', 'booking.cave.aria': 'View details for The Cave',
      'booking.salon.cap': 'Social room · Up to 12 persons', 'booking.salon.desc': 'Fireplace, bar shelf, and generous seating create the setting for sociable evenings, tastings, and conversations in larger groups.',
      'booking.salon.am1': 'Fireplace area', 'booking.salon.am2': 'Large seating area', 'booking.salon.am3': 'Private evenings',
      'booking.bib.cap': 'Conversation room · Up to 6 persons', 'booking.bib.name': 'The Library', 'booking.bib.desc': 'Wood panelling, a bookcase, and subdued lighting create a quiet setting for undisturbed conversations.',
      'booking.bib.am1': 'Bookcase', 'booking.bib.am2': 'Small group', 'booking.bib.am3': 'Confidential conversations',
      'booking.hum.cap': 'Cigar room · Up to 4 persons', 'booking.hum.name': 'The Humidor Room', 'booking.hum.desc': 'Glass walls and floor-to-ceiling cigar shelves create a focused setting for consultation and selection directly at the collection.',
      'booking.hum.am1': 'Cigar shelves', 'booking.hum.am2': 'Expert consultation', 'booking.hum.am3': 'Small tasting',
      'booking.cave.cap': 'Vault lounge · Up to 20 persons', 'booking.cave.name': 'The Cave', 'booking.cave.desc': 'Brick vault, private bar, and generous seating create a secluded club atmosphere for private occasions in larger groups.',
      'booking.cave.am1': 'Brick vault', 'booking.cave.am2': 'Private bar', 'booking.cave.am3': 'Private tastings',
      'booking.salon.name': 'The Salon',
      'shop.subtitle': 'Cigars, gift sets, and accessories for enjoyment outside the lounge.',
      'shop.age': 'Sale and supply to persons aged 18 and over only.',
      'shop.tab.gifts': 'Gift Sets',
      'shop.filter.origin': 'ORIGIN', 'shop.filter.strength': 'STRENGTH', 'shop.filter.price': 'PRICE', 'shop.filter.exp': 'EXPERIENCE',
      'shop.chip.mittel': 'Medium', 'shop.chip.kraeftig': 'Full-Bodied',
      'shop.chip.unter30': 'Under €30', 'shop.chip.unter50': '€30 – €50', 'shop.chip.premium': 'Over €50',
      'shop.chip.anfaenger': 'Beginner', 'shop.chip.fortgeschritten': 'Intermediate', 'shop.chip.kenner': 'Aficionado',
      'shop.add.cart': 'Add to cart',
      'mem.activate.btn': 'Activate membership',
      'mem.mat.title': 'What is included in which tier?',
      'mem.mat.th.func': 'Feature', 'mem.mat.th.guest': 'Guest', 'mem.mat.th.free': 'Free Account',
      'mem.mat.f1': 'Shop & Orders', 'mem.mat.f2': 'The Salon & The Library reservable',
      'mem.mat.f3': 'Pre-filled reservation fields', 'mem.mat.f4': 'The Humidor Room & The Cave',
      'mem.mat.f5': 'Exclusive Events & Tastings', 'mem.mat.f6': 'Priority reservations',
      'mem.mat.f8': 'Discreet personal contact',
      'mem.mat.yes': 'Yes', 'mem.mat.no': 'No',
      'mem.free.label': 'FREE ACCOUNT', 'mem.free.period': '/ permanent',
      'mem.free.b1': 'Shop & online orders', 'mem.free.b2': 'Reserve The Salon & The Library',
      'mem.free.b3': 'Form fields automatically pre-filled',
      'mem.free.b4': 'No access to The Humidor Room / The Cave', 'mem.free.b5': 'No access to exclusive events',
      'mem.free.cta': 'Try free account', 'mem.free.create': 'Create free account',
      'mem.paid.label': 'DUNKELBLATT MEMBERSHIP', 'mem.paid.period': '/ month',
      'mem.paid.b1': 'Everything in the free account', 'mem.paid.b2': 'VIP rooms & exclusive event invitations',
      'mem.paid.b3': 'Priority reservations, complimentary tastings & personal service', 'mem.paid.b4': 'Personal pairing recommendations', 'mem.paid.b5': 'Discreet personal contact',
      'mem.benefits.title': 'What makes the membership',
      'mem.flow.title': 'How to become a member', 'mem.flow.s1': 'Details', 'mem.flow.s2': 'Choose billing', 'mem.flow.s3': 'Confirm', 'mem.flow.s4': 'Instant access',
      'mem.flow.note': 'Monthly or yearly, cancellable anytime. All rooms and events open immediately.',
      'mem.closing.title': 'Before you decide', 'mem.closing.text': 'We, your hosts, are happy to take time for your questions. Discreet, refined, and personal, just like an evening at Dunkelblatt.', 'mem.closing.cta': 'Speak with us',
      'mem.ben.rooms.title': 'The Humidor Room & The Cave', 'mem.ben.rooms.desc': 'Exclusive access to the two <abbr lang="en" title="Very Important Person">VIP</abbr> rooms of the lounge, reserved for members.',
      'mem.ben.events.title': 'Exclusive event invitations', 'mem.ben.events.desc': 'Personal invitations to Gentleman Nights and exclusive evening events.',
      'mem.ben.prio.title': 'Priority reservations', 'mem.ben.prio.desc': 'Priority for all reservations. No waiting, no bottleneck on popular dates.',
      'mem.ben.pairing.title': 'Complimentary tastings', 'mem.ben.pairing.desc': 'Selected tastings are available to members at no extra charge.',
      'mem.ben.contact.title': 'Exclusive service', 'mem.ben.contact.desc': 'Personal support and recommendations from the house, direct and discreet.',
      'mem.ben.circle.title': 'The Circle', 'mem.ben.circle.desc': 'Meet & greet evenings and gatherings in a small, select setting.',
      'news.subtitle': 'Curated tastings, selected news, and quiet evenings from the Dunkelblatt world.',
      'news.mem.note': 'Event participation is reserved for guests with an active Dunkelblatt Membership.',
      'news.nl.title': 'News by newsletter',
      'news.nl.subtitle': 'Receive notices about new tastings, selected evenings, and special dates directly by e-mail.',
      'news.nl.email.label': 'E-mail address', 'news.nl.placeholder': 'Your e-mail address', 'news.nl.btn': 'Subscribe to newsletter',
      'about.hosts.label': 'YOUR HOSTS',
      'about.moritz.role': 'Co-founder & Managing Director', 'about.moritz.bio': 'Passionate cigar enthusiast and visionary behind the Dunkelblatt Lounge. Moritz unites classic hospitality culture with a feel for exceptional quality.',
      'about.duhan.role': 'Co-founder & Creative Director', 'about.duhan.bio': 'Duhan is responsible for the unmistakable ambiance and brand identity of Dunkelblatt, a place that combines aesthetics and pleasure at the highest level.',
      'about.oliver.role': 'Co-founder & Operations Manager', 'about.oliver.bio': 'Oliver ensures that every visit to the Dunkelblatt Lounge becomes an unforgettable experience, from the first welcome to the last cigar of the evening.',
      'about.lead': 'Dunkelblatt is more than just a lounge.<br>It is a place for people who value atmosphere, quality, and special moments.',
      'about.body1': 'Born from a passion for cigars, fine whisky, and stylish evenings, Dunkelblatt combines classic gentlemen\'s culture with modern design and exclusive ambiance. Between dark wood, warm light, and selected spirits, a retreat from everyday life emerges, quiet, elegant, and deliberately unhurried.',
      'about.body2': 'Behind Dunkelblatt stand three founders with a shared vision: to create a place where pleasure, aesthetics, and community come together. Every area of the lounge was designed with attention to detail, from the selection of cigars to the atmosphere of our rooms.',
      'about.body3': 'Whether a relaxed evening with friends, private lounge experiences, or special events, Dunkelblatt stands for style, character, and genuine hospitality.',
      'cart.clear': 'Clear cart',
      'contact.address.label': 'ADDRESS', 'contact.address.text': 'Dunkelblatt Cigars & Spirits<br>Tiefenbronner Straße 65<br>75175 Pforzheim<br>Germany',
      'contact.hours.label': 'OPENING HOURS', 'contact.hours.text': 'Tue – Thu: 5:00 PM – 11:00 PM<br>Fri – Sat: 4:00 PM – 1:00 AM<br>Sun: 3:00 PM – 10:00 PM<br>Mon: Closed',
      'contact.contact.label': 'CONTACT',
      'widerruf.ordernr': 'ORDER / CONTRACT NUMBER', 'widerruf.contract.label': 'CONTRACT IN QUESTION',
      'widerruf.notes.ph': 'Further notes regarding your withdrawal...',
      'widerruf.confirm.text': 'Your withdrawal has been recorded.<br>We will confirm receipt by e-mail shortly.',
      'kuend.membernr': 'MEMBERSHIP NUMBER', 'kuend.reason.label': 'REASON FOR CANCELLATION',
      'kuend.reason.ph': 'Optionally tell us why you wish to cancel...',
      'kuend.confirm.text': 'Your cancellation has been recorded.<br>We will confirm receipt by e-mail shortly.',
      'bkm.title': 'RESERVE A ROOM', 'bkm.room.choose': 'CHOOSE ROOM',
      'bkm.salon.cap': 'up to 12 persons', 'bkm.bib.cap': 'up to 6 persons', 'bkm.hum.cap': 'up to 4 persons', 'bkm.cave.cap': 'up to 20 persons',
      'bkm.date.label': 'DATE', 'bkm.time.label': 'TIME',
      'bkm.email.label': 'E-MAIL FOR CONFIRMATION',
      'bkm.notes.ph': 'Special requests, occasions, preferred cigars...',
      'bkm.p1': '1 person', 'bkm.p2': '2 persons', 'bkm.p3': '3 persons', 'bkm.p4': '4 persons',
      'bkm.p5': '5 persons', 'bkm.p6': '6 persons', 'bkm.p8': '8 persons', 'bkm.p10': '10 persons', 'bkm.p12': '12 persons',
      'bkm.submit': 'Request reservation',
      // Product descriptions (front card)
      'prod.desc.cohiba': 'The rare Medio Tiempo leaf, found only in the topmost growth of select tobacco plants, gives the Behike its dense creaminess. At least five years of ageing, strictly limited production.',
      'prod.desc.davidoff': 'Ecuador-Connecticut wrapper, aged over ten years. Silky smoke with exceptional consistency, one of the most elaborate cigars in the Davidoff line.',
      'prod.desc.montecristo': 'Cuban Colorado-Maduro wrapper, aged at least three years. Classic torpedo shape for a concentrated draw and a characteristic, earthy aroma profile.',
      'prod.desc.opusx': 'The first premium Dominican with its own Rosado wrapper, sun-grown on the Chateau de la Fuente plantation. Full-bodied, complex, and still among the most coveted cigars in the world.',
      'prod.desc.house': 'Developed exclusively for Dunkelblatt from Cuban and Caribbean tobaccos. Mild, balanced, and aromatic, the ideal introduction to the world of handcrafted premium cigars.',
      'prod.desc.romeo': 'An icon of Cuban cigar culture since 1875. Even burn, balanced draw, and the characteristic creaminess that has defined Romeo y Julieta for generations.',
      'prod.desc.guillotine': 'Precision cut from stainless steel. Engraved with the Dunkelblatt emblem.',
      'prod.desc.lighter': 'Double torch flame for even toasting. Refillable.',
      'prod.desc.flask': 'Stainless steel, 180ml. With Dunkelblatt engraving. Custom fill available.',
      'prod.desc.stones': '6 hand-polished soapstones in a velvet pouch. Chills without diluting.',
      'prod.desc.connoisseur': '2 Cohiba Behike, guillotine cutter, torch lighter, engraved hip flask, in a premium wooden box.',
      'prod.desc.starter': '3 Dunkelblatt House Blends, guillotine cutter, whiskey stone set, perfect for discovering.',
      'prod.desc.whiskyduo': 'Montecristo No. 2, engraved whisky glass and soapstone set in a velvet case.',
      // Product tags
      'tag.darkchoc': 'Dark Chocolate', 'tag.coffee': 'Coffee', 'tag.leather': 'Leather',
      'tag.creamy': 'Creamy', 'tag.vanilla': 'Vanilla', 'tag.roast.nuts': 'Roasted Nuts',
      'tag.hazel': 'Hazelnut', 'tag.dark.cocoa': 'Dark Cocoa',
      'tag.pepper': 'Pepper', 'tag.cocoa': 'Cocoa', 'tag.espresso': 'Espresso',
      'tag.mild': 'Mild', 'tag.roast.almond': 'Roasted Almonds', 'tag.woodleather': 'Wood & Leather',
      // Spec values, cigars
      'sv.cuba': 'Cuba', 'sv.domrep': 'Dom. Republic', 'sv.cuba.carib': 'Cuba & Caribbean',
      'sv.str.full.med': 'Full – Medium', 'sv.str.mild.med': 'Mild – Medium',
      'sv.str.medium': 'Medium', 'sv.str.full': 'Full', 'sv.str.mild': 'Mild',
      'sv.age.5': 'Min. 5 Years', 'sv.age.10': 'Min. 10 Years', 'sv.age.3': 'Min. 3 Years',
      'sv.excl': 'Exclusive to Dunkelblatt', 'sv.timeless': 'Timeless Classic',
      // Spec values, accessories
      'sv.stainless': 'Stainless Steel', 'sv.doublblade': 'Double Blade System',
      'sv.ring60': 'Ring Gauge 60', 'sv.dbengrave': 'Dunkelblatt Engraving',
      'sv.torch2': '2 Torch Flames', 'sv.butane': 'Butane (refillable)',
      'sv.piezo': 'Piezo Ignition', 'sv.adjflame': 'Adjustable Flame Height',
      'sv.steel.brushed': 'Brushed Stainless Steel', 'sv.persengrave': 'Personal Engraving Available',
      'sv.stones6': '6 Soapstones', 'sv.vuolite': 'Vuolite Soapstone',
      'sv.velvetbag': 'Velvet Pouch', 'sv.dishwasher': 'Dishwasher Safe',
      // Spec values, gift sets
      'sv.connoisseur.items': '2× Cohiba Behike 52 · Guillotine · Lighter · Hip Flask',
      'sv.woodbox': 'Premium Wooden Box with Velvet Lining', 'sv.264save': '264 € (15% saving)',
      'sv.occas.birthday': 'Birthday · Anniversary · Special Occasion',
      'sv.starter.items': '3× House Blend · Guillotine · Soapstones',
      'sv.classicbox': 'Classic Gift Box', 'sv.160save': '160 € (15% saving)',
      'sv.occas.beginner': 'Beginner · Gift · Introduction',
      'sv.duo.items': 'Montecristo No. 2 · Whisky Glass · 6 Soapstones',
      'sv.velvetcase': 'Velvet Case', 'sv.107save': '107 € (15% saving)',
      'sv.occas.whisky': 'Whisky Lovers · Pleasure Duo · Special Occasion',
      // Product info back-side text
      'back.cohiba.intro': 'The Cohiba Behike 52 is considered one of the most exclusive and coveted cigars in the world. Made in Cuba from strictly selected tobaccos of the finest plantations, it unites exceptional craftsmanship with an unmistakable depth of aroma.',
      'back.cohiba.body1': 'Its characteristic Medio Tiempo wrapper gives the Behike series its intense, creamy, and yet complex personality. Through ageing of at least five years, the cigar develops an exceptionally smooth draw with perfectly balanced aromas.',
      'back.cohiba.body2': 'On lighting, warm notes of dark chocolate, roasted coffee, and fine leather emerge. Notes of earth, cedarwood, and cocoa develop further, accompanied by creamy smoke and a long, harmonious finish.',
      'back.cohiba.pairing': 'Particularly harmonious with aged whisky, dark rum, or a strong espresso.',
      'back.davidoff.intro': 'The Davidoff Royal Release ranks among the most refined and elaborate cigars in the world. Each cigar is made exclusively by the most experienced rollers at the Davidoff factory and undergoes the strictest quality controls.',
      'back.davidoff.body1': 'The rare Ecuador Connecticut wrapper gives the Royal Release its elegant, silky character. With an ageing period of at least ten years, the cigar develops remarkable depth and refinement.',
      'back.davidoff.body2': 'The first draws reveal fine notes of creamy vanilla, light wood, and roasted nuts. Notes of cream caramel, white pepper, and delicately sweet roasted aromas develop in the later third.',
      'back.davidoff.pairing': 'Ideal with mild single malt whisky, aged cognac, light rum, or a creamy cappuccino.',
      'back.montecristo.intro': 'The Montecristo No. 2 is an icon of the Cuban cigar world and is still considered the most well-known torpedo cigar of all time. For decades it has stood for classic Havana pleasure, exceptional balance, and unmistakable elegance.',
      'back.montecristo.body1': 'Made from carefully selected Cuban tobaccos and aged for at least three years, the No. 2 develops an intense yet harmonious interplay of aromas. Its characteristic torpedo format provides a concentrated draw and a particularly complex development.',
      'back.montecristo.body2': 'The first notes are of roasted hazelnut, earth, and fine herbs. Notes of leather, coffee, cedarwood, and dark cocoa develop, accompanied by a creamy smoke structure.',
      'back.montecristo.pairing': 'Perfect with aged rum, strong espresso, or a balanced single malt whisky.',
      'back.opusx.intro': 'The Arturo Fuente Opus X belongs to the most legendary premium cigars in the world. With it, the Fuente family succeeded for the first time in growing full-value premium wrappers in the Dominican Republic, a milestone in the history of handcrafted cigars.',
      'back.opusx.body1': 'The rare Dominican Rosado wrapper is sun-grown and gives the cigar its intense spice and exceptional depth. Each Opus X is crafted with the highest precision and carefully stored for years.',
      'back.opusx.body2': 'On lighting, powerful notes of black pepper, dark cocoa, and ripe berries emerge. Notes of leather, roasted espresso, earth, and sweet spices develop in the later stages.',
      'back.opusx.pairing': 'Ideal with full-bodied bourbon, aged rum, dark espresso, or an intense Islay whisky.',
      'back.house.intro': 'The Dunkelblatt House Blend was developed specifically for our lounge and embodies the character of our house: calm, balanced, and stylish. It is aimed at connoisseurs seeking a gentle introduction to the world of premium cigars.',
      'back.house.body1': 'Carefully selected tobaccos from Cuba and the Caribbean give the House Blend its pleasantly mild smoke. The balanced composition creates a cigar that suits both beginners and experienced aficionados.',
      'back.house.body2': 'The first draws reveal creamy and slightly sweet notes with wood, roasted almonds, and a hint of vanilla. A soft, balanced character with subtle roasted aromas follows.',
      'back.house.pairing': 'Ideal with mild coffee, vanilla cappuccino, light rum, or a gentle whisky.',
      'back.romeo.intro': 'The Romeo y Julieta No. 1 is among the most traditional cigars of Cuba and has stood for generations for classic, balanced Havana pleasure, elegant, harmonious, and timeless.',
      'back.romeo.body1': 'Made from carefully selected Cuban tobaccos, the No. 1 develops a pleasantly smooth draw with perfect balance between spice, creaminess, and fine wood notes. Its classic Robusto format ensures an even burn.',
      'back.romeo.body2': 'Mild aromas of cedarwood, leather, and creamy roasted notes emerge first. Subtle nuances of roasted nuts, earth, and a fine natural sweetness follow.',
      'back.romeo.pairing': 'Perfect with mild rum, espresso, cognac, or a balanced single malt whisky.',
      'back.guillotine.intro': 'Precision tool in stainless steel, developed for daily use at the lounge and for the discerning enthusiast at home.',
      'back.guillotine.body1': 'The double blade of hardened steel ensures a clean, pressure-free cut without tearing the wrapper. The matte finish and engraved Dunkelblatt signature lend it a restrained elegance befitting the character of the house.',
      'back.guillotine.body2': 'Suitable for all common formats up to ring gauge 60. Maintenance-free and durable through stainless steel construction.',
      'back.guillotine.pairing': 'Ideal for the Cohiba Behike 52, Montecristo No. 2, and all formats up to ring gauge 60.',
      'back.h3.lighter': 'Torch Lighter',
      'back.lighter.intro': 'Double torch flame for even, wind-resistant toasting, the right tool for a perfect start to every cigar.',
      'back.lighter.body1': 'The two parallel butane flames generate a concentrated, wind-resistant heat that toasts the wrapper evenly without combustion residue. The adjustable flame height allows precise control for every format.',
      'back.lighter.body2': 'Refillable with standard butane and equipped with a robust piezo ignition. Compact format that fits in any jacket pocket.',
      'back.lighter.pairing': 'Ideal for all cigar formats. The double flame is particularly suited to Toro and Robusto formats.',
      'back.h3.flask': 'Engraved Hip Flask',
      'back.flask.intro': 'Stainless steel hip flask with Dunkelblatt signature, for selected spirits in a portable format.',
      'back.flask.body1': 'The brushed stainless steel flask with 180 ml capacity is flavour-neutral, durable, and engraved with the Dunkelblatt emblem on the front. The tight screw cap prevents leaks reliably.',
      'back.flask.body2': 'An additional personal engraving on the reverse is available on request, ideal as a gift for special occasions. Filling with a spirit of your choice is available on request.',
      'back.flask.pairing': 'Particularly recommended for aged whisky, rum, or cognac, the classic companions of the cigar.',
      'back.h3.stones': 'Soapstone Whiskey Set',
      'back.stones.intro': 'Six hand-polished soapstones in a velvet pouch, chilling the whisky to the ideal temperature without adding a drop of water.',
      'back.stones.body1': 'Natural soapstones from Vuolite absorb cold and release it evenly, without altering or diluting the aroma profile of the whisky. The result is an evenly chilled glass from start to finish.',
      'back.stones.body2': 'Simply place in the freezer for 3 to 4 hours, then add directly to the glass. Dishwasher safe and permanently reusable. The stones are delivered in an elegant velvet pouch.',
      'back.stones.pairing': 'Ideal with single malt whisky, bourbon, or cognac, wherever chilling without dilution is required.',
      'back.h3.connoisseur': 'Connoisseur Gift Box',
      'back.connoisseur.intro': 'The most exclusive gift box of the house, curated for those who appreciate the extraordinary.',
      'back.connoisseur.body1': 'Two Cohiba Behike 52, among the most coveted cigars in the world, united with the Dunkelblatt Guillotine, the torch lighter, and the engraved hip flask in a premium wooden box with velvet lining.',
      'back.connoisseur.body2': 'Each box is carefully assembled and delivered sealed. A statement gift for birthdays, anniversaries, and special occasions, fully equipped, ready to enjoy.',
      'back.connoisseur.pairing': 'The Cohiba Behike 52 pairs best with aged whisky, dark rum, or a strong espresso.',
      'back.h3.starter': 'Beginner Cigar Set',
      'back.starter.intro': 'The ideal introduction to the world of premium cigars, carefully assembled so that everything is right from the very first evening.',
      'back.starter.body1': 'Three Dunkelblatt House Blends, the mild, balanced house blend, combined with the guillotine for a clean cut and the soapstone whisky set for the perfect accompaniment. No prior knowledge required.',
      'back.starter.body2': 'Everything essential in one cohesive box. Suitable as a gift for curious explorers or as a starter set for the first personal evening with cigars and spirits.',
      'back.starter.pairing': 'The House Blend pairs ideally with mild coffee, light rum, or a gentle single malt whisky.',
      'back.h3.whiskyduo': 'Whisky & Cigar Duo',
      'back.whiskyduo.intro': 'Two classics in combination, the Montecristo No. 2 and a hand-engraved whisky glass in an elegant velvet case.',
      'back.whiskyduo.body1': 'The Montecristo No. 2, one of the most famous torpedo cigars in the world, meets a heavy, hand-engraved whisky tumbler and six soapstones for perfect chilling without dilution.',
      'back.whiskyduo.body2': 'Presented in a classic velvet case, ready to give, without a further step. For whisky lovers who also appreciate the smoke.',
      'back.whiskyduo.pairing': 'The Montecristo No. 2 pairs particularly well with aged rum, strong espresso, or a balanced single malt whisky.',
      // Virtual Lounge, Mobile notice
      'vmn.label': 'DESKTOP ONLY',
      'vmn.title': 'Virtual Lounge',
      'vmn.desc': 'The virtual lounge is currently not available on mobile devices. Please use a desktop device to enjoy the full experience.',
      'vmn.rec.label': 'RECOMMENDED',
      'vmn.rec.value': 'Desktop · Tablet in landscape mode',
      'vmn.btn.home': 'BACK TO HOME',
      'vmn.btn.share': 'SEND LINK TO ME',
      // Shop, product categories (front card)
      'pcat.cohiba': 'CUBA · FULL-MEDIUM · PREMIUM', 'pcat.davidoff': 'DOM. REPUBLIC · MILD-MEDIUM · ROBUSTO',
      'pcat.montecristo': 'CUBA · MEDIUM · TORPEDO', 'pcat.opusx': 'DOM. REPUBLIC · FULL · PREMIUM',
      'pcat.house': 'CUBA · MILD · HOUSE BLEND', 'pcat.romeo': 'CUBA · MEDIUM · ROBUSTO',
      'pcat.guillotine': 'ACCESSORY · CUT', 'pcat.lighter': 'ACCESSORY · FIRE',
      'pcat.flask': 'ACCESSORY · FLASK', 'pcat.stones': 'ACCESSORY · SPIRITS',
      'pcat.connoisseur': 'GIFT SET · PREMIUM', 'pcat.starter': 'GIFT SET · BEGINNER', 'pcat.whiskyduo': 'GIFT SET · SPIRITS',
      // Shop, missing product tags
      'tag.wood': 'Wood', 'tag.herbs': 'Herbs', 'tag.earth': 'Earth',
      'tag.berries': 'Berries', 'tag.sweet': 'Sweet', 'tag.beginner': 'Beginner',
      // Shop, product names (translatable)
      'pname.lighter': 'Torch Lighter', 'pname.flask': 'Engraved Hip Flask',
      'pname.stones': 'Soapstone Whiskey Set', 'pname.connoisseur': 'Connoisseur Gift Box',
      'pname.starter': 'Beginner Cigar Set', 'pname.whiskyduo': 'Whisky & Cigar Duo',
      // Membership matrix column
      'mem.col.mem': 'Membership',
      // Prices / billing
      'price.monthly': '€129 / month', 'price.yearly': '€1,390 / year',
      'checkout.yearly': 'yearly', 'checkout.mem.line': 'Dunkelblatt Membership',
      // Reservation modal times & persons
      'bkm.t18': '6:00 PM', 'bkm.t19': '7:00 PM', 'bkm.t20': '8:00 PM', 'bkm.t21': '9:00 PM',
      'bkm.p12plus': 'More than 12 persons',
      // A11y test mode widget
      'a11y.panel.title': 'TEST<br>MODE',
      'a11y.btn.on': 'IMAGES ON', 'a11y.btn.off': 'IMAGES OFF',
      'a11y.btn.hint': 'Show alt texts & badges',
      'a11y.tab.aria': 'Open accessibility test mode',
      'a11y.tab.txt': 'TEST MODE',
      'a11y.badge.deco': '[Decorative – correctly hidden]',
      'a11y.badge.missing': '[No alt text – WCAG violation]',
      // Image alt texts (data-i18n-alt)
      'alt.logo.agegate': 'Dunkelblatt Logo',
      'alt.logo.nav': 'Dunkelblatt Logo',
      'alt.logo.footer': 'Dunkelblatt Logo',
      'alt.social.ig': 'Dunkelblatt on Instagram',
      'alt.social.fb': 'Dunkelblatt on Facebook',
      'alt.social.li': 'Dunkelblatt on LinkedIn',
      'alt.home.salon': 'The Salon, fireplace room with leather armchairs',
      'alt.home.bib': 'The Library, wood panelling and bookcase',
      'alt.home.cave': 'The Cave, brick vault ceiling with private bar',
      'alt.shop.cigars': 'Cigar selection at the Dunkelblatt Shop',
      'alt.shop.sets': 'Elegant cigar gift set',
      'alt.shop.acc': 'Cigar accessories at the Dunkelblatt Shop',
      'alt.virtual': 'Dunkelblatt Virtual Lounge',
      'alt.room.salon': 'The Salon with fireplace, leather armchairs, and bar area',
      'alt.room.bib': 'The Library with bookcase and seating',
      'alt.room.humidor': 'The Humidor Room with cigar shelves and glass walls',
      'alt.room.cave': 'The Cave with brick vault ceiling and private bar',
      'alt.event.meetgreet': 'Event image: Members Meet & Greet',
      'alt.event.business': 'Event image: Business Dinner & Cigars',
      'alt.event.gentleman': "Event image: The Gentleman's Evening",
      'alt.event.members': 'Event image: Members Evening',
      'alt.event.cuban': 'Event image: Cuban Night',
      'alt.event.whisky': 'Event image: Grand Whisky Tasting Night',
      'alt.about.entrance': 'Entrance to the Dunkelblatt Lounge',
      'alt.moritz': 'Portrait of Moritz Rogner, co-founder',
      'alt.moritz.sig': 'Handwritten signature of Moritz Rogner',
      'alt.duhan': 'Portrait of Duhan Sentürk, co-founder',
      'alt.duhan.sig': 'Handwritten signature of Duhan Sentürk',
      'alt.oliver': 'Portrait of Oliver Strauch, co-founder',
      'alt.oliver.sig': 'Handwritten signature of Oliver Strauch',
    }
  };

  // ── English room data (overrides) ─────────────────────
  window.I18N_ROOMS_EN = {
    salon: {
      title: 'The Salon', meta: 'SOCIAL ROOM · UP TO 12 PERSONS',
      desc: 'The Salon is the most generous room at Dunkelblatt. A fireplace, dark wood, leather sofas, and a bar shelf create a warm setting for evenings where conversation and pleasure take centre stage.\n\nAt 38 m² and space for up to 12 guests, the Salon is ideal for private gatherings, tastings, small celebrations, and dinners.',
      capacity: '12 Persons', entrance: 'Social room with fireplace', accessType: 'Open to reservation',
      amenities: ['Fireplace area', 'Leather sofas and armchairs', 'Bar shelf', 'Generous seating', 'Large table area', 'Dimmable lighting', 'Chess board'],
      atmosphere: ['Sociable', 'Warm', 'Classic', 'Open'],
      suitableFor: ['Private evenings and larger gatherings', 'Tastings', 'Small celebrations', 'Lounge dinners'],
      specialText: 'With direct bar access, a fireplace, and generous seating, the Salon is the most sociable of the four rooms. For evenings where space for conversation and pleasure are equally important.',
      imgAlts: ['The Salon with fireplace, leather armchairs, and bar area', 'The Salon, seating area', 'The Salon, atmosphere and details'],
    },
    bibliothek: {
      title: 'The Library', meta: 'CONVERSATION ROOM · UP TO 6 PERSONS',
      desc: 'The Library is the most secluded room at Dunkelblatt. Wood panelling, a bookcase, and subdued lighting create a quiet setting for conversations that should remain undisturbed.\n\nAt 22 m² and space for up to 6 guests, the room is ideal for personal meetings, quiet tastings, and confidential conversations.',
      capacity: '6 Persons', entrance: 'Discreet conversation room', accessType: 'Open to reservation',
      amenities: ['Wood panelling', 'Bookcase', 'Leather armchairs', 'Bar trolley', 'Dimmable lighting', 'Chess board', 'Reading spot', 'Internal access'],
      atmosphere: ['Quiet', 'Confidential', 'Discreet', 'Focused'],
      suitableFor: ['Confidential conversations', 'Small groups up to 6 persons', 'Personal meetings', 'Quiet tastings'],
      specialText: 'The most secluded room at Dunkelblatt. Ideal when discretion and focus are paramount, less stage, more retreat.',
      imgAlts: ['The Library with bookcase and seating', 'The Library, wood panelling and reading area', 'The Library, details and atmosphere'],
    },
    humidor: {
      title: 'The Humidor Room', meta: 'CIGAR ROOM · MEMBERS',
      desc: 'The Humidor Room places the cigar selection at the centre. Glass walls and floor-to-ceiling shelves create a focused setting for personal consultation, selection, and tasting directly from the collection.\n\nThe room is reserved for members and suits small groups of up to 4 persons who wish to take their time with their selection.',
      capacity: '4 Persons', entrance: 'Curated cigar room', accessType: 'Member',
      amenities: ['Floor-to-ceiling cigar shelves', 'Glass walls', 'Consultation table', 'Seating area', 'Warm presentation lighting', 'Climate-controlled', 'Curated selection', 'Members service'],
      atmosphere: ['Focused', 'Expert', 'Quiet', 'Personal'],
      suitableFor: ['Cigar selection and consultation', 'Small tastings', 'Private enjoyment', 'Personal recommendations'],
      specialText: 'Direct access to the collection. No catalogue, personal consultation at the shelf. For members who take their time with their selection.',
      imgAlts: ['The Humidor Room with cigar shelves and glass walls', 'The Humidor Room, consultation area', 'The Humidor Room, collection details'],
    },
    cave: {
      title: 'The Cave', meta: 'VAULT LOUNGE · MEMBERS',
      desc: 'The Cave is the secluded members room for larger private bookings. A brick vault ceiling, private bar, and generous seating create a club atmosphere deliberately separate from the open lounge area.\n\nAt 52 m² and space for up to 20 guests, The Cave is ideal for private dinners, private tastings, and special occasions. The room is reserved for members.',
      capacity: '20 Persons', entrance: 'Secluded vault lounge', accessType: 'Member',
      amenities: ['Brick vault ceiling', 'Private bar', 'Generous seating', 'Flexible seating layout', 'Lounge seats', 'Dimmable lighting', 'Cigar cabinet', 'Separate entrance'],
      atmosphere: ['Secluded', 'Dark', 'Club-like', 'Private'],
      suitableFor: ['Private dinners', 'Private tastings', 'Member bookings', 'Private celebrations and special occasions'],
      specialText: 'The Cave offers the largest capacity and most enclosed atmosphere. A private bar, vault ceiling, and flexible seating make it the right choice for private evenings within the membership circle.',
      imgAlts: ['The Cave with brick vault ceiling and private bar', 'The Cave, seating area', 'The Cave, atmosphere and details'],
    },
  };

  // ── English event data (overrides) ────────────────────
  window.I18N_EVENTS_EN = {
    'whisky-tasting': {
      title: 'Grand Whisky Tasting Night', badge: 'TASTING',
      datum: 'May 16, 2026', uhrzeit: '7:30 PM – 11:00 PM',
      ort: 'The Cave', format: 'Guided whisky tasting', zugang: 'Members & guests by request',
      intro: 'A curated evening for lovers of aged whiskies. Selected expressions from Scotland, Ireland, and Japan will be tasted, accompanied by carefully paired cigars from the Dunkelblatt selection. The focus is on origin, ageing, cask character, and a relaxed exchange in a small gathering.',
      highlights: ['Over 20 selected whiskies', 'Guided tasting with background knowledge', 'Matching cigar recommendations', 'Quiet atmosphere in a small group'],
      ablauf: [{ zeit: '7:30 PM', text: 'Arrival & aperitif' }, { zeit: '8:00 PM', text: 'Introduction to origin and cask ageing' }, { zeit: '8:30 PM', text: 'Guided tasting' }, { zeit: '10:00 PM', text: 'Free exchange in the lounge' }],
      begleitung: 'Aged single malts, Japanese whiskies, and selected cigars with notes of wood, cocoa, and coffee.',
    },
    'cuban-night': {
      title: 'Cuban Night', badge: 'LOUNGE EVENT',
      datum: 'May 22, 2026', uhrzeit: '8:00 PM – 12:00 AM',
      ort: 'Main Lounge', format: 'Themed evening', zugang: 'Members & guests by request',
      intro: 'Cuban Night brings Caribbean calm, classic drinks, and selected cigars to the Dunkelblatt Lounge. The evening is deliberately relaxed: warm music, premium drinks, and conversations in a quiet atmosphere.',
      highlights: ['Cuban-inspired drinks', 'Selected cigars from Cuba and the Dominican Republic', 'Lounge music and dimmed lighting', 'A relaxed evening without a fixed programme'],
      ablauf: [{ zeit: '8:00 PM', text: 'Reception in the Main Lounge' }, { zeit: '8:30 PM', text: 'House drink recommendation' }, { zeit: '9:00 PM', text: 'Cigar and pairing presentation' }, { zeit: 'From 10:00 PM', text: 'Free lounge evening' }],
      begleitung: 'Mojitos, dark rum, mild to medium-strength cigars, and light savoury snacks.',
    },
    'members-evening': {
      title: 'Members Evening', badge: 'MEMBERS EVENING',
      datum: 'June 5, 2026', uhrzeit: '7:00 PM – 10:30 PM',
      ort: 'The Salon', format: 'Members-only evening', zugang: 'Active members only',
      intro: 'A quiet evening for Dunkelblatt Members. The focus is on new arrivals from the humidor, selected spirit rarities, and personal exchange in a small gathering.',
      highlights: ['Exclusive access to the Humidor Room', 'Introduction of new cigars', 'Small selection of rare spirits', 'Personal exchange with other members'],
      ablauf: [{ zeit: '7:00 PM', text: 'Reception in the Humidor Room' }, { zeit: '7:30 PM', text: 'Introduction of new selections' }, { zeit: '8:15 PM', text: 'Shared pairing' }, { zeit: 'From 9:00 PM', text: 'Open gathering' }],
      begleitung: 'Rarities from the humidor, aged rum, cognac, and selected full-bodied cigars.',
    },
    'gentlemans-evening': {
      title: "The Gentleman's Evening", badge: 'GENTLEMAN NIGHT',
      datum: 'June 12, 2026', uhrzeit: '7:30 PM – 11:30 PM',
      ort: 'The Library', format: 'Lounge evening', zugang: 'Members & guests by request',
      intro: "An evening for quiet conversation, classic drinks, and refined atmosphere. The Gentleman's Evening combines lounge culture, chess, discourse, and selected house cigars.",
      highlights: ['Quiet conversational atmosphere', 'Chess and card tables', 'Classic drinks', 'Selected cigar recommendations'],
      ablauf: [{ zeit: '7:30 PM', text: 'Reception' }, { zeit: '8:00 PM', text: 'Opening of the lounge tables' }, { zeit: '8:30 PM', text: 'Cigar recommendation of the evening' }, { zeit: 'From 9:00 PM', text: 'Free evening with conversations and games' }],
      begleitung: 'Classic drinks, espresso, dark rum, and medium-bodied cigars with wood and leather notes.',
    },
    'business-dinner': {
      title: 'Business Dinner & Cigars', badge: 'BUSINESS EVENT',
      datum: 'June 25, 2026', uhrzeit: '6:30 PM – 11:00 PM',
      ort: 'The Cave', format: 'Private business dinner', zugang: 'By request',
      intro: 'The Cave provides a private setting for business dinners, confidential conversations, and stylish hosting moments. The event suits small groups seeking a quiet, high-quality environment.',
      highlights: ['Private area for up to 20 persons', 'Individual table arrangement', 'Aperitif and digestif concept', 'Optional cigar pairing after dinner'],
      ablauf: [{ zeit: '6:30 PM', text: 'Reception & aperitif' }, { zeit: '7:00 PM', text: 'Dinner in the private area' }, { zeit: '9:00 PM', text: 'Digestif & cigar recommendation' }, { zeit: 'From 10:00 PM', text: 'Farewell in The Cave' }],
      begleitung: 'Aged spirits, espresso, dark chocolate, and subtle cigar recommendations on request.',
    },
    'meet-greet': {
      title: 'Members Meet & Greet', badge: 'MEET & GREET',
      datum: 'July 10, 2026', uhrzeit: '7:00 PM – 10:00 PM',
      ort: 'Main Lounge', format: 'Members-only exchange', zugang: 'Active members only',
      intro: 'A relaxed evening for existing and new Dunkelblatt Members. The focus is on exchange, news from the house, and a quiet opportunity to get to know others within the community.',
      highlights: ['Exchange with other members', 'Brief news from the lounge', 'Preview of upcoming events', 'Relaxed evening without a formal dress code'],
      ablauf: [{ zeit: '7:00 PM', text: 'Arrival' }, { zeit: '7:30 PM', text: 'Welcome & brief house news' }, { zeit: '8:00 PM', text: 'Open conversation rounds' }, { zeit: 'From 9:00 PM', text: 'Free lounge wind-down' }],
      begleitung: 'Light drinks, non-alcoholic alternatives, espresso, and subtle cigar recommendations.',
    },
  };

  // ── Core i18n functions ────────────────────────────────
  var _lang = (function () {
    try { return localStorage.getItem('db-lang') || 'de'; } catch (e) { return 'de'; }
  })();

  window.getLang = function () { return _lang; };

  window.t = function (key) {
    var dict = STRINGS[_lang] || STRINGS.de;
    return dict[key] !== undefined ? dict[key] : (STRINGS.de[key] !== undefined ? STRINGS.de[key] : key);
  };

  window.setLang = function (lang) {
    _lang = (lang === 'en') ? 'en' : 'de';
    try { localStorage.setItem('db-lang', _lang); } catch (e) {}
    window.applyI18n();
    if (typeof _a11yModeActive !== 'undefined' && _a11yModeActive) {
      document.querySelectorAll('.db-a11y-badge').forEach(function (b) { b.remove(); });
      document.querySelectorAll('img').forEach(function (img) {
        if (typeof injectA11yBadge === 'function') injectA11yBadge(img);
      });
    }
    if (typeof renderHomeEvents === 'function') renderHomeEvents();
    if (typeof updateAuthHeader === 'function') updateAuthHeader();
    if (typeof updateEventButtons === 'function') updateEventButtons();
    if (typeof updateMemberEventButtons === 'function') updateMemberEventButtons();
    if (typeof markPastEvents === 'function') markPastEvents();
    if (typeof renderCart === 'function') renderCart();
    if (typeof updateMembershipPage === 'function') updateMembershipPage();
  };

  window.applyI18n = function () {
    document.documentElement.lang = _lang;
    document.documentElement.setAttribute('data-lang', _lang);

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = window.t(el.dataset.i18n);
      if (typeof v === 'string') el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var v = window.t(el.dataset.i18nHtml);
      if (typeof v === 'string') el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var v = window.t(el.dataset.i18nPlaceholder);
      if (typeof v === 'string') el.placeholder = v;
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach(function (el) {
      var v = window.t(el.dataset.i18nAriaLabel);
      if (typeof v === 'string') el.setAttribute('aria-label', v);
    });
    document.querySelectorAll('[data-i18n-data-name]').forEach(function (el) {
      var v = window.t(el.dataset.i18nDataName);
      if (typeof v === 'string') el.dataset.name = v;
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
      var v = window.t(el.dataset.i18nAlt);
      if (typeof v === 'string') el.alt = v;
    });

    var langBtn = document.getElementById('nav-lang-btn');
    if (langBtn) langBtn.setAttribute('aria-label', window.t('aria.lang'));
    document.querySelectorAll('[data-lang-label]').forEach(function (el) {
      el.textContent = _lang === 'en' ? 'DE' : 'EN';
    });
  };
}());
