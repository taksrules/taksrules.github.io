import './styles/tokens.css';
import './styles/hud.css';
import './styles/layout.css';

// Official Google Material Web 3 (@material/web) components
import '@material/web/button/filled-button.js';
import '@material/web/button/filled-tonal-button.js';
import '@material/web/button/outlined-button.js';
import '@material/web/iconbutton/icon-button.js';
import '@material/web/icon/icon.js';
import '@material/web/tabs/tabs.js';
import '@material/web/tabs/primary-tab.js';
import '@material/web/chips/chip-set.js';
import '@material/web/chips/filter-chip.js';
import '@material/web/chips/assist-chip.js';
import '@material/web/dialog/dialog.js';
import '@material/web/progress/linear-progress.js';
import '@material/web/switch/switch.js';
import '@material/web/textfield/outlined-text-field.js';
import '@material/web/fab/fab.js';
import '@material/web/ripple/ripple.js';

import { PILOT, STACK_SECTORS } from './data/portfolio';
import { SuitAudio } from './engine/audioFx';
import { NightFlightScene, type SuitTheme } from './engine/flightScene';
import { HudTelemetry } from './engine/hudTelemetry';
import { initCommandDeck } from './ui/commandDeck';
import { initMissionGrid } from './ui/missionGrid';
import { initVoiceQLPanel } from './ui/voiceqlPanel';

interface MdSwitchElement extends HTMLElement {
  selected: boolean;
}

interface MdTabsElement extends HTMLElement {
  activeTabIndex: number;
}

const SECTION_IDS = ['flight-deck', 'missions', 'lab', 'systems', 'comms'] as const;

function showToast(message: string): void {
  const toast = document.getElementById('hud-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(Number(toast.dataset.timer || 0));
  const id = window.setTimeout(() => {
    toast.hidden = true;
  }, 2400);
  toast.dataset.timer = String(id);
}

function renderSystems(): void {
  const container = document.getElementById('systems-grid');
  if (!container) return;

  container.innerHTML = STACK_SECTORS.map(
    (sector) => `
      <article class="hud-panel system-card">
        <div class="system-head">
          <span class="system-code">${sector.code}</span>
          <md-icon aria-hidden="true">${sector.icon}</md-icon>
        </div>
        <h3 class="system-title">${sector.title}</h3>
        <ul class="system-chips">
          ${sector.items.map((item) => `<li>${item}</li>`).join('')}
        </ul>
      </article>
    `
  ).join('');
}

function bootstrap(): void {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  renderSystems();

  const audio = new SuitAudio();
  const hud = new HudTelemetry(audio);

  let currentTheme: SuitTheme = 'arc';
  document.documentElement.setAttribute('data-theme', currentTheme);

  const canvas = document.getElementById('flight-canvas') as HTMLCanvasElement | null;
  const flight = canvas
    ? new NightFlightScene(canvas, currentTheme, (snapshot) => hud.update(snapshot))
    : null;

  const voiceql = initVoiceQLPanel(audio);
  const missions = initMissionGrid(audio, hud);

  const themeSwitches = document.querySelectorAll<MdSwitchElement>('[data-theme-switch]');
  const hudSwitches = document.querySelectorAll<MdSwitchElement>('[data-hud-switch]');
  const audioButtons = document.querySelectorAll<HTMLElement>('[data-audio-toggle]');
  const boostButtons = document.querySelectorAll<HTMLElement>('[data-boost-btn]');
  const themeLabel = document.getElementById('theme-mode-label');

  function setTheme(next: SuitTheme): void {
    currentTheme = next;
    document.documentElement.setAttribute('data-theme', next);
    flight?.setTheme(next);
    themeSwitches.forEach((sw) => {
      sw.selected = next === 'stealth';
    });
    if (themeLabel) {
      themeLabel.textContent = next === 'stealth' ? 'STEALTH' : 'ARC HUD';
    }
    showToast(
      next === 'stealth'
        ? 'M3 THEME // STEALTH NIGHT-WING ENGAGED'
        : 'M3 THEME // ARC HUD ONLINE'
    );
  }

  themeSwitches.forEach((sw) => {
    sw.addEventListener('change', () => {
      audio.playClick();
      setTheme(sw.selected ? 'stealth' : 'arc');
    });
  });

  function toggleHud(forceVisible?: boolean): void {
    const hide = typeof forceVisible === 'boolean' ? !forceVisible : !document.body.classList.contains('hud-minimal');
    document.body.classList.toggle('hud-minimal', hide);
    hudSwitches.forEach((sw) => {
      sw.selected = !hide;
    });
    showToast(hide ? 'PERIPHERAL HUD // MINIMIZED' : 'PERIPHERAL HUD // ACTIVE');
  }

  hudSwitches.forEach((sw) => {
    sw.addEventListener('change', () => {
      audio.playClick();
      toggleHud(sw.selected);
    });
  });

  function toggleAudio(): void {
    const next = !audio.isEnabled();
    audio.setEnabled(next);
    audioButtons.forEach((btn) => {
      const icon = btn.querySelector('md-icon');
      if (icon) icon.textContent = next ? 'volume_up' : 'volume_off';
      btn.setAttribute('aria-pressed', String(next));
    });
    showToast(next ? 'SUIT AUDIO // ONLINE' : 'SUIT AUDIO // MUTED');
  }

  audioButtons.forEach((btn) => btn.addEventListener('click', toggleAudio));

  // Thruster Boost: click for 2.2s pulse OR hold Spacebar
  let boostTimer: number | null = null;
  function triggerBoostPulse(): void {
    audio.playBoost();
    flight?.setBoosting(true);
    if (boostTimer) window.clearTimeout(boostTimer);
    boostTimer = window.setTimeout(() => {
      flight?.setBoosting(false);
    }, 2200);
  }

  boostButtons.forEach((btn) => btn.addEventListener('click', triggerBoostPulse));

  window.addEventListener('keydown', (e) => {
    if (
      e.code === 'Space' &&
      !e.repeat &&
      document.activeElement?.tagName !== 'INPUT' &&
      document.activeElement?.tagName !== 'TEXTAREA' &&
      document.activeElement?.tagName !== 'BUTTON' &&
      document.activeElement?.tagName !== 'MD-OUTLINED-TEXT-FIELD'
    ) {
      e.preventDefault();
      audio.playBoost();
      flight?.setBoosting(true);
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
      flight?.setBoosting(false);
    }
  });

  // Navigation via Material Web 3 md-tabs + scroll spy
  const navTabs = document.getElementById('nav-tabs') as MdTabsElement | null;
  let ignoreTabScroll = false;

  function scrollToSection(id: string): void {
    const target = document.getElementById(id);
    if (!target) return;
    ignoreTabScroll = true;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const idx = SECTION_IDS.indexOf(id as (typeof SECTION_IDS)[number]);
    if (navTabs && idx >= 0) {
      navTabs.activeTabIndex = idx;
    }
    window.setTimeout(() => {
      ignoreTabScroll = false;
    }, 700);
  }

  navTabs?.addEventListener('change', () => {
    if (ignoreTabScroll) return;
    const id = SECTION_IDS[navTabs.activeTabIndex];
    if (id) {
      audio.playClick();
      scrollToSection(id);
    }
  });

  // Sync M3 active tab as user glides through sections
  const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
  if ('IntersectionObserver' in window && navTabs) {
    const spy = new IntersectionObserver(
      (entries) => {
        if (ignoreTabScroll) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = SECTION_IDS.indexOf(entry.target.id as (typeof SECTION_IDS)[number]);
            if (idx >= 0 && navTabs.activeTabIndex !== idx) {
              navTabs.activeTabIndex = idx;
            }
          }
        });
      },
      { rootMargin: '-38% 0px -52% 0px' }
    );
    sections.forEach((s) => spy.observe(s));
  }

  // Mobile drawer toggle
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const closeMobileDrawer = () => {
    if (mobileDrawer) mobileDrawer.hidden = true;
    mobileBtn?.setAttribute('aria-expanded', 'false');
  };

  mobileBtn?.addEventListener('click', () => {
    if (!mobileDrawer) return;
    const open = mobileDrawer.hidden;
    mobileDrawer.hidden = !open;
    mobileBtn.setAttribute('aria-expanded', String(open));
    audio.playClick();
  });

  mobileDrawer?.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', closeMobileDrawer);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 760) closeMobileDrawer();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileDrawer();
  });

  // Copy email buttons
  async function copyEmail(): Promise<void> {
    audio.playClick();
    try {
      await navigator.clipboard.writeText(PILOT.email);
      showToast(`COMMS COPIED // ${PILOT.email}`);
    } catch {
      showToast(`COMMS // ${PILOT.email}`);
    }
  }

  document.querySelectorAll<HTMLElement>('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', copyEmail);
  });

  // T.A.K.S. Suit Command Console
  initCommandDeck(audio, {
    setTheme,
    triggerBoost: triggerBoostPulse,
    toggleHud: () => toggleHud(),
    toggleAudio,
    copyEmail,
    openMission: missions.openMission,
    simulateVoiceQL: voiceql.simulate,
    scrollToSection
  });
}

bootstrap();
