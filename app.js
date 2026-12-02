let datiProgetto = null;
let completate = JSON.parse(localStorage.getItem('abellinum_progress') || '[]');
let qrScanner = null;

const COLORI_MEDAGLIE = [
  { chiaro: '#c02929', scuro: '#8f1d1d' }, // 1. Rosso Pompeiano
  { chiaro: '#2458a6', scuro: '#183c73' }, // 2. Blu Oltremare
  { chiaro: '#2b7a4b', scuro: '#1c5433' }, // 3. Verde Smeraldo
  { chiaro: '#c98a1c', scuro: '#94630d' }, // 4. Ocra Dorata
  { chiaro: '#7b2d8e', scuro: '#521b61' }, // 5. Porpora
  { chiaro: '#1a7f8a', scuro: '#11565e' }, // 6. Ottanio
  { chiaro: '#d45a28', scuro: '#993c16' }, // 7. Terracotta
  { chiaro: '#a8325a', scuro: '#751f3c' }, // 8. Bordeaux
  { chiaro: '#6b7d26', scuro: '#485417' }, // 9. Verde Oliva
  { chiaro: '#3f3d9e', scuro: '#28266e' }  // 10. Indaco
];

fetch('dati.json')
  .then(res => {
    if (!res.ok) throw new Error('File dati.json non trovato (errore ' + res.status + ')');
    return res.json();
  })
  .then(data => {
    datiProgetto = data;
    document.getElementById('site-title').textContent = data.titoloSito;
    document.getElementById('site-subtitle').textContent = data.sottotitolo;

    const progressText = document.getElementById('progress-text');
    progressText.title = 'Clicca per vedere le tue medaglie';
    progressText.style.cursor = 'pointer';
    progressText.addEventListener('click', () => {
      window.location.hash = '#medaglie';
    });

    aggiornaBarra();
    gestisciRotta();
    window.addEventListener('hashchange', gestisciRotta);
  })
  .catch(err => {
    document.getElementById('app-container').innerHTML = `
      <div class="card" style="border: 2px solid red;">
        <h3>Errore di caricamento</h3>
        <p>${err.message}</p>
      </div>
    `;
  });

function creaMedagliaSVG(indice, sbloccata = true, classe = '', larghezza = 68, altezza = 74) {
  const palette = COLORI_MEDAGLIE[indice % COLORI_MEDAGLIE.length];
  const chiaro = sbloccata ? palette.chiaro : '#c8c3ba';
  const scuro = sbloccata ? palette.scuro : '#a39d93';
  const oro = sbloccata ? '#e6c166' : '#d6d2ca';
  const oroScuro = sbloccata ? '#b5892b' : '#b5b0a6';

  const centro = sbloccata
    ? `<polygon points="50,53 54,63 64,63 56,70 59,80 50,74 41,80 44,70 36,63 46,63" fill="#fdfaf3" stroke="${oroScuro}" stroke-width="1" stroke-linejoin="round"/>`
    : `<text x="50" y="77" text-anchor="middle" fill="#fdfaf3" font-size="26" font-weight="bold">?</text>`;

  return `
    <svg class="${classe}" width="${larghezza}" height="${altezza}" style="width: ${larghezza}px; height: ${altezza}px; display: inline-block;" viewBox="0 0 100 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <polygon points="26,6 44,6 54,42 38,42" fill="${scuro}"/>
      <polygon points="74,6 56,6 46,42 62,42" fill="${chiaro}"/>
      <rect x="44" y="34" width="12" height="8" rx="2" fill="${oro}" stroke="${oroScuro}" stroke-width="1.5"/>
      <circle cx="50" cy="68" r="34" fill="${oro}" stroke="${oroScuro}" stroke-width="2"/>
      <circle cx="50" cy="68" r="28" fill="${chiaro}"/>
      <circle cx="50" cy="68" r="24" fill="none" stroke="${oro}" stroke-width="1.5" opacity="0.75"/>
      <path d="M30,52 A28,28 0 0,1 66,46" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.35"/>
      ${centro}
    </svg>
  `;
}

function aggiornaBarra() {
  const tot = datiProgetto.tappe.length;
  const fatte = completate.length;
  document.getElementById('progress-fill').style.width = `${(fatte / tot) * 100}%`;
  document.getElementById('progress-text').textContent = `${fatte} / ${tot} tappe completate • 🏅 Medaglie`;
}

function gestisciRotta() {
  chiudiScanner();
  const hash = window.location.hash.replace('#', '');
  if (hash === 'tappe') {
    mostraTappe();
  } else if (hash === 'medaglie') {
    mostraMedaglie();
  } else if (hash) {
    const tappa = datiProgetto.tappe.find(t => t.id === hash);
    tappa ? mostraTappa(tappa) : mostraIntro();
  } else {
    mostraIntro();
  }
}

function mostraIntro() {
  const container = document.getElementById('app-container');
  const intro = datiProgetto.introduzione;
  container.innerHTML = `
    <div class="card" style="text-align: center; padding: 30px 22px;">
      <span class="badge">Percorso Digitale</span>
      <h2>${intro.titolo}</h2>
      <p style="margin: 14px 0 22px; text-align: left;">${intro.testo}</p>
      <a href="#tappe" class="btn" style="width: 100%; text-align: center;">${intro.testoPulsante}</a>
    </div>
  `;
}

function mostraMedaglie() {
  const container = document.getElementById('app-container');
  const totale = datiProgetto.tappe.length;
  const raccolte = completate.length;

  let grigliaHtml = '';
  datiProgetto.tappe.forEach((t, idx) => {
    const sbloccata = completate.includes(t.id);
    grigliaHtml += `
      <div class="medaglia-card ${sbloccata ? '' : 'bloccata'}" style="background: #fdfaf3; border: 1px solid #e6dcc8; border-radius: 12px; padding: 14px 10px; text-align: center; opacity: ${sbloccata ? '1' : '0.65'};">
        ${creaMedagliaSVG(idx, sbloccata, '', 68, 74)}
        <span class="num" style="display: block; font-size: 0.75rem; font-weight: bold; color: var(--colore-testo-chiaro); text-transform: uppercase; margin-top: 6px;">Tappa ${t.numero}</span>
        <div class="titolo" style="font-size: 0.9rem; font-weight: 600; margin-top: 2px;">${t.titolo}</div>
      </div>
    `;
  });

  container.innerHTML = `
    <div class="card">
      <a href="#tappe" class="btn btn-secondario" style="margin-bottom: 14px;">← Torna alle tappe</a>
      <h2>Le tue Medaglie</h2>
      <p style="color: var(--colore-testo-chiaro); font-size: 0.9rem; margin-top: 4px;">
        Hai conquistato <strong>${raccolte} su ${totale}</strong> medaglie di Abellinum.
      </p>
      <div class="medaglie-grid" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; margin-top: 16px;">
        ${grigliaHtml}
      </div>
    </div>
  `;
}

function mostraTappe() {
  const container = document.getElementById('app-container');
  const totale = datiProgetto.tappe.length;
  const mancanti = totale - completate.length;
  const tutteFatte = mancanti === 0;

  let html = `
    <div class="card" style="background: rgba(201, 166, 107, 0.14); border-style: dashed; text-align: center;">
      <p style="font-size: 0.95rem; margin-bottom: 6px;">
        <strong>${tutteFatte ? 'Esplorazione completata!' : `Ti mancano ancora ${mancanti} ${mancanti === 1 ? 'tappa' : 'tappe'} su ${totale}`}</strong>
      </p>
      <p style="font-size: 0.85rem; color: var(--colore-testo-chiaro); margin-bottom: 14px;">
        Esplora l'area archeologica e inquadra i QR code sui pannelli per sbloccare ogni tappa.
      </p>
      <button id="btn-scan" class="btn" style="width: 100%; margin-top: 0;" onclick="avviaScanner()">
        📷 Scansiona QR Code
      </button>
      <div id="qr-box" style="display: none; margin-top: 14px;">
        <div id="qr-reader" style="width: 100%; border-radius: 10px; overflow: hidden;"></div>
        <button class="btn btn-secondario" style="width: 100%; margin-top: 10px;" onclick="chiudiScanner()">
          Chiudi fotocamera
        </button>
      </div>
      <p id="qr-errore" style="color: var(--colore-errore); font-size: 0.85rem; margin-top: 8px;"></p>
    </div>
  `;

  if (tutteFatte) {
    html += `
      <div class="card" style="border: 2px solid var(--colore-secondario); text-align: center;">
        <h2>Percorso completato!</h2>
        <p>Hai scoperto tutte le tappe della domus di Abellinum.</p>
        <button class="btn" style="width: 100%;" onclick="mostraPopupFinale()">Rivedi il messaggio finale</button>
      </div>
    `;
  }

  datiProgetto.tappe.forEach(t => {
    const fatta = completate.includes(t.id);
    if (fatta) {
      html += `
        <div class="card" style="border-left: 4px solid var(--colore-successo);">
          <span class="badge" style="color: var(--colore-successo); background: #e8f5e9;">Tappa ${t.numero} • ✓ Completata</span>
          <h2>${t.titolo}</h2>
          <a href="#${t.id}" class="btn btn-secondario">Rivedi tappa</a>
        </div>
      `;
    } else {
      html += `
        <div class="card" style="opacity: 0.68;">
          <span class="badge">Tappa ${t.numero} • 🔒 Da scoprire</span>
          <h2>${t.titolo}</h2>
          <p style="font-size: 0.82rem; color: var(--colore-testo-chiaro); margin-top: 4px;">Inquadra il QR code sul sito per sbloccare</p>
        </div>
      `;
    }
  });

  container.innerHTML = html;
}

function avviaScanner() {
  const qrBox = document.getElementById('qr-box');
  const btnScan = document.getElementById('btn-scan');
  const erroreEl = document.getElementById('qr-errore');

  erroreEl.textContent = '';
  qrBox.style.display = 'block';
  btnScan.style.display = 'none';

  qrScanner = new Html5Qrcode('qr-reader');
  qrScanner.start(
    { facingMode: 'environment' },
    { fps: 10, qrbox: { width: 220, height: 220 } },
    (testoLetto) => {
      const id = testoLetto.includes('#')
        ? testoLetto.split('#')[1].trim()
        : testoLetto.trim();

      const tappaTrovata = datiProgetto.tappe.find(t => t.id === id);
      if (tappaTrovata) {
        chiudiScanner();
        window.location.hash = '#' + id;
      } else {
        erroreEl.textContent = 'Questo QR code non appartiene al percorso di Abellinum.';
      }
    },
    () => {}
  ).catch(() => {
    erroreEl.textContent = 'Impossibile accedere alla fotocamera. Controlla i permessi del browser.';
    qrBox.style.display = 'none';
    btnScan.style.display = 'inline-block';
  });
}

function chiudiScanner() {
  if (qrScanner) {
    qrScanner.stop().then(() => {
      qrScanner.clear();
      qrScanner = null;
    }).catch(() => {
      qrScanner = null;
    });
  }
  const qrBox = document.getElementById('qr-box');
  const btnScan = document.getElementById('btn-scan');
  if (qrBox) qrBox.style.display = 'none';
  if (btnScan) btnScan.style.display = 'inline-block';
}

function mostraTappa(t) {
  const container = document.getElementById('app-container');
  const opzioniHtml = t.quiz.opzioni.map((opz, idx) =>
    `<button class="opzione-btn" onclick="verificaRisposta('${t.id}', ${idx}, this)">${opz}</button>`
  ).join('');

  container.innerHTML = `
    <div class="card">
      <a href="#tappe" class="btn btn-secondario" style="margin-bottom:14px;">← Torna alle tappe</a>
      <br>
      <span class="badge">Tappa ${t.numero} • ${t.epoca}</span>
      <h2>${t.titolo}</h2>
      <img src="${t.immagine}" alt="${t.titolo}" class="tappa-img" onerror="this.style.display='none'">
      ${t.audio ? `<audio controls src="${t.audio}" style="width:100%; margin:10px 0;"></audio>` : ''}
      <p>${t.testo}</p>
    </div>
    <div class="card">
      <h3>Domanda ${t.numero}</h3>
      <p style="margin:8px 0 12px;">${t.quiz.domanda}</p>
      <div id="opzioni-container">${opzioniHtml}</div>
      <p id="feedback" style="margin-top:12px; font-weight:bold;"></p>
    </div>
  `;
}

function verificaRisposta(tappaId, indiceScelto, btn) {
  const indiceTappa = datiProgetto.tappe.findIndex(t => t.id === tappaId);
  const tappa = datiProgetto.tappe[indiceTappa];
  const feedback = document.getElementById('feedback');

  if (indiceScelto === tappa.quiz.corretta) {
    btn.classList.add('corretta');
    feedback.textContent = '';
    let appenaCompletatoTutto = false;

    if (!completate.includes(tappaId)) {
      completate.push(tappaId);
      localStorage.setItem('abellinum_progress', JSON.stringify(completate));
      aggiornaBarra();
      if (completate.length === datiProgetto.tappe.length) {
        appenaCompletatoTutto = true;
      }
    }
    mostraPopupSuccesso(tappa.quiz.spiegazione, indiceTappa, appenaCompletatoTutto);
  } else {
    btn.classList.add('errata');
    feedback.style.color = 'var(--colore-errore)';
    feedback.textContent = 'Risposta errata, osserva meglio il monumento e riprova!';
  }
}

function mostraPopupSuccesso(spiegazione, indiceTappa, mostraFinaleDopo = false) {
  chiudiPopup();
  const colore = COLORI_MEDAGLIE[indiceTappa % COLORI_MEDAGLIE.length];
  const overlay = document.createElement('div');
  overlay.id = 'popup-successo';
  overlay.className = 'popup-overlay';
  overlay.innerHTML = `
    <div class="popup-box">
      ${creaMedagliaSVG(indiceTappa, true, 'medaglia-svg', 88, 96)}
      <h3 style="color: ${colore.chiaro};">Risposta esatta!</h3>
      <p>${spiegazione}</p>
      <button class="btn" style="width: 100%; margin-top: 0;" onclick="chiudiPopup(true, ${mostraFinaleDopo})">
        ${mostraFinaleDopo ? 'Scopri il premio finale! →' : "Continua l'esplorazione →"}
      </button>
    </div>
  `;
  document.body.appendChild(overlay);
}

function chiudiPopup(tornaAlleTappe = false, apriFinale = false) {
  const popup = document.getElementById('popup-successo');
  if (popup) popup.remove();
  if (apriFinale) {
    mostraPopupFinale();
    return;
  }
  if (tornaAlleTappe) {
    window.location.hash = '#tappe';
  }
}

function mostraPopupFinale() {
  chiudiPopup();
  const medaglieHtml = datiProgetto.tappe
    .map((_, idx) => creaMedagliaSVG(idx, true, '', 38, 42))
    .join('');

  const overlay = document.createElement('div');
  overlay.id = 'popup-successo';
  overlay.className = 'popup-overlay';
  overlay.innerHTML = `
    <div class="popup-box">
      <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-bottom: 14px;">
        ${medaglieHtml}
      </div>
      <h3 style="color: var(--colore-secondario); margin-bottom: 8px;">Sei un bravissimo esploratore!</h3>
      <p style="margin-bottom: 18px;">
        Il parco non ha più segreti per te... ma attenzione! Ogni estate gli archeologi tornano per portare alla luce nuove scoperte: ti aspettiamo per le novità!
      </p>
      <button class="btn" style="width: 100%; margin-top: 0;" onclick="chiudiPopup(true)">
        Torna alle tappe
      </button>
    </div>
  `;
  document.body.appendChild(overlay);
}