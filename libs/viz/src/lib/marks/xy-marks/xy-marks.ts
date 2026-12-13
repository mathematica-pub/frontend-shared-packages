import { XyChartScales } from '../../charts/xy-chart/xy-chart-scales.service';

export interface XyMarks {
  scales: XyChartScales;
  subscribeToScales: () => void;
}
