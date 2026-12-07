/**
 * Native Node 24 TypeScript runtime verification suite for all 20 Reference Video Integrations:
 * - 7 new @forma-ui/core controllers (RadialMenu, SidebarRail, PullCord, OtpVerificationFlow + 5x7 DotMatrix, StatefulUpload, SpatialShowroom, SlidingNav)
 * - @forma-ui/ai-ui AiOrbCompanionController ("Dayo AI")
 * - @forma-ui/motion reference choreography (polar orbit, Verlet cord spring, 2x2 X-beam merge, Dust particles, Fold cylinder, Rolling text)
 * - @forma-ui/tokens materialTokens + @forma-ui/themes 6 reference presets & concave sidebar clip-path
 * - @forma-ui/tailwind, @forma-ui/unocss & @forma-ui/qwik reference bindings
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === '@forma-ui/core') return { url: pathToFileURL(resolve(rootDir, 'packages/core/src/index.ts')).href, shortCircuit: true };
    if (specifier.startsWith('@forma-ui/core/')) return { url: pathToFileURL(resolve(rootDir, 'packages/core/src', `${specifier.slice(15)}.ts`)).href, shortCircuit: true };
    if (specifier === '@forma-ui/tokens') return { url: pathToFileURL(resolve(rootDir, 'packages/tokens/src/index.ts')).href, shortCircuit: true };
    if (specifier.startsWith('.') && context.parentURL?.startsWith('file:')) {
      const base = dirname(fileURLToPath(context.parentURL));
      const directTs = resolve(base, `${specifier}.ts`);
      if (existsSync(directTs)) return { url: pathToFileURL(directTs).href, shortCircuit: true };
      const indexTs = resolve(base, specifier, 'index.ts');
      if (existsSync(indexTs)) return { url: pathToFileURL(indexTs).href, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});

const load = (rel) => import(pathToFileURL(resolve(rootDir, rel)).href);
const core = await load('packages/core/src/index.ts');
const aiUi = await load('packages/ai-ui/src/index.ts');
const motion = await load('packages/motion/src/index.ts');
const themes = await load('packages/themes/src/index.ts');
const tokens = await load('packages/tokens/src/index.ts');
const tailwind = await load('packages/tailwind/src/index.ts');
const unocss = await load('packages/unocss/src/index.ts');
const qwik = await load('packages/qwik/src/index.ts');

let passed = 0;
async function check(name, fn) {
  await fn();
  passed += 1;
  console.log(`✓ ${name}`);
}

await check('OTP Suite (Videos 1, 4, 10: HUD V20, visionOS 2x2 Merge V15, 5x7 LED Dot-Matrix V11)', async () => {
  const flow = core.createOtpVerificationFlowController({
    length: 6,
    variant: 'dot-matrix-v11',
    startCollapsed: true,
    demoCode: '343434',
    wrongDemoCode: '000000',
  });
  assert.equal(flow.phase, 'collapsed');
  flow.expand();
  assert.equal(flow.phase, 'input');
  assert.equal(flow.getSlotDotMatrix(0).length, 7);

  flow.tryWrongDemo();
  await Promise.resolve();
  assert.equal(flow.phase, 'error');

  flow.autofillDemo();
  await Promise.resolve();
  assert.equal(flow.phase, 'verified');
  assert.deepEqual(flow.getSlotDotMatrix(0), core.DOT_MATRIX_5X7['✓']);

  const mergeQuad = motion.computeOtpQuadMergeTransforms(0, 'quad-2x2', 56);
  assert.equal(mergeQuad.beamOpacity, 1);
  assert.notEqual(mergeQuad.dx, 0);
  flow.destroy();
});

await check('Navigation, Editorial Glassy Menu & Radial Orbit V10/V20 (Videos 2, 9, 14)', () => {
  const noop = () => {};
  const radial = core.createRadialMenuController({
    radiusPx: 90,
    items: [
      { id: 'camera', label: 'Camera' },
      { id: 'music', label: 'Music' },
      { id: 'video', label: 'Video' },
    ],
  });
  radial.toggle();
  assert.equal(radial.open, true);
  assert.equal(radial.getOrbitLayout()[0].y, -90);
  radial.getMenuProps().onKeyDown({ key: 'ArrowRight', preventDefault: noop });
  radial.getMenuProps().onKeyDown({ key: 'Enter', preventDefault: noop });
  assert.equal(radial.selectedId, 'music');
  assert.equal(radial.open, false);
  radial.destroy();

  const editorial = core.createSlidingNavController({
    variant: 'editorial-numbered-menu',
    items: [
      { id: 'home', label: 'Home', tagline: 'Where everything starts.' },
      { id: 'explore', label: 'Explore', tagline: 'Spatial experiences.' },
      { id: 'about', label: 'About', tagline: 'Accessible primitives.' },
      { id: 'contact', label: 'Contact', tagline: 'Say hello.' },
    ],
  });
  assert.equal(editorial.editorialContext.counter, '01 / 04');
  assert.equal(editorial.editorialContext.tagline, 'Where everything starts.');
  const closeProps = editorial.getKineticCloseProps();
  closeProps.onPointerEnter();
  assert.equal(editorial.isCloseButtonRolling, true);
  assert.equal(motion.createRollingTextKeyframes().length, 2);
  editorial.destroy();
});

await check('Lamp Login V5 Pull-Cord & Verlet Spring Physics (Video 3)', () => {
  const lamp = core.createPullCordController({ pullThresholdPx: 24 });
  assert.equal(lamp.currentStop.id, 'off');
  assert.equal(lamp.isLit, false);
  lamp.beginDrag(50);
  lamp.updateDrag(85);
  assert.equal(lamp.endDrag(), true);
  assert.equal(lamp.currentStop.id, 'warm-amber');
  assert.equal(lamp.isLit, true);
  lamp.pull();
  assert.equal(lamp.currentStop.id, 'rose-coral');
  lamp.pull();
  assert.equal(lamp.currentStop.id, 'off');

  const stepped = motion.stepVerletCordSpring({ stretchPx: 30, velocityY: 0, swingDeg: 12, angularVelocity: 0 }, 1 / 60);
  assert.ok(stepped.stretchPx < 30);
  lamp.destroy();
});

await check('Curved Concave & Dual-Rail Spatial Sidebars V10/V15 (Videos 5, 7, 8, 12)', () => {
  const sidebar = core.createSidebarRailController({
    geometry: 'curved-concave',
    exclusiveGroups: true,
    defaultOpenGroups: ['clients'],
    storage: { usedGb: 7.2, totalGb: 10 },
    utilityRail: [{ id: 'plus', label: 'New' }],
    items: [
      { id: 'overview', label: 'Overview' },
      { id: 'clients', label: 'Clients', badge: 3, children: [{ id: 'leads', label: 'Leads' }] },
      { id: 'projects', label: 'Projects', children: [{ id: 'active', label: 'Active' }] },
    ],
  });
  assert.equal(sidebar.getCollapsedTooltipText('clients'), 'Clients · 3 new');
  assert.equal(sidebar.getCollapsedTooltipText('__toggle__'), 'Expand · Click, drag or ⌘B');
  assert.equal(sidebar.storageSummary?.percent, 72);
  sidebar.handleGlobalKeyDown({ key: 'b', metaKey: true, ctrlKey: false, preventDefault: () => {} });
  assert.equal(sidebar.expanded, true);
  sidebar.toggleGroup('projects');
  assert.equal(sidebar.isGroupOpen('projects'), true);
  assert.equal(sidebar.isGroupOpen('clients'), false);
  assert.ok(themes.createConcaveSidebarClipPath(280, 560, 14).startsWith("path('M 0 0"));
  sidebar.destroy();
});

await check('CODE X 3D Showroom, Dust/Fold Carousel V20 & Upload Morph V2 (Videos 13, 16, 20)', () => {
  const showroom = core.createSpatialShowroomController({
    waypoints: [
      { id: 'all', label: 'All', camera: { x: 0, y: 2, z: 8, lookAtX: 0, lookAtY: 1, lookAtZ: 0 } },
      { id: 'clothing', label: 'Clothing', camera: { x: -4, y: 1.6, z: 3, lookAtX: -4, lookAtY: 1.5, lookAtZ: 0 } },
    ],
    products: [
      { id: 'sierra', categoryId: 'clothing', name: 'Sierra Hoodie Coat', price: 280, colors: ['Orange'], sizes: ['S', 'M', 'L'] },
      { id: 'surf', categoryId: 'all', name: 'Surf 2.8m', price: 120, colors: ['Teal'], sizes: ['M'] },
    ],
  });
  assert.equal(showroom.getSlideMetrics(1, 2).dissolveFactor, 1);
  const dust = motion.sampleCardDustParticles(200, 280, 48, 1);
  assert.equal(dust.length, 48);
  showroom.toggleCarouselMode();
  assert.equal(showroom.carouselMode, 'fold');
  assert.ok(motion.computeCylindricalFoldTransform(1).includes('rotateY'));
  showroom.navigateCategory('clothing');
  showroom.inspectProduct('sierra');
  assert.equal(showroom.addToBag(), true);
  showroom.destroy();

  const upload = core.createStatefulUploadController({ accept: ['.pdf'] });
  upload.setDragOver(true);
  assert.equal(upload.stage, 'drag-over');
  upload.dropFile({ name: 'Q3-report.pdf', size: 12000, type: 'application/pdf' });
  assert.equal(upload.stage, 'dropped');
  upload.setProgress(70);
  assert.equal(upload.stage, 'uploading');
  assert.equal(upload.thumbOffset, 0.7);
  upload.setProgress(100);
  assert.equal(upload.stage, 'ready');
  upload.completeUpload();
  assert.equal(upload.stage, 'uploaded');
  assert.equal(upload.celebrating, true);
  upload.destroy();
});

await check('Dayo AI Orb Companion, 6 Reference Themes, Material Tokens & Qwik/Tailwind/UnoCSS Bridges (Videos 6, 11, 15, 17, 18, 19)', () => {
  const orb = aiUi.createAiOrbCompanionController({
    assistantName: 'Dayo',
    suggestions: [{ id: 'p1', title: 'Yield', prompt: 'Check 1,520 homes' }],
  });
  orb.beginRouteTransition('Wallet & transfers');
  assert.equal(orb.mode, 'center-loading');
  assert.equal(orb.getOrbProps()['aria-busy'], true);
  orb.finishRouteTransition();
  assert.equal(orb.mode, 'docked-fab');
  assert.equal(orb.triggerSuggestion('p1')?.id, 'p1');
  assert.equal(orb.mode, 'drawer-open');
  orb.getDrawerProps().onKeyDown({ key: 'Escape', preventDefault: () => {} });
  assert.equal(orb.mode, 'docked-fab');
  orb.destroy();

  for (const preset of [
    'visionos-glass',
    'scifi-hud-dark',
    'warm-skeuo-cafe',
    'lumen-amber-lamp',
    'studio-burgundy',
    'clean-proptech-light',
  ]) {
    assert.ok(themes.themeCss(preset).includes(`data-forma-theme="${preset}"`));
  }
  assert.ok(themes.referenceMaterialsCss().includes('.forma-surface-liquid-glass'));
  assert.equal(tokens.materialTokens.ledMatrix.columns, 5);
  assert.ok(tailwind.createFormaTailwindV4Css().includes('forma-lit'));
  assert.ok(unocss.stateVariantMatchers.some(([k]) => k === 'forma-curved:'));

  const qUpload = qwik.createQwikStatefulUpload();
  qUpload.resume().dropFile({ name: 'Q3-report.pdf', size: 100, type: 'application/pdf' });
  assert.equal(qUpload.state.stage, 'dropped');
  qUpload.dispose();
});

console.log(`\nALL ${passed} Reference Experience integration verification suites passed!`);
