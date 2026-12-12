import { CommonModule } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ViewChild,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { NgOnChangesUtilities } from 'vizmarks-app-kit';
import { Observable } from 'rxjs';
import { Dimensions, ElementSpacing } from '../../core/types/layout';
import { Chart } from './chart';
import { ChartLayoutService, Ranges } from './chart-layout.service';
import { CHART } from './chart.token';
import { ScalingStrategy, VicChartConfigBuilder } from './config/chart-builder';
import { ChartConfig } from './config/chart-config';

export interface ChartResizing {
  width: boolean;
  height: boolean;
  useViewbox: boolean;
}

export interface ReactiveConfig {
  margin: ElementSpacing;
  height: number;
  width: number;
  scalingStrategy: ScalingStrategy;
}

/**
 * A base component that can be extended to create specific types of `Chart` components,
 *  each of which can serve as a wrapper component for one `PrimaryMarks` component and any
 *  other content that is projected into its content projection slots.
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
  selector: 'vic-chart',
  templateUrl: './chart.component.html',
  styleUrls: ['./chart.component.scss'],
  providers: [
    { provide: CHART, useExisting: ChartComponent },
    ChartLayoutService,
  ],
  host: {
    class: 'vic-chart',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule],
})
export class ChartComponent implements Chart, OnInit, OnChanges {
  @Input() config: ChartConfig = new VicChartConfigBuilder().getConfig();
  @ViewChild('div', { static: true }) divRef: ElementRef<HTMLDivElement>;
  @ViewChild('svg', { static: true }) svgRef: ElementRef<SVGSVGElement>;

  protected readonly layout = inject(ChartLayoutService);

  config$: Observable<ChartConfig> = this.layout.config$;
  protected readonly strategy$: Observable<ScalingStrategy> =
    this.layout.strategy$;
  protected readonly widthCfg$: Observable<number | null> =
    this.layout.widthCfg$;
  protected readonly minWidthCfg$: Observable<number | null> =
    this.layout.minWidthCfg$;
  protected readonly heightCfg$: Observable<number | null> =
    this.layout.heightCfg$;
  protected readonly marginCfg$: Observable<ElementSpacing> =
    this.layout.margin$;
  protected readonly svgDimensions$: Observable<Dimensions> =
    this.layout.svgDimensions$;
  readonly ranges$: Observable<Ranges> = this.layout.ranges$;

  protected destroyRef = inject(DestroyRef);

  ngOnChanges(changes: SimpleChanges): void {
    if (NgOnChangesUtilities.inputObjectChanged(changes, 'config')) {
      this.layout.setConfig(this.config);
    }
  }

  ngOnInit(): void {
    this.layout.connectElements(
      this.divRef.nativeElement,
      this.svgRef.nativeElement
    );
  }

  getViewBoxScale(): { x: number; y: number } {
    return this.layout.getViewBoxScale();
  }
}
