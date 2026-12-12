import { CommonModule } from '@angular/common';
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { Chart } from '../chart/chart';
import { ChartLayoutService } from '../chart/chart-layout.service';
import { ChartComponent } from '../chart/chart.component';
import { CHART } from '../chart/chart.token';
import {
  MapChartAttributeProperties,
  MapChartScalesService,
} from './map-chart-scales.service';

/**
 * A `Chart` component to be used with a `Geographies` `PrimaryMarks` component.
 *
 * This component adds an attribute data scale and config to the base `ChartComponent` that can
 *  be used by any components projected into the chart.
 *
 * Components that may use these scales include the `Geographies` component
 *  and the `MapLegend` component.
 *
 * <p class="comment-slots">Content projection slots</p>
 *
 * `html-elements-before`: Elements that will be projected before the chart's scaled div
 *  and scaled svg element in the DOM. USeful for adding elements that require access to chart scales.
 *
 * `svg-defs`: Used to create any required defs for the chart's svg element. For example, patterns or gradients.
 *
 * `svg-elements`: Used for all elements that should be children of the chart's scaled svg element.
 *
 * `html-elements-after`: Elements that will be projected after the chart's scaled div
 *  and scaled svg element in the DOM. USeful for adding elements that require access to chart scales.
 */
@Component({
  selector: 'vic-map-chart',
  templateUrl: '../chart/chart.component.html',
  styleUrls: ['../chart/chart.component.scss'],
  providers: [
    { provide: CHART, useExisting: ChartComponent },
    ChartLayoutService,
    MapChartScalesService,
  ],
  host: {
    class: 'vic-map-chart',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule],
})
// The explicit variance keeps `inject(MapChartComponent)` inferring `MapChartComponent<any>`
//  rather than `<unknown>`, which the marks that inject this component rely on.
export class MapChartComponent<in out Datum>
  extends ChartComponent
  implements Chart
{
  protected readonly chartScales = inject<MapChartScalesService<Datum>>(
    MapChartScalesService
  );

  attributeProperties$: Observable<MapChartAttributeProperties<Datum>> =
    this.chartScales.attributeProperties$;

  updateAttributeProperties(
    properties: MapChartAttributeProperties<Datum>
  ): void {
    this.chartScales.updateAttributeProperties(properties);
  }
}
