import { OCEAN_TRAITS, OceanVector } from '../game/data/archetypes';
import { CharacterAnalysisReport } from '../game/systems/PersonalitySystem';

export interface CharacterAnalysisModalCallbacks {
  onRestartGame?: () => void;
}

/**
 * Atmosphärisches DOM-/SVG-Auswertungsfenster für die psychometrische Charakteranalyse:
 * - Big-Five (OCEAN) als natives SVG-Spinnendiagramm (Radar-Chart) + 5 Skalenbalken
 * - Zuordnung zu einem der 7 vogtländischen Archetypen-Pfade (+ Sekundär-Tendenz)
 * - Reise-Rückblick aus der Entscheidungshistorie
 * - Unterstützt Zwischenbilanz, Steintor-Finale (inkl. 1-No-Go-Schatten) und Höllen-Ende (2 No-Gos)
 */
export class CharacterAnalysisModal {
  private readonly modalEl: HTMLElement;
  private isOpenState = false;

  constructor(
    parent: HTMLElement,
    private readonly callbacks: CharacterAnalysisModalCallbacks = {}
  ) {
    this.modalEl = document.createElement('div');
    this.modalEl.className = 'analysis-modal-backdrop is-hidden';
    this.modalEl.setAttribute('role', 'dialog');
    this.modalEl.setAttribute('aria-modal', 'true');
    this.modalEl.setAttribute('aria-label', 'Charakteranalyse der sieben Wege');

    this.modalEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target === this.modalEl) {
        this.close();
      }
    });

    parent.appendChild(this.modalEl);
  }

  public isOpen(): boolean {
    return this.isOpenState;
  }

  public open(
    report: CharacterAnalysisReport,
    mode: 'preview' | 'finale' | 'hell' = 'preview'
  ): void {
    this.isOpenState = true;
    this.render(report, mode);
    this.modalEl.classList.remove('is-hidden');
  }

  public close(): void {
    this.isOpenState = false;
    this.modalEl.classList.add('is-hidden');
  }

  private render(
    report: CharacterAnalysisReport,
    mode: 'preview' | 'finale' | 'hell'
  ): void {
    const primary = report.primaryArchetype;
    const secondary = report.secondaryArchetype;
    const isHell = mode === 'hell' || report.hellMarkCount >= 2;
    const hasShadow = !isHell && report.hellMarkCount === 1;

    const headerBadge = isHell
      ? '🔥 URTEIL DES ENTSCHEIDERS · HÖLLEN-ENDE'
      : mode === 'finale'
        ? '🏛️ SPIEGEL DES STEINTORS · ABSCHLUSSANALYSE'
        : `✨ ZWISCHENBILANZ · ${report.decisionCount} ENTSCHEIDUNG${report.decisionCount === 1 ? '' : 'EN'}`;

    const radarSvg = this.buildOceanRadarSvg(report.oceanNormalized, isHell);

    const traitsHtml = report.traits
      .map(
        (t) => `
          <div class="analysis-trait-row">
            <div class="analysis-trait-head">
              <span class="analysis-trait-code">${t.trait}</span>
              <span class="analysis-trait-name">${escapeHtml(t.shortName)}</span>
              <span class="analysis-trait-tendency">${escapeHtml(t.tendencyLabel)}</span>
              <span class="analysis-trait-val">${t.normalized}%</span>
            </div>
            <div class="analysis-trait-bar">
              <div class="analysis-trait-fill" style="width: ${t.normalized}%"></div>
            </div>
          </div>
        `
      )
      .join('');

    const highlightsHtml =
      report.decisionHighlights.length > 0
        ? `<ul class="analysis-highlights-list">
            ${report.decisionHighlights
              .slice(-6)
              .map((h) => `<li>${escapeHtml(h)}</li>`)
              .join('')}
          </ul>`
        : `<p class="analysis-empty-note">Noch liegen erst wenige Schritte hinter dir. Mit jeder Begegnung auf den sieben Wegen schärft sich dein Bild.</p>`;

    const shadowBanner = isHell
      ? `<div class="analysis-shadow-banner is-hell">
          <strong>🔥 In den Höllenschlund gerufen</strong>
          <p>Zweimal hast du dich auf den Wegen für den kalten, rücksichtslosen Schritt entschieden. Der Entscheider hat seine Rechnung eingefordert – das Steintor ins Zinsbachtal bleibt dir auf dieser Reise verschlossen.</p>
        </div>`
      : hasShadow
        ? `<div class="analysis-shadow-banner is-warning">
            <strong>🕯️ Ein Schatten auf deiner Reise (1 No-Go)</strong>
            <p>Einmal hast du eine dunkle Grenze überschritten und bist dem Entscheider nur knapp entkommen. Das Tor öffnete sich dir dennoch – doch dieser Schritt bleibt als ernster Schatten in deiner Endabrechnung sichtbar.</p>
          </div>`
        : '';

    this.modalEl.innerHTML = `
      <div class="analysis-card ${isHell ? 'is-hell-mode' : ''}">
        <div class="analysis-header">
          <div class="analysis-badge">${headerBadge}</div>
          <button type="button" class="analysis-close-btn" title="Schließen (Esc)">✕</button>
        </div>

        ${shadowBanner}

        <div class="analysis-hero">
          <div class="analysis-archetype-icon">${isHell ? '🔥' : primary.archetype.icon}</div>
          <div class="analysis-archetype-meta">
            <div class="analysis-path-label">Pfad ${primary.archetype.pathNumber} von 7 · Übereinstimmung ${primary.matchPercent}%</div>
            <h2 class="analysis-archetype-title">${escapeHtml(primary.archetype.title)}</h2>
            <div class="analysis-archetype-subtitle">${escapeHtml(primary.archetype.subtitle)}</div>
          </div>
        </div>

        <p class="analysis-archetype-desc">${escapeHtml(primary.archetype.description)}</p>
        <div class="analysis-secondary-note">
          Zweite Tendenz: <strong>${secondary.archetype.icon} ${escapeHtml(secondary.archetype.title)}</strong> (${secondary.matchPercent}%)
        </div>

        <div class="analysis-grid">
          <div class="analysis-radar-wrap">
            <div class="analysis-section-title">Big-Five-Profil (OCEAN)</div>
            ${radarSvg}
          </div>
          <div class="analysis-traits-wrap">
            <div class="analysis-section-title">Ausprägung im Detail</div>
            ${traitsHtml}
          </div>
        </div>

        <div class="analysis-highlights-wrap">
          <div class="analysis-section-title">Spiegel deiner Entscheidungen</div>
          ${highlightsHtml}
        </div>

        <div class="analysis-footer">
          ${
            isHell || mode === 'finale'
              ? '<button type="button" class="analysis-btn-secondary" data-action="restart">↺ Neues Spiel starten</button>'
              : ''
          }
          <button type="button" class="analysis-btn-primary" data-action="close">${
            isHell ? 'Schließen' : 'Weiterwandern'
          }</button>
        </div>
      </div>
    `;

    this.modalEl.querySelector('.analysis-close-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });
    this.modalEl.querySelector('[data-action="close"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });
    this.modalEl.querySelector('[data-action="restart"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
      this.callbacks.onRestartGame?.();
    });
  }

  /**
   * Erzeugt ein klares 5-eckiges SVG-Spinnendiagramm für O, C, E, A, N (0–100 %).
   */
  private buildOceanRadarSvg(ocean: Readonly<OceanVector>, isHell: boolean): string {
    const cx = 120;
    const cy = 115;
    const maxR = 78;
    const labels: Record<string, string> = {
      O: 'O · Offenheit',
      C: 'C · Gewissen',
      E: 'E · Tatendrang',
      A: 'A · Mitgefühl',
      N: 'N · Umsicht',
    };

    const pointAt = (index: number, radius: number): [number, number] => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / OCEAN_TRAITS.length;
      return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
    };

    const rings = [0.25, 0.5, 0.75, 1]
      .map((frac) => {
        const pts = OCEAN_TRAITS.map((_, i) => pointAt(i, maxR * frac).join(',')).join(' ');
        return `<polygon points="${pts}" class="radar-ring" />`;
      })
      .join('');

    const axes = OCEAN_TRAITS.map((_, i) => {
      const [x, y] = pointAt(i, maxR);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="radar-axis" />`;
    }).join('');

    const dataPts = OCEAN_TRAITS.map((trait, i) => {
      const ratio = Math.max(0.08, Math.min(1, ocean[trait] / 100));
      return pointAt(i, maxR * ratio);
    });
    const polygonPoints = dataPts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

    const dots = dataPts
      .map(
        ([x, y]) =>
          `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" class="radar-dot ${isHell ? 'is-hell' : ''}" />`
      )
      .join('');

    const axisLabels = OCEAN_TRAITS.map((trait, i) => {
      const [x, y] = pointAt(i, maxR + 20);
      const anchor = Math.abs(x - cx) < 10 ? 'middle' : x < cx ? 'end' : 'start';
      return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${anchor}" class="radar-label">${labels[trait]}</text>`;
    }).join('');

    return `
      <svg viewBox="0 0 240 230" class="analysis-radar-svg" aria-hidden="true">
        ${rings}
        ${axes}
        <polygon points="${polygonPoints}" class="radar-area ${isHell ? 'is-hell' : ''}" />
        ${dots}
        ${axisLabels}
      </svg>
    `;
  }
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
