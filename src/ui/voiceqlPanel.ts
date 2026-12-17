import { VOICEQL_STAGES } from '../data/portfolio';
import type { SuitAudio } from '../engine/audioFx';

export function initVoiceQLPanel(audio: SuitAudio): { simulate: () => void } {
  const stageContainer = document.getElementById('voiceql-stages');
  const progressEl = document.getElementById('voiceql-progress') as (HTMLElement & { value: number }) | null;
  const badgeEl = document.getElementById('voiceql-badge');
  const stepEl = document.getElementById('voiceql-step');
  const codeEl = document.getElementById('voiceql-code');
  const captionEl = document.getElementById('voiceql-caption');
  const runBtn = document.getElementById('voiceql-run-btn');

  if (!stageContainer || !badgeEl || !stepEl || !codeEl || !captionEl) {
    return { simulate: () => {} };
  }

  let timer: number | null = null;

  stageContainer.innerHTML = '';
  const buttons: HTMLButtonElement[] = VOICEQL_STAGES.map((stage, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `stage-tile${idx === 0 ? ' is-active' : ''}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(idx === 0));
    btn.innerHTML = `
      <md-ripple></md-ripple>
      <span class="stage-idx">${stage.index}</span>
      <span class="stage-title">${stage.title}</span>
      <span class="stage-engine">${stage.engine}</span>
    `;
    btn.addEventListener('click', () => {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
      audio.playClick();
      renderStage(idx);
    });
    stageContainer.appendChild(btn);
    return btn;
  });

  function renderStage(index: number): void {
    const stage = VOICEQL_STAGES[index];
    if (!stage) return;

    buttons.forEach((b, i) => {
      const selected = i === index;
      b.classList.toggle('is-active', selected);
      b.setAttribute('aria-selected', String(selected));
    });

    if (progressEl) {
      progressEl.value = stage.progress;
    }
    badgeEl!.textContent = stage.badge;
    stepEl!.textContent = `STAGE ${index + 1} / ${VOICEQL_STAGES.length}`;
    codeEl!.textContent = stage.output;
    captionEl!.textContent = stage.caption;
  }

  function simulate(): void {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
    audio.playClick();
    let step = 0;
    renderStage(step);
    timer = window.setInterval(() => {
      step += 1;
      if (step >= VOICEQL_STAGES.length) {
        if (timer) window.clearInterval(timer);
        timer = null;
        return;
      }
      renderStage(step);
    }, 1450);
  }

  runBtn?.addEventListener('click', simulate);
  renderStage(0);

  return { simulate };
}
