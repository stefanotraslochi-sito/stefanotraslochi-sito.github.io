// Fumetto WhatsApp in basso a sinistra: rifatto uguale al widget di Selly di oggi (testi, posizione, aspetto, animazioni,
// aperto/chiuso, X che lo nasconde per 24 ore). Letto sul sito vero martedì 8 dicembre 2026 (foto e misure in «foto prove/whatsapp»).
// Differenza voluta (Simone, martedì 8 dicembre 2026): il modulo non va più al WhatsApp Business di Selly. All'invio:
// (1) mail a Stefano con EmailJS, stesso modello del modulo principale (assets/js/config.js);
// (2) apre WhatsApp sulla chat di Stefano (320 892 1103) col messaggio già scritto: il visitatore preme Invia in WhatsApp.
// Nessuna pagina di ringraziamento e nessun evento nuovo: le conversioni di GTM non cambiano.
// Finché le chiavi di EmailJS sono vuote la mail non parte e il fumetto mostra «Invio non riuscito. Chiamaci al 320 892 1103».
(function () {
  'use strict';
  if (window.__fumettoWhatsapp) return;
  window.__fumettoWhatsapp = true;

  var CFG = (window.SITO && window.SITO.emailjs) || {};
  var VENDOR = '/assets/vendor/intl-tel-input/';
  // WhatsApp di Stefano, 320 892 1103 (Simone, martedì 8 dicembre 2026). MAI il numero WhatsApp Business di Selly.
  var WA_URL = 'https://wa.me/393208921103?text=';
  var CHIAVE_CHIUSO = 'fumetto-whatsapp-chiuso';   // come Selly: {value:true, expires_at} per 24 ore
  var CHIAVE_NOME = 'fumetto-whatsapp-nome';       // come Selly («Ben tornato {{name}}…») dopo un invio riuscito
  var GIORNO = 24 * 60 * 60 * 1000;
  var RITARDO = 1200;                               // oggi compare circa 1-2 secondi dopo il caricamento

  // Testi di oggi (impostazioni del widget lette dal sito vero)
  var T = {
    prompt: 'Ciao puoi contattarci anche su WhatsApp!',
    ritorno: 'Ben tornato {{name}}, come possiamo aiutarti oggi?',
    titolo: 'Come possiamo aiutarti?',
    sotto: 'Per avviare la chat compila il modulo qui in basso.\n\nGrazie!',
    consenso: 'Inviando il messaggio accetti di ricevere la nostra risposta su WhatsApp.',
    orario: 'Orario in cui preferisci essere ricontattato/a',
    invia: 'Invia messaggio',
    ricevuto: 'Messaggio ricevuto!',
    risposta: 'Un consulente specializzato ti risponderà quanto prima.',
    obbligatorio: 'Obbligatorio',
    nonValido: 'Valore non valido',
    riprova: 'Riprova',
    apri: 'Seleziona per aprire il widget della chat',
    chiudi: 'Seleziona per chiudere il widget della chat',
    chiudiMsg: 'Chiudi questo messaggio'
  };
  // Orario e spunta come nel modulo della pagina (Simone, giovedì 24 dicembre 2026). Le fasce sono quelle di FASCE in lavoro/costruisci.py:
  // se cambiano là, si cambiano anche qui. La spunta è facoltativa e parte vuota, come nel modulo.
  var ORARI = ['Qualsiasi orario va bene', '07:30 - 09:00', '09:00 - 10:00', '10:00 - 11:00', '11:00 - 12:00', '12:00 - 13:00', '13:00 - 14:00',
    '14:00 - 15:00', '15:00 - 16:00', '16:00 - 17:00', '17:00 - 18:00', '18:00 - 19:00', '19:00 - 20:00'];
  var PRIVACY_HTML = 'Confermo di aver letto l\'informativa contenuta nella <a href="https://www.iubenda.com/privacy-policy/93713323" target="_blank" rel="noopener noreferrer nofollow">Privacy Policy</a> e Acconsento al trattamento dei miei dati personali per l\'invio tramite email di comunicazioni informative e/o promozionali.';
  var ERRORE_HTML = 'Invio non riuscito. Chiamaci al <a href="tel:3208921103">320 892 1103</a>';

  // Telefono vero: stessa prova che fa Selly (i tablet no). Sul telefono la finestra si apre quasi a tutto schermo.
  var UA = navigator.userAgent || '';
  var TELEFONO = !/iPad|Android.*Tablet|Kindle|Silk/i.test(UA) &&
    /(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|Android|Silk|lge |maemo|midp|mmp|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows (ce|phone)|xda|xiino/i.test(UA);
  var IOS = /iPad|iPhone|iPod/.test(UA) || (UA.indexOf('Macintosh') > -1 && 'ontouchend' in document);

  var SVG_WA = '<svg width="26" height="26" viewBox="0 0 360 362" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M307.546 52.5655C273.709 18.685 228.706 0.0171895 180.756 0C81.951 0 1.53846 80.404 1.50408 179.235C1.48689 210.829 9.74646 241.667 25.4319 268.844L0 361.736L95.0236 336.811C121.203 351.096 150.683 358.616 180.679 358.625H180.756C279.544 358.625 359.966 278.212 360 179.381C360.017 131.483 341.392 86.4547 307.546 52.5741V52.5655ZM180.756 328.354H180.696C153.966 328.346 127.744 321.16 104.865 307.589L99.4242 304.358L43.034 319.149L58.0834 264.168L54.5423 258.53C39.6304 234.809 31.749 207.391 31.7662 179.244C31.8006 97.1036 98.6334 30.2707 180.817 30.2707C220.61 30.2879 258.015 45.8015 286.145 73.9665C314.276 102.123 329.755 139.562 329.738 179.364C329.703 261.513 262.871 328.346 180.756 328.346V328.354ZM262.475 216.777C257.997 214.534 235.978 203.704 231.869 202.209C227.761 200.713 224.779 199.966 221.796 204.452C218.814 208.939 210.228 219.029 207.615 222.011C205.002 225.002 202.389 225.372 197.911 223.128C193.434 220.885 179.003 216.158 161.891 200.902C148.578 189.024 139.587 174.362 136.975 169.875C134.362 165.389 136.7 162.965 138.934 160.739C140.945 158.728 143.412 155.505 145.655 152.892C147.899 150.279 148.638 148.406 150.133 145.423C151.629 142.432 150.881 139.82 149.764 137.576C148.646 135.333 139.691 113.287 135.952 104.323C132.316 95.5909 128.621 96.777 125.879 96.6309C123.266 96.5019 120.284 96.4762 117.293 96.4762C114.302 96.4762 109.454 97.5935 105.346 102.08C101.238 106.566 89.6691 117.404 89.6691 139.441C89.6691 161.478 105.716 182.785 107.959 185.776C110.202 188.767 139.544 234.001 184.469 253.408C195.153 258.023 203.498 260.782 210.004 262.845C220.731 266.257 230.494 265.776 238.212 264.624C246.816 263.335 264.71 253.786 268.44 243.326C272.17 232.866 272.17 223.893 271.053 222.028C269.936 220.163 266.945 219.037 262.467 216.794L262.475 216.777Z" fill="#ffff"/></svg>';
  var SVG_X = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 23.8 23.9" aria-hidden="true"><path d="M13.3 11.9L23.5 22.2C23.9 22.6 23.9 23.2 23.5 23.6 23.3 23.8 23.1 23.9 22.8 23.9 22.6 23.9 22.3 23.8 22.1 23.6L11.9 13.4 1.7 23.6C1.5 23.8 1.2 23.9 1 23.9 0.7 23.9 0.5 23.8 0.3 23.6 -0.1 23.2-0.1 22.6 0.3 22.2L10.5 11.9 0.3 1.7C-0.1 1.3-0.1 0.7 0.3 0.3 0.7-0.1 1.3-0.1 1.7 0.3L11.9 10.5 22.1 0.3C22.5-0.1 23.1-0.1 23.5 0.3 23.9 0.7 23.9 1.3 23.5 1.7L13.3 11.9Z"/></svg>';
  var SVG_GIU = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M5 7.5L10 12.5L15 7.5" stroke="#ffff" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_INVIA = '<svg width="18" height="16" viewBox="0 0 18 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M7.75036 8.00031H3.16702M3.09648 8.24323L1.15071 14.0555C0.997847 14.5121 0.921417 14.7404 0.976267 14.881C1.0239 15.0031 1.1262 15.0957 1.25244 15.1309C1.3978 15.1715 1.61736 15.0727 2.05647 14.8751L15.9827 8.60826C16.4113 8.41539 16.6256 8.31895 16.6918 8.18499C16.7494 8.0686 16.7494 7.93203 16.6918 7.81564C16.6256 7.68168 16.4113 7.58524 15.9827 7.39237L2.05161 1.12342C1.61383 0.926414 1.39493 0.827912 1.24971 0.868319C1.1236 0.90341 1.0213 0.995732 0.973507 1.1176C0.91847 1.25793 0.994084 1.48574 1.14531 1.94137L3.09702 7.82159C3.12299 7.89984 3.13598 7.93897 3.14111 7.97899C3.14565 8.0145 3.14561 8.05045 3.14097 8.08594C3.13574 8.12595 3.12265 8.16504 3.09648 8.24323Z" stroke="#ffff" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_SPUNTA_CASELLA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.73,12.91 8.1,19.28 22.79,4.59"/></svg>';
  var SVG_OK = '<svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M6.5 11L9.5 14L15.5 8M21 11C21 16.5228 16.5228 21 11 21C5.47715 21 1 16.5228 1 11C1 5.47715 5.47715 1 11 1C16.5228 1 21 5.47715 21 11Z" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_ATTENZIONE = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 5.33333V8M8 10.6667H8.00667M14.6667 8C14.6667 11.6819 11.6819 14.6667 8 14.6667C4.3181 14.6667 1.33333 11.6819 1.33333 8C1.33333 4.3181 4.3181 1.33333 8 1.33333C11.6819 1.33333 14.6667 4.3181 14.6667 8Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function el(tag, cls, testo) { var e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e; }
  function leggi(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function scrivi(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* navigazione privata */ } }
  function promptNascosto() { var v = leggi(CHIAVE_CHIUSO); return !!(v && v.value && v.expires_at > Date.now()); }
  function nascondiPrompt24h() { scrivi(CHIAVE_CHIUSO, { value: true, expires_at: Date.now() + GIORNO }); }

  var host, root, wa, prompt, tondo, finestra, corpo, vista, iti = null, itiCaricato = null;
  var aperto = false, stato = 'inizio';
  var valori = { full_name: '', phone: '', email: '', orario: '', messaggio: '' };
  var privacy = false;
  var campi = {};

  function caricaIti() {
    if (itiCaricato) return itiCaricato;
    itiCaricato = new Promise(function (ok) {
      if (window.intlTelInput) return ok();
      var s = document.createElement('script');
      s.src = VENDOR + 'intlTelInput.min.js';
      s.onload = function () { ok(); };
      s.onerror = function () { ok(); };   // senza la libreria il campo resta un campo telefono normale
      document.head.appendChild(s);
    });
    return itiCaricato;
  }

  function costruisci() {
    host = document.createElement('div');
    host.id = 'fumetto-whatsapp';
    document.body.appendChild(host);
    root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    var l1 = document.createElement('link'); l1.rel = 'stylesheet'; l1.href = VENDOR + 'intlTelInput.min.css';
    var l2 = document.createElement('link'); l2.rel = 'stylesheet'; l2.href = '/assets/css/whatsapp.css';
    root.appendChild(l1); root.appendChild(l2);
    wa = el('div', 'wa' + (TELEFONO ? ' telefono' : '') + (IOS ? ' ios' : ''));
    root.appendChild(wa);

    tondo = el('button', 'tondo');
    tondo.type = 'button';
    tondo.setAttribute('aria-label', T.apri);
    tondo.innerHTML = '<span class="icona">' + SVG_WA + '</span>';
    tondo.addEventListener('click', function () { aperto ? chiudi() : apri(); });

    if (!promptNascosto()) {
      prompt = el('div', 'prompt');
      var bolla = el('div', 'prompt-bolla');
      var nome = leggi(CHIAVE_NOME);
      var testo = el('div', 'prompt-testo', nome ? T.ritorno.replace('{{name}}', nome) : T.prompt);
      var x = el('button', 'prompt-chiudi');
      x.type = 'button';
      x.setAttribute('aria-label', T.chiudiMsg);
      x.innerHTML = SVG_X;
      x.addEventListener('click', function (e) { e.stopPropagation(); nascondiPrompt24h(); togliPrompt(); });
      bolla.appendChild(testo); bolla.appendChild(x);
      bolla.addEventListener('click', apri);
      prompt.appendChild(bolla);
      wa.appendChild(prompt);
    }
    wa.appendChild(tondo);
    caricaIti();
  }

  function togliPrompt() { if (prompt && prompt.parentNode) prompt.parentNode.removeChild(prompt); prompt = null; }

  function apri() {
    aperto = true;
    nascondiPrompt24h();   // come Selly: aperta una volta, il fumetto non torna per 24 ore
    togliPrompt();
    if (!finestra) costruisciFinestra();
    wa.classList.add('aperto');
    finestra.style.display = '';
    tondo.setAttribute('aria-label', T.chiudi);
    if (TELEFONO) tondo.style.display = 'none';
    if (stato === 'inizio') mostraModulo();
  }

  function chiudi() {
    aperto = false;
    raccogli();
    wa.classList.remove('aperto');
    if (finestra) finestra.style.display = 'none';
    tondo.setAttribute('aria-label', T.apri);
    tondo.style.display = '';
    if (TELEFONO) tondo.focus();
  }

  function costruisciFinestra() {
    finestra = el('div', 'finestra');
    finestra.setAttribute('role', 'dialog');
    finestra.setAttribute('aria-label', T.titolo);
    var testa = el('div', 'testa');
    testa.appendChild(el('div', 'testa-cornice'));
    var av = el('img', 'avatar avatar-testa'); av.src = '/assets/img/whatsapp-avatar.webp'; av.alt = 'Avatar'; av.width = 46; av.height = 46;
    testa.appendChild(av);
    var tit = el('div', 'testa-titolo'); var h = el('div', null, T.titolo); h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '1'); tit.appendChild(h);
    testa.appendChild(tit);
    var giu = el('button', 'testa-chiudi'); giu.type = 'button'; giu.setAttribute('aria-label', T.chiudi); giu.innerHTML = SVG_GIU;
    giu.addEventListener('click', chiudi);
    testa.appendChild(giu);
    finestra.appendChild(testa);

    corpo = el('div', 'corpo');
    var st = el('div', 'sotto-titolo');
    var av2 = el('img', 'avatar avatar-msg'); av2.src = '/assets/img/whatsapp-avatar.webp'; av2.alt = 'Avatar'; av2.width = 32; av2.height = 32;
    st.appendChild(av2);
    var b = el('div', 'bolla-ricevuta'); b.appendChild(el('div', null, T.sotto)); st.appendChild(b);
    corpo.appendChild(st);
    vista = el('div', 'vista');
    corpo.appendChild(vista);
    finestra.appendChild(corpo);
    wa.appendChild(finestra);
  }

  function campo(nome, tipo, segnaposto) {
    var box = el('div', 'campo');
    var inp = el(tipo === 'textarea' ? 'textarea' : 'input');
    if (tipo === 'textarea') inp.rows = 4; else inp.type = tipo;
    inp.name = nome; inp.placeholder = segnaposto; inp.setAttribute('aria-label', segnaposto);
    if (nome === 'phone') inp.autocomplete = 'off';
    inp.value = valori[nome] || '';
    box.appendChild(inp);
    inp.addEventListener('input', function () { var e = box.querySelector('.campo-errore'); if (e) box.removeChild(e); });
    campi[nome] = { box: box, input: inp };
    return box;
  }

  function campoOrario() {
    var box = el('div', 'campo campo-orario');
    var sel = el('select');
    sel.name = 'orario'; sel.setAttribute('aria-label', T.orario);
    var vuota = el('option', null, T.orario); vuota.value = ''; sel.appendChild(vuota);
    ORARI.forEach(function (o) { var v = el('option', null, o); v.value = o; sel.appendChild(v); });
    sel.value = valori.orario || '';
    sel.classList.toggle('vuoto', !sel.value);
    box.appendChild(sel);
    sel.addEventListener('change', function () {
      sel.classList.toggle('vuoto', !sel.value);
      var e = box.querySelector('.campo-errore'); if (e) box.removeChild(e);
    });
    campi.orario = { box: box, input: sel };
    return box;
  }

  function mostraModulo() {
    stato = 'inizio';
    vista.innerHTML = '';
    campi = {};
    var mb = el('div', 'modulo-box');
    var form = el('form');
    form.noValidate = true;
    form.innerHTML = '<div class="trappola" aria-hidden="true"><input type="text" name="website" tabindex="-1" autocomplete="off"><input type="text" name="company" tabindex="-1" autocomplete="off"></div>';
    form.appendChild(campo('full_name', 'text', 'Nome'));
    form.appendChild(campo('phone', 'tel', 'Telefono'));
    form.appendChild(campo('email', 'email', 'Email'));
    form.appendChild(campoOrario());
    form.appendChild(campo('messaggio', 'textarea', 'Messaggio'));
    mb.appendChild(form);
    vista.appendChild(mb);

    var cons = el('div', 'consenso');
    var riga = el('div', 'consenso-riga');
    var cas = el('span', 'casella');
    cas.innerHTML = '<input type="checkbox" checked aria-label="Casella di controllo del consenso" aria-labelledby="fumetto-consenso">' + SVG_SPUNTA_CASELLA;
    riga.appendChild(cas);
    var p = el('p', 'consenso-testo', T.consenso); p.id = 'fumetto-consenso';
    riga.appendChild(p);
    cons.appendChild(riga);
    var riga2 = el('div', 'consenso-riga consenso-privacy');
    var cas2 = el('span', 'casella');
    cas2.innerHTML = '<input type="checkbox" name="privacy" aria-labelledby="fumetto-privacy">' + SVG_SPUNTA_CASELLA;
    var spunta2 = cas2.querySelector('input');
    spunta2.checked = privacy;
    spunta2.addEventListener('change', function () { privacy = spunta2.checked; });
    riga2.appendChild(cas2);
    var p2 = el('p', 'consenso-testo'); p2.id = 'fumetto-privacy'; p2.innerHTML = PRIVACY_HTML;
    riga2.appendChild(p2);
    cons.appendChild(riga2);
    vista.appendChild(cons);

    var inv = el('div', 'invio');
    var btn = el('button', 'btn btn-invia');
    btn.type = 'submit';
    btn.setAttribute('aria-label', T.invia);
    btn.innerHTML = '<span class="cta"><span>' + T.invia + '</span>' + SVG_INVIA + '</span>';
    inv.appendChild(btn);
    vista.appendChild(inv);

    var spunta = cas.querySelector('input');
    spunta.addEventListener('change', function () { btn.disabled = !spunta.checked; });   // come Selly: senza consenso non si invia
    btn.addEventListener('click', function (e) { e.preventDefault(); invia(form); });
    form.addEventListener('submit', function (e) { e.preventDefault(); invia(form); });

    caricaIti().then(function () {
      if (!window.intlTelInput || !campi.phone) return;
      iti = window.intlTelInput(campi.phone.input, {
        dropdownContainer: form,
        preferredCountries: ['us', 'gb', 'ca', 'au'],
        initialCountry: 'it',
        utilsScript: VENDOR + 'utils.min.js'
      });
    });
  }

  function raccogli() {
    for (var k in campi) valori[k] = campi[k].input.value;
  }

  function errore(nome, testo) {
    var box = campi[nome].box;
    if (box.querySelector('.campo-errore')) return;
    box.appendChild(el('div', 'campo-errore', testo));
  }

  function telefonoValido(v) {
    if (!v) return false;
    if (iti && window.intlTelInputUtils) return iti.isValidNumber();
    return /^[+\d][\d\s().-]{5,}$/.test(v);
  }

  function invia(form) {
    if (stato !== 'inizio') return;
    raccogli();
    var ok = true;
    if (!valori.full_name.trim()) { errore('full_name', T.obbligatorio); ok = false; }
    if (!telefonoValido(valori.phone.trim())) { errore('phone', T.nonValido); ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valori.email.trim())) { errore('email', T.nonValido); ok = false; }
    if (!valori.orario) { errore('orario', T.obbligatorio); ok = false; }
    if (!valori.messaggio.trim()) { errore('messaggio', T.obbligatorio); ok = false; }
    if (!ok) return;
    var trappola = form.querySelector('[name=website]').value || form.querySelector('[name=company]').value;
    var d = {
      full_name: valori.full_name.trim(),
      phone: (iti && window.intlTelInputUtils) ? iti.getNumber() : valori.phone.trim(),
      email: valori.email.trim(),
      orario: valori.orario,
      consenso: privacy ? 'Sì' : 'No',
      messaggio: valori.messaggio.trim()
    };
    mostraProgresso();
    if (trappola) { setTimeout(fatto, 600); return; }   // robot: niente mail e niente WhatsApp, come se fosse andato
    // 1) la mail a Stefano (rete di sicurezza se il visitatore non preme Invia in WhatsApp)
    var mail = mandaMail(d);
    // 2) WhatsApp con la chat di Stefano e il messaggio già scritto, in una scheda nuova.
    //    Si apre subito, dentro il clic, se no il browser la blocca. Nessuna pagina di ringraziamento: non scatta new_lead.
    var url = WA_URL + encodeURIComponent(testoWhatsapp(d));
    var scheda = null;
    try { scheda = window.open(url, '_blank'); if (scheda) scheda.opener = null; } catch (e) { scheda = null; }
    mail.then(fatto, fallito).then(function () {
      if (!scheda) window.location.href = url;   // scheda bloccata: WhatsApp nella stessa scheda (come Selly sul telefono)
    });
  }

  function testoWhatsapp(d) {
    var righe = ['Ciao, sono ' + d.full_name + '.', d.messaggio, '', 'Telefono: ' + d.phone];
    if (d.email) righe.push('Email: ' + d.email);
    return righe.join('\n');
  }

  function mandaMail(d) {
    if (!CFG.publicKey || !CFG.serviceId || !CFG.templateId) {
      console.error('EmailJS non configurato (assets/js/config.js)');
      return new Promise(function (ok, no) { setTimeout(no, 600); });
    }
    // Un solo modello per il modulo e per il fumetto (Simone, martedì 8 dicembre 2026): nella riga «Provenienza» ({{pagina}}) vanno
    // il fumetto, da dove arriva la persona (stessa regola del modulo, in sito.js) e il messaggio (Simone, martedì 22 dicembre 2026).
    // Se sito.js non si è caricato, la mail parte lo stesso, senza la parte «da dove».
    var da = window.SITO.provenienza ? window.SITO.provenienza() : '';
    if (da) da = (da.indexOf('Diretto') === 0 ? ', ' : ', da ') + da;
    var params = { full_name: d.full_name, phone: d.phone, email: d.email, pagina: 'Fumetto WhatsApp' + da + '. Messaggio: ' + d.messaggio, orario: d.orario, consenso: d.consenso };
    return fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service_id: CFG.serviceId, template_id: CFG.templateId, user_id: CFG.publicKey, template_params: params })
    }).then(function (r) {
      if (r.ok) return true;
      return r.text().then(function (t) { console.error('EmailJS fumetto', r.status, t); throw new Error('EmailJS ' + r.status); });
    });
  }

  function mostraProgresso() {
    stato = 'invio';
    vista.innerHTML = '';
    var pr = el('div', 'progresso');
    var b = el('div', 'bolla-inviata');
    [valori.full_name, valori.phone, valori.email, valori.orario, valori.messaggio].forEach(function (v) { if (v.trim()) b.appendChild(el('div', null, v.trim())); });
    pr.appendChild(b);
    var s = el('div', 'stato-invio'); s.appendChild(el('div', 'rotella')); pr.appendChild(s);
    vista.appendChild(pr);
  }

  function fallito() {
    stato = 'errore';
    var pr = vista.querySelector('.progresso');
    var s = pr.querySelector('.stato-invio'); if (s) pr.removeChild(s);
    var e = el('div', 'errore-invio'); e.setAttribute('role', 'alert');
    e.innerHTML = '<span class="errore-icona" aria-hidden="true">' + SVG_ATTENZIONE + '</span><span>' + ERRORE_HTML + '</span>';
    pr.appendChild(e);
    var r = el('button', 'btn-riprova', T.riprova); r.type = 'button';
    r.addEventListener('click', mostraModulo);   // torna al modulo con i dati già scritti
    pr.appendChild(r);
  }

  function fatto() {
    stato = 'fatto';
    scrivi(CHIAVE_NOME, valori.full_name.trim());
    var pr = vista.querySelector('.progresso');
    var s = pr.querySelector('.stato-invio'); if (s) pr.removeChild(s);
    var riga = el('div', 'sotto-titolo');
    var sp = el('div', 'spunta'); sp.innerHTML = SVG_OK; riga.appendChild(sp);
    var b = el('div', 'bolla-ricevuta');
    b.appendChild(el('div', 'conferma-titolo', T.ricevuto));
    b.appendChild(el('div', 'conferma-sotto', T.risposta));
    riga.appendChild(b);
    pr.appendChild(riga);
  }

  function parti() { setTimeout(costruisci, RITARDO); }
  if (document.readyState === 'complete') parti();
  else window.addEventListener('load', parti);
})();
