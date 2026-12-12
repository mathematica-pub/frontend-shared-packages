import { Injectable, NgZone, inject, signal, untracked } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { VicAttributeDataDimensionConfig } from '../../geographies/config/layers/attribute-data-layer/dimensions/attribute-data-bin-types';

export interface MapChartAttributeProperties<Datum> {
  config: VicAttributeDataDimensionConfig<Datum>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  scale: any;
}

/**
 * Controls the attribute data scale and config shared by a map chart and any content
 *  projected into it.
 *
 * Provided at the chart component level. State is held in a signal;
 *  `attributeProperties$` is a synchronous view of that signal, which emits on
 *  subscription and on every update. Both properties are undefined until the first update.
 */
@Injectable()
export class MapChartScalesService<Datum> {
  private readonly ngZone = inject(NgZone);

  private readonly _attributeProperties = signal<
    MapChartAttributeProperties<Datum>
  >({ config: undefined, scale: undefined });

  /** Emits after every write to `_attributeProperties`, and immediately to new subscribers. */
  private readonly stateChanged = new BehaviorSubject<void>(undefined);

  readonly attributeProperties = this._attributeProperties.asReadonly();

  // Updates are deliberately not de-duplicated: each one must trigger a redraw.
  readonly attributeProperties$: Observable<
    MapChartAttributeProperties<Datum>
  > = this.stateChanged.pipe(map(() => untracked(this.attributeProperties)));

  updateAttributeProperties(
    properties: MapChartAttributeProperties<Datum>
  ): void {
    this.ngZone.run(() => {
      this._attributeProperties.set({
        config: properties.config,
        scale: properties.scale,
      });
      this.stateChanged.next();
    });
  }
}
