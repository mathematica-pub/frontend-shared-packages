import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { Observable } from 'rxjs';
import { Chart } from '../chart/chart';
import { ChartLayoutService } from '../chart/chart-layout.service';
import { ChartComponent } from '../chart/chart.component';
import { CHART } from '../chart/chart.token';
import { XyChartScales, XyChartScalesService } from './xy-chart-scales.service';

/**
 * A `Chart` component to be used with `PrimaryMarks` components that have X and Y axes, such as `Bars` and `Lines`.
 *
 * This component adds x, y, and categorical scales to the base `ChartComponent` that can
 *  be used by any components projected into the chart.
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
  selector: 'vic-xy-chart',
  templateUrl: '../chart/chart.component.html',
  styleUrls: ['../chart/chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: CHART, useExisting: ChartComponent },
    ChartLayoutService,
    XyChartScalesService,
  ],
  host: {
    class: 'vic-xy-chart',
  },
  imports: [CommonModule],
})
export class XyChartComponent extends ChartComponent implements Chart, OnInit {
  protected readonly chartScales = inject(XyChartScalesService);

  scales$: Observable<XyChartScales> = this.chartScales.scales$;

  updateScales(scales: Partial<XyChartScales>): void {
    this.chartScales.updateScales(scales);
  }
}
