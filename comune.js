/*
 * Funzioni condivise tra l'app del ragazzo (index.html) e la pagina educatore (educatore.html):
 * lettura e scrittura di parole.csv, normalizzazione delle righe, indirizzi delle immagini, immagine di riserva.
 */
(function () {
  'use strict';

  const CFG = Object.assign(
    { IMG_FOLDER: 'img/' },
    window.ALFABETO_CONFIG || {}
  );
  const CACHE_KEY = 'alfabeto_parole_cache_v1';

  // Ultima riserva se parole.csv non è raggiungibile (es. pagina aperta da file locale).
  const DEFAULT_CSV = [
    'sezione,sillaba,parola,immagine,attiva',
    'LE VOCALI,A,APE,ape.jpg,si',
    'LE VOCALI,E,ERBA,erba.jpg,si',
    'LE VOCALI,I,IMBUTO,imbuto.jpg,si',
    'LE VOCALI,O,OMBRELLO,ombrello.jpg,si',
    'LE VOCALI,U,UVA,uva.jpg,si',
    'LE SILLABE · BA,BA,BANANA,banana.jpg,si',
    'LE SILLABE · BA,BA,BAMBOLA,bambola.jpg,si',
    'LE SILLABE · BA,BA,BALENA,balena.jpg,si',
    'LE SILLABE · BA,BA,BANCO,banco.jpg,si',
    'LE SILLABE · BA,BA,BARCA,barca.jpg,si',
    'LE SILLABE · BE,BE,BERRETTO,berretto.jpg,si'
  ].join('\n');

  const HEADER_ALIASES = {
    sezione: ['sezione', 'gruppo', 'categoria'],
    sillaba: ['sillaba', 'etichetta', 'lettera', 'unita'],
    parola: ['parola', 'word'],
    immagine: ['immagine', 'foto', 'img', 'image'],
    attiva: ['attiva', 'attivo', 'mostra', 'visibile']
  };
  const INACTIVE_VALUES = ['no', 'n', 'false', 'falso', '0', 'nascosta', 'nascosto'];

  function normalizeKey(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]/g, '');
  }

  /** Lettore CSV che gestisce virgolette, virgole nei campi e separatore ";" (CSV di Excel in italiano). */
  function parseCsv(text) {
    const src = String(text || '').replace(/^﻿/, '');
    const firstLine = src.split(/\r?\n/, 1)[0] || '';
    const delim = firstLine.split(';').length > firstLine.split(',').length ? ';' : ',';
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < src.length; i++) {
      const c = src[i];
      if (inQuotes) {
        if (c === '"') {
          if (src[i + 1] === '"') { field += '"'; i++; } else { inQuotes = false; }
        } else {
          field += c;
        }
      } else if (c === '"') {
        inQuotes = true;
      } else if (c === delim) {
        row.push(field); field = '';
      } else if (c === '\n') {
        row.push(field); rows.push(row); row = []; field = '';
      } else if (c !== '\r') {
        field += c;
      }
    }
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    return rows;
  }

  /** Trasforma le righe del CSV in schede. Restituisce anche quelle non attive (campo attiva=false). */
  function rowsToCards(rows) {
    if (!rows || rows.length < 2) return [];
    const header = rows[0].map(normalizeKey);
    const col = {};
    Object.keys(HEADER_ALIASES).forEach(key => {
      col[key] = header.findIndex(h => HEADER_ALIASES[key].includes(h));
    });
    if (col.parola < 0) return [];

    const get = (r, key) => (col[key] >= 0 ? String(r[col[key]] || '').trim() : '');

    return rows.slice(1)
      .map((r, index) => {
        const parola = get(r, 'parola');
        if (!parola) return null;
        return {
          id: 'scheda-' + index,
          riga: index + 2, // numero di riga in parole.csv (la 1 è l'intestazione)
          sezione: get(r, 'sezione') || 'PAROLE EXTRA',
          sillaba: (get(r, 'sillaba') || parola).toLocaleUpperCase('it-IT'),
          parola: parola.toLocaleUpperCase('it-IT'),
          immagine: get(r, 'immagine'),
          attiva: !INACTIVE_VALUES.includes(normalizeKey(get(r, 'attiva')))
        };
      })
      .filter(Boolean);
  }

  /** Nome file (es. "barca.jpg") → indirizzo nella cartella img/. Accetta anche link completi. */
  function imageUrl(name) {
    const value = String(name || '').trim();
    if (!value) return '';
    if (/^https?:\/\//i.test(value) || /^data:image\//i.test(value)) return value;
    return CFG.IMG_FOLDER + value.split('/').map(encodeURIComponent).join('/');
  }

  function isLocalImageName(name) {
    const value = String(name || '').trim();
    return !!value && !/^https?:\/\//i.test(value) && !/^data:/i.test(value);
  }

  /** Raggruppa le schede per sezione, nell'ordine in cui compaiono nell'elenco. */
  function groupSections(cards) {
    const map = new Map();
    cards.forEach(card => {
      if (!map.has(card.sezione)) map.set(card.sezione, []);
      map.get(card.sezione).push(card);
    });
    return Array.from(map, ([nome, schede]) => ({ nome, schede }));
  }

  function escapeXml(value) {
    return String(value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /** Immagine di riserva (SVG) con sillaba e parola, usata se la foto manca o non si carica. */
  function fallbackSvg(sillaba, parola) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">' +
      '<rect width="800" height="600" fill="#f1f5f9"/>' +
      '<rect x="60" y="60" width="680" height="480" rx="28" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/>' +
      '<circle cx="400" cy="240" r="95" fill="#f0fdfa" stroke="#0f766e" stroke-width="5"/>' +
      '<text x="400" y="266" text-anchor="middle" font-family="Arial, sans-serif" font-size="76" font-weight="800" fill="#0f766e">' + escapeXml(sillaba) + '</text>' +
      '<text x="400" y="415" text-anchor="middle" font-family="Arial, sans-serif" font-size="48" font-weight="700" fill="#0f172a">' + escapeXml(parola) + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  async function fetchText(url, timeoutMs) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs || 8000) : null;
    try {
      const res = await fetch(url, { cache: 'no-store', signal: controller ? controller.signal : undefined });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.text();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function readCache() {
    try { return localStorage.getItem(CACHE_KEY); } catch (e) { return null; }
  }
  function writeCache(text) {
    try { localStorage.setItem(CACHE_KEY, text); } catch (e) { /* memoria non disponibile: si va avanti */ }
  }

  /** Vero se il testo è un elenco parole valido (anche vuoto): evita di scambiare una pagina d'errore per l'elenco. */
  function isWordList(text) {
    const rows = parseCsv(text);
    return rows.length > 0 && rows[0].map(normalizeKey).includes('parola');
  }

  /**
   * Carica l'elenco parole da parole.csv (gestito dalla pagina educatore).
   * Ordine: parole.csv → ultimo elenco salvato (senza connessione) → elenco interno.
   * source: 'file' | 'cache' | 'default'
   */
  async function loadCards() {
    try {
      // Il parametro v evita che il browser mostri una versione vecchia dell'elenco.
      const text = await fetchText('parole.csv?v=' + Date.now(), 8000);
      if (isWordList(text)) { writeCache(text); return { cards: rowsToCards(parseCsv(text)), source: 'file' }; }
    } catch (e) { /* passa alla riserva */ }

    const cached = readCache();
    if (cached && isWordList(cached)) return { cards: rowsToCards(parseCsv(cached)), source: 'cache' };

    return { cards: rowsToCards(parseCsv(DEFAULT_CSV)), source: 'default' };
  }

  const SETTINGS_CACHE_KEY = 'alfabeto_impostazioni_cache_v1';
  const DEFAULT_SETTINGS = { mostraGioco: true };

  /**
   * Impostazioni dell'app (impostazioni.json, gestito dalla pagina educatore).
   * Se il file non esiste ancora valgono quelle predefinite; senza connessione si usa l'ultima copia salvata.
   */
  async function loadAppSettings() {
    try {
      const res = await fetch('impostazioni.json?v=' + Date.now(), { cache: 'no-store' });
      if (res.status === 404) return Object.assign({}, DEFAULT_SETTINGS);
      if (res.ok) {
        const data = await res.json();
        const merged = Object.assign({}, DEFAULT_SETTINGS, data && typeof data === 'object' ? data : {});
        try { localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(merged)); } catch (e) { /* facoltativo */ }
        return merged;
      }
    } catch (e) { /* passa alla copia salvata */ }
    try {
      const cached = JSON.parse(localStorage.getItem(SETTINGS_CACHE_KEY) || 'null');
      if (cached && typeof cached === 'object') return Object.assign({}, DEFAULT_SETTINGS, cached);
    } catch (e) { /* valori predefiniti */ }
    return Object.assign({}, DEFAULT_SETTINGS);
  }

  /** Schede → testo CSV (formato di parole.csv). */
  function serializeCsv(cards) {
    const esc = (v) => {
      const value = String(v == null ? '' : v);
      return /[",;\n\r]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;
    };
    const lines = ['sezione,sillaba,parola,immagine,attiva'];
    cards.forEach(c => {
      lines.push([c.sezione, c.sillaba, c.parola, c.immagine, c.attiva ? 'si' : 'no'].map(esc).join(','));
    });
    return lines.join('\n') + '\n';
  }

  /** "Ombrello rosso!" → "ombrello-rosso.jpg" */
  function slugify(text, ext) {
    const base = String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return base ? base + (ext === undefined ? '.jpg' : ext) : '';
  }

  /** Pronuncia una parola in italiano (minuscolo: evita la lettura lettera per lettera). */
  function speak(text, rate) {
    if (!('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text).toLocaleLowerCase('it-IT'));
      u.lang = 'it-IT';
      const voices = window.speechSynthesis.getVoices() || [];
      const it = voices.filter(v => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith('it'));
      const voice = it.find(v => /natural|online/i.test(v.name) && /it-it/i.test(v.lang.replace('_', '-'))) ||
        it.find(v => /google/i.test(v.name)) || it[0];
      if (voice) u.voice = voice;
      u.rate = rate || 0.9;
      window.speechSynthesis.speak(u);
    } catch (e) { /* nessuna voce disponibile */ }
  }

  window.Alfabeto = {
    CFG, DEFAULT_SETTINGS, parseCsv, rowsToCards, serializeCsv, speak, loadAppSettings, imageUrl, isLocalImageName, groupSections, fallbackSvg, loadCards, slugify
  };
})();
