import {
  createKanbanController,
  createOtpVerificationFlowController,
  createPullCordController,
  createRadialMenuController,
  createSidebarRailController,
  createSlidingNavController,
  createSpatialShowroomController,
  createStatefulUploadController,
  type OtpVisualVariant,
} from '@forma-ui/core';
import { createAiOrbCompanionController } from '@forma-ui/ai-ui';
import {
  computeCylindricalFoldTransform,
  computeOtpQuadMergeTransforms,
  sampleCardDustParticles,
} from '@forma-ui/motion';
import { createConcaveSidebarClipPath, referenceMaterialsCss } from '@forma-ui/themes';

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  text = '',
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text) node.textContent = text;
  return node;
}

/**
 * Interactive laboratory reproducing all 20 reference video experiences on top of
 * Forma UI headless controllers, opt-in material tokens, motion choreography, and AI-UI.
 */
export function renderReferenceExperiencesShowcase(container: HTMLElement): () => void {
  const cleanups: Array<() => void> = [];
  container.replaceChildren();

  const styleTag = document.createElement('style');
  styleTag.textContent = `${referenceMaterialsCss()}
  .ref-showcase-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1rem; margin-top: 1rem; }
  .ref-card { border: 1px solid var(--forma-color-border, #cbd5e1); border-radius: 1rem; padding: 1rem; background: var(--forma-color-surface, #fff); }
  .ref-row { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; margin: 0.5rem 0; }
  .ref-led-grid { display: inline-grid; grid-template-columns: repeat(5, 5px); gap: 2px; padding: 6px; background: #14161b; border-radius: 8px; }
  .ref-led-dot { width: 5px; height: 5px; border-radius: 999px; background: rgba(255,255,255,0.12); }
  .ref-led-dot[data-lit="true"] { background: #34d399; box-shadow: 0 0 6px #34d399; }
  .ref-orbit-stage { position: relative; height: 220px; display: grid; place-items: center; }
  .ref-orbit-item { position: absolute; transition: transform 220ms cubic-bezier(0.2, 0.9, 0.2, 1); }
  .ref-lamp-stage { padding: 1rem; border-radius: 0.85rem; background: #07080d; color: #f8fafc; transition: box-shadow 220ms ease; }
  .ref-lamp-stage[data-illumination="warm-amber"] { box-shadow: inset 16px 0 42px rgba(245, 158, 11, 0.28); }
  .ref-lamp-stage[data-illumination="rose-coral"] { box-shadow: inset 16px 0 42px rgba(244, 63, 94, 0.28); }
  `;
  container.append(styleTag);

  const heading = el('h2', {}, 'Galeria Interativa de Referências (20 Padrões Headless + Spatial & Tactile UI)');
  const intro = el(
    'p',
    {},
    'Demonstrações executáveis dos 20 fluxos de referência: OTPs coreografados (HUD V20, visionOS 2x2 Merge V15 e LED Dot-Matrix V11), Navbars & Menu Radial V10/V20, Lamp Login V5, Sidebars Curvas/Dual-Rail V10/V15, Showroom 3D CODE X & Carrossel Dust/Fold V20, Upload V2 e Dashboards Multi-Tema + Orbe Dayo AI.',
  );
  const grid = el('div', { class: 'ref-showcase-grid' });
  container.append(heading, intro, grid);

  // 1. OTP Choreography Suite (Videos 1, 4, 10)
  const otpCard = el('section', { class: 'ref-card', 'aria-label': 'OTP Choreography Suite' });
  let otpVariant: OtpVisualVariant = 'dot-matrix-v11';
  let otpFlow = createOtpVerificationFlowController({
    length: 6,
    variant: otpVariant,
    demoCode: '343434',
    wrongDemoCode: '999999',
    onPhaseChange: () => drawOtp(),
  });
  cleanups.push(() => otpFlow.destroy());

  function switchOtpVariant(next: OtpVisualVariant): void {
    otpFlow.destroy();
    otpVariant = next;
    const len = next === 'dot-matrix-v11' ? 6 : 4;
    otpFlow = createOtpVerificationFlowController({
      length: len,
      variant: next,
      startCollapsed: next === 'hud-v20',
      demoCode: len === 6 ? '343434' : '2468',
      wrongDemoCode: len === 6 ? '000000' : '9999',
      onPhaseChange: () => drawOtp(),
    });
    drawOtp();
  }

  function drawOtp(): void {
    otpCard.replaceChildren(
      el('h3', {}, '1. OTP Suite (HUD V20 · visionOS 2×2 Merge V15 · LED Matrix V11)'),
    );
    const switcher = el('div', { class: 'ref-row' });
    for (const [id, label] of [
      ['hud-v20', 'HUD V20'],
      ['visionos-merge-v15', 'visionOS V15'],
      ['dot-matrix-v11', 'LED Matrix V11'],
    ] as const) {
      const btn = el('button', { type: 'button', 'aria-pressed': String(otpVariant === id) }, label);
      btn.addEventListener('click', () => switchOtpVariant(id));
      switcher.append(btn);
    }
    otpCard.append(switcher);

    if (otpFlow.phase === 'collapsed') {
      const trigger = el('button', { type: 'button' }, 'Abrir Glassy OTP HUD');
      trigger.addEventListener('click', () => {
        otpFlow.expand();
        drawOtp();
      });
      otpCard.append(trigger);
      return;
    }

    const stage = el('div', { class: 'ref-row' });
    for (let i = 0; i < otpFlow.input.length; i += 1) {
      if (otpVariant === 'dot-matrix-v11') {
        const matrixBox = el('div', { class: 'ref-led-grid', 'aria-hidden': 'true' });
        for (const row of otpFlow.getSlotDotMatrix(i)) {
          for (const bit of row) {
            matrixBox.append(el('span', { class: 'ref-led-dot', 'data-lit': bit === 1 ? 'true' : 'false' }));
          }
        }
        stage.append(matrixBox);
      } else {
        const quad = computeOtpQuadMergeTransforms(
          i,
          otpFlow.phase === 'verified' ? 'x-implode' : otpFlow.filledCount === 4 ? 'quad-2x2' : 'row-1x4',
          44,
        );
        const inpProps = otpFlow.input.getInputProps(i);
        const inp = el('input', {
          id: inpProps.id,
          type: inpProps.type,
          maxlength: '1',
          value: inpProps.value,
          'aria-label': inpProps['aria-label'],
          style: `width:2.4rem;height:2.4rem;text-align:center;transform:translate(${quad.dx}px,${quad.dy}px) scale(${quad.scale})`,
        });
        inp.addEventListener('input', (e) => {
          inpProps.onInput(e as unknown as { target: { value: string } });
          drawOtp();
        });
        stage.append(inp);
      }
    }
    const demoToolbar = el('div', { class: 'ref-row' });
    const btnAuto = el('button', { type: 'button' }, '✨ Autofill Demo');
    btnAuto.addEventListener('click', () => {
      otpFlow.autofillDemo();
      drawOtp();
    });
    const btnWrong = el('button', { type: 'button' }, 'Try wrong');
    btnWrong.addEventListener('click', () => {
      otpFlow.tryWrongDemo();
      drawOtp();
    });
    const btnReplay = el('button', { type: 'button' }, '↻ Replay demo');
    btnReplay.addEventListener('click', () => {
      otpFlow.replay();
      drawOtp();
    });
    demoToolbar.append(btnAuto, btnWrong, btnReplay);
    const live = el('p', { role: 'status', 'aria-live': 'polite' }, `${otpFlow.phase.toUpperCase()}: ${otpFlow.liveAnnouncement}`);
    otpCard.append(stage, demoToolbar, live);
  }
  drawOtp();

  // 2. Navigation Tabs V10/V20 + Editorial Glassy Menu + Orbital Radial Menu (Videos 2, 9, 14)
  const navCard = el('section', { class: 'ref-card', 'aria-label': 'Spatial Navigation & Orbital Menu' });
  const editorialNav = createSlidingNavController({
    variant: 'editorial-numbered-menu',
    items: [
      { id: 'home', label: 'Home', tagline: 'Where everything starts.' },
      { id: 'explore', label: 'Explore', tagline: 'Discover spatial experiences.' },
      { id: 'about', label: 'About', tagline: 'Crafted with accessible primitives.' },
      { id: 'contact', label: 'Contact', tagline: 'Start a conversation.' },
    ],
    onActiveChange: () => drawNav(),
  });
  const radialMenu = createRadialMenuController({
    radiusPx: 74,
    items: [
      { id: 'camera', label: 'Camera' },
      { id: 'pin', label: 'Location' },
      { id: 'photo', label: 'Gallery' },
      { id: 'video', label: 'Video' },
      { id: 'music', label: 'Music' },
    ],
    onOpenChange: () => drawNav(),
    onSelect: () => drawNav(),
  });
  cleanups.push(() => editorialNav.destroy(), () => radialMenu.destroy());

  function drawNav(): void {
    navCard.replaceChildren(el('h3', {}, '2. Navigation V10/V20 · Glassy Menu 01/04 · Radial Orbit'));
    const navProps = editorialNav.getNavProps('Editorial menu');
    const tabBar = el('div', { class: 'ref-row', id: navProps.id, role: navProps.role, 'aria-label': navProps['aria-label'] });
    for (const item of editorialNav.items) {
      const p = editorialNav.getItemProps(item.id);
      const active = p['data-active'] === 'true';
      const b = el(
        'button',
        { id: p.id, role: p.role, type: 'button', 'aria-selected': String(p['aria-selected']) },
        active ? `- ${item.label} •` : item.label,
      );
      b.addEventListener('click', p.onClick);
      b.addEventListener('pointerenter', () => {
        p.onPointerEnter();
        drawNav();
      });
      tabBar.append(b);
    }
    const ctx = editorialNav.editorialContext;
    const footer = el('p', {}, `${ctx.counter} — ${ctx.tagline}`);

    const orbitStage = el('div', { class: 'ref-orbit-stage' });
    const trigProps = radialMenu.getTriggerProps('Orbital Actions');
    const centerBtn = el(
      'button',
      {
        id: trigProps.id,
        type: 'button',
        'aria-haspopup': trigProps['aria-haspopup'],
        'aria-expanded': String(trigProps['aria-expanded']),
        'aria-controls': trigProps['aria-controls'],
        'aria-label': trigProps['aria-label'],
      },
      radialMenu.open ? '×' : (radialMenu.selectedItem?.label ?? 'Tap Orbit'),
    );
    centerBtn.addEventListener('click', trigProps.onClick);
    orbitStage.append(centerBtn);

    const mProps = radialMenu.getMenuProps();
    const menuEl = el('div', { id: mProps.id, role: mProps.role, 'aria-label': mProps['aria-label'] });
    if (!radialMenu.open) menuEl.hidden = true;
    radialMenu.items.forEach((item, idx) => {
      const ip = radialMenu.getItemProps(idx);
      const orb = el(
        'button',
        {
          class: 'ref-orbit-item',
          id: ip.id,
          role: ip.role,
          type: 'button',
          'aria-checked': String(ip['aria-checked']),
          'aria-label': ip['aria-label'],
          style: `transform: translate(${ip['data-orbit-x']}px, ${ip['data-orbit-y']}px)`,
        },
        item.label,
      );
      orb.addEventListener('click', ip.onClick);
      menuEl.append(orb);
    });
    orbitStage.append(menuEl);
    navCard.append(tabBar, footer, orbitStage);
  }
  drawNav();

  // 3. Lamp Login V5 — Lumen Studio (Video 3)
  const lampCard = el('section', { class: 'ref-card', 'aria-label': 'Lamp Login V5' });
  const lamp = createPullCordController({ onStopChange: () => drawLamp() });
  cleanups.push(() => lamp.destroy());

  function drawLamp(): void {
    lampCard.replaceChildren(el('h3', {}, '3. Lamp Login V5 (Lumen Studio Pull-Cord)'));
    const stage = el('div', { class: 'ref-lamp-stage', 'data-illumination': lamp.currentStop.id });
    const hp = lamp.getCordHandleProps('Pull cord to dim');
    const cordBtn = el(
      'button',
      { id: hp.id, type: 'button', 'aria-label': hp['aria-label'], 'aria-pressed': String(hp['aria-pressed']) },
      `🪢 PULL CORD (${lamp.currentStop.label})`,
    );
    cordBtn.addEventListener('click', hp.onClick);
    stage.append(cordBtn);

    const formWrap = el(
      'div',
      {
        'data-lit': lamp.isLit ? 'true' : 'false',
        'data-light-side': 'left',
        style: `margin-top:0.75rem;padding:0.75rem;opacity:${lamp.isLit ? '1' : '0.18'};transition:opacity 240ms ease`,
      },
    );
    formWrap.append(
      el('p', {}, '● LUMEN STUDIO — Welcome back. The light’s on for you.'),
      el('label', { for: 'lumen-email' }, 'EMAIL '),
      el('input', { id: 'lumen-email', type: 'email', placeholder: 'you@lumen.studio', ...(lamp.isLit ? {} : { disabled: '' }) }),
      el('button', { type: 'button', ...(lamp.isLit ? {} : { disabled: '' }) }, 'Sign in →'),
    );
    stage.append(formWrap);
    lampCard.append(stage);
  }
  drawLamp();

  // 4. Curved & Dual-Rail Spatial Sidebars (Videos 5, 7, 8, 12)
  const sidebarCard = el('section', { class: 'ref-card', 'aria-label': 'Curved & Dual-Rail Sidebars' });
  const sidebar = createSidebarRailController({
    geometry: 'curved-concave',
    defaultExpanded: true,
    exclusiveGroups: true,
    defaultOpenGroups: ['bookings'],
    storage: { usedGb: 7.2, totalGb: 10 },
    utilityRail: [{ id: 'new', label: 'New' }, { id: 'alerts', label: 'Alerts' }],
    spaces: [
      { id: 'sp-ds', label: 'Design system', colorToken: '#ec4899', count: 12 },
      { id: 'sp-sl', label: 'Solar rollout', colorToken: '#eab308', count: 5 },
    ],
    items: [
      { id: 'overview', label: 'Overview' },
      {
        id: 'bookings',
        label: 'Bookings',
        badge: 3,
        children: [
          { id: 'upcoming', label: 'Upcoming' },
          { id: 'calendar', label: 'Calendar' },
          { id: 'services', label: 'Services' },
        ],
      },
      {
        id: 'projects',
        label: 'Projects',
        children: [
          { id: 'active', label: 'Active' },
          { id: 'templates', label: 'Templates' },
        ],
      },
    ],
    onExpandedChange: () => drawSidebar(),
    onActiveItemChange: () => drawSidebar(),
    onOpenGroupsChange: () => drawSidebar(),
  });
  cleanups.push(() => sidebar.destroy());

  function drawSidebar(): void {
    sidebarCard.replaceChildren(el('h3', {}, '4. Sidebars V10/V15 & Curved Concave V1/V2'));
    const ap = sidebar.getAsideProps('Lumen & Aurora Workspace');
    const navEl = el('nav', {
      id: ap.id,
      'aria-label': ap['aria-label'],
      'data-state': ap['data-state'],
      'data-geometry': ap['data-geometry'],
      style: `border:1px solid var(--forma-color-border,#94a3b8);padding:0.75rem;border-radius:1.25rem;clip-path:${createConcaveSidebarClipPath(sidebar.widthPx, 320, sidebar.expanded ? 10 : 4)}`,
    });
    const tp = sidebar.getToggleProps();
    const toggleBtn = el(
      'button',
      { id: tp.id, type: 'button', 'aria-expanded': String(tp['aria-expanded']), 'aria-label': tp['aria-label'] },
      sidebar.expanded ? '|< Collapse (⌘B)' : '>|',
    );
    toggleBtn.addEventListener('click', tp.onClick);
    navEl.append(toggleBtn);

    for (const item of [
      { id: 'overview', label: 'Overview', children: undefined },
      { id: 'bookings', label: 'Bookings (3)', children: ['upcoming', 'calendar', 'services'] },
      { id: 'projects', label: 'Projects', children: ['active', 'templates'] },
    ]) {
      const ip = sidebar.getItemProps(item.id);
      const row = el('div', { style: 'margin-top:0.35rem' });
      const b = el(
        'button',
        {
          id: ip.id,
          type: 'button',
          ...(ip['aria-expanded'] !== undefined ? { 'aria-expanded': String(ip['aria-expanded']) } : {}),
        },
        sidebar.expanded ? item.label : item.label.slice(0, 2),
      );
      b.addEventListener('click', ip.onClick);
      row.append(b);
      if (item.children && sidebar.expanded && sidebar.isGroupOpen(item.id)) {
        const sub = el('div', { class: 'ref-row', style: 'padding-inline-start:0.75rem' });
        for (const cid of item.children) {
          const cp = sidebar.getChildItemProps(cid);
          const cb = el('button', { id: cp.id, type: 'button' }, sidebar.activeItemId === cid ? `● ${cid}` : cid);
          cb.addEventListener('click', cp.onClick);
          sub.append(cb);
        }
        row.append(sub);
      }
      navEl.append(row);
    }
    const st = sidebar.storageSummary;
    if (st) {
      navEl.append(el('p', {}, sidebar.expanded ? `Storage: ${st.usedGb} of ${st.totalGb} GB (${st.percent}%)` : `${st.percent}%`));
    }
    sidebarCard.append(navEl);
  }
  drawSidebar();

  // 5. Future of E-Commerce 3D Showroom + Carousel V20 Dust/Fold (Videos 13, 16)
  const showroomCard = el('section', { class: 'ref-card', 'aria-label': '3D Showroom & Dust/Fold Carousel' });
  const showroom = createSpatialShowroomController({
    waypoints: [
      { id: 'all', label: 'All', camera: { x: 0, y: 2, z: 8, lookAtX: 0, lookAtY: 1, lookAtZ: 0 } },
      { id: 'clothing', label: 'Clothing', camera: { x: -4, y: 1.6, z: 3, lookAtX: -4, lookAtY: 1.5, lookAtZ: 0 } },
      { id: 'shoes', label: 'Shoes', camera: { x: 4, y: 1.6, z: 3, lookAtX: 4, lookAtY: 1.5, lookAtZ: 0 } },
      { id: 'bags', label: 'Bags', camera: { x: 6, y: 1.6, z: 4, lookAtX: 6, lookAtY: 1.5, lookAtZ: 0 } },
      { id: 'caps', label: 'Caps', camera: { x: 0, y: 1.8, z: 4, lookAtX: 0, lookAtY: 1.8, lookAtZ: -3 } },
    ],
    products: [
      { id: 'sierra-hoodie', categoryId: 'clothing', name: 'Sierra Hoodie Coat', price: 280, colors: ['Orange', 'Forest', 'Navy'], sizes: ['XS', 'S', 'M', 'L', 'XL'] },
      { id: 'surf-card', categoryId: 'all', name: 'Surf report · 2.8m', price: 190, colors: ['Teal'], sizes: ['M', 'L'] },
      { id: 'roast-card', categoryId: 'shoes', name: 'Coffee roast · 212°C', price: 220, colors: ['Amber'], sizes: ['S', 'M'] },
    ],
    onCategoryChange: () => drawShowroom(),
    onProductSelect: () => drawShowroom(),
    onCarouselModeChange: () => drawShowroom(),
    onAddToBag: () => drawShowroom(),
  });
  cleanups.push(() => showroom.destroy());

  function drawShowroom(): void {
    showroomCard.replaceChildren(el('h3', {}, '5. CODE X 3D Showroom & Carousel V20 (Dust ↔ Fold)'));
    const modeProps = showroom.getModeToggleProps();
    const modeBtn = el('button', { id: modeProps.id, type: 'button' }, `Mode: ${showroom.carouselMode.toUpperCase()}`);
    modeBtn.addEventListener('click', modeProps.onClick);

    const catBar = el('div', { class: 'ref-row' });
    catBar.append(modeBtn);
    for (const wp of ['all', 'clothing', 'shoes', 'bags', 'caps']) {
      const b = el('button', { type: 'button', 'aria-pressed': String(showroom.activeCategoryId === wp) }, wp);
      b.addEventListener('click', () => showroom.navigateCategory(wp));
      catBar.append(b);
    }
    showroomCard.append(catBar);

    const slidesRow = el('div', { class: 'ref-row' });
    const items = showroom.visibleProducts;
    items.forEach((prod, idx) => {
      const metrics = showroom.getSlideMetrics(idx, items.length);
      const particles = sampleCardDustParticles(120, 80, 16, metrics.dissolveFactor);
      const foldCss = showroom.carouselMode === 'fold' ? computeCylindricalFoldTransform(metrics.offset) : 'none';
      const cardBtn = el(
        'button',
        {
          type: 'button',
          style: `transform:${foldCss};opacity:${metrics.dissolveFactor > 0 ? '0.62' : '1'}`,
        },
        metrics.dissolveFactor > 0
          ? `✦ Dust (${particles.length} pts): ${prod.name}`
          : `${prod.name} ($${prod.price})`,
      );
      cardBtn.addEventListener('click', () => {
        showroom.setSlideIndex(idx, items.length);
        showroom.inspectProduct(prod.id);
      });
      slidesRow.append(cardBtn);
    });
    showroomCard.append(slidesRow);

    if (showroom.selectedProduct) {
      const p = showroom.selectedProduct;
      const buyBtn = el('button', { type: 'button' }, `Add to bag — $${p.price} (Bag: ${showroom.bagCount})`);
      buyBtn.addEventListener('click', () => showroom.addToBag());
      showroomCard.append(el('p', {}, `Walk in. Look around. Inspecting: ${p.name} · Size ${showroom.selectedSize}`), buyBtn);
    }
  }
  drawShowroom();

  // 6. Upload Animation V2 + Multi-Theme Dashboards & Dayo AI Orb (Videos 6, 11, 15, 17, 18, 19, 20)
  const opsCard = el('section', { class: 'ref-card', 'aria-label': 'Upload Morph V2 & Dayo AI Dashboard' });
  const upload = createStatefulUploadController({
    accept: ['.pdf', 'application/pdf'],
    onStageChange: () => drawOps(),
    onProgressChange: () => drawOps(),
  });
  const folioKanban = createKanbanController({
    columns: [
      { id: 'lead', title: 'Lead', cards: [{ id: 'd1', title: 'Meridian Press · $42k' }] },
      { id: 'qualified', title: 'Qualified', cards: [{ id: 'd2', title: 'Kestrel Robotics · $68k' }] },
    ],
  });
  const dayoOrb = createAiOrbCompanionController({
    assistantName: 'Dayo',
    greeting: "Hi CodeXr, I'm Dayo",
    suggestions: [
      { id: 's1', title: 'Portfolio yield', prompt: 'Summarize occupancy across 1,520 homes' },
      { id: 's2', title: 'Rainy season goal', prompt: 'Can I save $500 this month?' },
    ],
    onModeChange: () => drawOps(),
  });
  cleanups.push(() => upload.destroy(), () => folioKanban.destroy(), () => dayoOrb.destroy());

  function simulateUploadSequence(): void {
    upload.dropFile({ name: 'Q3-report.pdf', size: 420_000, type: 'application/pdf' });
    upload.setProgress(70);
    drawOps();
    setTimeout(() => {
      upload.setProgress(100);
      upload.completeUpload();
      drawOps();
    }, 260);
  }

  function drawOps(): void {
    opsCard.replaceChildren(el('h3', {}, '6. Upload Morph V2 · Folio Kanban · Dayo AI Orb'));
    const pillProps = upload.getPillProps();
    const pill = el(
      'div',
      {
        id: pillProps.id,
        role: pillProps.role,
        'aria-label': pillProps['aria-label'],
        'data-upload-stage': pillProps['data-upload-stage'],
        class: 'forma-surface-tactile-keycap',
        style: 'padding:0.65rem 1rem;border-radius:999px;margin-bottom:0.5rem',
      },
      upload.stage === 'uploaded'
        ? '✓ Uploaded (Q3-report.pdf) ✦'
        : upload.stage === 'uploading'
          ? `📄 Q3-report.pdf — ${upload.progress}%`
          : '↑ Drop file to upload',
    );
    const upRow = el('div', { class: 'ref-row' });
    const simBtn = el('button', { type: 'button' }, 'Simular Drop Q3-report.pdf → 70% → Uploaded');
    simBtn.addEventListener('click', simulateUploadSequence);
    const rstBtn = el('button', { type: 'button' }, 'Reset');
    rstBtn.addEventListener('click', () => upload.reset());
    upRow.append(simBtn, rstBtn);

    const aiRow = el('div', { class: 'ref-row' });
    const routeBtn = el('button', { type: 'button' }, 'Trocar Rota (Orbe Centro → Dock)');
    routeBtn.addEventListener('click', () => {
      dayoOrb.beginRouteTransition('Wallet & transfers');
      drawOps();
      setTimeout(() => {
        dayoOrb.finishRouteTransition();
        drawOps();
      }, 240);
    });
    const fabProps = dayoOrb.getFabProps();
    const fabBtn = el('button', { id: fabProps.id, type: 'button', 'aria-expanded': String(fabProps['aria-expanded']) }, '🟣 Ask Dayo');
    fabBtn.addEventListener('click', fabProps.onClick);
    aiRow.append(routeBtn, fabBtn);

    const orbStatus = el('p', {}, `Dayo AI Mode: ${dayoOrb.mode} | Folio Pipeline: ${folioKanban.columns.length} cols`);
    opsCard.append(pill, upRow, aiRow, orbStatus);

    if (dayoOrb.mode === 'drawer-open') {
      const dp = dayoOrb.getDrawerProps();
      const drawer = el('div', { id: dp.id, role: dp.role, 'aria-label': dp['aria-label'], class: 'forma-surface-lined-notepad', style: 'padding:0.75rem;border-radius:0.75rem' });
      drawer.append(el('strong', {}, dayoOrb.greeting));
      for (const s of dayoOrb.suggestions) {
        const chip = el('button', { type: 'button' }, s.title);
        chip.addEventListener('click', () => {
          dayoOrb.stream.start();
          dayoOrb.stream.append(`Insight ready for "${s.title}".`);
          dayoOrb.stream.complete();
          drawOps();
        });
        drawer.append(chip);
      }
      if (dayoOrb.stream.snapshot.content) {
        drawer.append(el('p', {}, dayoOrb.stream.snapshot.content));
      }
      opsCard.append(drawer);
    }
  }
  drawOps();

  grid.append(otpCard, navCard, lampCard, sidebarCard, showroomCard, opsCard);

  return () => {
    for (const fn of cleanups.splice(0).reverse()) fn();
    container.replaceChildren();
  };
}
