import { XyChartScales } from '../../charts/xy-chart/xy-chart-scales.service';
import { XyChartComponent } from '../../charts/xy-chart/xy-chart.component';

export interface XyMarks {
  chart: XyChartComponent;
  scales: XyChartScales;
  subscribeToScales: () => void;
}
