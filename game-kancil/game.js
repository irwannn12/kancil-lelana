// =========================================================================
// 1. SVG MASCOTS (KANCIL & BAYA)
// =========================================================================
function getKancilSVG(mood = "idle") {
  const mouth =
    mood === "happy"
      ? '<path d="M44 67 Q50 75 56 67" stroke="#78350f" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
      : mood === "sad"
        ? '<path d="M45 71 Q50 66 55 71" stroke="#78350f" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
        : '<path d="M45 68 Q50 72 55 68" stroke="#78350f" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
  return `
      <svg viewBox="0 0 100 100" class="w-full h-full">
        <!-- Ears -->
        <g class="kancil-ear-l">
          <ellipse cx="30" cy="24" rx="10" ry="18" transform="rotate(-25 30 24)" fill="#d97706" stroke="#78350f" stroke-width="2.5"/>
          <ellipse cx="30" cy="24" rx="5" ry="11" transform="rotate(-25 30 24)" fill="#fde68a"/>
        </g>
        <g class="kancil-ear-r">
          <ellipse cx="70" cy="24" rx="10" ry="18" transform="rotate(25 70 24)" fill="#d97706" stroke="#78350f" stroke-width="2.5"/>
          <ellipse cx="70" cy="24" rx="5" ry="11" transform="rotate(25 70 24)" fill="#fde68a"/>
        </g>
        <!-- Head -->
        <ellipse cx="50" cy="54" rx="28" ry="25" fill="#f59e0b" stroke="#78350f" stroke-width="2.5"/>
        <!-- Cheeks / Snout -->
        <ellipse cx="50" cy="64" rx="16" ry="11" fill="#fef3c7"/>
        <!-- Eyes -->
        <g class="kancil-eye">
          <circle cx="39" cy="50" r="4.5" fill="#1e293b"/>
          <circle cx="40.5" cy="48.5" r="1.5" fill="#fff"/>
          <circle cx="61" cy="50" r="4.5" fill="#1e293b"/>
          <circle cx="62.5" cy="48.5" r="1.5" fill="#fff"/>
        </g>
        <!-- Blush -->
        <ellipse cx="31" cy="58" rx="4" ry="2.5" fill="#fb7185" opacity="0.6"/>
        <ellipse cx="69" cy="58" rx="4" ry="2.5" fill="#fb7185" opacity="0.6"/>
        <!-- Nose -->
        <ellipse cx="50" cy="60" rx="5" ry="3.5" fill="#451a03"/>
        ${mouth}
        <!-- Cute Iket/Headband -->
        <path d="M24 41 Q50 32 76 41" stroke="#b91c1c" stroke-width="5" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="36" r="4" fill="#fde047"/>
      </svg>`;
}

function getBayaSVG() {
  return `
      <svg viewBox="0 0 120 70" class="w-full h-full">
        <!-- Body -->
        <ellipse cx="60" cy="45" rx="46" ry="18" fill="#16a34a" stroke="#14532d" stroke-width="3"/>
        <path d="M20 45 Q60 35 100 45" fill="#86efac" opacity="0.5"/>
        <!-- Snout -->
        <ellipse cx="95" cy="42" rx="18" ry="10" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/>
        <!-- Teeth -->
        <polygon points="86,47 89,52 92,47" fill="#fff"/>
        <polygon points="94,47 97,52 100,47" fill="#fff"/>
        <!-- Eye bumps -->
        <circle cx="72" cy="28" r="8" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/>
        <circle cx="74" cy="27" r="3" fill="#0f172a"/>
        <circle cx="75" cy="26" r="1" fill="#fff"/>
        <!-- Spikes -->
        <polygon points="30,30 35,20 40,30" fill="#15803d"/>
        <polygon points="45,28 50,18 55,28" fill="#15803d"/>
      </svg>`;
}

// =========================================================================
// 2. WEB AUDIO API ENGINE (GAMELAN + SFX + VO ASLI TANPA AI/TTS)
// =========================================================================
const AudioEngine = {
  ctx: null,
  muted: false,
  bgmInterval: null,
  karaokeTimers: [],
  activeAudio: null,
  sequenceToken: 0,
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  },
  toggleMute() {
    this.muted = !this.muted;
    document.getElementById("mute-btn").textContent = this.muted ? "🔇" : "🔊";
    const introMute = document.getElementById("intro-mute-btn");
    if (introMute) {
      introMute.textContent = this.muted ? "🔇 SUARA OFF" : "🔊 SUARA ON";
    }
    if (this.muted) {
      this.stopBGM();
      this.stopAll();
    } else {
      this.startBGM();
    }
  },
  stopAll() {
    this.sequenceToken++;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    if (this.activeAudio) {
      const prevAudio = this.activeAudio;
      this.activeAudio = null;
      prevAudio.pause();
      prevAudio.removeAttribute("src");
      prevAudio.load();
    }
    this.karaokeTimers.forEach((t) => clearTimeout(t));
    this.karaokeTimers = [];
    document.querySelectorAll(".lyric-active").forEach((el) => el.classList.remove("lyric-active"));
  },
  stopSpeech() {
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
  },
  playTone(freq, duration = 0.25, type = "sine", vol = 0.08) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  },
  startBGM(vol = 0.03) {
    this.stopBGM();
    if (this.muted) return;
    // Soft Slendro pentatonic notes (Gamelan feel)
    const slendro = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    let step = 0;
    const pattern = [0, 2, 3, 2, 4, 3, 2, 1];
    this.bgmInterval = setInterval(() => {
      if (this.muted) return;
      const note = slendro[pattern[step % pattern.length]];
      this.playTone(note, 0.55, "triangle", vol);
      step++;
    }, 700);
  },
  stopBGM() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  },
  playStar() {
    this.playTone(659.25, 0.12, "sine", 0.12);
    setTimeout(() => this.playTone(880, 0.25, "sine", 0.12), 90);
  },
  playWrong() {
    this.playTone(220, 0.15, "sawtooth", 0.07);
    setTimeout(() => this.playTone(170, 0.22, "sawtooth", 0.07), 110);
  },
  playSplash() {
    this.playTone(300, 0.12, "triangle", 0.1);
    setTimeout(() => this.playTone(180, 0.22, "sine", 0.1), 80);
  },
  playFanfare() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.35, "triangle", 0.12), i * 110);
    });
  },
  speak(text, assetKey = "", options = {}) {
    if (this.muted) return;
    const assetPath = window.AUDIO_ASSET_MANIFEST?.[assetKey];
    if (assetPath) {
      this.playAsset(assetPath, text, options);
      return;
    }
    console.warn(`Audio VO belum terdaftar untuk key: "${assetKey}"`);
    if (options.onError) options.onError();
  },
  playAsset(path, fallbackText, options = {}) {
    const { onEnded = null, onBlocked = null, onError = null, onLoadedMetadata = null, onTimeUpdate = null } = options;
    this.stopAll();
    const audio = new Audio(path);
    this.activeAudio = audio;
    if (onLoadedMetadata) {
      audio.addEventListener("loadedmetadata", () => {
        if (this.activeAudio === audio) onLoadedMetadata(audio);
      });
    }
    if (onTimeUpdate) {
      audio.addEventListener("timeupdate", () => {
        if (this.activeAudio === audio) onTimeUpdate(audio);
      });
    }
    audio.addEventListener("ended", () => {
      if (this.activeAudio === audio) {
        this.activeAudio = null;
        if (onEnded) onEnded();
      }
    });
    audio.addEventListener("error", () => {
      if (this.activeAudio === audio) {
        this.activeAudio = null;
        console.warn(`File audio gagal dimuat: ${path}`);
        if (onError) onError();
      }
    });
    audio.play().catch((err) => {
      if (this.activeAudio === audio) {
        this.activeAudio = null;
        console.warn(`File audio gagal diputar: ${path}`, err);
        if (onBlocked) onBlocked(err);
      }
    });
  },
  speakTTS() {
    // Dinonaktifkan: seluruh suara memakai rekaman VO asli.
  },
  playSequence(segments) {
    if (this.muted || !segments || segments.length === 0) return;
    this.stopAll();
    const token = this.sequenceToken;
    const playNext = (idx) => {
      if (this.muted || token !== this.sequenceToken || idx >= segments.length) {
        return;
      }
      const seg = segments[idx];
      const assetPath = seg.assetKey ? window.AUDIO_ASSET_MANIFEST?.[seg.assetKey] : null;
      const done = () => {
        if (token === this.sequenceToken) playNext(idx + 1);
      };
      if (!assetPath) {
        console.warn(`Skip segmen tanpa audio VO: "${seg.assetKey}"`);
        done();
        return;
      }
      const audio = new Audio(assetPath);
      this.activeAudio = audio;
      const skip = () => {
        if (this.activeAudio === audio) {
          this.activeAudio = null;
          console.warn(`Skip audio gagal dimuat/diputar: ${assetPath}`);
          done();
        }
      };
      audio.addEventListener("ended", () => {
        if (this.activeAudio === audio) {
          this.activeAudio = null;
          done();
        }
      });
      audio.addEventListener("error", skip);
      audio.play().catch(skip);
    };
    playNext(0);
  },
};

// =========================================================================
// 3. GAME STATE & STORY DATA (EXACT NGOKO & KRAMA FROM PDF)
// =========================================================================
const state = {
  lang: "ngoko",
  stars: 0,
  posStars: { pos1: 0, pos2: 0, pos3: 0, pos4: 0 },
  collectedHotspots: new Set(),
  currentScene: 0,
  selectedChip: null,
  quiz1CSelectedParaga: [],
  quiz1CMatched: {},
  quiz1Matched: {},
  orderSelection: [],
  quiz3Answered: {},
  pos2ChecklistAwarded: false,
  selectedGuritTheme: "udan",
  guritMode: "word",
  guritLines: ["", "", "", ""],
  guritCurrentLine: 0,
  guritDraggedWord: "",
  guritAwarded: false,
  savedGeguritan: null,
  recordedAudioUrl: null,
  mediaRecorder: null,
  audioChunks: [],
  reflectionMood: "",
  reflectionInput: "",
  reflectionUnderstand: "",
  reflectionSubmitted: false,
};

const STORAGE_KEY = "kancil_lelana_progress_v1";

function saveProgress() {
  try {
    const payload = {
      lang: state.lang,
      stars: state.stars,
      posStars: state.posStars,
      collectedHotspots: Array.from(state.collectedHotspots),
      quiz1CMatched: state.quiz1CMatched,
      quiz1Matched: state.quiz1Matched,
      quiz3Answered: state.quiz3Answered,
      pos2ChecklistAwarded: state.pos2ChecklistAwarded,
      selectedGuritTheme: state.selectedGuritTheme,
      savedGeguritan: state.savedGeguritan,
      guritAwarded: state.guritAwarded,
      reflectionMood: state.reflectionMood,
      reflectionInput: state.reflectionInput,
      reflectionUnderstand: state.reflectionUnderstand,
      reflectionSubmitted: state.reflectionSubmitted,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {}
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.lang) {
      state.lang = data.lang;
      const tNg = document.getElementById("lang-ngoko-btn");
      const tKr = document.getElementById("lang-krama-btn");
      if (tNg && tKr) {
        tNg.className = state.lang === "ngoko" ? "px-2.5 py-1 rounded-xl transition-all bg-amber-500 text-white shadow-sm" : "px-2.5 py-1 rounded-xl transition-all text-amber-800";
        tKr.className = state.lang === "krama" ? "px-2.5 py-1 rounded-xl transition-all bg-amber-500 text-white shadow-sm" : "px-2.5 py-1 rounded-xl transition-all text-amber-800";
      }
    }
    if (typeof data.stars === "number") state.stars = data.stars;
    if (data.posStars) state.posStars = { ...state.posStars, ...data.posStars };
    if (Array.isArray(data.collectedHotspots)) {
      state.collectedHotspots = new Set(data.collectedHotspots);
    }
    if (data.quiz1CMatched) state.quiz1CMatched = data.quiz1CMatched;
    if (data.quiz1Matched) state.quiz1Matched = data.quiz1Matched;
    if (data.quiz3Answered) state.quiz3Answered = data.quiz3Answered;
    if (data.pos2ChecklistAwarded) state.pos2ChecklistAwarded = true;
    if (data.selectedGuritTheme) state.selectedGuritTheme = data.selectedGuritTheme;
    if (data.savedGeguritan) state.savedGeguritan = data.savedGeguritan;
    if (data.guritAwarded) state.guritAwarded = true;
    if (data.reflectionMood) state.reflectionMood = data.reflectionMood;
    if (data.reflectionInput) state.reflectionInput = data.reflectionInput;
    if (data.reflectionUnderstand) state.reflectionUnderstand = data.reflectionUnderstand;
    if (data.reflectionSubmitted) state.reflectionSubmitted = true;

    const starEl = document.getElementById("star-count");
    if (starEl) starEl.textContent = state.stars;
    const refIn = document.getElementById("reflection-input");
    const refUn = document.getElementById("reflection-understand");
    if (refIn && state.reflectionInput) refIn.value = state.reflectionInput;
    if (refUn && state.reflectionUnderstand) refUn.value = state.reflectionUnderstand;
    if (state.reflectionSubmitted) {
      document.getElementById("reflection-status")?.classList.remove("hidden");
    }
    if (state.reflectionMood) {
      document.querySelectorAll(".emoji-btn").forEach((btn) => {
        if (btn.textContent.includes(state.reflectionMood)) {
          btn.classList.add("ring-4", "ring-emerald-400", "scale-105");
        }
      });
    }
    Object.keys(state.quiz1Matched).forEach((target) => {
      if (!state.quiz1Matched[target]) return;
      const item = quiz1Items.find((i) => i.id === target);
      const zone = document.querySelector(`.quiz1-drop[data-target="${target}"] .drop-slot`);
      if (item && zone) {
        zone.textContent = `✅ ${item.icon} ${item.text}`;
        zone.classList.add("bg-emerald-100", "text-emerald-800", "border-emerald-400");
      }
    });
  } catch (e) {}
}

const storyScenes = [
  {
    ngokoTitle: "Adegan 1: Kancil Keluwen",
    kramaTitle: "Adegan 1: Kancil Ngelih",
    ngokoText:
      'Ing sawijining alas sing ijo lan asri, urip Kancil sing kondhang pinter. Wayah awan iku srengengene panas banget. Wis wiwit esuk Kancil mlaku golek pangan, nanging durung oleh apa-apa. Wetenge kluruk, awake lemes.\nDumadakan dheweke weruh wit jambu ing sabrang kali. Wohe abang-abang lan katon seger.\nKancil: "Wah, jambune mateng-mateng! Mesthi legi rasane. Nanging kaline amba lan jero, aku ora bisa nglangi adoh. Piye carane nyabrang, ya?"\nKancil lungguh ing pinggir kali karo mikir.',
    kramaText:
      'Ing satunggaling wana ingkang ijem lan asri, gesang Kancil ingkang kondhang pinter. Wayah siyang punika srengengenipun benter sanget. Wiwit enjing Kancil mlampah pados tedhan, nanging dereng angsal punapa-punapa. Padharanipun kluruk, badanipun lemes.\nDumadakan piyambakipun ningali wit jambu ing sabrang lepen. Wohipun abrit lan katingal seger.\nKancil: "Wah, jambunipun sampun mateng! Mesthi legi raosipun. Nanging lepenipun wiyar lan lebet, kula boten saged nglangi tebih. Kadospundi caranipun nyabrang, nggih?"\nKancil lenggah ing pinggir lepen kaliyan menggalih.',
    hotspot: { id: "h1", label: "🌳 Wit Jambu (Latar)", x: "72%", y: "18%" },
  },
  {
    ngokoTitle: "Adegan 2: Ketemu Baya",
    kramaTitle: "Adegan 2: Kepanggih Baya",
    ngokoText:
      'Lagi enak-enak mikir, banyu kali dadi buthek. Byur! Baya gedhe metu karo mangap amba. Untune landhep-landhep.\nBaya: "Ha ha ha! Kebeneran, Cil. Wis telung dina aku durung mangan. Dina iki kowe dadi panganku!"\nKancil kaget lan wedi, nanging dheweke nyoba tetep tenang.\nKancil: "Sabar dhisik, Baya. Awakku cilik, mesthi ora marai wareg. Aku malah nggawa kabar apik. Sang Raja arep mbagi daging kanggo kabeh baya ing kali iki."\nBaya: "Daging? Tenan, Cil? Kowe ora ngapusi?"\nKancil: "Aku diutus ngetung cacahe baya, ben kabeh keduman. Undangen kanca-kancamu!"',
    kramaText:
      'Dumadakan toya lepen dados buthek. Byur! Baya ageng medal kaliyan mangap wiyar. Untunipun landhep-landhep.\nBaya: "Ha ha ha! Kebeneran, Cil. Sampun tigang dinten kula dereng nedha. Dinten punika sampeyan dados tedhan kula!"\nKancil kaget lan ajrih, nanging piyambakipun nyobi tetep tenang.\nKancil: "Sabar rumiyin, Pak Baya. Badan kula alit, mesthi boten nuwuki. Kula malah mbekta kabar sae. Sang Raja badhe mbagi daging kangge sedaya baya ing lepen punika."\nBaya: "Daging? Saestu, Cil? Sampeyan boten ngapusi?"\nKancil: "Kula dipun utus ngetang cacahipun baya, supados sedaya kebagean. Sumangga, kanca-kancanipun dipun timbali!"',
    hotspot: { id: "h2", label: "🐊 Baya (Tokoh)", x: "58%", y: "58%" },
  },
  {
    ngokoTitle: "Adegan 3: Kreteg Baya",
    kramaTitle: "Adegan 3: Kreteg Baya",
    ngokoText:
      'Baya seneng banget. Dheweke banjur bengok-bengok ngundang kancane. Ora suwe, baya-baya padha njedhul saka njero banyu.\nKancil: "Barisa sing rapi, saka pinggir kene tekan pinggir kana. Aja padha obah, mengko etunganku kliru."\nBaya-baya manut. Barisane dadi kaya kreteg. Kancil mlumpat saka geger siji menyang geger liyane.\nKancil: "Siji, loro, telu, papat, lima, enem, pitu!"',
    kramaText:
      'Baya bingah sanget. Piyambakipun lajeng nimbali kanca-kancanipun. Boten dangu, para baya sami medal saking salebeting toya.\nKancil: "Sumangga baris ingkang rapi, saking pinggir ngriki dumugi pinggir ngrika. Sampun ngantos obah, mangke petangan kula klentu."\nPara baya manut. Barisanipun dados kados kreteg. Kancil mlumpat saking gigir satunggal dhateng gigir sanesipun.\nKancil: "Setunggal, kalih, tiga, sekawan, gangsal, enem, pitu!"',
    hotspot: {
      id: "h3",
      label: "🦌 Kancil Pinter (Tokoh)",
      x: "22%",
      y: "28%",
    },
  },
  {
    ngokoTitle: "Adegan 4: Tekan Sabrang",
    kramaTitle: "Adegan 4: Dumugi Sabrang",
    ngokoText:
      'Hup! Kancil mlumpat menyang dharatan. Dheweke ngguyu lega.\nKancil: "Matur nuwun, Baya. Sejatine ora ana daging saka Sang Raja. Aku mung arep nyabrang."\nBaya: "Lho! Dadi aku mbok apusi? Awas kowe, Cil!"\nKancil: "Ngapurane, ya. Aku kepeksa, amarga kowe arep mangan aku."\nBaya mung bisa nesu ing pinggir kali. Kancil banjur mlayu menyang wit jambu lan mangan nganti wareg. Wiwit dina iku, dheweke luwih ngati-ati yen cedhak kali.',
    kramaText:
      'Hup! Kancil mlumpat dhateng dharatan. Piyambakipun gumujeng lega.\nKancil: "Matur nuwun, Pak Baya. Saestunipun boten wonten daging saking Sang Raja. Kula namung badhe nyabrang."\nBaya: "Lho! Dados kula sampeyan apusi? Awas sampeyan, Cil!"\nKancil: "Nyuwun pangapunten. Kula kepeksa, amargi sampeyan badhe nedha kula."\nBaya namung saged duka ing pinggir lepen. Kancil lajeng mlajeng dhateng wit jambu lan nedha ngantos tuwuk. Wiwit dinten punika, piyambakipun langkung ngatos-atos manawi celak lepen.',
    hotspot: {
      id: "h4",
      label: "💡 Kudu Ngati-ati (Amanat)",
      x: "48%",
      y: "20%",
    },
  },
];

const guritThemes = {
  udan: {
    label: "Tema: Alam / Hujan",
    emoji: "🌧️🏡",
    bg: "from-sky-300 to-slate-200",
    words: ["udan", "tetes", "banyu", "nyirami", "bumi", "kembang", "adem", "seneng", "langit", "ijo", "tiba", "saka", "seger", "lan", "atiku", "ndeleng", "alam"],
    lineOptions: [
      ["Udan tiba saka langit", "Banyu udan tiba saka langit", "Udan deres tumurun saka langit"],
      ["Tetes banyu nyirami bumi", "Banyu udan nyirami kembang", "Tetes udan nyirami lemah"],
      ["Kembang katon seger lan ijo", "Kembang mekar sawise udan", "Wit-witan katon seger lan ijo"],
      ["Atiku seneng ndeleng alam", "Atiku ayem ndeleng udan", "Aku seneng nalika udan tiba"],
    ],
  },
  sawah: {
    label: "Tema: Sawah",
    emoji: "🌾🌞",
    bg: "from-yellow-200 to-green-300",
    words: ["esuk", "srengenge", "sumunar", "sawah", "pari", "ijo", "goyang", "angin", "pak", "tani", "mesem", "syukur", "jembar", "subur", "rejeki", "atiku", "seneng"],
    lineOptions: [
      ["Esuk-esuk srengenge sumunar", "Srengenge esuk sumunar ing sawah", "Esuk ing sawah katon endah"],
      ["Pari ijo goyang kena angin", "Pari ijo katon sejajar", "Angin seger ngusap pari ijo"],
      ["Pak tani mesem kebak syukur", "Pak tani nyawang pari sing subur", "Pak tani ngolah sawah kanthi seneng"],
      ["Sawah jembar rejeki tumeka", "Sawah ijo ngasilake rejeki", "Aku seneng ndeleng sawah jembar"],
    ],
  },
  ibu: {
    label: "Tema: Ibu",
    emoji: "👩❤️",
    bg: "from-pink-200 to-rose-200",
    words: ["ibu", "tansah", "menehi", "katresnan", "tangan", "lembut", "ngelus", "ngajari", "aku", "saben", "dina", "matur", "nuwun", "sayang", "ayem", "tresna", "apik"],
    lineOptions: [
      ["Ibu tansah menehi katresnan", "Katresnan Ibu tansah nglipur", "Ibu aku tresna tanpa wates"],
      ["Tangan Ibu lembut ngelus sirahku", "Tangan Ibu nuntun lakuku", "Tangane Ibu lembut lan ayem"],
      ["Ibu saben dina ngajari aku", "Ibu ngajari aku dadi bocah apik", "Saben dina Ibu menehi pitutur"],
      ["Matur nuwun Ibu, aku sayang kowe", "Aku sayang Ibu tanpa wates", "Matur nuwun Ibu, kowe panggonan ayem"],
    ],
  },
};

// =========================================================================
// 4. HELPER UI FUNCTIONS
// =========================================================================
function showToast(text, icon = "⭐") {
  const box = document.getElementById("toast-box");
  document.getElementById("toast-text").textContent = text;
  document.getElementById("toast-icon").textContent = icon;
  box.classList.remove("opacity-0", "-translate-y-4");
  box.classList.add("opacity-100", "translate-y-0");
  setTimeout(() => {
    box.classList.remove("opacity-100", "translate-y-0");
    box.classList.add("opacity-0", "-translate-y-4");
  }, 2400);
}

function addStars(amount, msg = "", pos = null) {
  state.stars += amount;
  if (pos && state.posStars[pos] !== undefined) {
    state.posStars[pos] += amount;
  }
  document.getElementById("star-count").textContent = state.stars;
  AudioEngine.playStar();
  spawnConfetti(14);
  saveProgress();
  kancilReact("happy", msg || `Hore! Oleh +${amount} bintang!`);
  if (msg) showToast(`${msg} (+${amount} ⭐)`, "⭐");
}

function kancilReact(mood, text) {
  const avatar = document.getElementById("guide-kancil-avatar");
  const guideText = document.getElementById("guide-text");
  if (avatar) {
    avatar.innerHTML = getKancilSVG(mood);
    avatar.classList.remove("kancil-idle", "kancil-happy", "kancil-sad");
    void avatar.offsetWidth;
    avatar.classList.add(mood === "happy" ? "kancil-happy" : mood === "sad" ? "kancil-sad" : "kancil-idle");
  }
  if (guideText && text) guideText.textContent = text;
}

function toggleInstructions() {
  const panel = document.getElementById("instructions-panel");
  if (panel) panel.classList.toggle("hidden");
}

const INTRO_LINES = [
  "Halo, kanca-kanca! Sugeng rawuh ing Kebon Sastra!",
  "Jenengku Kancil. Dina iki aku arep ngajak kowe kabeh dolanan sinambi sinau basa Jawa.",
  "Apa kowe wis siyap melu petualangan bareng aku?",
  "Wah, apik! Dina iki kita bakal sinau babagan crita lan gurit. Ana papat pos sing kudu kok rampungake. Yen bisa ngrampungake saben tantangan, kowe bakal entuk lintang. Ayo, padha semangat!",
];

function playIntroAudio() {
  const statusEl = document.getElementById("intro-audio-status");
  if (AudioEngine.muted) {
    if (statusEl) {
      statusEl.textContent = "Suara lagi mati. Klik 'SUARA ON' dhisik kanggo ngrungokake audio.";
      statusEl.classList.remove("hidden");
    }
    return;
  }
  if (statusEl) statusEl.classList.add("hidden");
  AudioEngine.speak(INTRO_LINES.join(" "), "intro-1", {
    onError: () => {
      if (statusEl) {
        statusEl.textContent = "Audio assets/audio/intro-1.mp3 gagal dimuat.";
        statusEl.classList.remove("hidden");
      }
    },
    onBlocked: () => {
      if (statusEl) {
        statusEl.textContent = "Klik 'Putar Ulang Audio' kanggo ngrungokake swara Kancil.";
        statusEl.classList.remove("hidden");
      }
    },
  });
}

function beginIntroNarration(shouldPlayAudio = true) {
  const panel = document.getElementById("intro-narration");
  const text = document.getElementById("intro-narration-text");
  const start = document.getElementById("start-game-btn");
  if (text) {
    text.innerHTML = INTRO_LINES.map((line) => `<p>${line}</p>`).join("");
  }
  if (panel) panel.classList.remove("hidden");
  if (start) {
    start.disabled = false;
    start.classList.remove("opacity-50");
  }
  if (shouldPlayAudio) {
    playIntroAudio();
  }
}

function setLanguage(lang) {
  state.lang = lang;
  // Update Topbar buttons
  const tNg = document.getElementById("lang-ngoko-btn");
  const tKr = document.getElementById("lang-krama-btn");
  if (tNg && tKr) {
    tNg.className = lang === "ngoko" ? "px-2.5 py-1 rounded-xl transition-all bg-amber-500 text-white shadow-sm" : "px-2.5 py-1 rounded-xl transition-all text-amber-800";
    tKr.className = lang === "krama" ? "px-2.5 py-1 rounded-xl transition-all bg-amber-500 text-white shadow-sm" : "px-2.5 py-1 rounded-xl transition-all text-amber-800";
  }
  renderScene();
  saveProgress();
  showToast(`Basa diganti dadi ${lang === "ngoko" ? "Ngoko" : "Krama"}!`, "🗣️");
}

function showScreen(name) {
  AudioEngine.stopAll();
  ["intro", "map", "pos1", "pos2", "taman-transition", "pos3", "pos4", "reward"].forEach((id) => {
    const el = document.getElementById(`screen-${id}`);
    if (el) el.classList.add("hidden");
  });
  document.getElementById(`screen-${name}`).classList.remove("hidden");

  const topBar = document.getElementById("top-bar");
  const guide = document.getElementById("kancil-guide");
  if (name === "intro") {
    topBar.classList.add("hidden");
    guide.classList.add("hidden");
  } else {
    topBar.classList.remove("hidden");
    if (["pos1", "pos2", "pos3", "pos4"].includes(name)) {
      guide.classList.remove("hidden");
    } else {
      guide.classList.add("hidden");
    }
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function startGame() {
  AudioEngine.init();
  AudioEngine.playFanfare();
  AudioEngine.startBGM(0.03);
  showScreen("map");
  showToast("Sugeng rawuh ing Kebon Sastra!", "🎉");
}

function openPos(pos) {
  showScreen(pos);
  if (pos === "pos1") {
    document.getElementById("pos1-story-content").classList.add("hidden");
    document.getElementById("pos1-start-btn").classList.remove("hidden");
    document.getElementById("pos1-close-message").classList.add("hidden");
    document.getElementById("pos3-close-message").classList.add("hidden");
    document.getElementById("pos4-close-message").classList.add("hidden");
    renderScene();
    renderQuiz1C();
    renderQuiz1();
    kancilReact("idle", state.lang === "ngoko" ? "Klik objek tokoh, latar, utawa amanat ing gambar adegan kanggo ngumpulake bintang!" : "Klik objek paraga, latar, utawi amanat wonten gambar adegan kangge ngempalaken bintang!");
  } else if (pos === "pos2") {
    document.getElementById("order-card-area").classList.add("hidden");
    document.getElementById("order-start-btn").classList.remove("hidden");
    document.getElementById("pos2-close-message")?.classList.add("hidden");
    renderOrderCards();
    AudioEngine.speak("", "pos2-intro");
    kancilReact("idle", state.lang === "ngoko" ? "Urutke 4 kartu adegan dhisik, banjur rekam critamu nganggo suaramu dhewe!" : "Urutaken 4 kertu adegan rumiyin, lajeng rekam cariyosipun ngangge swantenipun piyambak!");
  } else if (pos === "pos3") {
    document.getElementById("pos3-close-message").classList.add("hidden");
    const afterMsg = document.getElementById("geguritan-after-msg");
    if (afterMsg) afterMsg.classList.add("hidden");
    renderQuiz3();
    kancilReact("idle", state.lang === "ngoko" ? "Ayo simak geguritan lan tembang dolanan Cublak-cublak Suweng!" : "Sumangga simak geguritan lan tembang dolanan Cublak-cublak Suweng!");
  } else if (pos === "pos4") {
    document.getElementById("pos4-close-message").classList.add("hidden");
    selectGuritTheme(state.selectedGuritTheme || "udan");
    AudioEngine.speak("", "pos4-intro");
    kancilReact("idle", state.lang === "ngoko" ? "Pilih tema favoritmu, banjur susun 4 larik geguritan endah!" : "Pilih tema favoritmu, lajeng susun 4 larik geguritan endah!");
  } else if (pos === "reward") {
    renderRewardScreen();
  }
}

// =========================================================================
// 5. POS 1: DONGENG POP-UP & QUIZ 1
// =========================================================================
function startPos1() {
  document.getElementById("pos1-story-content").classList.remove("hidden");
  document.getElementById("pos1-start-btn").classList.add("hidden");
  AudioEngine.speak(
    "Sadurunge maca dongeng, ayo padha ngerti apa iku dongeng. Dongeng yaiku crita rekaan sing biasane nyritakake kewan, manungsa, utawa kedadeyan tartamtu. Saka dongeng awake dhewe bisa njupuk piwulang utawa amanat. Ing dongeng iki ana paraga, latar, lan amanat.",
    "pos1-intro",
  );
  kancilReact("happy", "Saiki ayo maca dongeng Kancil lan Baya adegan demi adegan!");
}

function renderScene() {
  const s = storyScenes[state.currentScene];
  document.getElementById("scene-num").textContent = state.currentScene + 1;
  document.getElementById("scene-title").textContent = state.lang === "ngoko" ? s.ngokoTitle : s.kramaTitle;
  document.getElementById("scene-text").textContent = state.lang === "ngoko" ? s.ngokoText : s.kramaText;

  document.getElementById("prev-scene-btn").disabled = state.currentScene === 0;
  document.getElementById("next-scene-btn").textContent = state.currentScene === 3 ? "Rampung! ✅" : "Sabanjure ▶";

  // Dots
  const dots = document.getElementById("scene-dots");
  dots.innerHTML = storyScenes.map((_, i) => `<span class="w-3 h-3 rounded-full ${i === state.currentScene ? "bg-green-600 scale-125" : "bg-green-200"} transition-all"></span>`).join("");

  // Visual Stage (4 distinct animated scenes matching draft)
  const stage = document.getElementById("story-stage");
  const isCollected = state.collectedHotspots.has(s.hotspot.id);
  let sceneMarkup = "";
  if (state.currentScene === 0) {
    // Adegan 1: Hutan hijau, matahari terik, Kancil lapar, pohon jambu di seberang sungai
    sceneMarkup = `
      <div class="absolute top-3 right-6 text-4xl sm:text-5xl star-twinkle">☀️</div>
      <div class="absolute top-4 left-6 text-4xl cloud-drift">☁️</div>
      <div class="absolute inset-x-0 bottom-0 h-20 bg-green-600 border-t-4 border-green-400"></div>
      <div class="absolute bottom-0 left-[38%] right-[24%] h-20 water-shimmer border-t-4 border-sky-200"></div>
      <div class="relative z-10 flex items-end justify-between w-full px-2 sm:px-6 pb-2">
        <div class="flex flex-col items-center">
          <div class="w-24 h-24 sm:w-32 sm:h-32 kancil-idle">${getKancilSVG("sad")}</div>
          <span class="bg-white/85 px-2 py-0.5 rounded-full text-[10px] font-bold text-emerald-900">Kancil</span>
        </div>
        <div class="text-5xl sm:text-7xl mb-2">🌳🍎</div>
      </div>`;
  } else if (state.currentScene === 1) {
    // Adegan 2: Air sungai bergerak, Baya besar muncul dari dalam air
    sceneMarkup = `
      <div class="absolute top-3 left-5 text-4xl cloud-drift">☁️</div>
      <div class="absolute inset-x-0 bottom-0 h-24 water-shimmer border-t-4 border-sky-200"></div>
      <div class="relative z-10 flex items-end justify-between w-full px-2 sm:px-6 pb-1">
        <div class="w-24 h-24 sm:w-32 sm:h-32 mb-2 kancil-idle">${getKancilSVG("idle")}</div>
        <div class="flex flex-col items-center">
          <span class="text-xl mb-0.5">💦 BYUR! 💦</span>
          <div class="w-32 h-22 sm:w-44 sm:h-28 kancil-happy">${getBayaSVG()}</div>
        </div>
      </div>`;
  } else if (state.currentScene === 2) {
    // Adegan 3: Beberapa Baya berbaris jadi kreteg, Kancil melompat di atasnya
    sceneMarkup = `
      <div class="absolute top-3 left-5 text-4xl cloud-drift">☁️</div>
      <div class="absolute inset-x-0 bottom-0 h-20 water-shimmer border-t-4 border-sky-200"></div>
      <div class="relative z-10 w-full flex flex-col items-center justify-end pb-1 gap-1">
        <div class="w-20 h-20 sm:w-24 sm:h-24 kancil-happy -mb-4 z-20">${getKancilSVG("happy")}</div>
        <div class="flex items-end justify-center gap-0.5 sm:gap-1 w-full px-2">
          <div class="w-16 h-11 sm:w-24 sm:h-14">${getBayaSVG()}</div>
          <div class="w-16 h-11 sm:w-24 sm:h-14">${getBayaSVG()}</div>
          <div class="w-16 h-11 sm:w-24 sm:h-14">${getBayaSVG()}</div>
          <div class="w-16 h-11 sm:w-24 sm:h-14 hidden sm:block">${getBayaSVG()}</div>
        </div>
      </div>`;
  } else {
    // Adegan 4: Kancil berhasil sampai daratan menuju pohon jambu, Baya marah di kali
    sceneMarkup = `
      <div class="absolute top-3 right-8 text-4xl">🌈</div>
      <div class="absolute inset-x-0 bottom-0 h-20 bg-green-600 border-t-4 border-green-400"></div>
      <div class="absolute bottom-0 left-0 w-2/5 h-20 water-shimmer border-t-4 border-sky-200"></div>
      <div class="relative z-10 flex items-end justify-between w-full px-2 sm:px-6 pb-2">
        <div class="w-24 h-16 sm:w-32 sm:h-20 mb-1">${getBayaSVG()}</div>
        <div class="flex items-end gap-2">
          <div class="w-24 h-24 sm:w-28 sm:h-28 kancil-happy">${getKancilSVG("happy")}</div>
          <div class="text-5xl sm:text-7xl mb-2">🌳🍎</div>
        </div>
      </div>`;
  }
  stage.innerHTML = `
        ${sceneMarkup}
        <button onclick="collectHotspot('${s.hotspot.id}', '${s.hotspot.label}')"
          style="left:${s.hotspot.x}; top:${s.hotspot.y};"
          class="absolute z-30 -translate-x-1/2 -translate-y-1/2 px-3.5 py-2 rounded-2xl font-display font-bold text-xs sm:text-sm border-2 transition-all hover:scale-105 cursor-pointer
          ${isCollected ? "bg-emerald-500 text-white border-white shadow-md" : "bg-white/95 text-slate-800 border-amber-400 shadow-lg"}">
          ${isCollected ? "✅ " : "👆 "}${s.hotspot.label}
        </button>
      `;
}

function changeScene(dir) {
  AudioEngine.stopAll();
  if (state.currentScene + dir >= 0 && state.currentScene + dir < storyScenes.length) {
    state.currentScene += dir;
    if (state.currentScene === 1) AudioEngine.playSplash();
    renderScene();
    if (state.currentScene === 3) {
      document.getElementById("pos1-close-message").classList.remove("hidden");
    }
  } else if (state.currentScene === 3 && dir === 1) {
    AudioEngine.speak("", "pos1-finish");
    showToast("Ayo kerjakake Kuis Unsur Crita ing ngisor!", "🧩");
  }
}

function collectHotspot(id, label) {
  if (!state.collectedHotspots.has(id)) {
    state.collectedHotspots.add(id);
    addStars(2, `Ketemu ${label}`, "pos1");
    renderScene();
  } else {
    showToast("Unsur iki wis dikumpulake!", "😊");
  }
}

function readCurrentScene() {
  if (state.lang === "ngoko") {
    if (state.currentScene === 0) {
      AudioEngine.playSequence([{ assetKey: "narasi-ngoko-1" }, { assetKey: "kancil-ngoko-1" }]);
      return;
    }
    if (state.currentScene === 1) {
      AudioEngine.playSequence([{ assetKey: "narasi-ngoko-2" }, { assetKey: "baya-ngoko-2a" }, { assetKey: "kancil-ngoko-2" }, { assetKey: "baya-ngoko-2b" }]);
      return;
    }
    if (state.currentScene === 2) {
      AudioEngine.playSequence([
        { assetKey: "narasi-ngoko-3" },
        { assetKey: "kancil-ngoko-3" },
        // Kalau file adg 3 kreteg boyo2.m4a bukan duplikat, hapus tanda // di bawah:
        // { assetKey: "kancil-ngoko-3b" },
      ]);
      return;
    }
    if (state.currentScene === 3) {
      AudioEngine.playSequence([{ assetKey: "narasi-ngoko-4a" }, { assetKey: "kancil-ngoko-4a" }, { assetKey: "baya-ngoko-4" }, { assetKey: "kancil-ngoko-4b" }, { assetKey: "narasi-ngoko-4b" }]);
      return;
    }
  }
  const s = storyScenes[state.currentScene];
  AudioEngine.speak(s.kramaText, `story-krama-${state.currentScene + 1}`);
}

// 1C. Kuis Pilihan Ganda Unsur Dongeng (sesuai draft)
function renderQuiz1C() {
  const wrap = document.getElementById("quiz1c-container");
  if (!wrap) return;
  const paragaOpts = [
    { label: "Kancil", icon: "🦌" },
    { label: "Baya", icon: "🐊" },
    { label: "Gajah", icon: "🐘" },
    { label: "Manuk", icon: "🐦" },
  ];
  const latarOpts = ["pasar", "pinggir kali", "sekolah", "omah"];
  const amanatOpts = ["nggunakake kapinteran kanthi tanggung jawab", "gampang ngapusi kanca", "seneng padu"];

  const paragaDone = !!state.quiz1CMatched.paraga;
  const latarDone = !!state.quiz1CMatched.latar;
  const amanatDone = !!state.quiz1CMatched.amanat;

  wrap.innerHTML = `
    <!-- Paraga (2 jawaban benar: Kancil & Baya) -->
    <div class="bg-emerald-50 rounded-2xl p-4 border-2 border-emerald-200 space-y-2.5">
      <p class="font-display font-bold text-emerald-950 text-sm sm:text-base">
1. Paraga: Sapa wae paraga ing dongeng Kancil lan Baya? <span class="text-xs text-emerald-700">(Pilih 2)</span>
      </p>
      <div class="flex flex-wrap gap-2">
        ${paragaOpts
          .map((opt) => {
            const active = paragaDone && (opt.label === "Kancil" || opt.label === "Baya") ? true : state.quiz1CSelectedParaga.includes(opt.label);
            return `
            <button onclick="toggleParagaChoice('${opt.label}')" ${paragaDone ? "disabled" : ""}
              class="btn-game px-4 py-2 rounded-xl font-bold text-xs sm:text-sm border-2 transition-all
              ${active ? "bg-emerald-500 text-white border-emerald-700" : "bg-white text-emerald-900 border-emerald-300"}">
              ${opt.icon} ${opt.label}
            </button>`;
          })
          .join("")}
        ${
          !paragaDone
            ? `<button onclick="checkParagaChoice()"
                class="btn-game px-4 py-2 rounded-xl font-display font-bold text-xs sm:text-sm bg-amber-400 text-amber-950 border-2 border-amber-500">
                Cek Jawaban
              </button>`
            : `<span class="text-emerald-700 font-bold text-xs sm:text-sm self-center">✅ Bener: Kancil & Baya!</span>`
        }
      </div>
    </div>

    <!-- Latar -->
    <div class="bg-sky-50 rounded-2xl p-4 border-2 border-sky-200 space-y-2.5">
      <p class="font-display font-bold text-sky-950 text-sm sm:text-base">
2. Latar: Ing endi Kancil ketemu Baya?
      </p>
      <div class="flex flex-wrap gap-2">
        ${latarOpts
          .map(
            (opt) => `
            <button onclick="answerQuiz1C('latar', '${opt}', 'pinggir kali')" ${latarDone ? "disabled" : ""}
              class="btn-game px-4 py-2 rounded-xl font-bold text-xs sm:text-sm border-2 transition-all
              ${latarDone && opt === "pinggir kali" ? "bg-emerald-500 text-white border-emerald-700" : "bg-white text-sky-900 border-sky-300"}">
              ${opt}
            </button>`,
          )
          .join("")}
      </div>
    </div>

    <!-- Amanat -->
    <div class="bg-pink-50 rounded-2xl p-4 border-2 border-pink-200 space-y-2.5">
      <p class="font-display font-bold text-pink-950 text-sm sm:text-base">
3. Amanat: Apa piwulang sing bisa dijupuk saka dongeng kasebut?
      </p>
      <div class="flex flex-wrap gap-2">
        ${amanatOpts
          .map(
            (opt) => `
            <button onclick="answerQuiz1C('amanat', '${opt}', 'nggunakake kapinteran kanthi tanggung jawab')" ${amanatDone ? "disabled" : ""}
              class="btn-game px-4 py-2 rounded-xl font-bold text-xs sm:text-sm border-2 transition-all text-left
              ${amanatDone && opt === "nggunakake kapinteran kanthi tanggung jawab" ? "bg-emerald-500 text-white border-emerald-700" : "bg-white text-pink-900 border-pink-300"}">
              ${opt}
            </button>`,
          )
          .join("")}
      </div>
    </div>
  `;
}

function toggleParagaChoice(label) {
  if (state.quiz1CMatched.paraga) return;
  const idx = state.quiz1CSelectedParaga.indexOf(label);
  if (idx >= 0) state.quiz1CSelectedParaga.splice(idx, 1);
  else if (state.quiz1CSelectedParaga.length < 2) state.quiz1CSelectedParaga.push(label);
  renderQuiz1C();
}

function checkParagaChoice() {
  if (state.quiz1CMatched.paraga) return;
  const chosen = [...state.quiz1CSelectedParaga].sort().join(",");
  if (chosen === "Baya,Kancil") {
    state.quiz1CMatched.paraga = true;
    addStars(1, "Wah, pinter tenan! Jawabanmu bener. Kowe entuk lintang siji!", "pos1");
    renderQuiz1C();
  } else {
    AudioEngine.playWrong();
    kancilReact("sad", "Ora apa-apa, ayo dicoba maneh. Gatekna critane kanthi luwih teliti, ya!");
    showToast("Ora apa-apa, ayo dicoba maneh. Gatekna critane kanthi luwih teliti, ya!", "🤔");
  }
}

function answerQuiz1C(key, chosen, correct) {
  if (state.quiz1CMatched[key]) return;
  if (chosen === correct) {
    state.quiz1CMatched[key] = true;
    addStars(1, "Wah, pinter tenan! Jawabanmu bener. Kowe entuk lintang siji!", "pos1");
    renderQuiz1C();
  } else {
    AudioEngine.playWrong();
    kancilReact("sad", "Ora apa-apa, ayo dicoba maneh. Gatekna critane kanthi luwih teliti, ya!");
    showToast("Ora apa-apa, ayo dicoba maneh. Gatekna critane kanthi luwih teliti, ya!", "🤔");
  }
}

// 1D. Drag & Drop dengan Ikon Gambar
const quiz1Items = [
  { id: "tokoh", icon: "🦌🐊", text: "Kancil & Baya" },
  { id: "latar", icon: "🌳🌊", text: "Alas, Kali & Wit Jambu" },
  { id: "amanat", icon: "💡❤️", text: "Pinter kanthi tanggung jawab" },
];

function renderQuiz1() {
  const wrap = document.getElementById("quiz1-chips");
  wrap.innerHTML =
    quiz1Items
      .filter((item) => !state.quiz1Matched[item.id])
      .map(
        (item) => `
          <button draggable="true" ondragstart="state.selectedChip='${item.id}'"
            onclick="selectQuiz1Chip('${item.id}')"
            class="btn-game px-4 py-2.5 rounded-2xl font-bold text-sm border-2 transition-all flex items-center gap-2
            ${state.selectedChip === item.id ? "bg-amber-500 text-white border-amber-700 scale-105" : "bg-white text-amber-900 border-amber-300 shadow-sm"}">
            <span class="text-xl">${item.icon}</span>
            <span>${item.text}</span>
          </button>
        `,
      )
      .join("") || '<span class="text-emerald-700 font-bold text-sm">🎉 Kabeh jawaban wis bener!</span>';
}

function selectQuiz1Chip(id) {
  state.selectedChip = id;
  renderQuiz1();
}

function handleDropTap(target) {
  if (!state.selectedChip) {
    showToast("Ketuk salah siji jawaban dhisik ya!", "👆");
    return;
  }
  if (state.selectedChip === target) {
    state.quiz1Matched[target] = true;
    const matched = quiz1Items.find((i) => i.id === target);
    const zone = document.querySelector(`.quiz1-drop[data-target="${target}"] .drop-slot`);
    zone.textContent = `✅ ${matched.icon} ${matched.text}`;
    zone.classList.add("bg-emerald-100", "text-emerald-800", "border-emerald-400", "card-pop");
    state.selectedChip = null;
    addStars(1, "Wah, pinter tenan! Jawabanmu bener. Kowe entuk lintang siji!", "pos1");
    renderQuiz1();
  } else {
    AudioEngine.playWrong();
    kancilReact("sad", "Ora apa-apa, ayo dicoba maneh. Gatekna critane kanthi luwih teliti, ya!");
    showToast("Ora apa-apa, ayo dicoba maneh. Gatekna critane kanthi luwih teliti, ya!", "🤔");
  }
}

// Support HTML5 Drag & Drop on zones
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".quiz1-drop").forEach((el) => {
    el.addEventListener("dragover", (e) => e.preventDefault());
    el.addEventListener("drop", (e) => {
      e.preventDefault();
      handleDropTap(el.dataset.target);
    });
  });
});

// =========================================================================
// 6. POS 2: URUTKAN ADEGAN & CELOTEH KANCIL
// =========================================================================
const orderCardsData = [
  { id: 1, title: "Kancil melihat pohon jambu di seberang sungai.", emoji: "🌳🍎" },
  { id: 2, title: "Kancil bertemu Baya yang ingin memakannya.", emoji: "🐊" },
  { id: 3, title: "Kancil meminta Baya dan teman-temannya berbaris di sungai.", emoji: "🌉🐊" },
  { id: 4, title: "Kancil berhasil menyeberang dan mendapatkan jambu.", emoji: "🦌🎉" },
];
let shuffledOrder = [];
let draggedOrderId = null;

function startOrderActivity() {
  document.getElementById("order-card-area").classList.remove("hidden");
  document.getElementById("order-start-btn").classList.add("hidden");
  renderOrderCards();
  kancilReact("happy", "Susun 4 gambar saka Kancil Keluwen nganti Tekan Sabrang!");
}

function renderOrderCards() {
  if (shuffledOrder.length === 0) {
    shuffledOrder = [...orderCardsData].sort(() => Math.random() - 0.5);
  }
  const grid = document.getElementById("order-cards-grid");
  grid.innerHTML = shuffledOrder
    .map((card) => {
      const idx = state.orderSelection.indexOf(card.id);
      return `
          <button draggable="true"
            ondragstart="draggedOrderId=${card.id}"
            ondragover="event.preventDefault()"
            ondrop="dropOrderCard(${card.id})"
            onclick="pickOrderCard(${card.id})"
            class="btn-game rounded-2xl p-4 border-3 text-center transition-all relative flex flex-col items-center justify-center gap-2 min-h-[120px]
            ${idx >= 0 ? "bg-sky-100 border-sky-500 shadow-inner" : "bg-white border-sky-200 shadow-[0_4px_0_#bae6fd]"}">
            ${idx >= 0 ? `<span class="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-sky-500 text-white font-display font-bold text-sm flex items-center justify-center shadow">${idx + 1}</span>` : ""}
            <div class="text-3xl sm:text-4xl">${card.emoji}</div>
            <div class="font-display font-bold text-xs text-sky-950 leading-snug">${card.title}</div>
          </button>
        `;
    })
    .join("");
}

function dropOrderCard(targetId) {
  if (draggedOrderId === null || draggedOrderId === targetId) return;
  const fromIdx = shuffledOrder.findIndex((c) => c.id === draggedOrderId);
  const toIdx = shuffledOrder.findIndex((c) => c.id === targetId);
  if (fromIdx < 0 || toIdx < 0) return;
  const [moved] = shuffledOrder.splice(fromIdx, 1);
  shuffledOrder.splice(toIdx, 0, moved);
  draggedOrderId = null;
  state.orderSelection = [];
  renderOrderCards();
  const isDragCorrect = shuffledOrder.every((c, i) => c.id === i + 1);
  const bar = document.getElementById("order-result-bar");
  const grid = document.getElementById("order-cards-grid");
  if (isDragCorrect) {
    bar.textContent = "🎉 Hebat! Urutane adegan wis bener 1–4!";
    grid.classList.remove("card-shake");
    grid.classList.add("card-pop");
    addStars(4, "Urutan Adegan Bener!", "pos2");
  } else {
    bar.textContent = "Geser maneh utawa ketuk kartu 1–4 sesuai urutane!";
  }
}

function pickOrderCard(id) {
  if (state.orderSelection.includes(id)) return;
  state.orderSelection.push(id);
  renderOrderCards();
  if (state.orderSelection.length === 4) {
    const isCorrect = state.orderSelection.every((val, i) => val === i + 1);
    const bar = document.getElementById("order-result-bar");
    const grid = document.getElementById("order-cards-grid");
    grid.classList.remove("card-shake", "card-pop");
    void grid.offsetWidth;
    if (isCorrect) {
      bar.textContent = "🎉 Hebat! Urutane adegan wis bener 1–4!";
      grid.classList.add("card-pop");
      addStars(4, "Urutan Adegan Bener!", "pos2");
    } else {
      bar.textContent = 'Ups, urutane durung pas. Pencet "Baleni" kanggo nyoba maneh!';
      grid.classList.add("card-shake");
      AudioEngine.playWrong();
      kancilReact("sad", "Ayo urutke saka Kancil weruh wit jambu tekan slamet nyabrang!");
    }
  }
}

function resetOrderCards() {
  state.orderSelection = [];
  document.getElementById("order-result-bar").textContent = "";
  renderOrderCards();
}

function kancilExampleStory() {
  const sample =
    state.lang === "ngoko"
      ? "Saiki rungokna conto saka aku, ya! Ing sawijining dina, Kancil lagi luwe lan weruh wit jambu ing sabrang kali. Nanging dheweke ora bisa nyabrang amarga kaline jero. Banjur Kancil ketemu Baya sing arep mangan dheweke. Kancil banjur duwe akal supaya Baya lan kanca-kancane baris ing kali. Kancil mlumpat saka geger siji menyang geger liyane nganti tekan sabrang. Pungkasane, Kancil bisa slamet lan mangan jambu. Nah, gampang ta? Saiki giliranmu!"
      : "Saiki rungokna conto saking kula, ya! Ing satunggaling dinten, Kancil ngelih lan ningali wit jambu ing sabrang lepen. Nanging piyambakipun boten saged nyabrang amargi lepenipun jero. Lajeng Kancil kepanggih Baya ingkang badhe nedha piyambakipun. Kancil banjur gadhah akal supados Baya lan kanca-kancanipun baris ing lepen. Kancil mlumpat saking gigir satunggal dhateng gigir sanesipun ngantos dumugi sabrang. Pungkasane, Kancil saged slamet lan nedha jambu. Nah, gampil ta? Saiki giliranipun sampeyan!";
  AudioEngine.speak(sample, state.lang === "ngoko" ? "pos2-example-ngoko" : "pos2-example-krama");
  kancilReact("happy", sample);
}

async function startRecording() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    state.audioChunks = [];
    state.mediaRecorder = new MediaRecorder(stream);
    state.mediaRecorder.ondataavailable = (e) => state.audioChunks.push(e.data);
    state.mediaRecorder.onstop = () => {
      const blob = new Blob(state.audioChunks, { type: "audio/webm" });
      state.recordedAudioUrl = URL.createObjectURL(blob);
      const audio = document.getElementById("rec-playback");
      audio.src = state.recordedAudioUrl;
      audio.classList.remove("hidden");
      document.getElementById("rec-status").textContent = "✅ Rekaman tersimpan ing Galeri Karya!";
      addStars(5, "Rekaman Crita Kasil!", "pos2");
    };
    state.mediaRecorder.start();
    document.getElementById("rec-start-btn").classList.add("hidden");
    document.getElementById("rec-stop-btn").classList.remove("hidden");
    document.getElementById("rec-status").textContent = "🔴 Sedang merekam... Ceritakna dongeng Kancil lan Baya!";
  } catch (err) {
    document.getElementById("rec-status").textContent = "ℹ️ Mikrofon ora diizinke/ora ana. Kowe tetep bisa latihan crita langsung lan centang penilaian diri!";
    showToast("Izin mikrofon ora aktif, tetep semangat crita!", "🎙️");
  }
}

function stopRecording() {
  if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
    state.mediaRecorder.stop();
  }
  document.getElementById("rec-start-btn").classList.remove("hidden");
  document.getElementById("rec-stop-btn").classList.add("hidden");
  document.getElementById("rec-finish-btn").classList.remove("hidden");
}

function finishPos2() {
  document.getElementById("rec-finish-btn").classList.add("hidden");
  document.getElementById("pos2-close-message")?.classList.remove("hidden");
  kancilReact("happy", "Selamat! Kowe wis ngrampungake Alas Crita lan entuk lintang. Saiki ayo pindhah menyang wilayah sabanjure, yaiku Taman Gurit!");
  AudioEngine.speak("Wah, apik! Kowe wis wani nyritakake dongeng nganggo swaramu dhewe. Aja wedi ngomong ing ngarep kanca-kanca, amarga saben wong bisa sinau supaya luwih apik.", "pos2-finish");
  showToast("Pos 2 rampung! Ayo pindhah menyang Taman Gurit.", "🌸");
}

function openTamanGuritTransition() {
  showScreen("taman-transition");
  const kancilWrap = document.getElementById("transition-kancil");
  if (kancilWrap) {
    kancilWrap.innerHTML = getKancilSVG("happy");
    kancilWrap.classList.remove("kancil-walk-in");
    void kancilWrap.offsetWidth;
    kancilWrap.classList.add("kancil-walk-in");
  }
  const text = document.getElementById("taman-transition-text")?.textContent.trim();
  if (text) AudioEngine.speak(text, "taman-transition");
}

function updateChecklist() {
  const checks = document.querySelectorAll(".self-check:checked").length;
  if (checks === 3 && !state.pos2ChecklistAwarded) {
    state.pos2ChecklistAwarded = true;
    addStars(2, "Penilaian Diri Lengkap!", "pos2");
  }
}

// =========================================================================
// 7. POS 3: GEGURITAN & CUBLAK-CUBLAK SUWENG
// =========================================================================
let karaokeTimers = [];
function clearKaraokeTimers() {
  karaokeTimers.forEach((t) => clearTimeout(t));
  karaokeTimers = [];
  document.querySelectorAll(".lyric-active").forEach((el) => el.classList.remove("lyric-active"));
}

function playPos3Intro() {
  const text = document.getElementById("pos3-intro-text")?.textContent.trim() || "Kanca-kanca, apa kowe ngerti apa iku geguritan? Geguritan yaiku karya sastra Jawa sing awujud puisi.";
  AudioEngine.speak(text, "pos3-intro");
}

function playKaraoke(containerId, notes, colors, assetKeys, onComplete = null) {
  AudioEngine.stopAll();
  const items = document.querySelectorAll(`#${containerId} > div`);
  items.forEach((el) => {
    el.classList.remove("lyric-complete");
    el.style.background = "";
    el.style.borderColor = "";
  });
  items.forEach((el, idx) => {
    const t = setTimeout(() => {
      items.forEach((x) => x.classList.remove("lyric-active"));
      el.classList.add("lyric-active");
      const spokenText = el.textContent
        .replace(/^\d+\.\s*/, "")
        .replace(/Larik\s*\d+/gi, "")
        .replace(/Pilihan Tembung/gi, "")
        .replace(/1 Bait/gi, "")
        .trim();
      const assetKey = assetKeys[idx];
      AudioEngine.speak(spokenText, assetKey);
      if (notes[idx]) AudioEngine.playTone(notes[idx], 0.55, "triangle", 0.14);
    }, idx * 1800);
    AudioEngine.karaokeTimers.push(t);
  });
  const endT = setTimeout(
    () => {
      items.forEach((el, idx) => {
        el.classList.remove("lyric-active");
        el.classList.add("lyric-complete");
        el.style.background = colors[idx];
        el.style.borderColor = colors[idx];
      });
      if (onComplete) onComplete();
    },
    items.length * 1800 + 400,
  );
  AudioEngine.karaokeTimers.push(endT);
}

function playGeguritanKaraoke() {
  const afterMsg = document.getElementById("geguritan-after-msg");
  if (afterMsg) afterMsg.classList.add("hidden");
  playWholeKaraoke("geguritan-lines", "geguritan-full", "", ["#fef3c7", "#dbeafe", "#dcfce7", "#fce7f3"], {
    statusId: null,
    onComplete: () => {
      if (afterMsg) afterMsg.classList.remove("hidden");
      kancilReact("happy", "Apik! Geguritan Alamku dumadi saka papat larik kanthi tembung sing endah!");
    },
  });
}

function playWholeKaraoke(containerId, assetKey, fallbackText, colors, options = {}) {
  const { statusId = "cublak-sync-status", syncLabel = "🎶 Lirik disinkronake karo audio Cublak-cublak Suweng...", doneLabel = "🎶 Tembang Cublak-cublak Suweng rampung!", onComplete = null } = options;
  AudioEngine.stopAll();
  const items = document.querySelectorAll(`#${containerId} > div`);
  const syncStatus = statusId ? document.getElementById(statusId) : null;
  if (syncStatus) syncStatus.classList.add("hidden");
  items.forEach((el) => {
    el.classList.remove("lyric-active", "lyric-complete");
    el.style.background = "";
    el.style.borderColor = "";
  });

  const finishHighlight = () => {
    items.forEach((el, idx) => {
      el.classList.remove("lyric-active");
      el.classList.add("lyric-complete");
      el.style.background = colors[idx];
      el.style.borderColor = colors[idx];
    });
    if (syncStatus) {
      syncStatus.textContent = doneLabel;
      syncStatus.classList.remove("hidden");
    }
    if (onComplete) onComplete();
  };

  let fallbackStarted = false;
  const runFallbackTimers = () => {
    if (fallbackStarted) return;
    fallbackStarted = true;
    items.forEach((el, idx) => {
      const t = setTimeout(() => {
        items.forEach((x) => x.classList.remove("lyric-active"));
        el.classList.add("lyric-active");
      }, idx * 1800);
      AudioEngine.karaokeTimers.push(t);
    });
    const endT = setTimeout(finishHighlight, items.length * 1800 + 400);
    AudioEngine.karaokeTimers.push(endT);
  };

  let syncedWithAudio = false;
  AudioEngine.speak(fallbackText, assetKey, {
    onLoadedMetadata: (audio) => {
      if (audio.duration && isFinite(audio.duration) && audio.duration > 0) {
        syncedWithAudio = true;
        if (syncStatus) {
          syncStatus.textContent = syncLabel;
          syncStatus.classList.remove("hidden");
        }
      }
    },
    onTimeUpdate: (audio) => {
      if (!audio.duration || !isFinite(audio.duration) || audio.duration <= 0) return;
      syncedWithAudio = true;
      const ratio = Math.min(0.9999, audio.currentTime / audio.duration);
      const activeIdx = Math.floor(ratio * items.length);
      items.forEach((x, i) => {
        if (i === activeIdx) x.classList.add("lyric-active");
        else x.classList.remove("lyric-active");
      });
    },
    onEnded: finishHighlight,
    onError: () => {
      if (!syncedWithAudio) runFallbackTimers();
    },
    onBlocked: () => {
      if (!syncedWithAudio) runFallbackTimers();
    },
  });

  // Jika dalam 500ms belum memakai durasi audio asli, jalankan fallback timer visual
  const checkTimer = setTimeout(() => {
    if (!syncedWithAudio && !AudioEngine.activeAudio) {
      runFallbackTimers();
    }
  }, 500);
  AudioEngine.karaokeTimers.push(checkTimer);
}

function playCublakKaraoke() {
  playWholeKaraoke("cublak-lines", "cublak", "Cublak-cublak suweng. Suwenge ting gelenter. Mambu ketundhung gudel. Pak empo lera-lere, sapa ngguyu ndhelikake.", ["#fef3c7", "#dbeafe", "#dcfce7", "#fce7f3"]);
}

const quiz3Data = [
  {
    id: "q1",
    q: "1. Apa jenenge baris ing geguritan?",
    opts: ["Larik", "Paraga", "Latar"],
    ans: 0,
  },
  {
    id: "q2",
    q: "2. Apa jenenge kumpulan sawetara larik?",
    opts: ["Bait", "Amanat", "Tokoh"],
    ans: 0,
  },
  {
    id: "q3",
    q: "3. Cublak-cublak Suweng kalebu apa?",
    opts: ["Dongeng", "Tembang dolanan", "Geguritan"],
    ans: 1,
  },
];

function renderQuiz3() {
  const wrap = document.getElementById("quiz3-container");
  wrap.innerHTML = quiz3Data
    .map(
      (item) => `
        <div class="bg-rose-50 rounded-2xl p-4 border-2 border-rose-200 space-y-2">
          <p class="font-display font-bold text-rose-950 text-sm sm:text-base">${item.q}</p>
          <div class="flex flex-wrap gap-2">
            ${item.opts
              .map(
                (opt, idx) => `
              <button onclick="answerQuiz3('${item.id}', ${idx}, ${item.ans})"
                class="btn-game px-4 py-2 rounded-xl font-bold text-xs sm:text-sm border-2 transition-all
                ${state.quiz3Answered[item.id] === idx ? "bg-emerald-500 text-white border-emerald-600" : "bg-white text-rose-900 border-rose-300"}">
                ${opt}
              </button>
            `,
              )
              .join("")}
          </div>
        </div>
      `,
    )
    .join("");
}

function answerQuiz3(id, chosen, ans) {
  if (state.quiz3Answered[id] !== undefined) return;
  if (chosen === ans) {
    state.quiz3Answered[id] = chosen;
    addStars(3, "Jawaban Geguritan Bener!", "pos3");
    renderQuiz3();
    if (Object.keys(state.quiz3Answered).length === quiz3Data.length) {
      document.getElementById("pos3-close-message").classList.remove("hidden");
      kancilReact("happy", "Saiki kowe wis ngerti larik, bait, lan tembang dolanan!");
    }
  } else {
    AudioEngine.playWrong();
    kancilReact("sad", "Wah, coba rungokna geguritane maneh ya!");
    showToast("Durung tepat, coba maneh!", "🤔");
  }
}

// =========================================================================
// 8. POS 4: PONDHOK GURIT (GURIT SUSUN)
// =========================================================================
function selectGuritTheme(theme) {
  state.selectedGuritTheme = theme;
  state.guritLines = ["", "", "", ""];
  state.guritCurrentLine = 0;
  state.guritDraggedWord = "";
  const t = guritThemes[theme];
  document.getElementById("pondhok-emoji").textContent = t.emoji;
  document.getElementById("pondhok-theme-label").textContent = t.label;
  document.getElementById("pondhok-scene").className = `rounded-3xl p-5 border-4 border-white shadow-inner text-center transition-all duration-500 bg-gradient-to-b ${t.bg}`;

  const resultBox = document.getElementById("gurit-result-box");
  if (resultBox) resultBox.classList.add("hidden");

  ["udan", "sawah", "ibu"].forEach((k) => {
    const btn = document.getElementById(`theme-${k}`);
    btn.className =
      k === theme
        ? "btn-game bg-amber-500 text-white font-display font-bold px-5 py-3 rounded-2xl shadow-[0_4px_0_#b45309] flex flex-col items-center gap-1 border-2 border-white scale-105 min-w-[110px]"
        : "btn-game bg-white text-slate-700 font-display font-bold px-5 py-3 rounded-2xl shadow-[0_3px_0_#cbd5e1] flex flex-col items-center gap-1 border-2 border-slate-200 min-w-[110px]";
  });

  setGuritMode(state.guritMode || "word");
  renderGuritSlots();
}

function setGuritMode(mode) {
  state.guritMode = mode;
  const wordBtn = document.getElementById("gurit-mode-word");
  const lineBtn = document.getElementById("gurit-mode-line");
  const wordTools = document.getElementById("gurit-word-tools");
  if (wordBtn && lineBtn) {
    wordBtn.className = mode === "word" ? "px-3 py-1 rounded-xl font-display font-bold text-xs transition-all bg-amber-500 text-white" : "px-3 py-1 rounded-xl font-display font-bold text-xs transition-all text-amber-800";
    lineBtn.className = mode === "line" ? "px-3 py-1 rounded-xl font-display font-bold text-xs transition-all bg-amber-500 text-white" : "px-3 py-1 rounded-xl font-display font-bold text-xs transition-all text-amber-800";
  }
  if (wordTools) {
    wordTools.classList.toggle("hidden", mode !== "word");
  }
  renderGuritWordBank();
}

function renderGuritWordBank() {
  const t = guritThemes[state.selectedGuritTheme];
  const label = document.getElementById("gurit-line-label");
  const wb = document.getElementById("gurit-wordbank");
  if (state.guritMode === "word") {
    if (label) {
      label.textContent = `Larik ${state.guritCurrentLine + 1} — klik utawa seret tembung kanggo nyusun larikmu:`;
    }
    wb.innerHTML = t.words
      .map(
        (w) => `
          <button draggable="true"
            ondragstart="startGuritDrag(event, '${w.replace(/'/g, "\\'")}')"
            onclick="addGuritToken('${w.replace(/'/g, "\\'")}')"
            class="btn-game bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs sm:text-sm px-3.5 py-2 rounded-xl border-2 border-amber-300 shadow-sm">
            ${w}
          </button>
        `,
      )
      .join("");
    return;
  }

  const options = t.lineOptions[state.guritCurrentLine];
  if (label) label.textContent = `Larik ${state.guritCurrentLine + 1} — pilih siji larik lengkap sing paling apik:`;
  wb.innerHTML = options
    .map(
      (w) => `
        <button draggable="true"
          ondragstart="startGuritDrag(event, '${w.replace(/'/g, "\\'")}')"
          onclick="addGuritToken('${w.replace(/'/g, "\\'")}')"
          class="btn-game bg-sky-100 hover:bg-sky-200 text-sky-950 font-bold text-xs sm:text-sm px-3.5 py-2 rounded-xl border-2 border-sky-300 shadow-sm">
          ${w}
        </button>
      `,
    )
    .join("");
}

function renderGuritSlots() {
  const wrap = document.getElementById("gurit-slots");
  wrap.innerHTML = [0, 1, 2, 3]
    .map(
      (i) => `
        <button onclick="selectGuritLine(${i})"
          ondragover="event.preventDefault()"
          ondrop="dropGuritWord(event, ${i})"
          class="w-full flex items-center gap-2 bg-amber-50 border-2 ${state.guritCurrentLine === i ? "border-sky-500 ring-2 ring-sky-200" : state.guritLines[i] ? "border-emerald-400 bg-emerald-50" : "border-dashed border-amber-300"} rounded-xl px-3 py-2.5 text-left transition-all">
          <span class="w-6 h-6 rounded-full bg-amber-400 text-amber-950 font-display font-bold text-xs flex items-center justify-center shrink-0">${i + 1}</span>
          <span class="font-bold text-sm text-slate-800">${state.guritLines[i] || "Larik kosong... (klik utawa seret tembung)"}</span>
        </button>
      `,
    )
    .join("");
}

function selectGuritLine(index) {
  state.guritCurrentLine = index;
  renderGuritSlots();
  renderGuritWordBank();
}

function startGuritDrag(event, text) {
  state.guritDraggedWord = text;
  event.dataTransfer.setData("text/plain", text);
  event.dataTransfer.effectAllowed = "copy";
}

function dropGuritWord(event, index) {
  event.preventDefault();
  const text = event.dataTransfer.getData("text/plain") || state.guritDraggedWord;
  if (!text) return;
  state.guritCurrentLine = index;
  addGuritToken(text);
}

function addGuritToken(text) {
  if (state.guritMode === "word") {
    const line = state.guritCurrentLine;
    const current = state.guritLines[line].trim();
    const nextText = current ? `${current} ${text}` : text.charAt(0).toUpperCase() + text.slice(1);
    state.guritLines[line] = nextText;
    updateGuritIllustration(nextText);
    AudioEngine.playTone(523.25 + line * 60, 0.12, "triangle", 0.08);
    renderGuritSlots();
    return;
  }
  addGuritLine(text);
}

function removeLastGuritWord() {
  const line = state.guritCurrentLine;
  const parts = state.guritLines[line].trim().split(/\s+/).filter(Boolean);
  parts.pop();
  state.guritLines[line] = parts.join(" ");
  renderGuritSlots();
}

function clearCurrentGuritLine() {
  state.guritLines[state.guritCurrentLine] = "";
  renderGuritSlots();
}

function addGuritLine(text) {
  const line = state.guritCurrentLine;
  state.guritLines[line] = text;
  updateGuritIllustration(text);
  AudioEngine.playTone(523.25 + line * 60, 0.15, "triangle", 0.08);
  renderGuritSlots();
}

function updateGuritIllustration(text) {
  const emoji = document.getElementById("pondhok-emoji");
  const theme = state.selectedGuritTheme;
  const lower = text.toLowerCase();
  if (theme === "udan") {
    if (lower.includes("udan") || lower.includes("tetes") || lower.includes("langit")) {
      emoji.textContent = "🌧️💧🏡";
    } else if (lower.includes("kembang") || lower.includes("bumi") || lower.includes("ijo")) {
      emoji.textContent = "🌱🌧️🏡";
    } else {
      emoji.textContent = "🌈🏡";
    }
  } else if (theme === "sawah") {
    if (lower.includes("pari") || lower.includes("ijo")) emoji.textContent = "🌾🌾";
    else if (lower.includes("tani")) emoji.textContent = "👨‍🌾🌾";
    else if (lower.includes("srengenge")) emoji.textContent = "☀️🌾";
    else emoji.textContent = "💧🌾";
  } else {
    if (lower.includes("ibu") || lower.includes("katresnan")) emoji.textContent = "👩❤️";
    else if (lower.includes("tangan") || lower.includes("lembut")) emoji.textContent = "🤲❤️";
    else if (lower.includes("ngajari")) emoji.textContent = "👩📖";
    else emoji.textContent = "💖👩";
  }
}

function nextGuritLine() {
  if (state.guritCurrentLine < 3) {
    state.guritCurrentLine++;
  } else {
    state.guritCurrentLine = 0;
  }
  renderGuritSlots();
  renderGuritWordBank();
}

function clearGuritSlots() {
  state.guritLines = ["", "", "", ""];
  state.guritCurrentLine = 0;
  state.guritDraggedWord = "";
  document.getElementById("pondhok-emoji").textContent = guritThemes[state.selectedGuritTheme].emoji;
  const resultBox = document.getElementById("gurit-result-box");
  if (resultBox) resultBox.classList.add("hidden");
  renderGuritSlots();
  renderGuritWordBank();
}

function readAndSaveGurit() {
  const filled = state.guritLines.map((l) => l.trim()).filter(Boolean);
  if (filled.length < 4) {
    showToast("Isi nganti 4 larik dhisik ya!", "✍️");
    return;
  }
  state.savedGeguritan = {
    theme: guritThemes[state.selectedGuritTheme].label,
    lines: [...filled],
  };

  // Tampilkan hasil geguritan utuh (Bagian 4D)
  const resultBox = document.getElementById("gurit-result-box");
  const resultTheme = document.getElementById("gurit-result-theme");
  const resultLines = document.getElementById("gurit-result-lines");
  if (resultTheme) resultTheme.textContent = state.savedGeguritan.theme;
  if (resultLines) {
    resultLines.innerHTML = filled.map((l) => `<p>${l}</p>`).join("");
  }
  if (resultBox) {
    resultBox.classList.remove("hidden");
    resultBox.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  AudioEngine.speak("", "pos4-result");
  document.getElementById("pos4-close-message").classList.remove("hidden");
  kancilReact("happy", "Yeay! Geguritanmu wis rampung! Saiki ayo diwaca kanthi swara sing cetha lan percaya diri.");
  if (!state.guritAwarded) {
    state.guritAwarded = true;
    addStars(5, "Geguritan 4 Larik Tersimpan!", "pos4");
  }
}

// =========================================================================
// 9. PANGGUNG HADIAH & CONFETTI
// =========================================================================
function renderRewardScreen() {
  document.getElementById("reward-stars").textContent = state.stars;
  ["pos1", "pos2", "pos3", "pos4"].forEach((pos) => {
    document.getElementById(`reward-${pos}`).textContent = `${state.posStars[pos]} ⭐`;
  });
  document.getElementById("reward-kancil").innerHTML = getKancilSVG("happy");

  // Audio Gallery
  const audioWrap = document.getElementById("gallery-audio-wrap");
  if (state.recordedAudioUrl) {
    audioWrap.innerHTML = `<p class="text-xs font-bold text-sky-800 mb-2">Rekaman Crita Kancil lan Baya:</p><audio controls src="${state.recordedAudioUrl}" class="w-full"></audio>`;
  }

  // Geguritan Gallery
  const guritWrap = document.getElementById("gallery-gurit-wrap");
  if (state.savedGeguritan) {
    guritWrap.innerHTML = `
          <div class="bg-white/95 rounded-xl p-4 space-y-1.5 shadow-sm">
            <div class="font-display font-bold text-pink-700 text-xs uppercase">${state.savedGeguritan.theme}</div>
            ${state.savedGeguritan.lines.map((l) => `<p class="font-display font-bold text-slate-800 text-sm sm:text-base">${l}</p>`).join("")}
          </div>`;
  }

  spawnConfetti();
  AudioEngine.playFanfare();
}

function spawnConfetti() {
  const colors = ["#facc15", "#4ade80", "#38bdf8", "#fb7185", "#fb923c"];
  for (let i = 0; i < 35; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.animationDuration = 2.5 + Math.random() * 2.5 + "s";
    piece.style.animationDelay = Math.random() * 0.8 + "s";
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 5500);
  }
}

function pickEmoji(btn, label) {
  document.querySelectorAll(".emoji-btn").forEach((b) => b.classList.remove("ring-4", "ring-emerald-400", "scale-105"));
  btn.classList.add("ring-4", "ring-emerald-400", "scale-105");
  state.reflectionMood = label;
  saveProgress();
  showToast(`Matur nuwun! Perasaanmu: ${label}`, "💚");
}

function submitReflection() {
  const text = (document.getElementById("reflection-input")?.value || "").trim();
  const understand = (document.getElementById("reflection-understand")?.value || "").trim();
  if (!state.reflectionMood || !text || !understand) {
    showToast("Pilih emoji lan isi kaloro pitakonan refleksi dhisik ya!", "💭");
    return;
  }
  state.reflectionInput = text;
  state.reflectionUnderstand = understand;
  const status = document.getElementById("reflection-status");
  if (status) status.classList.remove("hidden");
  if (!state.reflectionSubmitted) {
    state.reflectionSubmitted = true;
    addStars(2, "Refleksi wis dikirim!");
  } else {
    saveProgress();
    showToast("Refleksimu wis dianyari lan kasimpen!", "✅");
  }
}

function playReinforcement() {
  const text = document.getElementById("reinforcement-text")?.textContent.trim();
  if (!text) {
    showToast("Penguatan materi durung kasedhiya.", "⚠️");
    return;
  }
  AudioEngine.speak(text, "reinforcement");
  kancilReact("happy", "Ayo eling-eling maneh apa sing wis disinaoni!");
}

function playFinalClosing() {
  const text = document.getElementById("final-closing-text")?.textContent.trim();
  if (!text) {
    showToast("Pesan penutup durung kasedhiya.", "⚠️");
    return;
  }
  AudioEngine.speak(text, "final-closing");
}

function exitGame() {
  showToast("Tutup tab browser kanggo metu saka game.", "🚪");
  setTimeout(() => {
    window.close();
  }, 500);
}

function resetFullGame() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
  state.stars = 0;
  state.posStars = { pos1: 0, pos2: 0, pos3: 0, pos4: 0 };
  state.collectedHotspots.clear();
  state.quiz1CSelectedParaga = [];
  state.quiz1CMatched = {};
  state.quiz1Matched = {};
  state.orderSelection = [];
  state.quiz3Answered = {};
  state.pos2ChecklistAwarded = false;
  state.guritLines = ["", "", "", ""];
  state.guritCurrentLine = 0;
  state.selectedGuritTheme = "udan";
  state.guritAwarded = false;
  state.savedGeguritan = null;
  state.recordedAudioUrl = null;
  state.mediaRecorder = null;
  state.audioChunks = [];
  state.currentScene = 0;
  state.reflectionSubmitted = false;
  state.reflectionMood = "";
  state.reflectionInput = "";
  state.reflectionUnderstand = "";
  document.getElementById("star-count").textContent = "0";
  document.getElementById("pos1-story-content").classList.add("hidden");
  document.getElementById("pos1-start-btn").classList.remove("hidden");
  document.getElementById("pos1-close-message").classList.add("hidden");
  document.getElementById("pos2-close-message")?.classList.add("hidden");
  document.querySelectorAll(".quiz1-drop .drop-slot").forEach((slot) => {
    slot.textContent = "Selehna ing kene";
    slot.classList.remove("bg-emerald-100", "text-emerald-800", "border-emerald-400", "card-pop");
  });
  document.querySelectorAll(".emoji-btn").forEach((b) => {
    b.classList.remove("ring-4", "ring-emerald-400", "scale-105");
  });
  document.getElementById("order-card-area").classList.add("hidden");
  document.getElementById("order-start-btn").classList.remove("hidden");
  document.getElementById("rec-finish-btn").classList.add("hidden");
  document.querySelectorAll(".self-check").forEach((check) => (check.checked = false));
  const reflectionInput = document.getElementById("reflection-input");
  const reflectionUnderstand = document.getElementById("reflection-understand");
  if (reflectionInput) reflectionInput.value = "";
  if (reflectionUnderstand) reflectionUnderstand.value = "";
  const playback = document.getElementById("rec-playback");
  if (playback) {
    playback.pause();
    playback.removeAttribute("src");
    playback.classList.add("hidden");
  }
  document.getElementById("gallery-audio-wrap").innerHTML = '<p class="text-sm font-bold text-sky-700">Durung ana rekaman. Ayo rekam ing Pos 2!</p>';
  document.getElementById("gallery-gurit-wrap").innerHTML = '<p class="bg-white/90 rounded-xl p-3 text-sm font-bold text-amber-900">Durung ana geguritan. Ayo nyusun ing Pos 4!</p>';
  const refStatus = document.getElementById("reflection-status");
  if (refStatus) refStatus.classList.add("hidden");
  const guritResult = document.getElementById("gurit-result-box");
  if (guritResult) guritResult.classList.add("hidden");
  const gegAfter = document.getElementById("geguritan-after-msg");
  if (gegAfter) gegAfter.classList.add("hidden");
  const cublakStatus = document.getElementById("cublak-sync-status");
  if (cublakStatus) cublakStatus.classList.add("hidden");
  showScreen("map");
  showToast("Ayo dolanan maneh saka awal!", "🚀");
}

// =========================================================================
// 10. INITIALIZE ON WINDOW LOAD
// =========================================================================
function openKayon() {
  AudioEngine.init();
  const btn = document.getElementById("kayon-open-btn");
  if (btn) btn.classList.add("hidden");
  document.getElementById("kayon-left").classList.add("kayon-open-left");
  document.getElementById("kayon-right").classList.add("kayon-open-right");
  // Musik gamelan pelan agar tidak menutupi suara asli intro-1.mp3
  AudioEngine.startBGM(0.012);
  // Putar audio intro-1.mp3 langsung di dalam event klik agar tidak diblokir autoplay
  playIntroAudio();
  setTimeout(() => beginIntroNarration(false), 700);
}

window.onload = function () {
  document.getElementById("intro-kancil").innerHTML = getKancilSVG("happy");
  document.getElementById("guide-kancil-avatar").innerHTML = getKancilSVG("idle");
  loadProgress();
};
