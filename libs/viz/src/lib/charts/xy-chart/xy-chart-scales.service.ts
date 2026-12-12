/* eslint-disable @typescript-eslint/no-explicit-any */
import { Injectable, NgZone, inject, signal, untracked } from '@angular/core';
import { BehaviorSubject, Observable, filter, map } from 'rxjs';
import { GenericScale } from '../../core';

export enum XyContentScale {
  x = 'x',
  y = 'y',
}

export interface XyChartScales {
  [XyContentScale.x]: GenericScale<any, any>;
  [XyContentScale.y]: GenericScale<any, any>;
  useTransition: boolean;
}

/**
 * Controls the x and y scales shared by an XY chart and any content projected into it.
 *
 * Provided at the chart component level. State is held in a signal; `scales$` is a
 *  synchronous view of that signal, which emits on subscription (once scales exist)
 *  and on every update.
 */
@Injectable()
export class XyChartScalesService {
  private readonly ngZone = inject(NgZone);

  private readonly _scales = signal<XyChartScales | null>(null);

  /** Emits after every write to `_scales`, and immediately to new subscribers. */
  private readonly stateChanged = new BehaviorSubject<void>(undefined);

  /** The current scales, or null before the first update. */
  readonly scales = this._scales.asReadonly();

  // Updates are deliberately not de-duplicated: each one must trigger a redraw.
  readonly scales$: Observable<XyChartScales> = this.stateChanged.pipe(
    map(() => untracked(this.scales)),
    filter((scales) => !!scales)
  );

  /** Merges the given scales into the current ones. */
  updateScales(scales: Partial<XyChartScales>): void {
    this.ngZone.run(() => {
      this._scales.update((current) => ({ ...current, ...scales }));
      this.stateChanged.next();
    });
  }
}
