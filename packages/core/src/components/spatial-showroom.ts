import { createId } from '../primitives/id';
import { prefersReducedMotion } from '../primitives/media-query';

export type CarouselPhysicsMode = 'dust' | 'fold' | 'flat';

export interface ShowroomWaypoint {
  id: string;
  label: string;
  camera: { x: number; y: number; z: number; lookAtX: number; lookAtY: number; lookAtZ: number; fov?: number };
}

export interface ShowroomProduct {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  colors: readonly string[];
  sizes: readonly string[];
}

export interface SpatialShowroomOptions {
  id?: string;
  waypoints: readonly ShowroomWaypoint[];
  products: readonly ShowroomProduct[];
  defaultCategoryId?: string;
  carouselMode?: CarouselPhysicsMode;
  onCategoryChange?: (waypoint: ShowroomWaypoint) => void;
  onProductSelect?: (product: ShowroomProduct | null) => void;
  onAddToBag?: (selection: { product: ShowroomProduct; color: string; size: string }) => void;
  onCarouselModeChange?: (mode: CarouselPhysicsMode) => void;
}

export interface SlidePhysicsMetrics {
  index: number;
  offset: number;
  active: boolean;
  /** `0` for active center card, `1` for adjacent dissolved point-cloud cards in `dust` mode. */
  dissolveFactor: number;
  /** Cylindrical bend angle in degrees for `fold` mode (`0` when reduced-motion or `flat`). */
  foldAngleDeg: number;
  cylinderZPx: number;
}

/**
 * Headless controller unifying:
 * - 3D Spatial E-Commerce Showroom ("Future of E-commerce — CODE X": category camera waypoints
 *   `All | Clothing | Shoes | Bags | Caps` + isolated 3D product inspector `Sierra Hoodie Coat $280`)
 * - Dual-Mode Physical Carousel V20 (`Dust` particle cloud dispersion <-> `Fold` 3D cylindrical bend)
 */
export class SpatialShowroomController {
  private options: SpatialShowroomOptions;
  private activeCategory: string;
  private activeProduct: ShowroomProduct | null = null;
  private chosenColor = '';
  private chosenSize = '';
  private activeSlideIndex = 0;
  private mode: CarouselPhysicsMode;
  private bagCountValue = 0;
  readonly baseId: string;

  constructor(options: SpatialShowroomOptions) {
    this.options = options;
    this.activeCategory = options.defaultCategoryId ?? options.waypoints[0]?.id ?? 'all';
    this.mode = options.carouselMode ?? 'dust';
    this.baseId = options.id ?? createId('forma-spatial-showroom');
  }

  get activeCategoryId(): string {
    return this.activeCategory;
  }

  get currentWaypoint(): ShowroomWaypoint | null {
    return this.options.waypoints.find((w) => w.id === this.activeCategory) ?? this.options.waypoints[0] ?? null;
  }

  get visibleProducts(): ShowroomProduct[] {
    if (this.activeCategory === 'all') return [...this.options.products];
    return this.options.products.filter((p) => p.categoryId === this.activeCategory);
  }

  get selectedProduct(): ShowroomProduct | null {
    return this.activeProduct;
  }

  get selectedColor(): string {
    return this.chosenColor;
  }

  get selectedSize(): string {
    return this.chosenSize;
  }

  get bagCount(): number {
    return this.bagCountValue;
  }

  get carouselMode(): CarouselPhysicsMode {
    if (prefersReducedMotion()) return 'flat';
    return this.mode;
  }

  get slideIndex(): number {
    return this.activeSlideIndex;
  }

  setCarouselMode(next: CarouselPhysicsMode): void {
    if (this.mode === next) return;
    this.mode = next;
    this.options.onCarouselModeChange?.(next);
  }

  toggleCarouselMode(): CarouselPhysicsMode {
    const next: CarouselPhysicsMode = this.mode === 'dust' ? 'fold' : 'dust';
    this.setCarouselMode(next);
    return next;
  }

  navigateCategory(categoryId: string): boolean {
    const wp = this.options.waypoints.find((w) => w.id === categoryId);
    if (!wp) return false;
    this.activeCategory = wp.id;
    this.activeProduct = null;
    this.activeSlideIndex = 0;
    this.options.onCategoryChange?.(wp);
    this.options.onProductSelect?.(null);
    return true;
  }

  inspectProduct(productId: string | null): ShowroomProduct | null {
    if (productId === null) {
      this.activeProduct = null;
      this.options.onProductSelect?.(null);
      return null;
    }
    const found = this.options.products.find((p) => p.id === productId) ?? null;
    if (!found) return null;
    this.activeProduct = found;
    this.chosenColor = found.colors[0] ?? 'default';
    this.chosenSize = found.sizes.includes('M') ? 'M' : (found.sizes[0] ?? 'One Size');
    this.options.onProductSelect?.(found);
    return found;
  }

  setColor(color: string): void {
    if (this.activeProduct?.colors.includes(color)) this.chosenColor = color;
  }

  setSize(size: string): void {
    if (this.activeProduct?.sizes.includes(size)) this.chosenSize = size;
  }

  addToBag(): boolean {
    if (!this.activeProduct) return false;
    this.bagCountValue += 1;
    this.options.onAddToBag?.({
      product: this.activeProduct,
      color: this.chosenColor,
      size: this.chosenSize,
    });
    return true;
  }

  setSlideIndex(index: number, totalSlides = Math.max(1, this.visibleProducts.length)): void {
    const count = Math.max(1, totalSlides);
    this.activeSlideIndex = ((Math.trunc(index) % count) + count) % count;
  }

  getSlideMetrics(slideIndex: number, totalSlides = Math.max(1, this.visibleProducts.length)): SlidePhysicsMetrics {
    const effectiveMode = this.carouselMode;
    const rawOffset = slideIndex - this.activeSlideIndex;
    const count = Math.max(1, totalSlides);
    let offset = rawOffset;
    if (count > 2) {
      if (offset > count / 2) offset -= count;
      if (offset < -count / 2) offset += count;
    }
    const abs = Math.abs(offset);
    const active = offset === 0;
    const dissolveFactor = effectiveMode === 'dust' ? Math.min(1, abs) : 0;
    const foldAngleDeg = effectiveMode === 'fold' ? Math.max(-52, Math.min(52, offset * -28)) : 0;
    const cylinderZPx = effectiveMode === 'fold' ? Math.round(-Math.min(180, abs * 72)) : 0;
    return { index: slideIndex, offset, active, dissolveFactor, foldAngleDeg, cylinderZPx };
  }

  getShowroomStageProps(label = '3D Virtual Showroom') {
    return {
      id: this.baseId,
      role: 'region' as const,
      'aria-label': label,
      'data-category': this.activeCategory,
      'data-carousel-mode': this.carouselMode,
      'data-inspecting': this.activeProduct ? 'true' : 'false',
    };
  }

  getModeToggleProps() {
    return {
      id: `${this.baseId}-mode-toggle`,
      type: 'button' as const,
      'aria-label': `Carousel physics mode: ${this.mode}. Activate to switch.`,
      'data-carousel-mode': this.carouselMode,
      onClick: () => this.toggleCarouselMode(),
    };
  }

  destroy(): void {
    this.activeProduct = null;
  }
}

export function createSpatialShowroomController(options: SpatialShowroomOptions): SpatialShowroomController {
  return new SpatialShowroomController(options);
}
