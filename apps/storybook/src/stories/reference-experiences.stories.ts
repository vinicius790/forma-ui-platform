import { LitElement, css, html } from 'lit';
import {
  createOtpVerificationFlowController,
  createPullCordController,
  createRadialMenuController,
  createSidebarRailController,
  createSlidingNavController,
  createSpatialShowroomController,
  createStatefulUploadController,
} from '@forma-ui/core';
import { createAiOrbCompanionController } from '@forma-ui/ai-ui';

class FormaReferenceExperiencesStory extends LitElement {
  static override styles = css`
    :host { display: grid; gap: 1.25rem; font-family: system-ui, sans-serif; }
    section { border: 1px solid #cbd5e1; border-radius: 0.75rem; padding: 1rem; }
    .row { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
    .led-grid { display: inline-grid; grid-template-columns: repeat(5, 5px); gap: 2px; padding: 6px; background: #121316; border-radius: 8px; }
    .dot { width: 5px; height: 5px; border-radius: 50%; background: rgba(255, 255, 255, 0.14); }
    .dot[data-lit='true'] { background: #34d399; }
  `;

  private otp = createOtpVerificationFlowController({
    length: 6,
    variant: 'dot-matrix-v11',
    demoCode: '343434',
    onPhaseChange: () => this.requestUpdate(),
  });

  private radial = createRadialMenuController({
    items: [
      { id: 'camera', label: 'Camera' },
      { id: 'map', label: 'Location' },
      { id: 'video', label: 'Video' },
      { id: 'music', label: 'Music' },
    ],
    onOpenChange: () => this.requestUpdate(),
    onSelect: () => this.requestUpdate(),
  });

  private lamp = createPullCordController({
    onStopChange: () => this.requestUpdate(),
  });

  private sidebar = createSidebarRailController({
    geometry: 'curved-concave',
    defaultExpanded: true,
    items: [
      { id: 'overview', label: 'Overview' },
      { id: 'bookings', label: 'Bookings', children: [{ id: 'upcoming', label: 'Upcoming' }, { id: 'services', label: 'Services' }] },
    ],
    storage: { usedGb: 7.2, totalGb: 10 },
    onExpandedChange: () => this.requestUpdate(),
    onActiveItemChange: () => this.requestUpdate(),
    onOpenGroupsChange: () => this.requestUpdate(),
  });

  private nav = createSlidingNavController({
    variant: 'editorial-numbered-menu',
    items: [
      { id: 'home', label: 'Home', tagline: 'Where everything starts.' },
      { id: 'explore', label: 'Explore', tagline: 'Spatial commerce & interfaces.' },
    ],
    onActiveChange: () => this.requestUpdate(),
  });

  private upload = createStatefulUploadController({
    onStageChange: () => this.requestUpdate(),
    onProgressChange: () => this.requestUpdate(),
  });

  private showroom = createSpatialShowroomController({
    waypoints: [
      { id: 'all', label: 'All', camera: { x: 0, y: 2, z: 8, lookAtX: 0, lookAtY: 1, lookAtZ: 0 } },
      { id: 'clothing', label: 'Clothing', camera: { x: -3, y: 1.5, z: 3, lookAtX: -3, lookAtY: 1.5, lookAtZ: 0 } },
    ],
    products: [
      { id: 'sierra', categoryId: 'clothing', name: 'Sierra Hoodie Coat', price: 280, colors: ['Orange'], sizes: ['M', 'L'] },
    ],
    onCategoryChange: () => this.requestUpdate(),
    onCarouselModeChange: () => this.requestUpdate(),
  });

  private orb = createAiOrbCompanionController({
    assistantName: 'Dayo',
    onModeChange: () => this.requestUpdate(),
  });

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.otp.destroy();
    this.radial.destroy();
    this.lamp.destroy();
    this.sidebar.destroy();
    this.nav.destroy();
    this.upload.destroy();
    this.showroom.destroy();
    this.orb.destroy();
  }

  override render() {
    const trig = this.radial.getTriggerProps('Radial actions');
    const cord = this.lamp.getCordHandleProps('Pull cord to dim');
    const fab = this.orb.getFabProps();

    return html`
      <section>
        <h3>OTP Dot-Matrix V11 & Autofill Demo</h3>
        <div class="row">
          ${Array.from({ length: this.otp.input.length }, (_, idx) => html`
            <div class="led-grid" aria-hidden="true">
              ${this.otp.getSlotDotMatrix(idx).flatMap((r) => r.map((b) => html`<span class="dot" data-lit=${b === 1 ? 'true' : 'false'}></span>`))}
            </div>
          `)}
          <button type="button" @click=${() => { this.otp.autofillDemo(); this.requestUpdate(); }}>Autofill 343434</button>
          <button type="button" @click=${() => { this.otp.replay(); this.requestUpdate(); }}>Replay</button>
        </div>
        <p role="status">${this.otp.liveAnnouncement}</p>
      </section>

      <section>
        <h3>Radial Menu V20 · Lamp Login V5 · Editorial Nav 01/02</h3>
        <div class="row">
          <button id=${trig.id} type="button" aria-expanded=${String(trig['aria-expanded'])} @click=${trig.onClick}>
            ${this.radial.selectedItem?.label ?? 'Open Orbit'}
          </button>
          <button id=${cord.id} type="button" aria-pressed=${String(cord['aria-pressed'])} @click=${cord.onClick}>
            Lamp: ${this.lamp.currentStop.label}
          </button>
          <span>${this.nav.editorialContext.counter} — ${this.nav.editorialContext.tagline}</span>
        </div>
      </section>

      <section>
        <h3>Curved Sidebar · Upload Morph V2 · CODE X Showroom · Dayo AI</h3>
        <div class="row">
          <button type="button" @click=${() => this.sidebar.toggle()}>
            Sidebar: ${this.sidebar.expanded ? 'Expanded' : 'Collapsed'} (${this.sidebar.storageSummary?.percent}% storage)
          </button>
          <button type="button" @click=${() => {
            this.upload.dropFile({ name: 'Q3-report.pdf', size: 2048, type: 'application/pdf' });
            this.upload.setProgress(70);
            this.upload.completeUpload();
          }}>
            Upload: ${this.upload.stage}
          </button>
          <button type="button" @click=${() => this.showroom.toggleCarouselMode()}>
            Carousel: ${this.showroom.carouselMode}
          </button>
          <button id=${fab.id} type="button" @click=${fab.onClick}>
            Ask ${this.orb.assistantName} (${this.orb.mode})
          </button>
        </div>
      </section>
    `;
  }
}

if (!customElements.get('forma-reference-experiences-story')) {
  customElements.define('forma-reference-experiences-story', FormaReferenceExperiencesStory);
}

export default {
  title: 'Showcase/Reference Experiences (20 Videos)',
};

export const AllTwentyReferencePatterns = {
  render: () => html`<forma-reference-experiences-story></forma-reference-experiences-story>`,
};
