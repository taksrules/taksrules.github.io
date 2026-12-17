import { MISSIONS, type Mission, type MissionCategory } from '../data/portfolio';
import type { SuitAudio } from '../engine/audioFx';
import type { HudTelemetry } from '../engine/hudTelemetry';

type FilterValue = 'all' | MissionCategory;

interface MdDialogElement extends HTMLElement {
  show: () => void;
  close: () => void;
}

interface MdFilterChipElement extends HTMLElement {
  selected: boolean;
}

export function initMissionGrid(audio: SuitAudio, hud: HudTelemetry): { openMission: (id: string) => void } {
  const grid = document.getElementById('mission-grid');
  const filterChips = document.querySelectorAll<MdFilterChipElement>('#mission-filters md-filter-chip');
  const dialog = document.getElementById('mission-dialog') as MdDialogElement | null;
  const dialogCode = document.getElementById('briefing-code');
  const dialogTitle = document.getElementById('briefing-title');
  const dialogSummary = document.getElementById('briefing-summary');
  const dialogArch = document.getElementById('briefing-arch');
  const dialogTags = document.getElementById('briefing-tags');
  const dialogActions = document.getElementById('briefing-actions');

  if (!grid) {
    return { openMission: () => {} };
  }

  function openMission(missionId: string): void {
    const mission = MISSIONS.find((m) => m.id === missionId);
    if (!mission || !dialog) return;

    audio.playClick();
    if (dialogCode) dialogCode.textContent = `${mission.code} · ${mission.classification.toUpperCase()} · ${mission.sectorCoords}`;
    if (dialogTitle) dialogTitle.textContent = mission.title;
    if (dialogSummary) dialogSummary.textContent = mission.briefing;

    if (dialogArch) {
      dialogArch.innerHTML = mission.architecture.map((line) => `<li>${line}</li>`).join('');
    }
    if (dialogTags) {
      dialogTags.innerHTML = mission.tags.map((t) => `<li>${t}</li>`).join('');
    }
    if (dialogActions) {
      const links: string[] = [];
      if (mission.liveUrl) {
        links.push(
          `<md-filled-button href="${mission.liveUrl}" target="_blank" rel="noopener noreferrer">${mission.liveLabel || 'Launch Live'}<md-icon slot="icon">open_in_new</md-icon></md-filled-button>`
        );
      }
      if (mission.secondaryLiveUrl) {
        links.push(
          `<md-filled-tonal-button href="${mission.secondaryLiveUrl}" target="_blank" rel="noopener noreferrer">${mission.secondaryLiveLabel || 'App 2'}<md-icon slot="icon">open_in_new</md-icon></md-filled-tonal-button>`
        );
      }
      if (mission.repoUrl) {
        links.push(
          `<md-outlined-button href="${mission.repoUrl}" target="_blank" rel="noopener noreferrer">GitHub<md-icon slot="icon">code</md-icon></md-outlined-button>`
        );
      }
      links.push(`<md-outlined-button type="button" id="briefing-close-btn">Close</md-outlined-button>`);
      dialogActions.innerHTML = links.join('');
      dialogActions.querySelector('#briefing-close-btn')?.addEventListener('click', () => {
        audio.playClick();
        dialog.close();
      });
    }

    dialog.show();
  }

  function buildCard(mission: Mission): HTMLElement {
    const article = document.createElement('article');
    article.className = `hud-panel mission-card${mission.featured ? ' mission-card--featured' : ''}`;
    article.dataset.categories = mission.categories.join(' ');
    article.dataset.code = mission.code;

    const actionButtons: string[] = [
      `<md-filled-tonal-button type="button" data-open-briefing="${mission.id}">Briefing<md-icon slot="icon">radar</md-icon></md-filled-tonal-button>`
    ];

    if (mission.liveUrl) {
      actionButtons.push(
        `<md-outlined-button href="${mission.liveUrl}" target="_blank" rel="noopener noreferrer">${mission.liveLabel || 'Live'}<md-icon slot="icon">open_in_new</md-icon></md-outlined-button>`
      );
    }
    if (mission.secondaryLiveUrl) {
      actionButtons.push(
        `<md-outlined-button href="${mission.secondaryLiveUrl}" target="_blank" rel="noopener noreferrer">${mission.secondaryLiveLabel || 'Live 2'}<md-icon slot="icon">open_in_new</md-icon></md-outlined-button>`
      );
    }
    if (mission.repoUrl) {
      actionButtons.push(
        `<md-outlined-button href="${mission.repoUrl}" target="_blank" rel="noopener noreferrer">GitHub<md-icon slot="icon">code</md-icon></md-outlined-button>`
      );
    }

    article.innerHTML = `
      <div class="mission-top">
        <div class="mission-code-group">
          <span class="mission-code">${mission.code}</span>
          <span class="mission-class">${mission.classification}</span>
        </div>
        <span class="mission-coords">${mission.sectorCoords}</span>
      </div>
      <h3 class="mission-title">${mission.title}</h3>
      <p class="mission-summary">${mission.summary}</p>
      <ul class="mission-tags">${mission.tags.map((t) => `<li>${t}</li>`).join('')}</ul>
      <div class="mission-actions">${actionButtons.join('')}</div>
    `;

    article.querySelector(`[data-open-briefing="${mission.id}"]`)?.addEventListener('click', () => {
      openMission(mission.id);
    });

    return article;
  }

  grid.innerHTML = '';
  MISSIONS.forEach((m) => grid.appendChild(buildCard(m)));

  const cardNodes = grid.querySelectorAll<HTMLElement>('.mission-card');
  hud.attachMissionCards(cardNodes);

  function applyFilter(filter: FilterValue): void {
    cardNodes.forEach((card) => {
      const cats = (card.dataset.categories || '').split(/\s+/);
      const visible = filter === 'all' || cats.includes(filter);
      card.classList.toggle('is-hidden', !visible);
    });
  }

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const selectedFilter = (chip.dataset.filter as FilterValue) || 'all';
      audio.playClick();
      filterChips.forEach((c) => {
        c.selected = c === chip;
      });
      applyFilter(selectedFilter);
    });
  });

  return { openMission };
}
