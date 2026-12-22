// Stefano Traslochi: le parti che su Selly faceva il suo codice.
// Animazioni d'entrata, contatore, domande frequenti, pulsante che scorre al modulo, modulo (EmailJS), recensioni.
(function () {
  'use strict';

  // 1. Animazioni d'entrata (data-animation-class): si accendono quando l'elemento entra nello schermo
  var animati = document.querySelectorAll('[data-animation-class]:not([data-animation-class=""])');
  function anima(el) {
    var classi = el.getAttribute('data-animation-class').split(/\s+/).filter(Boolean);
    classi.forEach(function (c) { el.classList.add(c); });
    el.style.opacity = '';
    // finita l'entrata resta solo animate__animated, come fa Selly (così l'elemento resta visibile)
    el.addEventListener('animationend', function fine() {
      classi.forEach(function (c) { if (c.indexOf('animate__') === 0 && c !== 'animate__animated') el.classList.remove(c); });
      el.removeEventListener('animationend', fine);
    });
  }
  if ('IntersectionObserver' in window) {
    var oss = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) { if (v.isIntersecting) { anima(v.target); oss.unobserve(v.target); } });
    }, { threshold: 0.1 });
    animati.forEach(function (el) { oss.observe(el); });
  } else {
    animati.forEach(anima);
  }

  // 2. Contatore «Ultimi traslochi disponibili questo mese»: da 30 a 6 in 3 secondi, come oggi
  document.querySelectorAll('.number-counter-wrapper').forEach(function (w) {
    var num = w.querySelector('.counter-value-animated');
    if (!num) return;
    var da = 30, a = 6, durata = 3000, partito = false;
    function parti() {
      if (partito) return; partito = true;
      var t0 = performance.now();
      (function passo(t) {
        var k = Math.min(1, (t - t0) / durata);
        num.textContent = Math.round(da + (a - da) * k);
        if (k < 1) requestAnimationFrame(passo);
      })(t0);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (v, o) { if (v[0].isIntersecting) { parti(); o.disconnect(); } }).observe(w);
    } else { parti(); }
  });

  // 3. Domande frequenti: si apre e si chiude
  document.querySelectorAll('.hl-faq-child').forEach(function (voce) {
    var testa = voce.querySelector('.hl-faq-child-heading');
    var pannello = voce.querySelector('.hl-faq-child-panel');
    if (!testa || !pannello) return;
    testa.style.cursor = 'pointer';
    testa.setAttribute('role', 'button');
    testa.setAttribute('tabindex', '0');
    testa.setAttribute('aria-expanded', 'false');
    function cambia() {
      var aperta = voce.classList.toggle('active');
      testa.classList.toggle('active', aperta);
      testa.setAttribute('aria-expanded', aperta ? 'true' : 'false');
      pannello.setAttribute('style', aperta ? 'height:auto;opacity:1;' : 'height:0;padding:0;opacity:0;');
    }
    testa.addEventListener('click', cambia);
    testa.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cambia(); } });
  });

  // 4. Pulsante «Richiedi un preventivo GRATUITO»: scorre al modulo (su Selly: scroll-to-element section-g0z1goY3wg)
  var bott = document.getElementById('button-NSDBmoPG44_btn');
  var meta = document.getElementById('section-g0z1goY3wg');
  if (bott && meta) bott.addEventListener('click', function () { meta.scrollIntoView({ behavior: 'smooth' }); });

  // 5. Modulo di richiesta: invio con EmailJS (API REST), poi pagina di ringraziamento
  // Provenienza in parole semplici (Simone, martedì 22 dicembre 2026). Le regole sono quelle di Selly («Session source»,
  // guida HighLevel 48001219997), più la scheda Google, lette dall'indirizzo e dal sito di partenza. Non si salva niente nel browser.
  function provenienza() {
    var q = new URLSearchParams(window.location.search);
    var fonte = (q.get('utm_source') || '').toLowerCase();
    var utm = q.has('utm_source') || q.has('utm_medium') || q.has('utm_campaign');
    var da = '';
    try { da = new URL(document.referrer).hostname; } catch (e) { /* nessun sito di partenza */ }
    if (da === window.location.hostname) da = '';
    if (['gclid', 'wbraid', 'gbraid'].some(function (k) { return q.has(k); })) return 'Annuncio Google';
    if (q.has('msclkid')) return 'Annuncio Bing';
    // prima della regola «utm + arrivo da google», che darebbe la scheda per un annuncio
    if (/scheda[\s+]+google/.test(fonte)) return 'Scheda Google';
    if (fonte.indexOf('adwords') >= 0 || (utm && /(^|\.)google\.[a-z.]+$/.test(da))) return 'Annuncio Google';
    if (/(fb|linkedin|twitter|reddit)_ad/.test(fonte) || q.has('ctwa_clid')) return 'Annuncio sui social';
    if (q.has('fbclid') || /(^|\.)(facebook|instagram|threads|linkedin|twitter|x|tiktok|youtube|pinterest|reddit)\.com$|^t\.co$/.test(da)) return 'Social';
    var motore = /(^|\.)(google|yahoo|bing|duckduckgo)\.[a-z.]+$/.exec(da);
    if (motore) return 'Ricerca ' + { google: 'Google', yahoo: 'Yahoo', bing: 'Bing', duckduckgo: 'DuckDuckGo' }[motore[2]];
    if (da) return 'Altro sito: ' + da.replace(/^www\./, '');
    return utm ? 'Altro link' : 'Diretto (non si sa da dove)';
  }
  window.SITO = window.SITO || {};
  window.SITO.provenienza = provenienza; // la usa anche il fumetto (whatsapp.js): la regola resta una sola

  var cfg = (window.SITO && window.SITO.emailjs) || {};
  document.querySelectorAll('form.modulo-richiesta').forEach(function (form) {
    var errore = form.querySelector('.modulo-errore');
    var pulsante = form.querySelector('button[type="submit"]');
    var rotella = form.querySelector('.loader-submit');
    function mostraErrore() {
      if (errore) errore.hidden = false;
      if (pulsante) pulsante.disabled = false;
      if (rotella) rotella.style.display = 'none';
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (errore) errore.hidden = true;
      if (!form.checkValidity()) { form.reportValidity(); return; }
      // trappola per i robot: se il campo nascosto è pieno, non si manda niente
      if (form.elements.sito_web && form.elements.sito_web.value) { window.location.href = window.SITO.paginaGrazie; return; }
      var orario = form.querySelector('.scelta-orario');
      var consenso = form.querySelector('input[name="terms_and_conditions"]');
      var dati = {
        full_name: form.elements.full_name.value.trim(),
        phone: form.elements.phone.value.trim(),
        email: form.elements.email.value.trim(),
        orario: orario ? orario.value : '',
        consenso: consenso && consenso.checked ? 'Sì' : 'No',
        pagina: provenienza(), // riga «Provenienza» della mail
        data: new Date().toLocaleString('it-IT', { timeZone: 'Europe/Rome' })
      };
      if (!cfg.publicKey || !cfg.serviceId || !cfg.templateId) { console.error('EmailJS non configurato (assets/js/config.js)'); mostraErrore(); return; }
      if (pulsante) pulsante.disabled = true;
      if (rotella) rotella.style.display = 'block';
      fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service_id: cfg.serviceId, template_id: cfg.templateId, user_id: cfg.publicKey, template_params: dati })
      }).then(function (r) {
        if (r.ok) { window.location.href = window.SITO.paginaGrazie; }
        else { r.text().then(function (t) { console.error('EmailJS', r.status, t); }); mostraErrore(); }
      }).catch(function (err) { console.error('EmailJS', err); mostraErrore(); });
    });
  });

  // 6. Recensioni (ricreate dal widget di Selly: masonry, 8 alla volta, «Carica altro», data, icona Google)
  var MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
  function data(iso) { var d = new Date(iso); return MESI[d.getMonth()] + ' ' + ('0' + d.getDate()).slice(-2) + ', ' + d.getFullYear(); }
  function iniziali(n) { return n.split(/\s+/).filter(Boolean).slice(0, 2).map(function (p) { return p.charAt(0).toUpperCase(); }).join(''); }
  function el(tag, cls, testo) { var e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e; }
  var STELLA = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="M3.686 15.004c-.215 0-.425-.066-.6-.19-.34-.24-.49-.667-.383-1.068l1.164-4.243L.38 6.74c-.33-.255-.46-.69-.33-1.084.132-.396.495-.67.913-.69l4.485-.227 1.6-4.1C7.206.252 7.58 0 8 0c.417 0 .792.253.948.64l1.607 4.1 4.484.227c.417.02.78.293.914.69.13.394 0 .827-.328 1.084L12.14 9.5l1.165 4.242c.108.4-.045.827-.384 1.067-.34.242-.795.254-1.15.03l-3.766-2.4-3.766 2.4c-.164.106-.356.163-.552.164z"/></svg>';
  var TAGLIO = 150; // come Selly: primi 150 caratteri, poi «... Più»
  function comando(e, fai) {
    e.tabIndex = 0;
    e.setAttribute('role', 'button');
    e.addEventListener('click', fai);
    e.addEventListener('keydown', function (k) { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); fai(); } });
  }
  var contenitori = document.querySelectorAll('[data-recensioni]');
  if (contenitori.length) {
    fetch('/assets/data/recensioni.json').then(function (r) { return r.json(); }).then(function (lista) {
      contenitori.forEach(function (box) {
        var griglia = el('div', 'rec-griglia');
        var altro = el('div', 'rec-altro', 'Carica altro');
        var mostrate = 0;
        function scheda(r) {
          var c = el('div', 'rec-scheda');
          var su = el('div', 'rec-su');
          var voto = el('div', 'rec-voto', String(r.stelle));
          var stelle = el('span', 'rec-stelle');
          stelle.innerHTML = STELLA.repeat(r.stelle);
          stelle.setAttribute('role', 'img');
          stelle.setAttribute('aria-label', r.stelle + ' stelle su 5');
          voto.appendChild(stelle);
          su.appendChild(voto); su.appendChild(el('span', 'rec-data', data(r.data)));
          c.appendChild(su);
          var testo = el('div', 'rec-testo', r.testo);
          c.appendChild(testo);
          if (r.testo.length > TAGLIO) {
            var frase = document.createTextNode(''), piu = el('span', 'rec-piu'), aperto = true;
            var cambia = function () {
              aperto = !aperto;
              frase.data = (aperto ? r.testo : r.testo.slice(0, TAGLIO) + '...') + ' ';
              piu.textContent = aperto ? 'Meno' : 'Più';
            };
            testo.textContent = '';
            testo.appendChild(frase); testo.appendChild(piu);
            comando(piu, cambia);
            cambia();
          }
          var giu = el('div', 'rec-giu');
          giu.appendChild(el('span', 'rec-avatar', iniziali(r.nome)));
          giu.appendChild(el('span', 'rec-nome', r.nome));
          var g = el('img', 'rec-g'); g.src = '/assets/img/google-icon.svg'; g.alt = 'Google'; g.width = 18; g.height = 18;
          giu.appendChild(g);
          c.appendChild(giu);
          return c;
        }
        function carica() {
          lista.slice(mostrate, mostrate + 8).forEach(function (r) { griglia.appendChild(scheda(r)); });
          mostrate += 8;
          altro.hidden = mostrate >= lista.length;
        }
        comando(altro, carica);
        box.appendChild(griglia);
        box.appendChild(altro);
        carica();
      });
    }).catch(function (e) { console.error('recensioni', e); });
  }
})();
