import {
  Component,
  Input,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { XyChartScalesService } from '../charts/xy-chart/xy-chart-scales.service';

@Component({
  selector: '[vic-xy-background]',
  templateUrl: './xy-background.component.html',
  styleUrls: ['./xy-background.component.scss'],
  host: {
    class: 'vic-xy-background',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class XyBackgroundComponent {
  @Input() color = 'whitesmoke';

  protected readonly chartScales = inject(XyChartScalesService);
}
