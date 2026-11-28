"use strict";

const STORAGE_KEY = "ayet_okunus_pwa_state_v1";

const SURAH_NAMES = [
  "Fâtiha", "Bakara", "Âl-i İmrân", "Nisâ", "Mâide", "En'âm", "A'râf", "Enfâl", "Tevbe", "Yûnus",
  "Hûd", "Yûsuf", "Ra'd", "İbrâhîm", "Hicr", "Nahl", "İsrâ", "Kehf", "Meryem", "Tâhâ",
  "Enbiyâ", "Hac", "Mü'minûn", "Nûr", "Furkân", "Şuarâ", "Neml", "Kasas", "Ankebût", "Rûm",
  "Lokmân", "Secde", "Ahzâb", "Sebe'", "Fâtır", "Yâsîn", "Sâffât", "Sâd", "Zümer", "Mü'min",
  "Fussilet", "Şûrâ", "Zuhruf", "Duhân", "Câsiye", "Ahkâf", "Muhammed", "Fetih", "Hucurât", "Kâf",
  "Zâriyât", "Tûr", "Necm", "Kamer", "Rahmân", "Vâkıa", "Hadîd", "Mücâdele", "Haşr", "Mümtehine",
  "Saf", "Cum'a", "Münâfikûn", "Teğâbün", "Talâk", "Tahrîm", "Mülk", "Kalem", "Hâkka", "Meâric",
  "Nûh", "Cin", "Müzzemmil", "Müddessir", "Kıyâmet", "İnsân", "Mürselât", "Nebe'", "Nâziât", "Abese",
  "Tekvîr", "İnfitâr", "Mutaffifîn", "İnşikâk", "Burûc", "Târık", "A'lâ", "Gâşiye", "Fecr", "Beled",
  "Şems", "Leyl", "Duhâ", "İnşirâh", "Tîn", "Alak", "Kadir", "Beyyine", "Zilzâl", "Âdiyât",
  "Kâria", "Tekâsür", "Asr", "Hümeze", "Fîl", "Kureyş", "Mâûn", "Kevser", "Kâfirûn", "Nasr",
  "Tebbet", "İhlâs", "Felak", "Nâs"
];

const NAMAZ_SURAH_INDICES = [0, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113];
const AMME_SURAH_INDICES = Array.from({ length: 37 }, (_, i) => 77 + i);
const LETTERS = ["A", "B", "C", "D"];

const DIFF_INFO = {
  easy: "Kolay: Yanlış şıklarda 2–5 kelimenin okunuşu değiştirildi.",
  medium: "Orta: Yanlış şıklarda 1–3 kelimenin okunuşu değiştirildi.",
  hard: "Zor: Yanlış şıklarda yalnızca 1 kelimenin okunuşu değiştirildi."
};

const VOWEL_SWAPS = {
  "a": ["i", "u", "e"],
  "e": ["i", "a", "u"],
  "i": ["u", "a", "e"],
  "ı": ["u", "a", "e"],
  "u": ["i", "e", "a"],
  "ü": ["i", "e", "a"],
  "o": ["u", "a", "e"],
  "ö": ["ü", "e", "a"],
  "â": ["î", "û", "e"],
  "î": ["û", "â", "ü"],
  "û": ["î", "â", "e"]
};

const CONS_SWAPS = {
  "b": ["t", "n", "y"],
  "t": ["b", "d", "s"],
  "s": ["ş", "z", "t"],
  "ş": ["s", "c"],
  "d": ["z", "t", "r"],
  "z": ["d", "r", "s"],
  "r": ["z", "l", "n"],
  "l": ["r", "n"],
  "m": ["n", "l"],
  "n": ["m", "l"],
  "k": ["f", "h", "t"],
  "f": ["k", "v", "b"],
  "h": ["k", "c", "s"],
  "c": ["h", "ş"],
  "y": ["t", "n", "b"],
  "v": ["f", "m", "y"],
  "g": ["k", "h"],
  "ğ": ["k", "h"]
};

const WORD_SWAPS = {
  "ve": ["fe", "le", "bi"],
  "fe": ["ve", "le", "bi"],
  "min": ["men", "an", "fî"],
  "fî": ["min", "lî", "bî"],
  "lâ": ["mâ", "fî", "lî"],
  "mâ": ["lâ", "men", "fî"],
  "in": ["en", "men", "lâ"],
  "en": ["in", "an", "men"],
  "men": ["min", "mâ", "len"],
  "lem": ["len", "lim", "lâ"],
  "kul": ["kâl", "kil", "kül"],
  "hüve": ["hiye", "hüm", "hâze"],
  "lehû": ["lehâ", "lehüm", "bihî"],
  "bihî": ["lehû", "bihâ", "fîhi"],
  "alâ": ["ilâ", "alî", "an"],
  "ilâ": ["alâ", "izâ", "illâ"],
  "izâ": ["izen", "ilâ", "ezâ"],
  "illâ": ["ilâ", "innâ", "elâ"],
  "inne": ["enne", "innâ", "innî"],
  "innâ": ["ennâ", "inne", "innî"]
};

const RECITERS = {
  Alafasy_128kbps: { label: "Mişâri Râşid el-Afâsî", fallback: "ar.alafasy" },
  Husary_Muallim_128kbps: { label: "Mahmûd Halîl el-Husarî (Muallim)", fallback: "ar.husary" },
  Husary_128kbps: { label: "Mahmûd Halîl el-Husarî", fallback: "ar.husary" },
  Abdul_Basit_Murattal_192kbps: { label: "Abdülbâsıt Abdüssamed", fallback: "ar.alafasy" },
  Minshawy_Murattal_128kbps: { label: "Muhammed Sıddîk el-Minşâvî", fallback: "ar.minshawi" },
  MaherAlMuaiqly128kbps: { label: "Mâhir el-Muaykılî", fallback: "ar.alafasy" }
};

const SPEED_STEPS = [1, 0.75, 1.25];

const state = {
  allVerses: [],
  surahCounts: [],
  selectedSurahs: new Set(),
  draftSurahs: new Set(),
  activePreset: "all",
  orderMode: "random",
  filteredPool: [],
  deck: [],
  deckIndex: 0,
  lengthFilter: "all",
  difficulty: "medium",
  fontStyle: "scheherazade",
  arabicFontSize: window.innerWidth < 640 ? 34 : 44,
  theme: "light",
  reciter: "Alafasy_128kbps",
  audioSpeed: 1,
  audioLoop: false,
  autoPlayAfterAnswer: false,
  currentVerse: null,
  options: [],
  answered: false,
  selectedIndex: null,
  correctCount: 0,
  wrongCount: 0,
  streak: 0,
  hintOpen: false,
  modalOpen: false
};

let deferredInstallPrompt = null;

// DOM refs
const elCorrect = document.getElementById("stat-correct");
const elWrong = document.getElementById("stat-wrong");
const elStreak = document.getElementById("stat-streak");
const elProgress = document.getElementById("deck-progress");
const elActiveScope = document.getElementById("active-scope-label");
const elBtnOpenSurahModal = document.getElementById("btn-open-surah-modal");
const quickChipButtons = Array.from(document.querySelectorAll("#quick-chips .chip-btn"));
const orderButtons = Array.from(document.querySelectorAll(".order-btn"));
const elLengthFilter = document.getElementById("length-filter");
const elVerseMeta = document.getElementById("verse-meta");
const elArabic = document.getElementById("arabic-verse");
const elMealBox = document.getElementById("meal-box");
const elMealText = document.getElementById("meal-text");
const elBtnHint = document.getElementById("btn-hint");
const elOptions = document.getElementById("options-container");
const elFeedbackBox = document.getElementById("feedback-box");
const elFeedbackIcon = document.getElementById("feedback-icon");
const elFeedbackTitle = document.getElementById("feedback-title");
const elFeedbackDetail = document.getElementById("feedback-detail");
const elDiffHint = document.getElementById("diff-hint");
const elBtnNext = document.getElementById("btn-next");
const elBtnReset = document.getElementById("btn-reset");
const diffButtons = Array.from(document.querySelectorAll(".diff-btn"));
const fontButtons = Array.from(document.querySelectorAll(".font-btn"));
const elBtnFontDec = document.getElementById("btn-font-dec");
const elBtnFontInc = document.getElementById("btn-font-inc");
const elBtnTheme = document.getElementById("btn-theme");
const elThemeIcon = document.getElementById("theme-icon");
const elMetaThemeColor = document.getElementById("meta-theme-color");
const elBtnInstall = document.getElementById("btn-install");
const elOfflineBadge = document.getElementById("offline-badge");
const elIosBanner = document.getElementById("ios-install-banner");
const elBtnDismissIos = document.getElementById("btn-dismiss-ios");

// Audio DOM refs
const elAudio = document.getElementById("ayah-audio");
const elBtnAudioPlay = document.getElementById("btn-audio-play");
const elAudioSeek = document.getElementById("audio-seek");
const elAudioStatus = document.getElementById("audio-status");
const elAudioTime = document.getElementById("audio-time");
const elReciterSelect = document.getElementById("reciter-select");
const elBtnAudioSpeed = document.getElementById("btn-audio-speed");
const elBtnAudioLoop = document.getElementById("btn-audio-loop");
const elBtnAudioAutoplay = document.getElementById("btn-audio-autoplay");

// Modal DOM refs
const elSurahModal = document.getElementById("surah-modal");
const elBtnCloseModal = document.getElementById("btn-close-surah-modal");
const elBtnCancelModal = document.getElementById("btn-cancel-surah-modal");
const elBtnApplyModal = document.getElementById("btn-apply-surah-modal");
const elSurahSearch = document.getElementById("surah-search-input");
const elSurahGrid = document.getElementById("surah-grid");
const elModalSummary = document.getElementById("modal-selection-summary");
const elModalSelectAll = document.getElementById("modal-select-all");
const elModalClearAll = document.getElementById("modal-clear-all");
const elModalSelectNamaz = document.getElementById("modal-select-namaz");
const elModalSelectAmme = document.getElementById("modal-select-amme");

// Persistence
function savePrefs() {
  try {
    const payload = {
      selectedSurahs: Array.from(state.selectedSurahs),
      activePreset: state.activePreset,
      orderMode: state.orderMode,
      lengthFilter: state.lengthFilter,
      difficulty: state.difficulty,
      fontStyle: state.fontStyle,
      arabicFontSize: state.arabicFontSize,
      theme: state.theme,
      reciter: state.reciter,
      audioSpeed: state.audioSpeed,
      audioLoop: state.audioLoop,
      autoPlayAfterAnswer: state.autoPlayAfterAnswer,
      correctCount: state.correctCount,
      wrongCount: state.wrongCount,
      streak: state.streak
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (_) {}
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (_) {
    return null;
  }
}

// Theme
function applyTheme(theme) {
  state.theme = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", state.theme);
  elThemeIcon.textContent = state.theme === "dark" ? "☀️" : "🌙";
  if (elMetaThemeColor) {
    elMetaThemeColor.setAttribute("content", state.theme === "dark" ? "#0b1218" : "#065f46");
  }
}

// Fetch and decompress local quran.json.gz (handles both raw gzip & transparent server decompression)
async function loadQuranData() {
  const res = await fetch("./data/quran.json.gz");
  if (!res.ok) throw new Error("Veri dosyası okunamadı (HTTP " + res.status + ")");
  const buf = await res.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const isGzip = bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;

  if (isGzip) {
    const ds = new DecompressionStream("gzip");
    const stream = new Blob([bytes]).stream().pipeThrough(ds);
    const text = await new Response(stream).text();
    return JSON.parse(text);
  }
  const text = new TextDecoder("utf-8").decode(bytes);
  return JSON.parse(text);
}

// Mutation engine
function matchCase(orig, rep) {
  const isUpper = orig !== orig.toLowerCase();
  if (!isUpper) return rep;
  if (rep === "i") return "İ";
  if (rep === "ı") return "I";
  return rep.toUpperCase();
}

function getWordMutations(word) {
  const primary = new Set();
  const secondary = new Set();
  const lower = word.toLowerCase();

  if (WORD_SWAPS[lower]) {
    for (const w of WORD_SWAPS[lower]) {
      const styled = (word[0] !== word[0].toLowerCase())
        ? matchCase(word[0], w[0]) + w.slice(1)
        : w;
      if (styled !== word) primary.add(styled);
    }
  }

  const chars = Array.from(word);
  for (let i = 0; i < chars.length; i++) {
    const lc = chars[i].toLowerCase();
    if (VOWEL_SWAPS[lc]) {
      for (const v of VOWEL_SWAPS[lc]) {
        const next = chars.slice();
        next[i] = matchCase(chars[i], v);
        const res = next.join("");
        if (res !== word) primary.add(res);
      }
    }
  }

  for (let i = 0; i < chars.length; i++) {
    const lc = chars[i].toLowerCase();
    if (!CONS_SWAPS[lc]) continue;
    const prevLc = i > 0 ? chars[i - 1].toLowerCase() : "";
    const nextLc = i + 1 < chars.length ? chars[i + 1].toLowerCase() : "";
    if (lc === prevLc || lc === nextLc) continue;
    if (i === 0 && lc === "l" && (nextLc === "'" || !VOWEL_SWAPS[nextLc])) continue;

    for (const c of CONS_SWAPS[lc]) {
      if (c === prevLc || c === nextLc) continue;
      const next = chars.slice();
      next[i] = matchCase(chars[i], c);
      const res = next.join("");
      if (res !== word) secondary.add(res);
    }
  }

  return { primary: Array.from(primary), secondary: Array.from(secondary) };
}

function pickMutation(pool) {
  if (pool.primary.length > 0 && (pool.secondary.length === 0 || Math.random() < 0.78)) {
    return pool.primary[Math.floor(Math.random() * pool.primary.length)];
  }
  const all = pool.primary.concat(pool.secondary);
  return all[Math.floor(Math.random() * all.length)];
}

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildOptions(verse, difficulty) {
  const trText = verse.tr;
  const parts = trText.split(/(\s+|-)/);
  const wordIndices = [];
  const mutPools = new Map();

  for (let i = 0; i < parts.length; i++) {
    if (/[a-zA-ZâîûüöçşğıİÂÎÛÜÖÇŞĞ]/.test(parts[i])) {
      const m = getWordMutations(parts[i]);
      if (m.primary.length + m.secondary.length > 0) {
        wordIndices.push(i);
        mutPools.set(i, m);
      }
    }
  }

  const W = wordIndices.length;
  const correctTokens = parts.map(p => ({ text: p, changed: false }));
  const seen = new Set([trText]);
  const distractors = [];

  function pickCount() {
    if (W <= 1) return 1;
    if (difficulty === "hard") return W > 22 ? 2 : 1;
    if (difficulty === "easy") {
      const minM = Math.min(W, W > 16 ? 3 : 2);
      const maxM = Math.min(W, W > 16 ? 5 : 3);
      return minM + Math.floor(Math.random() * (maxM - minM + 1));
    }
    const minM = W > 16 ? 2 : 1;
    const maxM = Math.min(W, W > 16 ? 3 : 2);
    return minM + Math.floor(Math.random() * (maxM - minM + 1));
  }

  let attempts = 0;
  while (distractors.length < 3 && attempts < 250) {
    attempts++;
    const k = attempts > 140 ? Math.min(W, 1 + Math.floor(Math.random() * W)) : pickCount();
    const preferred = wordIndices.filter(i => parts[i].length >= 2);
    const pool = preferred.length >= k ? preferred : wordIndices;
    const chosen = new Set(shuffle(pool).slice(0, Math.max(1, Math.min(k, pool.length))));

    const nextTokens = parts.map((p, idx) => {
      if (chosen.has(idx)) {
        return { text: pickMutation(mutPools.get(idx)), changed: true };
      }
      return { text: p, changed: false };
    });

    const txt = nextTokens.map(t => t.text).join("");
    if (!seen.has(txt)) {
      seen.add(txt);
      distractors.push({ tokens: nextTokens, text: txt, isCorrect: false });
    }
  }

  return shuffle([
    { tokens: correctTokens, text: trText, isCorrect: true },
    ...distractors
  ]);
}

function normalizeTr(str) {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/['’\-\s]+/g, "");
}

function formatNumber(n) {
  return n.toLocaleString("tr-TR");
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function countVersesForSet(surahSet) {
  let total = 0;
  for (const sIdx of surahSet) total += (state.surahCounts[sIdx] || 0);
  return total;
}

function updateScopeBanner() {
  const sel = state.selectedSurahs;
  const totalSelectedAyahs = countVersesForSet(sel);
  const count = sel.size;

  if (count === SURAH_NAMES.length) {
    elActiveScope.textContent = `Tüm Kur'an (114 Sure • ${formatNumber(totalSelectedAyahs)} Ayet)`;
  } else if (count === 1) {
    const sIdx = Array.from(sel)[0];
    elActiveScope.textContent = `${sIdx + 1}. ${SURAH_NAMES[sIdx]} Suresi (${formatNumber(totalSelectedAyahs)} Ayet)`;
  } else if (state.activePreset === "namaz") {
    elActiveScope.textContent = `Namaz Sureleri (${count} Sure • ${formatNumber(totalSelectedAyahs)} Ayet)`;
  } else if (state.activePreset === "amme") {
    elActiveScope.textContent = `30. Cüz / Amme (${count} Sure • ${formatNumber(totalSelectedAyahs)} Ayet)`;
  } else {
    const sorted = Array.from(sel).sort((a, b) => a - b);
    const preview = sorted.slice(0, 3).map(i => SURAH_NAMES[i]).join(", ");
    const more = sorted.length > 3 ? ` +${sorted.length - 3}` : "";
    elActiveScope.textContent = `${count} Sure (${preview}${more} • ${formatNumber(totalSelectedAyahs)} Ayet)`;
  }

  quickChipButtons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.preset === state.activePreset);
  });
}

function detectPresetKey(surahSet) {
  if (surahSet.size === SURAH_NAMES.length) return "all";
  if (surahSet.size === 1) {
    const only = Array.from(surahSet)[0];
    const chipExists = quickChipButtons.some(b => b.dataset.preset === `surah:${only}`);
    return chipExists ? `surah:${only}` : "custom";
  }
  if (surahSet.size === NAMAZ_SURAH_INDICES.length && NAMAZ_SURAH_INDICES.every(i => surahSet.has(i))) {
    return "namaz";
  }
  if (surahSet.size === AMME_SURAH_INDICES.length && AMME_SURAH_INDICES.every(i => surahSet.has(i))) {
    return "amme";
  }
  return "custom";
}

function applySurahSelection(indicesArray, presetKey = "custom") {
  state.selectedSurahs = new Set(indicesArray);
  state.activePreset = presetKey;
  updateScopeBanner();
  rebuildPool(state.currentVerse);
  savePrefs();
  loadNextVerse();
}

function applyPreset(preset) {
  if (preset === "all") {
    applySurahSelection(SURAH_NAMES.map((_, i) => i), "all");
  } else if (preset === "namaz") {
    applySurahSelection(NAMAZ_SURAH_INDICES, "namaz");
  } else if (preset === "amme") {
    applySurahSelection(AMME_SURAH_INDICES, "amme");
  } else if (preset.startsWith("surah:")) {
    const idx = Number(preset.split(":")[1]);
    applySurahSelection([idx], preset);
  }
}

// Modal
function updateModalSummary() {
  const nSurahs = state.draftSurahs.size;
  const nAyahs = countVersesForSet(state.draftSurahs);
  elModalSummary.textContent = `${formatNumber(nSurahs)} sure • ${formatNumber(nAyahs)} ayet seçili`;
  elBtnApplyModal.disabled = nSurahs === 0;
  elBtnApplyModal.textContent = nSurahs > 0
    ? `Çalışmaya Başla (${formatNumber(nAyahs)} Ayet)`
    : "En az 1 sure seçin";
}

function renderSurahGrid() {
  const q = normalizeTr(elSurahSearch.value.trim());
  elSurahGrid.innerHTML = "";

  let shown = 0;
  for (let si = 0; si < SURAH_NAMES.length; si++) {
    const sName = SURAH_NAMES[si];
    const sNum = String(si + 1);
    if (q && !normalizeTr(sName).includes(q) && !sNum.includes(q)) continue;
    shown++;

    const isSelected = state.draftSurahs.has(si);
    const ayahCount = state.surahCounts[si] || 0;

    const card = document.createElement("div");
    card.className = `surah-card${isSelected ? " selected" : ""}`;
    card.innerHTML = `
      <div class="surah-card-left">
        <span class="surah-check">✓</span>
        <span class="surah-num">${si + 1}.</span>
        <div style="min-width:0; flex:1;">
          <div class="surah-name">${escapeHtml(sName)}</div>
          <div class="surah-count">${ayahCount} ayet</div>
        </div>
      </div>
      <button type="button" class="btn-single" title="Yalnızca ${escapeHtml(sName)} Suresini hemen çalış">Çalış</button>
    `;

    card.addEventListener("click", (e) => {
      if (e.target.closest(".btn-single")) return;
      if (state.draftSurahs.has(si)) state.draftSurahs.delete(si);
      else state.draftSurahs.add(si);
      updateModalSummary();
      renderSurahGrid();
    });

    card.querySelector(".btn-single").addEventListener("click", (e) => {
      e.stopPropagation();
      closeSurahModal();
      applySurahSelection([si], detectPresetKey(new Set([si])));
    });

    elSurahGrid.appendChild(card);
  }

  if (shown === 0) {
    elSurahGrid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:28px 0; color:var(--muted); font-size:0.86rem;">Aramanızla eşleşen sure bulunamadı.</div>`;
  }
}

function openSurahModal() {
  state.draftSurahs = new Set(state.selectedSurahs);
  state.modalOpen = true;
  elSurahSearch.value = "";
  updateModalSummary();
  renderSurahGrid();
  elSurahModal.classList.remove("hidden");
  setTimeout(() => elSurahSearch.focus(), 40);
}

function closeSurahModal() {
  state.modalOpen = false;
  elSurahModal.classList.add("hidden");
}

// Deck & Order
function setOrderMode(mode, shouldReload = true) {
  state.orderMode = mode === "sequential" ? "sequential" : "random";
  orderButtons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.order === state.orderMode);
  });
  savePrefs();
  if (shouldReload) {
    refillDeck(state.currentVerse);
    loadNextVerse();
  }
}

function rebuildPool(avoidVerse = null) {
  const lVal = state.lengthFilter;
  state.filteredPool = [];

  for (let i = 0; i < state.allVerses.length; i++) {
    const v = state.allVerses[i];
    if (!state.selectedSurahs.has(v.sIdx)) continue;
    if (lVal === "short" && v.wordCount > 8) continue;
    if (lVal === "medium" && (v.wordCount < 9 || v.wordCount > 20)) continue;
    if (lVal === "long" && v.wordCount < 21) continue;
    state.filteredPool.push(i);
  }

  if (state.filteredPool.length === 0) {
    state.lengthFilter = "all";
    elLengthFilter.value = "all";
    for (let i = 0; i < state.allVerses.length; i++) {
      if (state.selectedSurahs.has(state.allVerses[i].sIdx)) {
        state.filteredPool.push(i);
      }
    }
  }

  refillDeck(avoidVerse);
}

function refillDeck(avoidVerse = null) {
  let indices;
  if (state.orderMode === "sequential") {
    indices = state.filteredPool.slice();
  } else {
    indices = shuffle(state.filteredPool);
    if (avoidVerse !== null && indices.length > 1 && state.allVerses[indices[0]] === avoidVerse) {
      [indices[0], indices[indices.length - 1]] = [indices[indices.length - 1], indices[0]];
    }
  }
  state.deck = indices;
  state.deckIndex = 0;
}

// Renderers
function renderStats() {
  elCorrect.textContent = formatNumber(state.correctCount);
  elWrong.textContent = formatNumber(state.wrongCount);
  elStreak.textContent = formatNumber(state.streak);
  elProgress.textContent = `${formatNumber(state.deckIndex)} / ${formatNumber(state.deck.length)} ayet`;
}

function renderOptions() {
  elOptions.innerHTML = "";
  const isLongVerse = state.currentVerse && state.currentVerse.wordCount > 22;

  state.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.disabled = state.answered;
    btn.className = "opt-btn";

    let badgeCls = "opt-badge";
    let trailing = "";

    if (state.answered) {
      if (opt.isCorrect) {
        btn.classList.add("opt-correct");
        badgeCls += " correct";
        trailing = `<span class="opt-mark" style="color:var(--success)" aria-label="Doğru">✓</span>`;
      } else if (idx === state.selectedIndex) {
        btn.classList.add("opt-wrong");
        badgeCls += " wrong";
        trailing = `<span class="opt-mark" style="color:var(--error)" aria-label="Yanlış">✕</span>`;
      } else {
        btn.classList.add("opt-dimmed");
      }
    }

    const textHtml = opt.tokens.map(tok => {
      if (state.answered && !opt.isCorrect && tok.changed) {
        return `<span class="mutated-word">${escapeHtml(tok.text)}</span>`;
      }
      return escapeHtml(tok.text);
    }).join("");

    btn.innerHTML = `
      <span class="${badgeCls}">${LETTERS[idx]}</span>
      <span class="opt-text${isLongVerse ? " long" : ""}">${textHtml}</span>
      ${trailing}
    `;

    if (!state.answered) {
      btn.addEventListener("click", () => handleSelect(idx));
    }
    elOptions.appendChild(btn);
  });
}

function renderFeedback() {
  if (!state.answered) {
    elFeedbackBox.classList.add("hidden");
    elFeedbackBox.classList.remove("correct", "wrong");
    return;
  }

  const chosen = state.options[state.selectedIndex];
  const isRight = chosen && chosen.isCorrect;

  elFeedbackBox.classList.remove("hidden", "correct", "wrong");
  elFeedbackBox.classList.add(isRight ? "correct" : "wrong");

  elFeedbackIcon.className = `feedback-icon ${isRight ? "correct" : "wrong"}`;
  elFeedbackIcon.textContent = isRight ? "✓" : "✕";
  elFeedbackTitle.textContent = isRight ? "Doğru cevap!" : "Yanlış cevap!";
  elFeedbackDetail.textContent = isRight
    ? "Ayetin doğru okunuşunu bildiniz. Diğer şıklardaki değiştirilen kelimelerin altı çizildi."
    : "Doğru okunuş yeşil ile işaretlendi. Yanlış şıklarda değiştirilen kelimelerin altı çizildi.";

  state.hintOpen = true;
  elMealBox.classList.remove("hidden");
  elBtnHint.textContent = "Meali Gizle";
}

// Real Hafız MP3 Audio Player
let audioFallbackAttempted = false;
let audioCurrentSrcKey = "";

function pad3(n) {
  return String(n).padStart(3, "0");
}

function formatAudioTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const s = Math.floor(sec);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, "0")}`;
}

function getVerseAudioUrls(verse, reciterId) {
  const rec = RECITERS[reciterId] ? reciterId : "Alafasy_128kbps";
  const fileCode = `${pad3(verse.sIdx + 1)}${pad3(verse.ayah)}.mp3`;
  const primary = `https://everyayah.com/data/${rec}/${fileCode}`;
  const fbEdition = RECITERS[rec].fallback || "ar.alafasy";
  const fallback = `https://cdn.islamic.network/quran/audio/128/${fbEdition}/${verse.globalAyah}.mp3`;
  return { primary, fallback, label: RECITERS[rec].label };
}

function setAudioStatus(msg, isError = false) {
  elAudioStatus.textContent = msg;
  elAudioStatus.classList.toggle("error", isError);
}

function updateAudioPlayButton(mode) {
  // mode: "idle" | "loading" | "playing"
  elBtnAudioPlay.classList.toggle("playing", mode === "playing");
  if (mode === "loading") {
    elBtnAudioPlay.textContent = "…";
    elBtnAudioPlay.setAttribute("aria-label", "Yükleniyor");
  } else if (mode === "playing") {
    elBtnAudioPlay.textContent = "⏸";
    elBtnAudioPlay.setAttribute("aria-label", "Duraklat");
  } else {
    elBtnAudioPlay.textContent = "▶";
    elBtnAudioPlay.setAttribute("aria-label", "Ayeti dinle");
  }
}

function stopAudio(resetBar = true) {
  try {
    elAudio.pause();
    if (resetBar) elAudio.currentTime = 0;
  } catch (_) {}
  updateAudioPlayButton("idle");
  if (resetBar) {
    elAudioSeek.value = "0";
    elAudioTime.textContent = "0:00 / 0:00";
  }
}

function prepareAudioForVerse(verse) {
  stopAudio(true);
  audioFallbackAttempted = false;
  audioCurrentSrcKey = "";
  if (!verse) return;
  const { label } = getVerseAudioUrls(verse, state.reciter);
  setAudioStatus(`${label} — Dinlemek için oynatın`, false);
}

function applyAudioControlUI() {
  elReciterSelect.value = state.reciter;
  elBtnAudioSpeed.textContent = `${state.audioSpeed}x`;
  elBtnAudioSpeed.classList.toggle("active", state.audioSpeed !== 1);
  elAudio.playbackRate = state.audioSpeed;
  elAudio.loop = state.audioLoop;
  elBtnAudioLoop.classList.toggle("active", state.audioLoop);
  elBtnAudioAutoplay.classList.toggle("active", state.autoPlayAfterAnswer);
}

function playVerseAudio(forceReload = false) {
  const verse = state.currentVerse;
  if (!verse) return;

  const { primary, label } = getVerseAudioUrls(verse, state.reciter);
  const key = `${state.reciter}:${verse.globalAyah}`;

  if (forceReload || audioCurrentSrcKey !== key) {
    audioFallbackAttempted = false;
    audioCurrentSrcKey = key;
    elAudio.src = primary;
    elAudio.load();
  }

  elAudio.playbackRate = state.audioSpeed;
  elAudio.loop = state.audioLoop;
  updateAudioPlayButton("loading");
  setAudioStatus(`${label} yükleniyor…`, false);

  const playPromise = elAudio.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch((err) => {
      if (err && err.name === "AbortError") return;
      updateAudioPlayButton("idle");
      if (!navigator.onLine) {
        setAudioStatus("Çevrimdışı: Kıraat MP3 kaydı için internet bağlantısı gerekiyor.", true);
      } else {
        setAudioStatus("Ses oynatılamadı. Tekrar denemek için oynat butonuna dokunun.", true);
      }
    });
  }
}

function toggleAudioPlay() {
  if (!state.currentVerse) return;
  if (!elAudio.paused && !elAudio.ended) {
    elAudio.pause();
    updateAudioPlayButton("idle");
    const { label } = getVerseAudioUrls(state.currentVerse, state.reciter);
    setAudioStatus(`${label} — Duraklatıldı`, false);
  } else {
    playVerseAudio(false);
  }
}

elAudio.addEventListener("playing", () => {
  updateAudioPlayButton("playing");
  if (state.currentVerse) {
    const { label } = getVerseAudioUrls(state.currentVerse, state.reciter);
    setAudioStatus(`${label} okuyor…`, false);
  }
});

elAudio.addEventListener("waiting", () => {
  updateAudioPlayButton("loading");
});

elAudio.addEventListener("pause", () => {
  if (!elAudio.ended) {
    updateAudioPlayButton("idle");
  }
});

elAudio.addEventListener("ended", () => {
  if (!elAudio.loop) {
    updateAudioPlayButton("idle");
    elAudioSeek.value = "1000";
    if (state.currentVerse) {
      const { label } = getVerseAudioUrls(state.currentVerse, state.reciter);
      setAudioStatus(`${label} — Tamamlandı (tekrar dinlemek için oynatın)`, false);
    }
  }
});

elAudio.addEventListener("loadedmetadata", () => {
  elAudio.playbackRate = state.audioSpeed;
  elAudioTime.textContent = `${formatAudioTime(elAudio.currentTime)} / ${formatAudioTime(elAudio.duration)}`;
});

elAudio.addEventListener("timeupdate", () => {
  if (Number.isFinite(elAudio.duration) && elAudio.duration > 0) {
    const ratio = Math.min(1, Math.max(0, elAudio.currentTime / elAudio.duration));
    elAudioSeek.value = String(Math.round(ratio * 1000));
    elAudioTime.textContent = `${formatAudioTime(elAudio.currentTime)} / ${formatAudioTime(elAudio.duration)}`;
  }
});

elAudio.addEventListener("error", () => {
  if (!state.currentVerse || !audioCurrentSrcKey) return;
  if (!audioFallbackAttempted) {
    audioFallbackAttempted = true;
    const { fallback, label } = getVerseAudioUrls(state.currentVerse, state.reciter);
    elAudio.src = fallback;
    elAudio.load();
    elAudio.playbackRate = state.audioSpeed;
    elAudio.loop = state.audioLoop;
    setAudioStatus(`${label} (yedek sunucudan yükleniyor…)`, false);
    elAudio.play().catch(() => {
      updateAudioPlayButton("idle");
      setAudioStatus("Kıraat ses kaydı yüklenemedi. İnternet bağlantınızı kontrol edin.", true);
    });
  } else {
    updateAudioPlayButton("idle");
    setAudioStatus(
      navigator.onLine
        ? "Kıraat ses kaydı şu an yüklenemedi. Başka bir hâfız seçebilirsiniz."
        : "Çevrimdışı: Kıraat MP3 kaydı için internet bağlantısı gerekiyor.",
      true
    );
  }
});

function handleSelect(index) {
  if (state.answered) return;
  state.answered = true;
  state.selectedIndex = index;

  if (state.options[index].isCorrect) {
    state.correctCount++;
    state.streak++;
  } else {
    state.wrongCount++;
    state.streak = 0;
  }

  savePrefs();
  renderStats();
  renderOptions();
  renderFeedback();

  if (state.autoPlayAfterAnswer) {
    playVerseAudio(false);
  }
}

function applyArabicFontSize() {
  const v = state.currentVerse;
  let effective = state.arabicFontSize;
  if (v && v.arabic.length > 220) effective = Math.max(24, state.arabicFontSize - 10);
  else if (v && v.arabic.length > 130) effective = Math.max(26, state.arabicFontSize - 6);

  elArabic.style.fontSize = `${effective}px`;
  elBtnFontDec.disabled = state.arabicFontSize <= 28;
  elBtnFontInc.disabled = state.arabicFontSize >= 64;
}

function setArabicFont(fontName) {
  state.fontStyle = fontName === "amiri" ? "amiri" : "scheherazade";
  elArabic.classList.toggle("font-amiri", state.fontStyle === "amiri");
  fontButtons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.font === state.fontStyle);
  });
  savePrefs();
}

function setDifficulty(diff, regenerate = true) {
  state.difficulty = DIFF_INFO[diff] ? diff : "medium";
  elDiffHint.textContent = DIFF_INFO[state.difficulty];
  diffButtons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.diff === state.difficulty);
  });
  savePrefs();
  if (regenerate && state.currentVerse && !state.answered) {
    state.options = buildOptions(state.currentVerse, state.difficulty);
    renderOptions();
  }
}

function loadNextVerse() {
  if (state.deck.length === 0) return;
  if (state.deckIndex >= state.deck.length) {
    refillDeck(state.currentVerse);
  }

  const verse = state.allVerses[state.deck[state.deckIndex]];
  state.deckIndex++;
  state.currentVerse = verse;
  state.answered = false;
  state.selectedIndex = null;
  state.hintOpen = false;
  state.options = buildOptions(verse, state.difficulty);

  elVerseMeta.textContent = `${verse.surah} Suresi • ${verse.ayah}. Ayet (${verse.sIdx + 1}:${verse.ayah})`;
  elArabic.textContent = verse.arabic;
  elMealText.textContent = verse.meal;
  elMealBox.classList.add("hidden");
  elBtnHint.textContent = "Meali Göster";

  prepareAudioForVerse(verse);
  applyArabicFontSize();
  renderStats();
  renderOptions();
  renderFeedback();
}

// PWA Install & Service Worker
function initPWA() {
  if ("serviceWorker" in navigator) {
    let swReloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (swReloading) return;
      swReloading = true;
      window.location.reload();
    });

    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./sw.js")
        .then((reg) => {
          reg.update().catch(() => {});
          if (reg.active || navigator.serviceWorker.controller) {
            elOfflineBadge.classList.remove("hidden");
          }
          reg.addEventListener("updatefound", () => {
            const nw = reg.installing;
            if (!nw) return;
            nw.addEventListener("statechange", () => {
              if (nw.state === "activated") {
                elOfflineBadge.classList.remove("hidden");
              }
            });
          });
        })
        .catch(() => {});
    });
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    elBtnInstall.classList.remove("hidden");
  });

  elBtnInstall.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === "accepted") {
      elBtnInstall.classList.add("hidden");
    }
    deferredInstallPrompt = null;
  });

  window.addEventListener("appinstalled", () => {
    elBtnInstall.classList.add("hidden");
    deferredInstallPrompt = null;
  });

  // Detect iOS Safari (non-standalone) for helpful Add to Home Screen tip
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
  const iosDismissed = localStorage.getItem("ayet_ios_tip_dismissed") === "1";
  if (isIos && !isStandalone && !iosDismissed) {
    elIosBanner.classList.remove("hidden");
  }

  elBtnDismissIos.addEventListener("click", () => {
    elIosBanner.classList.add("hidden");
    try { localStorage.setItem("ayet_ios_tip_dismissed", "1"); } catch (_) {}
  });
}

// Event Listeners
elBtnNext.addEventListener("click", loadNextVerse);

elBtnHint.addEventListener("click", () => {
  state.hintOpen = !state.hintOpen;
  elMealBox.classList.toggle("hidden", !state.hintOpen);
  elBtnHint.textContent = state.hintOpen ? "Meali Gizle" : "Meali Göster";
});

elBtnReset.addEventListener("click", () => {
  state.correctCount = 0;
  state.wrongCount = 0;
  state.streak = 0;
  savePrefs();
  refillDeck(state.currentVerse);
  loadNextVerse();
});

elBtnTheme.addEventListener("click", () => {
  applyTheme(state.theme === "dark" ? "light" : "dark");
  savePrefs();
});

elBtnOpenSurahModal.addEventListener("click", openSurahModal);
elBtnCloseModal.addEventListener("click", closeSurahModal);
elBtnCancelModal.addEventListener("click", closeSurahModal);
elSurahModal.addEventListener("click", (e) => {
  if (e.target === elSurahModal) closeSurahModal();
});

elBtnApplyModal.addEventListener("click", () => {
  if (state.draftSurahs.size === 0) return;
  const picked = Array.from(state.draftSurahs);
  const pKey = detectPresetKey(state.draftSurahs);
  closeSurahModal();
  applySurahSelection(picked, pKey);
});

elSurahSearch.addEventListener("input", renderSurahGrid);

elModalSelectAll.addEventListener("click", () => {
  state.draftSurahs = new Set(SURAH_NAMES.map((_, i) => i));
  updateModalSummary();
  renderSurahGrid();
});

elModalClearAll.addEventListener("click", () => {
  state.draftSurahs.clear();
  updateModalSummary();
  renderSurahGrid();
});

elModalSelectNamaz.addEventListener("click", () => {
  state.draftSurahs = new Set(NAMAZ_SURAH_INDICES);
  updateModalSummary();
  renderSurahGrid();
});

elModalSelectAmme.addEventListener("click", () => {
  state.draftSurahs = new Set(AMME_SURAH_INDICES);
  updateModalSummary();
  renderSurahGrid();
});

quickChipButtons.forEach(btn => {
  btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
});

orderButtons.forEach(btn => {
  btn.addEventListener("click", () => setOrderMode(btn.dataset.order, true));
});

elLengthFilter.addEventListener("change", () => {
  state.lengthFilter = elLengthFilter.value;
  savePrefs();
  rebuildPool(state.currentVerse);
  loadNextVerse();
});

diffButtons.forEach(btn => {
  btn.addEventListener("click", () => setDifficulty(btn.dataset.diff, true));
});

fontButtons.forEach(btn => {
  btn.addEventListener("click", () => setArabicFont(btn.dataset.font));
});

elBtnFontDec.addEventListener("click", () => {
  if (state.arabicFontSize > 28) {
    state.arabicFontSize -= 4;
    applyArabicFontSize();
    savePrefs();
  }
});

elBtnFontInc.addEventListener("click", () => {
  if (state.arabicFontSize < 64) {
    state.arabicFontSize += 4;
    applyArabicFontSize();
    savePrefs();
  }
});

// Audio UI listeners
elBtnAudioPlay.addEventListener("click", toggleAudioPlay);

elAudioSeek.addEventListener("input", () => {
  if (Number.isFinite(elAudio.duration) && elAudio.duration > 0) {
    const ratio = Number(elAudioSeek.value) / 1000;
    elAudio.currentTime = ratio * elAudio.duration;
    elAudioTime.textContent = `${formatAudioTime(elAudio.currentTime)} / ${formatAudioTime(elAudio.duration)}`;
  }
});

elReciterSelect.addEventListener("change", () => {
  const wasPlaying = !elAudio.paused && !elAudio.ended;
  state.reciter = RECITERS[elReciterSelect.value] ? elReciterSelect.value : "Alafasy_128kbps";
  savePrefs();
  if (wasPlaying) {
    playVerseAudio(true);
  } else {
    prepareAudioForVerse(state.currentVerse);
  }
});

elBtnAudioSpeed.addEventListener("click", () => {
  const idx = SPEED_STEPS.indexOf(state.audioSpeed);
  state.audioSpeed = SPEED_STEPS[(idx + 1) % SPEED_STEPS.length];
  applyAudioControlUI();
  savePrefs();
});

elBtnAudioLoop.addEventListener("click", () => {
  state.audioLoop = !state.audioLoop;
  applyAudioControlUI();
  savePrefs();
});

elBtnAudioAutoplay.addEventListener("click", () => {
  state.autoPlayAfterAnswer = !state.autoPlayAfterAnswer;
  applyAudioControlUI();
  savePrefs();
});

window.addEventListener("keydown", (e) => {
  if (state.modalOpen) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeSurahModal();
    }
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target && (e.target.tagName === "SELECT" || e.target.tagName === "INPUT")) return;
  const key = e.key.toLowerCase();

  if (key === "r") {
    e.preventDefault();
    toggleAudioPlay();
    return;
  }

  if (!state.answered) {
    const keyMap = { "1": 0, "2": 1, "3": 2, "4": 3, "a": 0, "b": 1, "c": 2, "d": 3 };
    if (key in keyMap && keyMap[key] < state.options.length) {
      e.preventDefault();
      handleSelect(keyMap[key]);
    }
  } else if (key === "enter" || key === " ") {
    e.preventDefault();
    loadNextVerse();
  }
});

// Boot
(async function init() {
  const saved = loadPrefs();
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved && saved.theme ? saved.theme : (prefersDark ? "dark" : "light"));
  initPWA();

  try {
    const surahs = await loadQuranData();
    const flat = [];
    const counts = [];
    let globalAyah = 0;
    for (let si = 0; si < surahs.length; si++) {
      const sName = SURAH_NAMES[si] || `Sure ${si + 1}`;
      counts.push(surahs[si].length);
      for (let ai = 0; ai < surahs[si].length; ai++) {
        globalAyah++;
        const [arabic, tr, meal] = surahs[si][ai];
        const wordCount = arabic.split(/\s+/).filter(Boolean).length;
        flat.push({ sIdx: si, surah: sName, ayah: ai + 1, globalAyah, arabic, tr, meal, wordCount });
      }
    }

    state.allVerses = flat;
    state.surahCounts = counts;

    if (saved) {
      if (Array.isArray(saved.selectedSurahs) && saved.selectedSurahs.length > 0) {
        state.selectedSurahs = new Set(saved.selectedSurahs.filter(n => n >= 0 && n < 114));
      } else {
        state.selectedSurahs = new Set(SURAH_NAMES.map((_, i) => i));
      }
      state.activePreset = saved.activePreset || detectPresetKey(state.selectedSurahs);
      state.lengthFilter = saved.lengthFilter || "all";
      elLengthFilter.value = state.lengthFilter;
      state.arabicFontSize = typeof saved.arabicFontSize === "number" ? saved.arabicFontSize : state.arabicFontSize;
      state.correctCount = saved.correctCount || 0;
      state.wrongCount = saved.wrongCount || 0;
      state.streak = saved.streak || 0;
      state.reciter = RECITERS[saved.reciter] ? saved.reciter : "Alafasy_128kbps";
      state.audioSpeed = SPEED_STEPS.includes(saved.audioSpeed) ? saved.audioSpeed : 1;
      state.audioLoop = Boolean(saved.audioLoop);
      state.autoPlayAfterAnswer = Boolean(saved.autoPlayAfterAnswer);
      setOrderMode(saved.orderMode || "random", false);
      setArabicFont(saved.fontStyle || "scheherazade");
      setDifficulty(saved.difficulty || "medium", false);
    } else {
      state.selectedSurahs = new Set(SURAH_NAMES.map((_, i) => i));
      state.activePreset = "all";
      setOrderMode("random", false);
      setArabicFont("scheherazade");
      setDifficulty("medium", false);
    }

    applyAudioControlUI();
    updateScopeBanner();
    rebuildPool();
    loadNextVerse();
  } catch (err) {
    elArabic.textContent = "Ayet verisi yüklenemedi: " + err.message;
  }
})();
