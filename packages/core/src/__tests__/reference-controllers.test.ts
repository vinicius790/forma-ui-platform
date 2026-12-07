import { describe, expect, it } from 'vitest';
import {
  DOT_MATRIX_5X7,
  createOtpVerificationFlowController,
  createPullCordController,
  createRadialMenuController,
  createSidebarRailController,
  createSlidingNavController,
  createSpatialShowroomController,
  createStatefulUploadController,
} from '../index';

describe('reference video headless controllers', () => {
  it('RadialMenuController computes polar orbit, handles keyboard roving and morphs trigger', () => {
    const noop = () => {};
    const radial = createRadialMenuController({
      radiusPx: 100,
      items: [
        { id: 'camera', label: 'Camera' },
        { id: 'music', label: 'Music' },
        { id: 'disabled', label: 'Disabled', disabled: true },
        { id: 'video', label: 'Video' },
      ],
    });
    expect(radial.open).toBe(false);
    expect(radial.getOrbitLayout()[0]?.x).toBe(0);

    radial.toggle();
    expect(radial.open).toBe(true);
    expect(radial.getOrbitLayout()[0]?.y).toBe(-100);

    radial.getMenuProps().onKeyDown({ key: 'ArrowRight', preventDefault: noop });
    radial.getMenuProps().onKeyDown({ key: 'Enter', preventDefault: noop });
    expect(radial.selectedId).toBe('music');
    expect(radial.open).toBe(false);
    expect(radial.getTriggerProps()['data-selected-action']).toBe('music');
    radial.destroy();
  });

  it('SidebarRailController supports Mod+B toggle, exclusive groups, storage summary and resize clamping', () => {
    const noop = () => {};
    const sidebar = createSidebarRailController({
      geometry: 'curved-concave',
      exclusiveGroups: true,
      defaultOpenGroups: ['clients'],
      storage: { usedGb: 7.2, totalGb: 10 },
      items: [
        { id: 'overview', label: 'Overview' },
        { id: 'clients', label: 'Clients', children: [{ id: 'leads', label: 'Leads' }] },
        { id: 'projects', label: 'Projects', children: [{ id: 'active', label: 'Active' }] },
      ],
    });
    expect(sidebar.expanded).toBe(false);
    expect(sidebar.storageSummary?.percent).toBe(72);

    sidebar.handleGlobalKeyDown({ key: 'b', metaKey: true, ctrlKey: false, preventDefault: noop });
    expect(sidebar.expanded).toBe(true);

    sidebar.toggleGroup('projects');
    expect(sidebar.isGroupOpen('projects')).toBe(true);
    expect(sidebar.isGroupOpen('clients')).toBe(false);

    sidebar.resizeTo(999);
    expect(sidebar.widthPx).toBe(360);
    sidebar.resizeTo(80);
    expect(sidebar.expanded).toBe(false);
    sidebar.destroy();
  });

  it('PullCordController cycles Off -> Warm Amber -> Rose Coral -> Off via drag and keyboard', () => {
    const cord = createPullCordController({ pullThresholdPx: 25 });
    expect(cord.currentStop.id).toBe('off');
    expect(cord.isLit).toBe(false);

    cord.beginDrag(100);
    cord.updateDrag(140);
    expect(cord.endDrag()).toBe(true);
    expect(cord.currentStop.id).toBe('warm-amber');
    expect(cord.isLit).toBe(true);

    cord.getCordHandleProps().onKeyDown({ key: 'ArrowDown', preventDefault: () => {} });
    expect(cord.currentStop.id).toBe('rose-coral');
    cord.pull();
    expect(cord.currentStop.id).toBe('off');
    cord.destroy();
  });

  it('OtpVerificationFlowController provides 5x7 dot-matrix glyphs, autofill, wrong code and replay', async () => {
    const flow = createOtpVerificationFlowController({
      length: 6,
      variant: 'dot-matrix-v11',
      demoCode: '343434',
      wrongDemoCode: '000000',
    });
    expect(flow.getSlotDotMatrix(0)).toEqual(DOT_MATRIX_5X7['_']);

    flow.tryWrongDemo();
    await Promise.resolve();
    expect(flow.phase).toBe('error');

    flow.autofillDemo();
    await Promise.resolve();
    expect(flow.phase).toBe('verified');
    expect(flow.getSlotDotMatrix(0)).toEqual(DOT_MATRIX_5X7['✓']);

    flow.replay();
    expect(flow.phase).toBe('input');
    flow.destroy();
  });

  it('StatefulUploadController transitions through all 6 morph stages', () => {
    const upload = createStatefulUploadController({ accept: ['.pdf'] });
    expect(upload.stage).toBe('idle');
    upload.setDragOver(true);
    expect(upload.stage).toBe('drag-over');

    upload.dropFile({ name: 'Q3-report.pdf', size: 1024, type: 'application/pdf' });
    expect(upload.stage).toBe('dropped');

    upload.setProgress(70);
    expect(upload.stage).toBe('uploading');
    expect(upload.thumbOffset).toBe(0.7);

    upload.setProgress(100);
    expect(upload.stage).toBe('ready');

    upload.completeUpload();
    expect(upload.stage).toBe('uploaded');
    expect(upload.celebrating).toBe(true);
    upload.destroy();
  });

  it('SpatialShowroomController & SlidingNavController handle waypoints, dust/fold modes, RTL and editorial counters', () => {
    const showroom = createSpatialShowroomController({
      waypoints: [
        { id: 'all', label: 'All', camera: { x: 0, y: 1, z: 5, lookAtX: 0, lookAtY: 1, lookAtZ: 0 } },
        { id: 'clothing', label: 'Clothing', camera: { x: -2, y: 1, z: 3, lookAtX: -2, lookAtY: 1, lookAtZ: 0 } },
      ],
      products: [
        { id: 'hoodie', categoryId: 'clothing', name: 'Sierra Hoodie Coat', price: 280, colors: ['Orange'], sizes: ['M', 'L'] },
        { id: 'cap', categoryId: 'all', name: 'Studio Cap', price: 65, colors: ['Black'], sizes: ['One Size'] },
      ],
    });
    expect(showroom.getSlideMetrics(1, 2).dissolveFactor).toBe(1);
    showroom.toggleCarouselMode();
    expect(showroom.carouselMode).toBe('fold');
    expect(showroom.getSlideMetrics(1, 2).foldAngleDeg).not.toBe(0);
    showroom.navigateCategory('clothing');
    showroom.inspectProduct('hoodie');
    expect(showroom.addToBag()).toBe(true);
    expect(showroom.bagCount).toBe(1);
    showroom.destroy();

    const nav = createSlidingNavController({
      variant: 'editorial-numbered-menu',
      dir: 'rtl',
      items: [
        { id: 'home', label: 'Home', tagline: 'Where everything starts.' },
        { id: 'about', label: 'About', tagline: 'Our story.' },
      ],
    });
    expect(nav.editorialContext.counter).toBe('01 / 02');
    nav.getNavProps().onKeyDown({ key: 'ArrowLeft', preventDefault: () => {} });
    expect(nav.activeId).toBe('about');
    expect(nav.editorialContext.counter).toBe('02 / 02');
    nav.destroy();
  });
});
