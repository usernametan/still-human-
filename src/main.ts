import './styles.css';
import { HomeScene, type ParticleDensity } from './home/HomeScene';
import { SoundEngine } from './audio/SoundEngine';

const STORAGE_KEY = 'still_human_profile_v1';

interface PlayerProfile {
  name: string;
  level: number;
  coins: number;
  scrap: number;
  muted: boolean;
  density: ParticleDensity;
}

function loadProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as PlayerProfile;
    }
  } catch {
    // ignore storage errors
  }
  return {
    name: 'NEW FIGHTER',
    level: 1,
    coins: 500,
    scrap: 100,
    muted: false,
    density: 'high',
  };
}

function saveProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

const profile = loadProfile();
const bgVideo = document.getElementById('bg-video') as HTMLVideoElement | null;
const canvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
const scene = new HomeScene(canvas, '/assets/home_bg.jpg');
scene.setDensity(profile.density);
scene.start();

if (bgVideo) {
  const activateVideo = () => {
    scene.setVideoActive(true);
    void bgVideo.play().catch(() => {
      // Autoplay fallback handled on first user gesture
    });
  };
  if (bgVideo.readyState >= 2) {
    activateVideo();
  } else {
    bgVideo.addEventListener('canplay', activateVideo, { once: true });
    bgVideo.addEventListener('error', () => scene.setVideoActive(false), { once: true });
  }
}

const sound = new SoundEngine();
sound.setMuted(profile.muted);

// Elements
const nameDisplay = document.getElementById('player-name-display')!;
const coinsVal = document.getElementById('coins-val')!;
const scrapVal = document.getElementById('scrap-val')!;
const toastEl = document.getElementById('toast')!;

const btnProfile = document.getElementById('btn-profile')!;
const btnSound = document.getElementById('btn-sound')!;
const iconSoundOn = document.getElementById('icon-sound-on')!;
const iconSoundOff = document.getElementById('icon-sound-off')!;
const btnSettings = document.getElementById('btn-settings')!;

const careerModal = document.getElementById('career-modal')!;
const closeCareerModal = document.getElementById('close-career-modal')!;
const btnCareerConfirm = document.getElementById('btn-career-confirm')!;

const settingsModal = document.getElementById('settings-modal')!;
const closeSettingsModal = document.getElementById('close-settings-modal')!;
const inputFighterName = document.getElementById('input-fighter-name') as HTMLInputElement;
const btnToggleAudio = document.getElementById('btn-toggle-audio')!;
const btnToggleDensity = document.getElementById('btn-toggle-density')!;
const btnSaveSettings = document.getElementById('btn-save-settings')!;

let toastTimer = 0;

function showToast(msg: string): void {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 2400);
}

function syncUI(): void {
  nameDisplay.textContent = profile.name;
  coinsVal.textContent = String(profile.coins);
  scrapVal.textContent = String(profile.scrap);
  inputFighterName.value = profile.name;

  iconSoundOn.classList.toggle('hidden', profile.muted);
  iconSoundOff.classList.toggle('hidden', !profile.muted);

  btnToggleAudio.textContent = profile.muted ? 'OFF' : 'ON';
  btnToggleDensity.textContent = profile.density.toUpperCase();
}

syncUI();

// Start ambience on first user gesture
const unlockAudio = () => {
  if (!profile.muted) {
    sound.startAmbience();
  }
  window.removeEventListener('pointerdown', unlockAudio);
};
window.addEventListener('pointerdown', unlockAudio);

// Parallax & interactive background clicks
window.addEventListener('pointermove', (e) => {
  scene.setPointer(e.clientX / window.innerWidth, e.clientY / window.innerHeight);
});

window.addEventListener('pointerdown', (e) => {
  const target = e.target as HTMLElement;
  if (target.closest('button') || target.closest('.modal-card')) return;
  const hit = scene.triggerInteraction(e.clientX / window.innerWidth, e.clientY / window.innerHeight);
  if (hit === 'pool') {
    sound.playSplash();
  } else if (hit === 'fighter') {
    sound.playClick();
    showToast('TRAINING NEVER STOPS — +GRIT');
  }
});

// Mode card clicks
document.querySelectorAll<HTMLButtonElement>('.mode-card').forEach((card) => {
  card.addEventListener('click', () => {
    const mode = card.dataset.mode;
    if (mode === 'career') {
      sound.playClick();
      careerModal.classList.remove('hidden');
    } else if (mode === 'tagteam') {
      sound.playLocked();
      showToast('TAG TEAM — COMING IN PHASE 2');
    } else if (mode === 'champion') {
      sound.playLocked();
      showToast('WORLD CHAMPION — CLEAR CAREER FLOOR 10 TO UNLOCK');
    } else if (mode === 'train') {
      sound.playLocked();
      showToast('TRAINING STUDIO — COMING IN PHASE 3');
    }
  });
});

// Sound toggle
btnSound.addEventListener('click', () => {
  profile.muted = !profile.muted;
  sound.setMuted(profile.muted);
  if (!profile.muted) {
    sound.startAmbience();
    sound.playClick();
  }
  saveProfile(profile);
  syncUI();
});

// Modals
btnProfile.addEventListener('click', () => {
  sound.playClick();
  settingsModal.classList.remove('hidden');
});

btnSettings.addEventListener('click', () => {
  sound.playClick();
  settingsModal.classList.remove('hidden');
});

closeCareerModal.addEventListener('click', () => {
  sound.playClick();
  careerModal.classList.add('hidden');
});

btnCareerConfirm.addEventListener('click', () => {
  sound.playClick();
  careerModal.classList.add('hidden');
  showToast('SHARE FLOOR 1 REFERENCE WHEN READY!');
});

closeSettingsModal.addEventListener('click', () => {
  sound.playClick();
  settingsModal.classList.add('hidden');
});

btnToggleAudio.addEventListener('click', () => {
  profile.muted = !profile.muted;
  sound.setMuted(profile.muted);
  if (!profile.muted) {
    sound.startAmbience();
    sound.playClick();
  }
  syncUI();
});

btnToggleDensity.addEventListener('click', () => {
  sound.playClick();
  profile.density = profile.density === 'high' ? 'medium' : 'high';
  scene.setDensity(profile.density);
  syncUI();
});

btnSaveSettings.addEventListener('click', () => {
  sound.playClick();
  const cleanName = inputFighterName.value.trim().toUpperCase();
  if (cleanName.length > 0) {
    profile.name = cleanName;
  }
  saveProfile(profile);
  syncUI();
  settingsModal.classList.add('hidden');
  showToast('SETTINGS SAVED');
});
