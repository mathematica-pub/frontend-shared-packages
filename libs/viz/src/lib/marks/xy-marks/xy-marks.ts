import { XyChartScales } from '../../charts/xy-chart/xy-chart-scales.service';
import { PositionScale } from '../../core/types/scale';

/**
 * A chart's scales with the domains that a mark knows from its config. Marks override `scales`
 *  with this type to narrow the erased domains of `XyChartScales`.
 */
export interface XyMarkScales<XDomain, YDomain> extends XyChartScales {
  x: PositionScale<XDomain>;
  y: PositionScale<YDomain>;
}

export interface XyMarks {
  scales: XyChartScales;
  subscribeToScales: () => void;
}
