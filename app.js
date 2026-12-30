/* ============================================================================
   3D Love Letter — Interactive Engine, Three.js Scene & Spotify Launch
   Customize anything inside CONFIG below to personalize your letter!
   ============================================================================ */

const CONFIG = {
  // Personalize names & copy here
  envelopeTo: "For Joanna",
  envelopeSubtitle: "Joanna Kay Crider · BabyGirl",
  dateLine: "New Year’s Eve · 2026",
  salutation: "My Dearest Joanna,",
  leadParagraph:
    "Before the clock hands tip us into 2027, BabyGirl, I wanted to stop time for one quiet moment, look you in the eyes, and put into words what my heart has been screaming all year.",
  bodyParagraphs: [
    "We have had a true roller coaster of a year. The dizzying highs, the unexpected drops, the sharp turns that made us catch our breath—we rode through every single inch of it side by side, holding on tighter when the tracks shook.",
    "And if this year taught me one unshakable truth, it’s that there is nobody else on earth I’d ever want in the seat next to me. Not in the calm moments, not in the chaos, not in the low places, and certainly not in the brightest ones ahead.",
    "In <strong>2027</strong>, I don’t just want another year with you, Joanna—I want to be completely, unapologetically <em>yours</em>. Chosen again. Promised again. <strong>Locked in for eternity.</strong>",
  ],
  proposalQuestion: "Will you marry me again?",
  signatureName: "Shishir Nath",
  celebrationMessage:
    "Locked in forever, BabyGirl. No matter how wild the ride, every single year from here belongs to you and me. Raise a glass with me to 2027—I love you endlessly, Joanna.",

  // Spotify App launch, falling back to the official Spotify Web Player ("Friends in Low Places")
  songTitle: "Friends in Low Places",
  songArtist: "Brooks Jefferson",
  spotifyTrackId: "4OMj5QWwvYSUs9O0hsymts",
  spotifyAppUri: "spotify:track:4OMj5QWwvYSUs9O0hsymts",
  spotifyWebUrl: "https://open.spotify.com/track/4OMj5QWwvYSUs9O0hsymts?si=a15d54e70d694e00",
};

const PLAYFUL_NO_MESSAGES = [
  "Are you sure, BabyGirl? Even after that roller coaster? 🥺",
  "Nice try, Joanna… you’re stuck with Shishir in 2027.",
  "Wait, that button seems a little shy! Try the gold one 😉",
  "Spoiler alert: I’m already locked in for eternity with you.",
  "Okay okay, no more running—go ahead and say YES ❤️",
];

// ============================================================================
// DOM References
// ============================================================================

const stage = document.getElementById("stage");
const envelope3d = document.getElementById("envelope-3d");
const envelopeTilt = document.getElementById("envelope-tilt");
const letterWrap = document.getElementById("letter-3d-wrap");
const btnYes = document.getElementById("btn-yes");
const btnMaybe = document.getElementById("btn-maybe");
const btnRefold = document.getElementById("btn-refold");
const btnReadAgain = document.getElementById("btn-read-again");
const playfulNote = document.getElementById("playful-note");
const soundToggle = document.getElementById("sound-toggle");
const celebrationFlash = document.getElementById("celebration-flash");
const spotifyStatus = document.getElementById("spotify-status");
const nowPlayingLabel = document.getElementById("now-playing-label");
const vinylDisc = document.getElementById("vinyl-disc");
const btnOpenSpotify = document.getElementById("btn-open-spotify");
const btnOpenSpotifyWeb = document.getElementById("btn-open-spotify-web");

let phase = "sealed"; // "sealed" | "opening" | "letter" | "celebration"
let maybeClicks = 0;
let soundEnabled = true;
let spotifyDetectTimer = null;

// Apply CONFIG copy to DOM so editing CONFIG updates the entire page cleanly
function applyConfig() {
  const set = (id, text, asHtml = false) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (asHtml) el.innerHTML = text;
    else el.textContent = text;
  };

  set("env-to", CONFIG.envelopeTo);
  set("env-sub", CONFIG.envelopeSubtitle);
  set("letter-date", CONFIG.dateLine);
  set("letter-salutation", CONFIG.salutation);
  set("letter-lead", CONFIG.leadParagraph);
  set("proposal-question", CONFIG.proposalQuestion);
  set("sig-name", CONFIG.signatureName);
  set("celeb-message", CONFIG.celebrationMessage);
  set("song-title", CONFIG.songTitle);
  set("song-artist", CONFIG.songArtist);

  const bodyContainer = document.getElementById("letter-body");
  if (bodyContainer) {
    bodyContainer.innerHTML = CONFIG.bodyParagraphs
      .map((p) => `<p>${p}</p>`)
      .join("");
  }

  if (btnOpenSpotify) {
    btnOpenSpotify.href = CONFIG.spotifyAppUri;
  }
  if (btnOpenSpotifyWeb) {
    btnOpenSpotifyWeb.href = CONFIG.spotifyWebUrl;
  }
}

// ============================================================================
// Subtle Romantic Web Audio Synthesizer (zero external audio files needed)
// ============================================================================

let audioCtx = null;

function getAudioContext() {
  if (!soundEnabled) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, startOffset, duration, volume = 0.08, type = "sine") {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.05);
}

function playOpenChime() {
  // Warm velvet harp sparkle as wax seal lifts and letter unfolds
  const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
  notes.forEach((n, i) => playTone(n, i * 0.09, 1.35, 0.055, "triangle"));
}

function playYesFanfare() {
  // Joyful soaring major-9th harp arpeggio
  const chord = [261.63, 329.63, 392.0, 493.88, 587.33, 659.25, 783.99, 987.77, 1046.5];
  chord.forEach((n, i) => playTone(n, i * 0.075, 2.2, 0.06, "triangle"));
  playTone(130.81, 0, 2.4, 0.05, "sine");
}

function playSoftClick() {
  playTone(523.25, 0, 0.16, 0.035, "sine");
}

soundToggle?.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundToggle.setAttribute("aria-pressed", String(soundEnabled));
  soundToggle.title = soundEnabled ? "Sound On" : "Sound Off";
  if (soundEnabled) playSoftClick();
});

// ============================================================================
// Phase Transitions & Interactions
// ============================================================================

function setPhase(nextPhase) {
  phase = nextPhase;
  stage.dataset.phase = nextPhase;
  const letterStage = document.getElementById("letter-stage");
  const celebStage = document.getElementById("celebration-stage");

  letterStage?.setAttribute("aria-hidden", String(nextPhase !== "letter"));
  celebStage?.setAttribute("aria-hidden", String(nextPhase !== "celebration"));

  if (nextPhase === "celebration") {
    document.body.classList.add("celebrating");
    celebrationFlash.classList.add("active");
    setTimeout(() => celebrationFlash.classList.remove("active"), 180);
    if (window.__loveScene) window.__loveScene.triggerCelebration();
  } else {
    document.body.classList.remove("celebrating");
    if (window.__loveScene) window.__loveScene.setMode(nextPhase);
  }
}

function openEnvelope() {
  if (phase !== "sealed") return;
  playOpenChime();
  setPhase("opening");
  if (window.__loveScene) window.__loveScene.triggerBurst(42);

  // Allow envelope flap + rising letter animation to breathe, then unfold 3D letter
  setTimeout(() => {
    setPhase("letter");
    const scrollShell = document.getElementById("letter-scroll-shell");
    if (scrollShell) scrollShell.scrollTop = 0;
  }, 1150);
}

envelope3d?.addEventListener("click", openEnvelope);
envelope3d?.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    openEnvelope();
  }
});

btnRefold?.addEventListener("click", () => {
  playSoftClick();
  maybeClicks = 0;
  playfulNote.textContent = "";
  btnMaybe.style.transform = "";
  btnMaybe.style.opacity = "";
  btnMaybe.textContent = "Let me think...";
  setPhase("sealed");
});

btnReadAgain?.addEventListener("click", () => {
  playSoftClick();
  setPhase("letter");
  const scrollShell = document.getElementById("letter-scroll-shell");
  if (scrollShell) scrollShell.scrollTop = 0;
});

// Playful runaway / sweet-talk button (moves cleanly AWAY from YES so it never overlaps)
function nudgeMaybeButton() {
  playSoftClick();
  const msg = PLAYFUL_NO_MESSAGES[maybeClicks % PLAYFUL_NO_MESSAGES.length];
  playfulNote.textContent = msg;
  maybeClicks += 1;

  const isNarrow = window.innerWidth < 520;
  // On narrow stacked screens, nudge gently downward/sideways with smaller scale.
  // On wider side-by-side screens, only nudge RIGHT/UP-DOWN away from the Yes button.
  const dx = isNarrow
    ? (maybeClicks % 2 === 0 ? -1 : 1) * (10 + Math.random() * 14)
    : 14 + Math.random() * 30;
  const dy = isNarrow
    ? 6 + Math.random() * 10
    : (Math.random() * 2 - 1) * 14;
  const scale = Math.max(0.76, 1 - maybeClicks * 0.05);

  btnMaybe.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${scale.toFixed(2)})`;
  if (maybeClicks === 3) {
    btnMaybe.textContent = "Still thinking...?";
  } else if (maybeClicks >= 4) {
    btnMaybe.textContent = "Okay fine, hit YES ♥";
    btnMaybe.style.opacity = "0.78";
  }
}

btnMaybe?.addEventListener("click", nudgeMaybeButton);

// ============================================================================
// Native Spotify App Launcher (NO Browser Tab) + Official Web Player Fallback
// ============================================================================

function triggerSpotifyAppOnly() {
  // Use a temporary anchor pointing to spotify: URI — tries the native app ONLY,
  // never opens open.spotify.com in a browser tab!
  const a = document.createElement("a");
  a.href = CONFIG.spotifyAppUri;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function openSpotifyWeb() {
  window.open(CONFIG.spotifyWebUrl, "_blank", "noopener");
  vinylDisc?.classList.remove("is-playing");
  if (nowPlayingLabel) nowPlayingLabel.textContent = "OPENED ON SPOTIFY WEB";
  spotifyStatus.textContent =
    "Spotify app wasn’t found — opened our song on Spotify Web instead! ♥";

  // Local-only test line — uncomment to play FILP-Cover.mp3 instead. Remove this
  // line and the file before committing/pushing/publishing anywhere.
  // new Audio("./FILP-Cover.mp3").play();
}

function launchSpotifyOrFallback() {
  if (spotifyDetectTimer) {
    clearTimeout(spotifyDetectTimer);
    spotifyDetectTimer = null;
  }

  let spotifyOpened = false;
  spotifyStatus.textContent = "Opening Spotify app…";

  const cleanupListeners = () => {
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("pagehide", markOpened);
    window.removeEventListener("blur", markOpened);
  };

  const markOpened = () => {
    if (spotifyOpened) return;
    spotifyOpened = true;
    if (spotifyDetectTimer) {
      clearTimeout(spotifyDetectTimer);
      spotifyDetectTimer = null;
    }
    cleanupListeners();
    vinylDisc?.classList.add("is-playing");
    if (nowPlayingLabel) nowPlayingLabel.textContent = "OPENED IN SPOTIFY";
    spotifyStatus.textContent = "Spotify app opened — enjoy our song! ♥";
  };

  const onVis = () => {
    if (document.hidden) markOpened();
  };

  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("pagehide", markOpened);
  window.addEventListener("blur", markOpened);

  // Attempt native Spotify app launch (no browser tab!)
  triggerSpotifyAppOnly();

  // If the browser never lost focus / stayed visible after 1.35s,
  // Spotify app isn't installed -> open the official Spotify Web Player instead.
  spotifyDetectTimer = setTimeout(() => {
    cleanupListeners();
    if (!spotifyOpened) {
      openSpotifyWeb();
    }
  }, 1350);
}

btnOpenSpotify?.addEventListener("click", (e) => {
  // Always keep it targeting the native Spotify app (no browser tab)
  e.preventDefault();
  triggerSpotifyAppOnly();
});

btnYes?.addEventListener("click", () => {
  playYesFanfare();
  setPhase("celebration");
  launchSpotifyOrFallback();
});

// ============================================================================
// Subtle 3D Pointer Tilt on Envelope & Letter (laptop mouse + gentle mobile)
// ============================================================================

let targetTiltX = 0;
let targetTiltY = 0;

function updateTilt(clientX, clientY) {
  const nx = (clientX / window.innerWidth) * 2 - 1;
  const ny = (clientY / window.innerHeight) * 2 - 1;
  targetTiltX = nx;
  targetTiltY = ny;

  if (envelopeTilt && phase === "sealed") {
    const rx = (-ny * 11).toFixed(2);
    const ry = (nx * 14).toFixed(2);
    envelopeTilt.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    envelope3d.style.setProperty("--sheen-x", `${(nx * 55 - 10).toFixed(1)}%`);
  }

  if (letterWrap && phase === "letter" && window.innerWidth >= 760) {
    const rx = (-ny * 3.2).toFixed(2);
    const ry = (nx * 4.2).toFixed(2);
    letterWrap.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  }
}

window.addEventListener("pointermove", (e) => {
  updateTilt(e.clientX, e.clientY);
});

window.addEventListener("pointerleave", () => {
  targetTiltX = 0;
  targetTiltY = 0;
  if (envelopeTilt) envelopeTilt.style.transform = "";
  if (letterWrap) letterWrap.style.transform = "";
});

// ============================================================================
// Three.js 3D Atmospheric Background:
// - Twinkling golden starfield
// - Sweeping roller-coaster starlight ribbon turning smooth
// - Two interlocking 3D golden wedding rings (glow & surge on YES!)
// - Floating rose petals & golden embers
// - Celebration fireworks / rising 3D hearts burst on YES
// ============================================================================

function initThreeScene() {
  const canvas = document.getElementById("scene-canvas");
  if (!canvas || typeof THREE === "undefined") {
    initFallback2DCanvas(canvas);
    return;
  }

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x14070c, 0.032);

  const camera = new THREE.PerspectiveCamera(
    52,
    window.innerWidth / window.innerHeight,
    0.1,
    120
  );
  camera.position.set(0, 0.4, 16);

  // Lighting (tuned for Three.js r158 physical light falloff so 24k gold bands gleam!)
  const ambient = new THREE.AmbientLight(0xffe9c7, 1.35);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xfff4d6, 2.8);
  keyLight.position.set(8, 12, 14);
  scene.add(keyLight);

  const roseLight = new THREE.PointLight(0xe64967, 55, 50);
  roseLight.position.set(-9, -3, 7);
  scene.add(roseLight);

  const goldLight = new THREE.PointLight(0xffd273, 65, 52);
  goldLight.position.set(9, 6, 9);
  scene.add(goldLight);

  // Soft radial glow texture so stars & embers render as dreamy round bokeh (not squares)
  function createGlowTexture() {
    const size = 64;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, "rgba(255, 250, 232, 1)");
    grad.addColorStop(0.28, "rgba(255, 224, 152, 0.85)");
    grad.addColorStop(0.65, "rgba(240, 195, 102, 0.2)");
    grad.addColorStop(1, "rgba(240, 195, 102, 0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(c);
  }
  const glowTexture = createGlowTexture();

  // --- 1. Twinkling Starfield ---
  const starCount = prefersReduced ? 180 : 480;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 56;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 38;
    starPos[i * 3 + 2] = -Math.random() * 44 - 4;
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xffeec4,
    size: 0.55,
    map: glowTexture,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Floating golden firefly embers closer to the camera for obvious 3D depth
  const emberCount = prefersReduced ? 40 : 110;
  const emberGeo = new THREE.BufferGeometry();
  const emberPos = new Float32Array(emberCount * 3);
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = (Math.random() - 0.5) * 30;
    emberPos[i * 3 + 1] = (Math.random() - 0.5) * 18;
    emberPos[i * 3 + 2] = Math.random() * 10 - 2;
  }
  emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPos, 3));
  const emberMat = new THREE.PointsMaterial({
    color: 0xf9d884,
    size: 0.62,
    map: glowTexture,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const embers = new THREE.Points(emberGeo, emberMat);
  scene.add(embers);

  // --- 2. 3D Interlocking Golden Wedding Rings ---
  const ringsGroup = new THREE.Group();
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xffd57c,
    metalness: 0.78,
    roughness: 0.22,
    emissive: 0x8f5b12,
    emissiveIntensity: 0.62,
  });
  const ringGeo = new THREE.TorusGeometry(2.35, 0.22, 24, 96);

  const ringLeft = new THREE.Mesh(ringGeo, ringMat);
  ringLeft.position.set(-1.45, 0, 0);
  ringLeft.rotation.set(0.28, 0.32, 0);

  const ringRight = new THREE.Mesh(ringGeo, ringMat);
  ringRight.position.set(1.45, 0, 0);
  ringRight.rotation.set(1.25, -0.25, 0.15);

  // Tiny glowing solitaire diamond perched on left ring
  const diamondGeo = new THREE.OctahedronGeometry(0.42, 0);
  const diamondMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffeec4,
    emissiveIntensity: 0.75,
    metalness: 0.3,
    roughness: 0.05,
  });
  const diamond = new THREE.Mesh(diamondGeo, diamondMat);
  diamond.position.set(0, 2.55, 0);
  diamond.scale.set(1, 1.15, 1);
  ringLeft.add(diamond);

  ringsGroup.add(ringLeft, ringRight);
  ringsGroup.position.set(0, 3.6, -6.5);
  ringsGroup.scale.setScalar(1.0);
  scene.add(ringsGroup);

  // --- 3. Ambient Roller-Coaster Starlight Ribbon ---
  const ribbonPoints = [];
  for (let i = 0; i <= 80; i++) {
    const t = i / 80;
    const x = (t - 0.5) * 34;
    const damp = 1 - t * 0.68;
    const y = Math.sin(t * Math.PI * 5.2) * 2.9 * damp - 2.6;
    const z = Math.cos(t * Math.PI * 2.6) * 2.2 - 12;
    ribbonPoints.push(new THREE.Vector3(x, y, z));
  }
  const ribbonCurve = new THREE.CatmullRomCurve3(ribbonPoints);
  const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 120, 0.065, 8, false);
  const ribbonMat = new THREE.MeshBasicMaterial({
    color: 0xf5ca75,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
  });
  const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
  scene.add(ribbonMesh);

  // --- 4. Floating Rose Petals ---
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, -0.32);
  petalShape.bezierCurveTo(0.28, -0.18, 0.32, 0.22, 0, 0.38);
  petalShape.bezierCurveTo(-0.32, 0.22, -0.28, -0.18, 0, -0.32);
  const petalGeo = new THREE.ShapeGeometry(petalShape, 8);

  const petalColors = [0xc9304d, 0xe0526c, 0xf2b5c1, 0xf7d488];
  const petalCount = prefersReduced ? 22 : 52;
  const petals = [];

  for (let i = 0; i < petalCount; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: petalColors[i % petalColors.length],
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.62 + Math.random() * 0.3,
    });
    const mesh = new THREE.Mesh(petalGeo, mat);
    mesh.position.set(
      (Math.random() - 0.5) * 26,
      (Math.random() - 0.5) * 18,
      Math.random() * 10 - 2
    );
    mesh.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );
    const s = 0.65 + Math.random() * 0.72;
    mesh.scale.setScalar(s);
    mesh.userData = {
      vy: 0.008 + Math.random() * 0.015,
      vx: (Math.random() - 0.5) * 0.008,
      rx: (Math.random() - 0.5) * 0.018,
      ry: (Math.random() - 0.5) * 0.02,
      swayOffset: Math.random() * Math.PI * 2,
    };
    scene.add(mesh);
    petals.push(mesh);
  }

  // --- 5. Burst Confetti / Golden Sparks & Hearts (used on Open & YES!) ---
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -0.22);
  heartShape.bezierCurveTo(0.28, -0.02, 0.32, 0.28, 0, 0.14);
  heartShape.bezierCurveTo(-0.32, 0.28, -0.28, -0.02, 0, -0.22);
  const heartGeo = new THREE.ShapeGeometry(heartShape, 10);
  const confettiGeo = new THREE.PlaneGeometry(0.24, 0.12);

  const burstParticles = [];

  function spawnBurst(count = 70, origin = { x: 0, y: 0, z: 2 }) {
    const palette = [0xfff0c2, 0xe8b95b, 0xd9425d, 0xf2a7b8, 0xffffff];
    for (let i = 0; i < count; i++) {
      const isHeart = i % 3 === 0;
      const mat = new THREE.MeshBasicMaterial({
        color: palette[i % palette.length],
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(isHeart ? heartGeo : confettiGeo, mat);
      mesh.position.set(origin.x, origin.y, origin.z);
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.06 + Math.random() * 0.22;
      const s = isHeart ? 0.8 + Math.random() * 0.95 : 0.7 + Math.random() * 1.1;
      mesh.scale.setScalar(s);
      mesh.userData = {
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + 0.09,
        vz: (Math.random() - 0.4) * 0.16,
        gravity: isHeart ? -0.0012 : -0.0032,
        life: 1,
        decay: 0.0055 + Math.random() * 0.006,
        rotSpeed: (Math.random() - 0.5) * 0.12,
      };
      scene.add(mesh);
      burstParticles.push(mesh);
    }
  }

  let celebrating = false;
  let mode = "sealed";
  let fireworkTimer = 0;

  window.__loveScene = {
    setMode(m) {
      mode = m;
      celebrating = m === "celebration";
    },
    triggerBurst(count = 45) {
      spawnBurst(count, { x: 0, y: 0.5, z: 3 });
    },
    triggerCelebration() {
      mode = "celebration";
      celebrating = true;
      spawnBurst(110, { x: 0, y: 0, z: 3 });
      setTimeout(() => spawnBurst(70, { x: -4.5, y: 2.5, z: 1 }), 320);
      setTimeout(() => spawnBurst(70, { x: 4.5, y: 2.0, z: 1 }), 620);
    },
  };

  // Resize handler
  function onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  }
  window.addEventListener("resize", onResize);

  // Render Loop
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Gentle camera parallax
    camera.position.x += (targetTiltX * 1.15 - camera.position.x) * 0.04;
    camera.position.y += (-targetTiltY * 0.75 + 0.4 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, -2);

    // Stars & golden embers gentle drift
    stars.rotation.y = t * 0.014;
    stars.rotation.x = Math.sin(t * 0.08) * 0.03;
    embers.rotation.y = -t * 0.02;
    embers.position.y = Math.sin(t * 0.45) * 0.4;

    // Interlocking rings float gracefully above envelope and glow brightest on YES
    const targetRingZ = celebrating ? -1.5 : mode === "letter" ? -11.5 : -6.2;
    const targetRingY = celebrating ? 0.3 : mode === "letter" ? 3.8 : 4.2;
    const targetRingScale = celebrating ? 1.38 : mode === "letter" ? 0.72 : 0.78;
    const targetRingOpacity = mode === "letter" ? 0.45 : 0.65;
    ringsGroup.position.z += (targetRingZ - ringsGroup.position.z) * 0.035;
    ringsGroup.position.y += (targetRingY - ringsGroup.position.y) * 0.035;
    const curScale = ringsGroup.scale.x;
    const nextScale = curScale + (targetRingScale - curScale) * 0.035;
    ringsGroup.scale.setScalar(nextScale);
    ringsGroup.rotation.y = t * (celebrating ? 0.52 : 0.24);
    ringsGroup.rotation.x = Math.sin(t * 0.45) * 0.14;
    ringMat.emissiveIntensity +=
      ((celebrating ? 0.95 : targetRingOpacity) - ringMat.emissiveIntensity) * 0.04;

    // Ribbon gentle pulse
    ribbonMesh.position.y = Math.sin(t * 0.35) * 0.28;
    ribbonMat.opacity = celebrating ? 0.58 : mode === "letter" ? 0.22 : 0.45;

    // Falling rose petals
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      const u = p.userData;
      p.position.y -= u.vy * (celebrating ? 1.45 : 1);
      p.position.x += Math.sin(t * 0.7 + u.swayOffset) * 0.012 + u.vx;
      p.rotation.x += u.rx;
      p.rotation.y += u.ry;
      if (p.position.y < -11) {
        p.position.y = 11;
        p.position.x = (Math.random() - 0.5) * 28;
      }
    }

    // Ongoing celebration fireworks
    if (celebrating && !prefersReduced) {
      fireworkTimer += 0.016;
      if (fireworkTimer > 2.2) {
        fireworkTimer = 0;
        spawnBurst(38, {
          x: (Math.random() - 0.5) * 12,
          y: Math.random() * 4 - 0.5,
          z: 0,
        });
      }
    }

    // Update burst particles
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const b = burstParticles[i];
      const u = b.userData;
      u.vy += u.gravity;
      b.position.x += u.vx;
      b.position.y += u.vy;
      b.position.z += u.vz;
      b.rotation.z += u.rotSpeed;
      b.rotation.y += u.rotSpeed * 0.8;
      u.life -= u.decay;
      b.material.opacity = Math.max(0, u.life);

      if (u.life <= 0) {
        scene.remove(b);
        b.material.dispose();
        burstParticles.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
  }

  animate();
}

// ============================================================================
// Boot
// ============================================================================

// Lightweight 2D canvas fallback if Three.js CDN is unreachable/offline
function initFallback2DCanvas(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener("resize", resize);

  const stars = Array.from({ length: 90 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.8 + Math.random() * 1.9,
    a: 0.35 + Math.random() * 0.6,
    p: Math.random() * Math.PI * 2,
  }));
  const petals = Array.from({ length: 24 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    s: 5 + Math.random() * 6,
    vy: 0.45 + Math.random() * 0.7,
    rot: Math.random() * Math.PI * 2,
    c: ["#c9304d", "#e8a4b2", "#f5ca75"][Math.floor(Math.random() * 3)],
  }));
  const sparks = [];
  let celebrating = false;

  const spawn = (count = 50) => {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 5;
      sparks.push({
        x: w * 0.5,
        y: h * 0.45,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        life: 1,
        c: ["#fff0c2", "#e8b95b", "#e0526c", "#f2b5c1"][i % 4],
      });
    }
  };

  window.__loveScene = {
    setMode(m) { celebrating = m === "celebration"; },
    triggerBurst(c) { spawn(c || 40); },
    triggerCelebration() { celebrating = true; spawn(90); },
  };

  let t = 0;
  function tick() {
    requestAnimationFrame(tick);
    t += 0.02;
    ctx.clearRect(0, 0, w, h);

    for (const s of stars) {
      const alpha = s.a * (0.65 + 0.35 * Math.sin(t * 2 + s.p));
      ctx.fillStyle = `rgba(255, 232, 180, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of petals) {
      p.y += p.vy * (celebrating ? 1.5 : 1);
      p.x += Math.sin(t + p.rot) * 0.5;
      p.rot += 0.015;
      if (p.y > h + 20) {
        p.y = -20;
        p.x = Math.random() * w;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.s * 0.65, p.s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.09;
      sp.life -= 0.014;
      if (sp.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = sp.life;
      ctx.fillStyle = sp.c;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  tick();
}

// Guard against double initialization when using defer
let threeInitialized = false;
function safeInitThree() {
  if (threeInitialized) return;
  threeInitialized = true;
  initThreeScene();
}

applyConfig();
if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", safeInitThree, { once: true });
} else {
  safeInitThree();
}
