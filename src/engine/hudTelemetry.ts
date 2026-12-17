import type { FlightSnapshot } from './flightScene';
import type { SuitAudio } from './audioFx';

/**
 * Drives the Iron Man peripheral helmet visor:
 * - Live compass heading, altitude, and Mach/core readouts
 * - Subtle 3D visor parallax on pointer move
 * - Dynamic target-lock reticle on hovered mission cards
 * - Fast skippable boot sequence
 */
export class HudTelemetry {
  private compassTrack: HTMLElement | null;
  private altEl: HTMLElement | null;
  private machEl: HTMLElement | null;
  private headingEl: HTMLElement | null;
  private coreEl: HTMLElement | null;
  private reticleEl: HTMLElement | null;
  private reticleTag: HTMLElement | null;
  private bootEl: HTMLElement | null;
  private lockedCard: HTMLElement | null = null;

  constructor(private audio: SuitAudio) {
    this.compassTrack = document.getElementById('hud-compass-track');
    this.altEl = document.getElementById('hud-alt-val');
    this.machEl = document.getElementById('hud-mach-val');
    this.headingEl = document.getElementById('hud-hdg-val');
    this.coreEl = document.getElementById('hud-core-val');
    this.reticleEl = document.getElementById('target-reticle');
    this.reticleTag = document.getElementById('target-reticle-tag');
    this.bootEl = document.getElementById('suit-boot');

    this.runBootSequence();
    this.bindReticleEvents();
  }

  public update(snapshot: FlightSnapshot): void {
    // Peripheral helmet glass parallax
    const px = (-snapshot.yawNorm * 10).toFixed(1);
    const py = (-snapshot.pitchNorm * 7).toFixed(1);
    document.documentElement.style.setProperty('--hud-px', `${px}px`);
    document.documentElement.style.setProperty('--hud-py', `${py}px`);

    // Compass shift
    if (this.compassTrack) {
      const shift = (-snapshot.yawNorm * 82).toFixed(1);
      this.compassTrack.style.setProperty('--compass-shift', `${shift}px`);
    }

    if (this.headingEl) {
      this.headingEl.textContent = `${String(snapshot.headingDeg).padStart(3, '0')}°`;
    }
    if (this.altEl) {
      this.altEl.textContent = `${snapshot.altitudeFt.toLocaleString()} FT`;
    }
    if (this.machEl) {
      this.machEl.textContent = `M ${snapshot.mach.toFixed(2)}`;
    }
    if (this.coreEl) {
      this.coreEl.textContent = snapshot.boosting ? '114%' : '98.4%';
    }

    // Keep locked reticle synced during scroll
    if (this.lockedCard) {
      this.positionReticle(this.lockedCard);
    }
  }

  public attachMissionCards(cards: NodeListOf<HTMLElement>): void {
    cards.forEach((card) => {
      card.addEventListener('pointerenter', () => {
        if (window.innerWidth <= 720 || document.body.classList.contains('hud-minimal')) return;
        this.lockedCard = card;
        this.positionReticle(card);
        const code = card.dataset.code || 'TARGET';
        if (this.reticleTag) {
          this.reticleTag.textContent = `LOCK // ${code}`;
        }
        this.reticleEl?.classList.add('is-locked');
        this.audio.playLock();
      });

      card.addEventListener('pointerleave', () => {
        if (this.lockedCard === card) {
          this.lockedCard = null;
          this.reticleEl?.classList.remove('is-locked');
        }
      });
    });
  }

  private positionReticle(card: HTMLElement): void {
    if (!this.reticleEl) return;
    const rect = card.getBoundingClientRect();
    const pad = 4;
    this.reticleEl.style.width = `${rect.width + pad * 2}px`;
    this.reticleEl.style.height = `${rect.height + pad * 2}px`;
    this.reticleEl.style.transform = `translate3d(${rect.left - pad}px, ${rect.top - pad}px, 0)`;
  }

  private bindReticleEvents(): void {
    window.addEventListener(
      'scroll',
      () => {
        if (this.lockedCard) {
          this.positionReticle(this.lockedCard);
        }
      },
      { passive: true }
    );
  }

  private runBootSequence(): void {
    if (!this.bootEl) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      this.bootEl.classList.add('is-done');
      return;
    }

    const finish = () => {
      this.bootEl?.classList.add('is-done');
    };

    const timer = window.setTimeout(finish, 1050);
    this.bootEl.addEventListener('click', () => {
      window.clearTimeout(timer);
      finish();
    });
  }
}
