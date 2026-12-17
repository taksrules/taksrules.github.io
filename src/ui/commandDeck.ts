import { PILOT } from '../data/portfolio';
import type { SuitAudio } from '../engine/audioFx';
import type { SuitTheme } from '../engine/flightScene';

interface MdDialogElement extends HTMLElement {
  show: () => void;
  close: () => void;
}

interface MdTextFieldElement extends HTMLElement {
  value: string;
}

export interface CommandCallbacks {
  setTheme: (theme: SuitTheme) => void;
  triggerBoost: () => void;
  toggleHud: () => void;
  toggleAudio: () => void;
  copyEmail: () => void;
  openMission: (id: string) => void;
  simulateVoiceQL: () => void;
  scrollToSection: (id: string) => void;
}

export function initCommandDeck(audio: SuitAudio, actions: CommandCallbacks): { open: () => void } {
  const dialog = document.getElementById('taks-dialog') as MdDialogElement | null;
  const input = document.getElementById('taks-input') as MdTextFieldElement | null;
  const log = document.getElementById('taks-log');
  const fab = document.getElementById('taks-fab');
  const openBtn = document.getElementById('taks-open-btn');
  const closeBtn = document.getElementById('taks-close-btn');
  const runBtn = document.getElementById('taks-run-btn');
  const assistChips = document.querySelectorAll<HTMLElement>('#taks-quick-chips md-assist-chip');

  function writeLog(message: string): void {
    if (log) {
      log.textContent = `T.A.K.S. OS // ${message}`;
    }
  }

  function executeCommand(raw: string): void {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    audio.playClick();

    if (cmd.includes('stealth') || cmd.includes('batman')) {
      actions.setTheme('stealth');
      writeLog('Switched Material 3 theme to STEALTH NIGHT-WING mode.');
    } else if (cmd.includes('arc') || cmd.includes('iron') || cmd.includes('stark')) {
      actions.setTheme('arc');
      writeLog('Switched Material 3 theme to ARC HUD mode.');
    } else if (cmd.includes('boost') || cmd.includes('fly') || cmd.includes('mach')) {
      actions.triggerBoost();
      writeLog('Thrusters engaged — surging to Mach 2.40.');
      dialog?.close();
    } else if (cmd.includes('voiceql') || cmd.includes('sql') || cmd.includes('simulate')) {
      actions.scrollToSection('flight-deck');
      actions.simulateVoiceQL();
      writeLog('Running live 4-stage VoiceQL simulation on Flight Deck.');
      dialog?.close();
    } else if (cmd.includes('choto')) {
      dialog?.close();
      actions.openMission('choto-api');
    } else if (cmd.includes('mission') || cmd.includes('project') || cmd.includes('work')) {
      actions.scrollToSection('missions');
      writeLog('Navigating to Mission Waypoints.');
      dialog?.close();
    } else if (cmd.includes('research') || cmd.includes('lab') || cmd.includes('msc')) {
      actions.scrollToSection('lab');
      writeLog('Opening R&D Lab — Stellenbosch University × IBM Research Africa.');
      dialog?.close();
    } else if (cmd.includes('stack') || cmd.includes('system')) {
      actions.scrollToSection('systems');
      writeLog('Displaying Suit Systems & Technical Stack.');
      dialog?.close();
    } else if (cmd.includes('email') || cmd.includes('copy')) {
      actions.copyEmail();
      writeLog(`Copied ${PILOT.email} to clipboard.`);
    } else if (cmd.includes('comms') || cmd.includes('contact')) {
      actions.scrollToSection('comms');
      writeLog('Opening direct Comms Link.');
      dialog?.close();
    } else if (cmd.includes('hud')) {
      actions.toggleHud();
      writeLog('Toggled peripheral helmet HUD visibility.');
    } else if (cmd.includes('audio') || cmd.includes('sound')) {
      actions.toggleAudio();
      writeLog('Toggled synthesized suit HUD audio.');
    } else if (cmd === 'help' || cmd === '?') {
      writeLog(
        'Commands: stealth | arc | boost | voiceql | missions | lab | systems | comms | copy email | hud | audio'
      );
    } else {
      writeLog(
        `Unrecognized command "${raw}". Try: stealth, arc, boost, voiceql, missions, lab, systems, copy email, hud.`
      );
    }
  }

  function open(): void {
    audio.playClick();
    dialog?.show();
    setTimeout(() => input?.focus(), 60);
  }

  fab?.addEventListener('click', open);
  openBtn?.addEventListener('click', open);
  closeBtn?.addEventListener('click', () => {
    audio.playClick();
    dialog?.close();
  });

  runBtn?.addEventListener('click', () => {
    if (!input) return;
    executeCommand(input.value);
    input.value = '';
  });

  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      executeCommand(input.value);
      input.value = '';
    }
  });

  assistChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const cmd = chip.dataset.cmd || '';
      executeCommand(cmd);
    });
  });

  // Keyboard shortcut: Ctrl+K or '/' (when not typing in a field) opens T.A.K.S. OS
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      open();
    } else if (
      e.key === '/' &&
      document.activeElement?.tagName !== 'INPUT' &&
      document.activeElement?.tagName !== 'TEXTAREA' &&
      document.activeElement?.tagName !== 'MD-OUTLINED-TEXT-FIELD'
    ) {
      e.preventDefault();
      open();
    }
  });

  return { open };
}
