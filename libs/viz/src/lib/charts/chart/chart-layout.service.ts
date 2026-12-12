import {
  DestroyRef,
  Injectable,
  NgZone,
  Signal,
  computed,
  inject,
  linkedSignal,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { isEqual } from 'lodash-es';
import {
  BehaviorSubject,
  EMPTY,
  Observable,
  auditTime,
  defer,
  distinctUntilChanged,
  filter,
  map,
  shareReplay,
  switchMap,
} from 'rxjs';
import { Dimensions, ElementSpacing } from '../../core/types/layout';
import { ScalingStrategy } from './config/chart-builder';
import { ChartConfig } from './config/chart-config';

export interface Ranges {
  x: [number, number];
  y: [number, number];
}

/**
 * Controls chart layout state: config, scaling strategy, SVG dimensions,
 *  ranges, margin, transition duration, and a reference to the chart's SVG element.
 *
 * Provided at the chart component level so that the chart and any content projected
 *  into it share a single instance.
 *
 * State is held in signals. The observable members are synchronous views of those
 *  signals: they emit on subscription (once a config exists) and synchronously
 *  whenever the state is written, so consumers see values at the same point in the
 *  Angular lifecycle as they did when this state lived on the chart component.
 */
@Injectable()
export class ChartLayoutService {
  private readonly ngZone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _config = signal<ChartConfig | null>(null, {
    equal: isEqual,
  });
  /** Rounded border-box width of the chart container, for 'responsive-width'. */
  private readonly measuredWidth = signal<number | null>(null);
  private svgElement: SVGSVGElement | null = null;
  private containerConnected = false;

  /**
   * Emits after every write to layout state. Observable members re-read their
   *  signal on each emission; being a BehaviorSubject, it also gives new
   *  subscribers the current value immediately.
   */
  private readonly stateChanged = new BehaviorSubject<void>(undefined);

  readonly config: Signal<ChartConfig | null> = this._config.asReadonly();

  readonly strategy: Signal<ScalingStrategy | undefined> = computed(
    () => this.config()?.scalingStrategy
  );

  readonly widthCfg: Signal<number | null | undefined> = computed(
    () => this.config()?.width
  );

  readonly minWidthCfg: Signal<number | null | undefined> = computed(
    () => this.config()?.minWidth
  );

  readonly heightCfg: Signal<number | null | undefined> = computed(
    () => this.config()?.height
  );

  readonly margin: Signal<ElementSpacing | undefined> = computed(
    () => this.config()?.margin,
    { equal: isEqual }
  );

  readonly transitionDuration: Signal<number | undefined> = computed(
    () => this.config()?.transitionDuration
  );

  private readonly aspectRatio = computed(() => {
    const c = this.config();
    if (!c) return undefined;
    return (
      c.aspectRatio ??
      (typeof c.width === 'number' &&
      typeof c.height === 'number' &&
      c.height !== 0
        ? c.width / c.height
        : undefined)
    );
  });

  private readonly width = computed(() => {
    const c = this.config();
    if (!c) return undefined;
    switch (c.scalingStrategy) {
      case 'responsive-width':
        return this.measuredWidth();
      case 'viewbox':
        return c.viewBoxX;
      default:
        return c.width;
    }
  });

  private readonly height = computed(() => {
    const c = this.config();
    if (!c) return undefined;
    if (c.scalingStrategy === 'responsive-width' && !c.isFixedHeight) {
      return this.width() / this.aspectRatio();
    }
    return c.scalingStrategy === 'viewbox' ? c.viewBoxY : c.height;
  });

  /**
   * The SVG's width and height. Holds its last valid value while the computed
   *  width or height is not a positive number (for example before the first
   *  measurement in 'responsive-width'), and is null until the first valid value.
   */
  readonly svgDimensions: Signal<Dimensions | null> = linkedSignal<
    { width: number; height: number },
    Dimensions | null
  >({
    source: () => ({ width: this.width(), height: this.height() }),
    computation: (dims, previous) =>
      dims.width > 0 && dims.height > 0 ? dims : (previous?.value ?? null),
    equal: isEqual,
  }).asReadonly();

  readonly ranges: Signal<Ranges | null> = computed(
    () => {
      const dims = this.svgDimensions();
      const margin = this.margin();
      if (!dims || !margin) return null;
      return this.getRangesFromSvgDimensions(dims, margin);
    },
    { equal: isEqual }
  );

  readonly config$: Observable<ChartConfig> = this.fromState(
    this.config,
    true
  ).pipe(shareReplay(1));

  readonly strategy$: Observable<ScalingStrategy> = this.fromState(
    this.strategy
  );

  readonly widthCfg$: Observable<number | null> = this.fromState(this.widthCfg);

  readonly minWidthCfg$: Observable<number | null> = this.fromState(
    this.minWidthCfg
  );

  readonly heightCfg$: Observable<number | null> = this.fromState(
    this.heightCfg
  );

  readonly margin$: Observable<ElementSpacing> = this.fromState(this.margin);

  readonly svgDimensions$: Observable<Dimensions> = this.fromState(
    this.svgDimensions,
    true
  ).pipe(shareReplay(1));

  readonly ranges$: Observable<Ranges> = this.fromState(this.ranges, true).pipe(
    shareReplay(1)
  );

  /**
   * Sets the chart config. Nullish values are ignored, and a config that is
   *  deep-equal to the current one does not change any state.
   */
  setConfig(config: ChartConfig | null | undefined): void {
    if (!config) return;
    this._config.set(config);
    this.stateChanged.next();
  }

  /**
   * Gives the service the chart's container and SVG elements. The container's
   *  width is observed while the scaling strategy is 'responsive-width'.
   */
  connectElements(container: HTMLElement, svg: SVGSVGElement): void {
    this.svgElement = svg;
    if (this.containerConnected) return;
    this.containerConnected = true;
    this.strategy$
      .pipe(
        switchMap((strategy) =>
          strategy === 'responsive-width'
            ? defer(() => {
                // Do not size from a measurement taken during an earlier
                // 'responsive-width' period; wait for a fresh one.
                this.measuredWidth.set(null);
                return this.observeElementWidth(container);
              })
            : EMPTY
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((width) => {
        this.measuredWidth.set(width);
        this.stateChanged.next();
      });
  }

  getViewBoxScale(): { x: number; y: number } {
    if (!this.svgElement?.viewBox?.baseVal) {
      return { x: 1, y: 1 };
    }
    const rect = this.svgElement.getBoundingClientRect();
    const vb = this.svgElement.viewBox.baseVal;
    return {
      x: vb.width / rect.width,
      y: vb.height / rect.height,
    };
  }

  /**
   * A synchronous observable view of a layout signal. Emits nothing before a
   *  config exists; when `requireValue` is true, also skips nullish values.
   */
  private fromState<T>(
    source: Signal<T>,
    requireValue = false
  ): Observable<NonNullable<T>> {
    return this.stateChanged.pipe(
      filter(() => untracked(this.config) !== null),
      map(() => untracked(source)),
      filter(
        (value) => !requireValue || (value !== null && value !== undefined)
      ),
      distinctUntilChanged()
    ) as Observable<NonNullable<T>>;
  }

  private observeElementWidth(element: HTMLElement): Observable<number> {
    return new Observable<number>((subscriber) => {
      let ro: ResizeObserver;
      this.ngZone.runOutsideAngular(() => {
        ro = new ResizeObserver((entries) => {
          const e = entries[0];
          const w =
            (Array.isArray(e.borderBoxSize)
              ? e.borderBoxSize[0]?.inlineSize
              : // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (e as any).borderBoxSize?.inlineSize) ?? e.contentRect.width;
          this.ngZone.run(() => subscriber.next(w));
        });
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ro.observe(element, { box: 'border-box' as any });
      return () => {
        ro.unobserve(element);
        ro.disconnect();
      };
    }).pipe(
      map((w) => Math.round(w)),
      auditTime(0),
      distinctUntilChanged()
    );
  }

  private getRangesFromSvgDimensions(
    dim: Dimensions,
    margin: ElementSpacing
  ): Ranges {
    return {
      x: [margin.left, dim.width - margin.right],
      y: [dim.height - margin.bottom, margin.top],
    };
  }
}
