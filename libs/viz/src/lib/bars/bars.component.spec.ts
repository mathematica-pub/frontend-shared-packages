import type { Mock, MockInstance } from 'vitest';
/* eslint-disable @typescript-eslint/no-explicit-any */
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { select } from 'd3';
import { XyChartComponent } from '../charts/xy-chart/xy-chart.component';
import { ColorUtilities } from '../core/utilities/colors';
import { FillUtilities } from '../core/utilities/fill-utilities';
import { ValueUtilities } from '../core/utilities/values';
import { BarDatum, BarsComponent } from './bars.component';
import { VicBarsConfigBuilder } from './config/bars-builder';
import { BarsConfig } from './config/bars-config';

type Datum = {
  value: number;
  state: string;
  fruit: string;
};

const data = [
  { value: 1, state: 'AL', fruit: 'apple' },
  { value: 2, state: 'AK', fruit: 'avocado' },
  { value: 3, state: 'AZ', fruit: 'banana' },
  { value: 4, state: 'CA', fruit: 'cherry' },
  { value: 5, state: 'CO', fruit: 'date' },
  { value: 6, state: 'CO', fruit: 'durian' },
];

function horizontalConfig(): BarsConfig<Datum, string> {
  return new VicBarsConfigBuilder<Datum, string>()
    .data(data)
    .horizontal((bars) =>
      bars
        .x((dimension) => dimension.valueAccessor((d) => d.value))
        .y((dimension) => dimension.valueAccessor((d) => d.state))
    )
    .color((dimension) => dimension.valueAccessor((d) => d.fruit))
    .labels((labels) => labels.noValueFunction(() => 'no value'))
    .getConfig();
}

function verticalConfig(): BarsConfig<Datum, string> {
  return new VicBarsConfigBuilder<Datum, string>()
    .data(data)
    .vertical((bars) =>
      bars
        .y((dimension) => dimension.valueAccessor((d) => d.value))
        .x((dimension) => dimension.valueAccessor((d) => d.state))
    )
    .color((dimension) =>
      dimension
        .valueAccessor((d) => d.fruit)
        .range(['red', 'blue', 'green', 'yellow', 'purple'])
    )
    .labels((labels) => labels.noValueFunction(() => 'no value'))
    .getConfig();
}

describe('BarsComponent', () => {
  let component: BarsComponent<any, string>;
  let fixture: ComponentFixture<BarsComponent<Datum, string>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [BarsComponent],
      providers: [XyChartComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BarsComponent<Datum, string>);
    component = fixture.componentInstance;
  });

  describe('setChartScalesFromRanges', () => {
    beforeEach(() => {
      component.ranges = {
        x: [1, 2],
        y: [3, 4],
      } as any;
      component.chart = {
        updateScales: vi.fn().mockName('updatesScales'),
      } as any;
    });
    describe('chart is horizontal', () => {
      beforeEach(() => {
        component.config = horizontalConfig();
        vi.spyOn(component.config.color, 'getScale').mockReturnValue(
          'categorical scale' as any
        );
        vi.spyOn(component.config.ordinal, 'getScaleFromRange').mockReturnValue(
          'ordinal scale' as any
        );
        vi.spyOn(
          component.config.quantitative,
          'getScaleFromRange'
        ).mockReturnValue('quantitative scale' as any);
      });
      it('calls the scale for x dimension once', () => {
        component.setChartScalesFromRanges(true);
        expect(
          component.config.quantitative.getScaleFromRange
        ).toHaveBeenCalledTimes(1);
        expect(
          component.config.quantitative.getScaleFromRange
        ).toHaveBeenCalledWith([1, 2]);
      });
      it('calls the scale for y dimension once', () => {
        component.setChartScalesFromRanges(false);
        expect(
          component.config.ordinal.getScaleFromRange
        ).toHaveBeenCalledTimes(1);
        expect(component.config.ordinal.getScaleFromRange).toHaveBeenCalledWith(
          [3, 4]
        );
      });
      it('calls updateScales once with the correct value', () => {
        component.setChartScalesFromRanges(false);
        expect(component.chart.updateScales).toHaveBeenCalledTimes(1);
        expect(component.chart.updateScales).toHaveBeenCalledWith({
          x: 'quantitative scale',
          y: 'ordinal scale',
          useTransition: false,
        } as any);
      });
    });
    describe('chart is vertical', () => {
      beforeEach(() => {
        component.config = verticalConfig();
        vi.spyOn(component.config.color, 'getScale').mockReturnValue(
          'categorical scale' as any
        );
        vi.spyOn(component.config.ordinal, 'getScaleFromRange').mockReturnValue(
          'ordinal scale' as any
        );
        vi.spyOn(
          component.config.quantitative,
          'getScaleFromRange'
        ).mockReturnValue('quantitative scale' as any);
      });
      it('calls the scale for x dimension once', () => {
        component.setChartScalesFromRanges(true);
        expect(
          component.config.ordinal.getScaleFromRange
        ).toHaveBeenCalledTimes(1);
        expect(component.config.ordinal.getScaleFromRange).toHaveBeenCalledWith(
          [1, 2]
        );
      });
      it('calls the scale for y dimension once', () => {
        component.setChartScalesFromRanges(false);
        expect(
          component.config.quantitative.getScaleFromRange
        ).toHaveBeenCalledTimes(1);
        expect(
          component.config.quantitative.getScaleFromRange
        ).toHaveBeenCalledWith([3, 4]);
      });
      it('calls updateScales once with the correct value', () => {
        component.setChartScalesFromRanges(false);
        expect(component.chart.updateScales).toHaveBeenCalledTimes(1);
        expect(component.chart.updateScales).toHaveBeenCalledWith({
          x: 'ordinal scale',
          y: 'quantitative scale',
          useTransition: false,
        } as any);
      });
    });
  });

  describe('drawMarks()', () => {
    beforeEach(() => {
      vi.spyOn(component, 'drawBars').mockReturnValue(undefined);
      vi.spyOn(component, 'drawLabels').mockReturnValue(undefined);
      vi.spyOn(component, 'updateBarElements').mockReturnValue(undefined);
      vi.spyOn(component, 'getTransitionDuration').mockReturnValue(100);
      component.config = horizontalConfig();
    });
    it('calls drawBars once with the correct parameter', () => {
      component.drawMarks();
      expect(component.drawBars).toHaveBeenCalledTimes(1);
      expect(component.drawBars).toHaveBeenCalledWith(100);
    });
    it('calls drawBarLabels if config.labels is truthy', () => {
      component.drawMarks();
      expect(component.drawLabels).toHaveBeenCalledTimes(1);
      expect(component.drawLabels).toHaveBeenCalledWith(100);
    });
    it('does not call drawBarLabels if config.labels is falsy', () => {
      (component.config as any).labels = undefined;
      component.drawMarks();
      expect(component.drawLabels).not.toHaveBeenCalled();
    });
    it('calls updateBarElements', () => {
      component.drawMarks();
      expect(component.updateBarElements).toHaveBeenCalledTimes(1);
    });
  });

  describe('drawLabels() measurement reuse', () => {
    let getBBoxSpy: MockInstance<SVGTextElement['getBBox']>;
    let labelText: string[];
    let textPrototype: SVGTextElement;
    let originalGetBBoxDescriptor: PropertyDescriptor | undefined;

    beforeEach(() => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const marks = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      svg.appendChild(marks);
      component.chart = { svgRef: { nativeElement: svg } } as any;
      component.config = horizontalConfig();
      component.barGroups = select(marks)
        .selectAll<SVGGElement, number>('g')
        .data([0, 1])
        .join('g') as any;
      labelText = ['1.0', '2.0'];
      vi.spyOn(component, 'getLabelText').mockImplementation(
        (datum) => labelText[datum.index]
      );
      vi.spyOn(component, 'getLabelColor').mockReturnValue('black');
      vi.spyOn(component, 'getLabelTextAnchor').mockReturnValue('start');
      vi.spyOn(component, 'getLabelDominantBaseline').mockReturnValue(
        'central'
      );
      vi.spyOn(component, 'getLabelX').mockReturnValue(10);
      vi.spyOn(component, 'getLabelY').mockReturnValue(20);
      textPrototype = Object.getPrototypeOf(
        document.createElementNS('http://www.w3.org/2000/svg', 'text')
      ) as SVGTextElement;
      originalGetBBoxDescriptor = Object.getOwnPropertyDescriptor(
        textPrototype,
        'getBBox'
      );
      Object.defineProperty(textPrototype, 'getBBox', {
        configurable: true,
        value: () => ({ width: 12, height: 8 }),
      });
      getBBoxSpy = vi.spyOn(textPrototype, 'getBBox').mockReturnValue({
        width: 12,
        height: 8,
      } as DOMRect);
    });

    afterEach(() => {
      if (originalGetBBoxDescriptor) {
        Object.defineProperty(
          textPrototype,
          'getBBox',
          originalGetBBoxDescriptor
        );
      } else {
        Reflect.deleteProperty(textPrototype, 'getBBox');
      }
    });

    it('measures each visible label on its cold render', () => {
      component.drawLabels(0);

      expect(getBBoxSpy).toHaveBeenCalledTimes(2);
    });

    it('reuses measurements when rendered text is unchanged', () => {
      component.drawLabels(0);
      component.drawLabels(0);

      expect(getBBoxSpy).toHaveBeenCalledTimes(2);
    });

    it('remeasures only the label whose rendered string changes', () => {
      component.drawLabels(0);
      labelText[0] = '1.2';
      component.drawLabels(0);

      expect(getBBoxSpy).toHaveBeenCalledTimes(3);
    });

    it('owns valid measurement records weakly by label element', () => {
      component.drawLabels(0);

      const cache = (component as any).labelMeasurements;
      const label = component.barGroups.select('text').node();
      const measurement = cache.get(label);
      expect(cache).toEqual(expect.any(WeakMap));
      expect(measurement.renderedText).toEqual(expect.any(String));
      expect(Number.isInteger(measurement.fontGeneration)).toBe(true);
      expect(measurement.fontGeneration).toBeGreaterThanOrEqual(0);
      expect(measurement.width).toBeGreaterThanOrEqual(0);
      expect(measurement.height).toBeGreaterThanOrEqual(0);
    });
  });

  describe('getBarDatumFromIndex()', () => {
    beforeEach(() => {
      component.config = horizontalConfig();
    });
    it('returns the correct value', () => {
      expect(component.getBarDatumFromIndex(1)).toEqual({
        index: 1,
        quantitative: 2,
        ordinal: 'AK',
        color: 'avocado',
      });
    });
  });

  describe('getBarGroupTransform()', () => {
    let datum: BarDatum<string>;
    beforeEach(() => {
      vi.spyOn(component, 'getBarX').mockReturnValue(1);
      vi.spyOn(component, 'getBarY').mockReturnValue(10);
      component.config = horizontalConfig();
      datum = component.getBarDatumFromIndex(1);
    });
    it('calls getBarX once with the correct value', () => {
      component.getBarGroupTransform(datum);
      expect(component.getBarX).toHaveBeenCalledTimes(1);
      expect(component.getBarX).toHaveBeenCalledWith(datum);
    });
    it('calls getBarY once with the correct value', () => {
      component.getBarGroupTransform(datum);
      expect(component.getBarY).toHaveBeenCalledTimes(1);
      expect(component.getBarY).toHaveBeenCalledWith(datum);
    });
    it('returns the correct value', () => {
      expect(component.getBarGroupTransform(datum)).toEqual('translate(1,10)');
    });
  });

  describe('getBarFill', () => {
    let datum: BarDatum<string>;
    beforeEach(() => {
      vi.spyOn(component, 'getBarColor').mockReturnValue('bar color');
      vi.spyOn(component, 'getBarPattern').mockReturnValue('bar pattern');
      component.config = horizontalConfig();
      datum = component.getBarDatumFromIndex(1);
    });
    it('returns the result of getBarColor if there are no pattern fills specified', () => {
      expect(component.getBarFill(datum)).toEqual('bar color');
    });
    it('returns the result of getBarPattern if there are pattern fills specified', () => {
      (component.config as any).customFills = [
        { defId: 'pattern', shouldApply: () => true },
      ];
      expect(component.getBarFill(datum)).toEqual('bar pattern');
    });
  });

  describe('getBarX()', () => {
    let datum: BarDatum<string>;
    beforeEach(() => {
      vi.spyOn(component, 'getBarXOrdinal').mockReturnValue('ordinal' as any);
      vi.spyOn(component, 'getBarXQuantitative').mockReturnValue(
        'quantitative' as any
      );
    });
    describe('x dimension is ordinal', () => {
      beforeEach(() => {
        component.config = verticalConfig();
        datum = component.getBarDatumFromIndex(2);
      });
      it('calls getBarXOrdinal once with the correct value', () => {
        component.getBarX(datum);
        expect(component.getBarXOrdinal).toHaveBeenCalledTimes(1);
        expect(component.getBarXOrdinal).toHaveBeenCalledWith(datum);
      });
      it('does not call getBarXQuantitative', () => {
        component.getBarX(datum);
        expect(component.getBarXQuantitative).not.toHaveBeenCalled();
      });
      it('returns the correct value', () => {
        expect(component.getBarX(datum)).toEqual('ordinal' as any);
      });
    });
    describe('y dimension is ordinal', () => {
      beforeEach(() => {
        component.config = horizontalConfig();
        datum = component.getBarDatumFromIndex(2);
      });
      it('calls getBarXQuantitative once with the correct value', () => {
        component.getBarX(datum);
        expect(component.getBarXQuantitative).toHaveBeenCalledTimes(1);
        expect(component.getBarXQuantitative).toHaveBeenCalledWith(datum);
      });
      it('does not call getBarXOrdinal', () => {
        component.getBarX(datum);
        expect(component.getBarXOrdinal).not.toHaveBeenCalled();
      });
      it('returns the correct value', () => {
        expect(component.getBarX(datum)).toEqual('quantitative' as any);
      });
    });
  });

  describe('getBarXOrdinal()', () => {
    let datum: BarDatum<string>;
    let xSpy: Mock;
    beforeEach(() => {
      xSpy = vi.fn().mockName('x').mockReturnValue(10);
      component.config = verticalConfig();
      datum = component.getBarDatumFromIndex(2);
      component.scales = {
        x: xSpy,
      } as any;
    });
    it('calls xScale once with the correct value', () => {
      component.getBarXOrdinal(datum);
      expect(component.scales.x).toHaveBeenCalledTimes(1);
      expect(component.scales.x).toHaveBeenCalledWith(datum.ordinal);
    });
    it('returns the correct value', () => {
      expect(component.getBarXOrdinal(datum)).toEqual(10);
    });
  });

  describe('getBarXQuantitative()', () => {
    let datum: BarDatum<string>;
    let xSpy: Mock;
    beforeEach(() => {
      xSpy = vi.fn().mockName('x').mockReturnValue(10);
      component.config = horizontalConfig();
      datum = component.getBarDatumFromIndex(2);
      component.scales = {
        x: xSpy,
      } as any;
      vi.spyOn(component, 'getQuantitativeDomainFromScale').mockReturnValue([
        2, 4,
      ]);
      vi.spyOn(component, 'getBarQuantitativeOrigin').mockReturnValue(10);
    });
    it('calls xScale once', () => {
      component.getBarXQuantitative(datum);
      expect(component.scales.x).toHaveBeenCalledTimes(1);
    });
    it('calls xScale once with origin if quant value is not a number', () => {
      datum.quantitative =
        'oops it turns out there is a string in the users quant data' as any;
      component.getBarXQuantitative(datum);
      expect(component.scales.x).toHaveBeenCalledWith(10);
    });
    it('calls xScale once with the origin if quant value is 0', () => {
      datum.quantitative = 0;
      component.getBarXQuantitative(datum);
      expect(component.scales.x).toHaveBeenCalledWith(10);
    });
    describe('hasNegativeValues is true', () => {
      beforeEach(() => {
        component.config.hasNegativeValues = true;
      });
      it('calls xScale once with quant value if quant value is less than 0', () => {
        datum.quantitative = -1;
        component.getBarXQuantitative(datum);
        expect(component.scales.x).toHaveBeenCalledWith(-1);
      });
      it('calls xScale once with origin if quant value is greater than 0', () => {
        datum.quantitative = 3;
        component.getBarXQuantitative(datum);
        expect(component.scales.x).toHaveBeenCalledWith(10);
      });
    });
    describe('hasNegativeValues is false', () => {
      beforeEach(() => {
        component.config.hasNegativeValues = false;
      });
      it('calls xScale once with origin if quant value is greater than 0', () => {
        datum.quantitative = 3;
        component.getBarXQuantitative(datum);
        expect(component.scales.x).toHaveBeenCalledWith(10);
      });
    });
  });

  describe('getBarY()', () => {
    let datum: BarDatum<string>;
    beforeEach(() => {
      vi.spyOn(component, 'getBarYOrdinal').mockReturnValue('ordinal' as any);
      vi.spyOn(component, 'getBarYQuantitative').mockReturnValue(
        'quantitative' as any
      );
    });
    describe('chart is horizontal', () => {
      beforeEach(() => {
        component.config = horizontalConfig();
        datum = component.getBarDatumFromIndex(2);
      });
      it('calls getBarYOrdinal with datum if chart is horizontal', () => {
        component.config = horizontalConfig();
        component.getBarY(datum);
        expect(component.getBarYOrdinal).toHaveBeenCalledTimes(1);
        expect(component.getBarYOrdinal).toHaveBeenCalledWith(datum);
      });
      it('returns the correct value', () => {
        expect(component.getBarY(datum)).toEqual('ordinal' as any);
      });
    });
    describe('chart is vertical', () => {
      beforeEach(() => {
        component.config = verticalConfig();
        datum = component.getBarDatumFromIndex(2);
      });
      it('calls getBarYQuantitative with datum if chart is vertical', () => {
        component.getBarY(datum);
        expect(component.getBarYQuantitative).toHaveBeenCalledTimes(1);
        expect(component.getBarYQuantitative).toHaveBeenCalledWith(datum);
      });
      it('returns the correct value', () => {
        expect(component.getBarY(datum)).toEqual('quantitative' as any);
      });
    });
  });

  describe('getBarYOrdinal()', () => {
    let datum: BarDatum<string>;
    let ySpy: Mock;
    beforeEach(() => {
      ySpy = vi.fn().mockName('y').mockReturnValue(10);
      component.config = horizontalConfig();
      datum = component.getBarDatumFromIndex(2);
      component.scales = {
        y: ySpy,
      } as any;
    });
    it('calls yScale once with the correct value', () => {
      component.getBarYOrdinal(datum);
      expect(component.scales.y).toHaveBeenCalledTimes(1);
      expect(component.scales.y).toHaveBeenCalledWith(datum.ordinal);
    });
    it('returns the correct value', () => {
      expect(component.getBarYOrdinal(datum)).toEqual(10);
    });
  });

  describe('getBarYQuantitative()', () => {
    let datum: BarDatum<string>;
    let ySpy: Mock;
    beforeEach(() => {
      ySpy = vi.fn().mockName('y').mockReturnValue(10);
      component.config = verticalConfig();
      datum = component.getBarDatumFromIndex(2);
      component.scales = {
        y: ySpy,
      } as any;
      vi.spyOn(component, 'getQuantitativeDomainFromScale').mockReturnValue([
        2, 4,
      ]);
      vi.spyOn(component, 'getBarQuantitativeOrigin').mockReturnValue(10);
    });
    it('calls yScale once', () => {
      component.getBarYQuantitative(datum);
      expect(component.scales.y).toHaveBeenCalledTimes(1);
    });
    it('calls yScale once with origin if quant value is not a number', () => {
      datum.quantitative = 'oops i am a string' as any;
      component.getBarYQuantitative(datum);
      expect(component.scales.y).toHaveBeenCalledWith(10);
    });
    it('calls yScale once with the origin if quant value is 0', () => {
      datum.quantitative = 0;
      component.getBarYQuantitative(datum);
      expect(component.scales.y).toHaveBeenCalledWith(10);
    });
    describe('quantitative value is less than zero', () => {
      beforeEach(() => {
        datum.quantitative = -5;
      });
      it('calls yScale once with 0 if domainIncludesZero is true', () => {
        component.config.quantitative.domainIncludesZero = true;
        component.getBarYQuantitative(datum);
        expect(component.scales.y).toHaveBeenCalledWith(0);
      });
      it('calls yScale once with the correct value if domainIncludesZero is false', () => {
        component.config.quantitative.domainIncludesZero = false;
        component.getBarYQuantitative(datum);
        expect(component.scales.y).toHaveBeenCalledWith(4);
      });
    });
    describe('quantitative value is greater than zero', () => {
      it('calls yScale once with the quantitative value', () => {
        component.getBarYQuantitative(datum);
        expect(component.scales.y).toHaveBeenCalledWith(datum.quantitative);
      });
    });
  });

  describe('getQuantitativeDomainFromScale()', () => {
    beforeEach(() => {
      component.scales = {
        x: { domain: () => [1, 2] },
        y: { domain: () => [3, 4] },
      } as any;
    });
    it('returns the x domain if bars are horizontal', () => {
      component.config = horizontalConfig();
      expect(component.getQuantitativeDomainFromScale()).toEqual([1, 2]);
    });
    it('returns the y domain if bars are vertical', () => {
      component.config = verticalConfig();
      expect(component.getQuantitativeDomainFromScale()).toEqual([3, 4]);
    });
  });

  describe('getBarWidth()', () => {
    let datum: BarDatum<string>;
    beforeEach(() => {
      vi.spyOn(component, 'getBarDimensionQuantitative').mockReturnValue(10);
      vi.spyOn(component, 'getBarWidthOrdinal').mockReturnValue(20);
    });
    describe('bars are horizontal', () => {
      beforeEach(() => {
        component.config = horizontalConfig();
        datum = component.getBarDatumFromIndex(2);
      });
      it('calls getBarDimensionQuantitative once with datum and x', () => {
        component.getBarWidth(datum);
        expect(component.getBarDimensionQuantitative).toHaveBeenCalledTimes(1);
        expect(component.getBarDimensionQuantitative).toHaveBeenCalledWith(
          datum,
          'x'
        );
      });
      it('returns the value from getBarDimensionQuantitative', () => {
        expect(component.getBarWidth(datum)).toEqual(10);
      });
    });
    describe('bars are vertical', () => {
      beforeEach(() => {
        component.config = verticalConfig();
        datum = component.getBarDatumFromIndex(2);
      });
      it('calls getBarWidthOrdinal once with datum and y', () => {
        component.getBarWidth(datum);
        expect(component.getBarWidthOrdinal).toHaveBeenCalledTimes(1);
      });
      it('returns the value from getBarDimensionQuantitative', () => {
        expect(component.getBarWidth(datum)).toEqual(20);
      });
    });
  });

  describe('getBarWidthOrdinal()', () => {
    let bandwidthSpy: Mock;
    beforeEach(() => {
      bandwidthSpy = vi.fn().mockName('bandwidth').mockReturnValue(10);
      component.scales = {
        x: { bandwidth: bandwidthSpy },
      } as any;
    });
    it('calls bandwidth on x scale once', () => {
      component.getBarWidthOrdinal();
      expect((component.scales.x as any).bandwidth).toHaveBeenCalledTimes(1);
    });
    it('returns the value from bandwidth', () => {
      expect(component.getBarWidthOrdinal()).toEqual(10);
    });
  });

  describe('getBarHeight', () => {
    let datum: BarDatum<string>;
    beforeEach(() => {
      vi.spyOn(component, 'getBarDimensionQuantitative').mockReturnValue(10);
      vi.spyOn(component, 'getBarHeightOrdinal').mockReturnValue(20);
    });
    describe('bars are horizontal', () => {
      beforeEach(() => {
        component.config = horizontalConfig();
        datum = component.getBarDatumFromIndex(2);
      });
      it('calls getBarHeightOrdinal once with datum and y', () => {
        component.getBarHeight(datum);
        expect(component.getBarHeightOrdinal).toHaveBeenCalledTimes(1);
      });
      it('returns the value from getBarHeightOrdinal', () => {
        expect(component.getBarHeight(datum)).toEqual(20);
      });
    });
    describe('bars are vertical', () => {
      beforeEach(() => {
        component.config = verticalConfig();
        datum = component.getBarDatumFromIndex(2);
      });
      it('calls getBarDimensionQuantitative once with datum and x', () => {
        component.getBarHeight(datum);
        expect(component.getBarDimensionQuantitative).toHaveBeenCalledTimes(1);
        expect(component.getBarDimensionQuantitative).toHaveBeenCalledWith(
          datum,
          'y'
        );
      });
      it('returns the value from getBarDimensionQuantitative', () => {
        expect(component.getBarHeight(datum)).toEqual(10);
      });
    });
  });

  describe('getBarHeightOrdinal()', () => {
    let bandwidthSpy: Mock;
    beforeEach(() => {
      bandwidthSpy = vi.fn().mockName('bandwidth').mockReturnValue(10);
      component.scales = {
        y: { bandwidth: bandwidthSpy },
      } as any;
    });
    it('calls bandwidth on y scale once', () => {
      component.getBarHeightOrdinal();
      expect((component.scales.y as any).bandwidth).toHaveBeenCalledTimes(1);
    });
    it('returns the value from bandwidth', () => {
      expect(component.getBarHeightOrdinal()).toEqual(10);
    });
  });

  describe('getBarDimensionQuantitative()', () => {
    let datum: BarDatum<string>;
    let xSpy: Mock;
    let ySpy: Mock;
    beforeEach(() => {
      component.config = horizontalConfig();
      datum = component.getBarDatumFromIndex(2);
      xSpy = vi
        .fn()
        .mockName('x')
        .mockReturnValueOnce(20)
        .mockReturnValueOnce(50);
      ySpy = vi
        .fn()
        .mockName('y')
        .mockReturnValueOnce(50)
        .mockReturnValueOnce(100);
      vi.spyOn(component, 'getBarQuantitativeOrigin').mockReturnValue(30);
      component.scales = {
        x: xSpy,
        y: ySpy,
      } as any;
    });
    it('returns zero if quantitative value is non-numeric', () => {
      datum.quantitative = 'not a number' as any;
      expect(component.getBarDimensionQuantitative(datum, 'x')).toEqual(0);
    });
    it('returns zero if quantitative value is zero', () => {
      datum.quantitative = 0;
      expect(component.getBarDimensionQuantitative(datum, 'y')).toEqual(0);
    });
    describe('dimension is x', () => {
      it('calls x scale twice, once with the quantitative value and once the origin', () => {
        component.getBarDimensionQuantitative(datum, 'x');
        expect(xSpy).toHaveBeenCalledTimes(2);
      });
      it('calls x scale with the quantitative value and the origin', () => {
        component.getBarDimensionQuantitative(datum, 'x');
        expect(vi.mocked(xSpy).mock.calls).toEqual([[3], [30]]);
      });
      it('returns the absolute value of the difference between the two scales calls', () => {
        expect(component.getBarDimensionQuantitative(datum, 'x')).toEqual(30);
      });
    });
    describe('dimension is y', () => {
      it('calls y scale twice, once with the quantitative value and once the origin', () => {
        component.getBarDimensionQuantitative(datum, 'y');
        expect(ySpy).toHaveBeenCalledTimes(2);
      });
      it('calls y scale once with the quantitative value and once the origin', () => {
        component.getBarDimensionQuantitative(datum, 'y');
        expect(vi.mocked(ySpy).mock.calls).toEqual([[3], [30]]);
      });
      it('returns the absolute value of the difference between the two scales calls', () => {
        expect(component.getBarDimensionQuantitative(datum, 'y')).toEqual(50);
      });
    });
  });

  describe('getBarQuantitativeOrigin()', () => {
    beforeEach(() => {
      vi.spyOn(component, 'getQuantitativeDomainFromScale').mockReturnValue([
        2, 4,
      ]);
      component.config = horizontalConfig();
    });
    it('returns 0 if domain includes 0', () => {
      component.config.quantitative.domainIncludesZero = true;
      expect(component.getBarQuantitativeOrigin()).toEqual(0);
    });
    describe('domainIncludesZero is false', () => {
      beforeEach(() => {
        component.config.quantitative.domainIncludesZero = false;
      });
      it('returns the second domain value if hasNegativeValues is true', () => {
        component.config.hasNegativeValues = true;
        expect(component.getBarQuantitativeOrigin()).toEqual(4);
      });
      it('returns the first domain value if hasNegativeValues is false', () => {
        component.config.hasNegativeValues = false;
        expect(component.getBarQuantitativeOrigin()).toEqual(2);
      });
    });
  });

  describe('getBarPattern()', () => {
    let datum: BarDatum<string>;
    const customFill = {
      defId: 'pattern1',
      shouldApply: (d) => d.fruit === 'avocado',
    };
    beforeEach(() => {
      vi.spyOn(component, 'getBarColor').mockReturnValue('blue');
      vi.spyOn(FillUtilities, 'getFill').mockReturnValue('return-pattern');
      component.config = horizontalConfig();
      datum = component.getBarDatumFromIndex(2);
      (component.config as any).customFills = [customFill];
    });
    it('calls getBarColor once with the datum', () => {
      component.getBarPattern(datum);
      expect(component.getBarColor).toHaveBeenCalledTimes(1);
      expect(component.getBarColor).toHaveBeenCalledWith(datum);
    });
    it('calls getPatternFill once with the correct values', () => {
      component.getBarPattern(datum);
      expect(FillUtilities.getFill).toHaveBeenCalledTimes(1);
      expect(FillUtilities.getFill).toHaveBeenCalledWith(data[2], 'blue', [
        customFill,
      ]);
    });
  });

  describe('getBarColor()', () => {
    let datum: BarDatum<string>;
    let colorSpy: Mock;
    beforeEach(() => {
      component.config = horizontalConfig();
      datum = component.getBarDatumFromIndex(2);
      colorSpy = vi.fn().mockName('color').mockReturnValue('blue');
      component.scales = {
        color: colorSpy,
      } as any;
    });
    it('calls categorical scale once with the correct value', () => {
      component.getBarColor(datum);
      expect(component.scales.color).toHaveBeenCalledTimes(1);
      expect(component.scales.color).toHaveBeenCalledWith('banana');
    });
    it('returns the correct value', () => {
      expect(component.getBarColor(datum)).toEqual('blue');
    });
  });

  describe('getLabelText()', () => {
    let datum: BarDatum<string>;
    beforeEach(() => {
      component.config = horizontalConfig();
      datum = component.getBarDatumFromIndex(2);
      vi.spyOn(ValueUtilities, 'customFormat').mockReturnValue(
        'custom formatted value'
      );
      vi.spyOn(ValueUtilities, 'd3Format').mockReturnValue(
        'd3 formatted value'
      );
    });
    it('returns the correct value if value is not a number', () => {
      datum.quantitative = 'not a number' as any;
      expect(component.getLabelText(datum)).toEqual('no value');
    });
    it('calls customFormat once with full datum if formatFunction exists', () => {
      (component.config.quantitative as any).formatFunction = (d) =>
        d.quantitative + '!';
      component.getLabelText(datum);
      expect(ValueUtilities.customFormat).toHaveBeenCalledTimes(1);
      expect(ValueUtilities.customFormat).toHaveBeenCalledWith(
        data[2],
        component.config.quantitative.formatFunction
      );
    });
    it('calls formatValue once with the correct value if formatFunction does not exist', () => {
      component.getLabelText(datum);
      expect(ValueUtilities.d3Format).toHaveBeenCalledTimes(1);
      expect(ValueUtilities.d3Format).toHaveBeenCalledWith(
        3,
        component.config.quantitative.formatSpecifier
      );
    });
    it('returns the formatted value', () => {
      expect(component.getLabelText(datum)).toEqual('d3 formatted value');
    });
  });

  describe('getLabelTextAnchor()', () => {
    let datum: BarDatum<string>;
    let alignTextSpy: Mock;
    const bbox = { width: 0, height: 0 } as DOMRect;
    beforeEach(() => {
      component.config = horizontalConfig();
      datum = component.getBarDatumFromIndex(2);
      alignTextSpy = vi
        .spyOn(component, 'alignTextInPositiveDirection')
        .mockReturnValue(undefined);
    });
    it('returns middle if bars are vertical', () => {
      component.config = verticalConfig();
      expect(component.getLabelTextAnchor(datum, bbox)).toEqual('middle');
    });
    describe('bars are horizontal', () => {
      beforeEach(() => {
        component.config = horizontalConfig();
      });
      it('calls alignTextInPositiveDirection once', () => {
        component.getLabelTextAnchor(datum, bbox);
        expect(alignTextSpy).toHaveBeenCalledTimes(1);
        expect(alignTextSpy).toHaveBeenCalledWith(datum, bbox);
      });
      it('returns start if text should be aligned in positive direction', () => {
        alignTextSpy.mockReturnValue(true);
        expect(component.getLabelTextAnchor(datum, bbox)).toEqual('start');
      });
      it('returns end if text should be aligned in negative direction', () => {
        alignTextSpy.mockReturnValue(false);
        expect(component.getLabelTextAnchor(datum, bbox)).toEqual('end');
      });
    });
  });

  describe('getLabelDominantBaseline()', () => {
    let datum: BarDatum<string>;
    let alignTextSpy: Mock;
    const bbox = { width: 0, height: 0 } as DOMRect;
    beforeEach(() => {
      alignTextSpy = vi
        .spyOn(component, 'alignTextInPositiveDirection')
        .mockReturnValue(undefined);
    });
    it('returns central if bars are horizontal', () => {
      component.config = horizontalConfig();
      datum = component.getBarDatumFromIndex(2);
      expect(component.getLabelDominantBaseline(datum, bbox)).toEqual(
        'central'
      );
    });
    describe('bars are vertical', () => {
      beforeEach(() => {
        component.config = verticalConfig();
        datum = component.getBarDatumFromIndex(2);
      });
      it('calls alignTextInPositiveDirection once', () => {
        component.getLabelDominantBaseline(datum, bbox);
        expect(alignTextSpy).toHaveBeenCalledTimes(1);
        expect(alignTextSpy).toHaveBeenCalledWith(datum, bbox);
      });
      it('returns text-after-edge if text should be aligned in positive direction', () => {
        alignTextSpy.mockReturnValue(true);
        expect(component.getLabelDominantBaseline(datum, bbox)).toEqual(
          'text-after-edge'
        );
      });
      it('returns text-before-edge if text should be aligned in negative direction', () => {
        alignTextSpy.mockReturnValue(false);
        expect(component.getLabelDominantBaseline(datum, bbox)).toEqual(
          'text-before-edge'
        );
      });
    });
  });

  describe('alignTextInPositiveDirection()', () => {
    let datum: BarDatum<string>;
    let zeroOrNonNumericSpy: Mock;
    let fitsOutsideSpy: Mock;
    const bbox = { width: 0, height: 0 } as DOMRect;
    beforeEach(() => {
      zeroOrNonNumericSpy = vi
        .spyOn(
          component,
          'positionZeroOrNonNumericValueLabelInPositiveDirection'
        )
        .mockReturnValue(undefined);
      fitsOutsideSpy = vi
        .spyOn(component, 'labelFitsOutsideBar')
        .mockReturnValue(undefined);
      component.config = horizontalConfig();
      datum = component.getBarDatumFromIndex(2);
    });
    describe('quantitative value is zero or non-numeric', () => {
      it('calls positionZeroOrNonNumericValueLabelInPositiveDirection once - value is 0', () => {
        datum.quantitative = 0;
        component.alignTextInPositiveDirection(datum, bbox);
        expect(zeroOrNonNumericSpy).toHaveBeenCalledTimes(1);
      });
      it('calls positionZeroOrNonNumericValueLabelInPositiveDirection once - value is non-numeric', () => {
        datum.quantitative = 'not a number' as any;
        component.alignTextInPositiveDirection(datum, bbox);
        expect(zeroOrNonNumericSpy).toHaveBeenCalledTimes(1);
      });
      it('returns the return value from positionZeroOrNonNumericValueLabelInPositiveDirection if quant value is non-numeric', () => {
        datum.quantitative = 'not a number' as any;
        zeroOrNonNumericSpy.mockReturnValue(true);
        component.alignTextInPositiveDirection(datum, bbox);
        expect(component.alignTextInPositiveDirection(datum, bbox)).toEqual(
          true
        );
      });
    });
    describe('quantitative value is not zero or non-numeric', () => {
      it('calls barLabelFitsOutsideBar once', () => {
        component.alignTextInPositiveDirection(datum, bbox);
        expect(fitsOutsideSpy).toHaveBeenCalledTimes(1);
        expect(fitsOutsideSpy).toHaveBeenCalledWith(datum, bbox);
      });
      describe('barLabelFitsOutsideBar returns true', () => {
        it('returns true if value is higher than 0', () => {
          fitsOutsideSpy.mockReturnValue(true);
          expect(component.alignTextInPositiveDirection(datum, bbox)).toEqual(
            true
          );
        });
        it('returns false if value is lower than 0', () => {
          datum.quantitative = -1;
          fitsOutsideSpy.mockReturnValue(true);
          expect(component.alignTextInPositiveDirection(datum, bbox)).toEqual(
            false
          );
        });
      });
      describe('barLabelFitsOutsideBar returns false', () => {
        it('returns false if value is higher than 0', () => {
          fitsOutsideSpy.mockReturnValue(false);
          expect(component.alignTextInPositiveDirection(datum, bbox)).toEqual(
            false
          );
        });
        it('returns true if value is lower than 0', () => {
          datum.quantitative = -1;
          fitsOutsideSpy.mockReturnValue(false);
          expect(component.alignTextInPositiveDirection(datum, bbox)).toEqual(
            true
          );
        });
      });
    });
  });

  describe('getLabelColor()', () => {
    let datum: BarDatum<string>;
    let fitsOutsideSpy: Mock;
    let higherContrastSpy: Mock;
    const bbox = { width: 0, height: 0 } as DOMRect;
    beforeEach(() => {
      fitsOutsideSpy = vi
        .spyOn(component, 'labelFitsOutsideBar')
        .mockReturnValue(undefined);
      vi.spyOn(component, 'getBarColor').mockReturnValue('blue');
      higherContrastSpy = vi
        .spyOn(ColorUtilities, 'getHigherContrastColorForBackground')
        .mockReturnValue(undefined);
      component.config = horizontalConfig();
      datum = component.getBarDatumFromIndex(2);
    });
    it('returns the default color if quant value is non-numeric', () => {
      datum.quantitative = 'not a number' as any;
      expect(component.getLabelColor(datum, bbox)).toEqual(
        component.config.labels.color.default
      );
    });
    it('returns the default color if quant value is 0', () => {
      datum.quantitative = 0;
      expect(component.getLabelColor(datum, bbox)).toEqual(
        component.config.labels.color.default
      );
    });
    describe('quant value is not 0 or non-numeric', () => {
      it('calls barLabelFitsOutsideBar once if', () => {
        component.getLabelColor(datum, bbox);
        expect(fitsOutsideSpy).toHaveBeenCalledTimes(1);
      });
      it('returns the default color if barLabelFitsOutsideBar returns true', () => {
        fitsOutsideSpy.mockReturnValue(true);
        expect(component.getLabelColor(datum, bbox)).toEqual(
          component.config.labels.color.default
        );
      });
      describe('barLabelFitsOutsideBar returns false', () => {
        beforeEach(() => {
          fitsOutsideSpy.mockReturnValue(false);
        });
        it('calls getBarColor once with the datum', () => {
          component.getLabelColor(datum, bbox);
          expect(component.getBarColor).toHaveBeenCalledTimes(1);
          expect(component.getBarColor).toHaveBeenCalledWith(datum);
        });
        it('calls getHigherContrastColorForBackground once with the correct values', () => {
          component.getLabelColor(datum, bbox);
          expect(
            ColorUtilities.getHigherContrastColorForBackground
          ).toHaveBeenCalledTimes(1);
          expect(
            ColorUtilities.getHigherContrastColorForBackground
          ).toHaveBeenCalledWith(
            'blue',
            component.config.labels.color.default,
            component.config.labels.color.withinBarAlternative
          );
        });
        it('returns the result of getHigherContrastColorForBackground', () => {
          higherContrastSpy.mockReturnValue('higher contrast');
          expect(component.getLabelColor(datum, bbox)).toEqual(
            'higher contrast'
          );
        });
      });
    });
  });

  describe('labelFitsOutsideBar()', () => {
    let datum: BarDatum<string>;
    let xSpy: Mock;
    let ySpy: Mock;
    const bbox = { width: 0, height: 0 } as DOMRect;
    beforeEach(() => {
      xSpy = vi.fn().mockName('x').mockReturnValue(10);
      ySpy = vi.fn().mockName('y').mockReturnValue(20);
      vi.spyOn(component, 'getBarToChartEdgeDistance').mockReturnValue(10);
      component.ranges = { x: [1, 2], y: [3, 4] };
      component.scales = {
        x: xSpy,
        y: ySpy,
      } as any;
    });
    describe('bars are horizontal', () => {
      beforeEach(() => {
        component.config = horizontalConfig();
        (component.config as any).labels = { offset: 4 };
        datum = component.getBarDatumFromIndex(2);
      });
      it('calls getBarToChartEdgeDistance once with the correct values - quant value is positive', () => {
        component.labelFitsOutsideBar(datum, bbox);
        expect(component.getBarToChartEdgeDistance).toHaveBeenCalledTimes(1);
        expect(component.getBarToChartEdgeDistance).toHaveBeenCalledWith(
          true,
          [1, 2],
          10
        );
      });
      it('calls getBarToChartEdgeDistance once with the correct values - quant value is negative', () => {
        datum.quantitative = -1;
        component.labelFitsOutsideBar(datum, bbox);
        expect(component.getBarToChartEdgeDistance).toHaveBeenCalledTimes(1);
        expect(component.getBarToChartEdgeDistance).toHaveBeenCalledWith(
          false,
          [1, 2],
          10
        );
      });
      it('returns true if the distance is greater than the label width and offset', () => {
        bbox.width = 5;
        expect(component.labelFitsOutsideBar(datum, bbox)).toEqual(true);
      });
      it('returns false if the distance is less than the label width and offset', () => {
        bbox.width = 20;
        expect(component.labelFitsOutsideBar(datum, bbox)).toEqual(false);
      });
    });
    describe('bars are vertical', () => {
      beforeEach(() => {
        component.config = verticalConfig();
        datum = component.getBarDatumFromIndex(2);
      });
      it('calls getBarToChartEdgeDistance once with the correct values - quant value is positive', () => {
        component.labelFitsOutsideBar(datum, bbox);
        expect(component.getBarToChartEdgeDistance).toHaveBeenCalledTimes(1);
        expect(component.getBarToChartEdgeDistance).toHaveBeenCalledWith(
          true,
          [3, 4],
          20
        );
      });
      it('calls getBarToChartEdgeDistance once with the correct values - quant value is negative', () => {
        datum.quantitative = -1;
        component.labelFitsOutsideBar(datum, bbox);
        expect(component.getBarToChartEdgeDistance).toHaveBeenCalledTimes(1);
        expect(component.getBarToChartEdgeDistance).toHaveBeenCalledWith(
          false,
          [3, 4],
          20
        );
      });
      it('returns true if the distance is less than the label height + offset', () => {
        bbox.height = 5;
        expect(component.labelFitsOutsideBar(datum, bbox)).toEqual(true);
      });
      it('returns false if the distance is greater than the label height', () => {
        bbox.height = 20;
        expect(component.labelFitsOutsideBar(datum, bbox)).toEqual(false);
      });
    });
  });

  describe('getBarToChartEdgeDistance()', () => {
    let range: [number, number];
    describe('if range[0] < range[1] (horizontal)', () => {
      beforeEach(() => {
        range = [10, 100];
      });
      describe('positive value', () => {
        it('returns 0 if the bar is beyond the far edge of the chart', () => {
          expect(component.getBarToChartEdgeDistance(true, range, 110)).toEqual(
            0
          );
        });
        it('returns the correct value if the bar is within the chart', () => {
          expect(component.getBarToChartEdgeDistance(true, range, 90)).toEqual(
            10
          );
        });
      });
      describe('negative value', () => {
        it('returns 0 if the bar is beyond the close edge of the chart', () => {
          expect(component.getBarToChartEdgeDistance(false, range, 0)).toEqual(
            0
          );
        });
        it('returns the correct value if the bar is within the chart', () => {
          expect(component.getBarToChartEdgeDistance(false, range, 20)).toEqual(
            10
          );
        });
      });
    });
    describe('if range[1] > range[0] (vertical)', () => {
      beforeEach(() => {
        range = [100, 10];
      });
      describe('positive value', () => {
        it('returns 0 if the bar is beyond the far edge of the chart', () => {
          expect(component.getBarToChartEdgeDistance(true, range, 110)).toEqual(
            0
          );
        });
        it('returns the correct value if the bar is within the chart', () => {
          expect(component.getBarToChartEdgeDistance(true, range, 90)).toEqual(
            10
          );
        });
      });
      describe('negative value', () => {
        it('returns 0 if the bar is beyond the close edge of the chart', () => {
          expect(component.getBarToChartEdgeDistance(false, range, 0)).toEqual(
            0
          );
        });
        it('returns the correct value if the bar is within the chart', () => {
          expect(component.getBarToChartEdgeDistance(false, range, 20)).toEqual(
            10
          );
        });
      });
    });
  });

  describe('getLabelX()', () => {
    let datum: BarDatum<string>;
    const bbox = { width: 0, height: 0 } as DOMRect;
    beforeEach(() => {
      vi.spyOn(component, 'getBarWidthOrdinal').mockReturnValue(10);
      vi.spyOn(component, 'getLabelQuantitativeAxisPosition').mockReturnValue(
        50
      );
    });
    describe('bars are horizontal', () => {
      beforeEach(() => {
        component.config = horizontalConfig();
        datum = component.getBarDatumFromIndex(2);
      });
      it('calls getLabelQuantitativeAxisPosition once with datum', () => {
        component.getLabelX(datum, bbox);
        expect(
          component.getLabelQuantitativeAxisPosition
        ).toHaveBeenCalledTimes(1);
        expect(component.getLabelQuantitativeAxisPosition).toHaveBeenCalledWith(
          datum,
          bbox
        );
      });
      it('returns the correct value', () => {
        expect(component.getLabelX(datum, bbox)).toEqual(50);
      });
    });
    describe('bars are vertical', () => {
      beforeEach(() => {
        component.config = verticalConfig();
        datum = component.getBarDatumFromIndex(2);
      });
      it('calls getBarWidthOrdinal once', () => {
        component.getLabelX(datum, bbox);
        expect(component.getBarWidthOrdinal).toHaveBeenCalledTimes(1);
      });
      it('returns the correct value', () => {
        expect(component.getLabelX(datum, bbox)).toEqual(5);
      });
    });
  });

  describe('getLabelY()', () => {
    let datum: BarDatum<string>;
    const bbox = { width: 0, height: 0 } as DOMRect;
    beforeEach(() => {
      vi.spyOn(component, 'getBarHeightOrdinal').mockReturnValue(10);
      vi.spyOn(component, 'getLabelQuantitativeAxisPosition').mockReturnValue(
        50
      );
    });
    describe('bars are horizontal', () => {
      beforeEach(() => {
        component.config = horizontalConfig();
        datum = component.getBarDatumFromIndex(2);
      });
      it('calls getBarHeightOrdinal once', () => {
        component.getLabelY(datum, bbox);
        expect(component.getBarHeightOrdinal).toHaveBeenCalledTimes(1);
      });
      it('returns the correct value', () => {
        expect(component.getLabelY(datum, bbox)).toEqual(5);
      });
    });
    describe('bars are vertical', () => {
      beforeEach(() => {
        component.config = verticalConfig();
        datum = component.getBarDatumFromIndex(2);
      });
      it('calls getLabelQuantitativeAxisPosition once with datum', () => {
        component.getLabelY(datum, bbox);
        expect(
          component.getLabelQuantitativeAxisPosition
        ).toHaveBeenCalledTimes(1);
        expect(component.getLabelQuantitativeAxisPosition).toHaveBeenCalledWith(
          datum,
          bbox
        );
      });
      it('returns the correct value', () => {
        expect(component.getLabelY(datum, bbox)).toEqual(50);
      });
    });
  });

  describe('getLabelQuantitativeAxisPosition()', () => {
    let datum: BarDatum<string>;
    let isZeroOrNonNumericSpy: Mock;
    const bbox = { width: 0, height: 0 } as DOMRect;
    beforeEach(() => {
      vi.spyOn(
        component,
        'getLabelPositionForZeroOrNonnumericValue'
      ).mockReturnValue(10);
      vi.spyOn(component, 'getLabelPositionForNumericValue').mockReturnValue(
        20
      );
      isZeroOrNonNumericSpy = vi
        .spyOn(component, 'isZeroOrNonNumeric')
        .mockReturnValue(undefined);
      component.config = horizontalConfig();
      datum = component.getBarDatumFromIndex(2);
    });
    describe('quantitative value is zero or non-numeric', () => {
      beforeEach(() => {
        isZeroOrNonNumericSpy.mockReturnValue(true);
      });
      it('calls isZeroOrNonNumeric once', () => {
        component.getLabelQuantitativeAxisPosition(datum, bbox);
        expect(component.isZeroOrNonNumeric).toHaveBeenCalledTimes(1);
      });
      it('calls getLabelPositionForZeroOrNonnumericValue once if value is zero', () => {
        isZeroOrNonNumericSpy.mockReturnValue(true);
        component.getLabelQuantitativeAxisPosition(datum, bbox);
        expect(
          component.getLabelPositionForZeroOrNonnumericValue
        ).toHaveBeenCalledTimes(1);
      });
      it('returns the value from getLabelPositionForZeroOrNonnumericValue', () => {
        expect(component.getLabelQuantitativeAxisPosition(datum, bbox)).toEqual(
          10
        );
      });
    });
    describe('quantitative value is numeric and not zero', () => {
      beforeEach(() => {
        isZeroOrNonNumericSpy.mockReturnValue(false);
      });
      it('calls getLabelPositionForNumericValue once', () => {
        component.getLabelQuantitativeAxisPosition(datum, bbox);
        expect(component.getLabelPositionForNumericValue).toHaveBeenCalledTimes(
          1
        );
        expect(component.getLabelPositionForNumericValue).toHaveBeenCalledWith(
          datum,
          bbox
        );
      });
      it('returns the value from getLabelPositionForNumericValue', () => {
        expect(component.getLabelQuantitativeAxisPosition(datum, bbox)).toEqual(
          20
        );
      });
    });
  });

  describe('getLabelPositionForZeroOrNonnumericValue()', () => {
    let positionSpy: Mock;
    beforeEach(() => {
      positionSpy = vi
        .spyOn(
          component,
          'positionZeroOrNonNumericValueLabelInPositiveDirection'
        )
        .mockReturnValue(undefined);
    });
    describe('bars are horizontal', () => {
      beforeEach(() => {
        component.config = horizontalConfig();
        component.config.labels.offset = 20;
      });
      it('calls positionZeroOrNonNumericValueLabelInPositiveDirection once', () => {
        component.getLabelPositionForZeroOrNonnumericValue();
        expect(positionSpy).toHaveBeenCalledTimes(1);
      });
      it('returns config.labels.offset if positionInPositiveDirection is true', () => {
        positionSpy.mockReturnValue(true);
        expect(component.getLabelPositionForZeroOrNonnumericValue()).toEqual(
          20
        );
      });
      it('returns -config.labels.offset if positionInPositiveDirection is false', () => {
        positionSpy.mockReturnValue(false);
        expect(component.getLabelPositionForZeroOrNonnumericValue()).toEqual(
          -20
        );
      });
    });
    describe('bars are vertical', () => {
      beforeEach(() => {
        component.config = verticalConfig();
        component.config.labels.offset = 20;
      });
      it('calls positionZeroOrNonNumericValueLabelInPositiveDirection once', () => {
        component.getLabelPositionForZeroOrNonnumericValue();
        expect(positionSpy).toHaveBeenCalledTimes(1);
      });
      it('returns config.labels.offset if positionInPositiveDirection is false', () => {
        positionSpy.mockReturnValue(false);
        expect(component.getLabelPositionForZeroOrNonnumericValue()).toEqual(
          20
        );
      });
      it('returns -config.labels.offset if positionInPositiveDirection is true', () => {
        positionSpy.mockReturnValue(true);
        expect(component.getLabelPositionForZeroOrNonnumericValue()).toEqual(
          -20
        );
      });
    });
  });

  describe('getLabelPositionForNumericValue()', () => {
    let datum: BarDatum<string>;
    let fitsOutsideSpy: Mock;
    const bbox = { width: 0, height: 0 } as DOMRect;
    beforeEach(() => {
      vi.spyOn(component, 'getLabelOrigin').mockReturnValue(50);
      fitsOutsideSpy = vi
        .spyOn(component, 'labelFitsOutsideBar')
        .mockReturnValue(undefined);
    });
    describe('bars are horizontal', () => {
      beforeEach(() => {
        component.config = horizontalConfig();
        datum = component.getBarDatumFromIndex(2);
        component.config.labels.offset = 20;
      });
      describe('quantitative value is positive', () => {
        it('calls barLabelFitsOutsideBar once', () => {
          component.getLabelPositionForNumericValue(datum, bbox);
          expect(component.getLabelOrigin).toHaveBeenCalledTimes(1);
          expect(component.getLabelOrigin).toHaveBeenCalledWith(datum, true);
        });
        it('returns the origin plus the offset if the label fits outside the bar', () => {
          fitsOutsideSpy.mockReturnValue(true);
          expect(
            component.getLabelPositionForNumericValue(datum, bbox)
          ).toEqual(70);
        });
        it('returns the origin minus the offset if the label fits inside the bar', () => {
          fitsOutsideSpy.mockReturnValue(false);
          expect(
            component.getLabelPositionForNumericValue(datum, bbox)
          ).toEqual(30);
        });
      });
      describe('quantitative value is negative', () => {
        beforeEach(() => {
          datum.quantitative = -1;
        });
        it('calls barLabelFitsOutsideBar once', () => {
          component.getLabelPositionForNumericValue(datum, bbox);
          expect(component.getLabelOrigin).toHaveBeenCalledTimes(1);
          expect(component.getLabelOrigin).toHaveBeenCalledWith(datum, false);
        });
        it('returns the origin minus the offset if the label fits outside the bar', () => {
          fitsOutsideSpy.mockReturnValue(true);
          expect(
            component.getLabelPositionForNumericValue(datum, bbox)
          ).toEqual(30);
        });
        it('returns the origin plus the offset if the label fits inside the bar', () => {
          fitsOutsideSpy.mockReturnValue(false);
          expect(
            component.getLabelPositionForNumericValue(datum, bbox)
          ).toEqual(70);
        });
      });
    });
    describe('bars are vertical', () => {
      beforeEach(() => {
        component.config = verticalConfig();
        datum = component.getBarDatumFromIndex(2);
        component.config.labels.offset = 20;
      });
      describe('quantitative value is positive', () => {
        it('returns the origin minus the offset if the label fits outside the bar', () => {
          fitsOutsideSpy.mockReturnValue(true);
          expect(
            component.getLabelPositionForNumericValue(datum, bbox)
          ).toEqual(30);
        });
        it('returns the origin plus the offset if the label fits inside the bar', () => {
          fitsOutsideSpy.mockReturnValue(false);
          expect(
            component.getLabelPositionForNumericValue(datum, bbox)
          ).toEqual(70);
        });
      });
      describe('quantitative value is negative', () => {
        beforeEach(() => {
          datum.quantitative = -1;
        });
        it('returns the origin plus the offset if the label fits outside the bar', () => {
          fitsOutsideSpy.mockReturnValue(true);
          expect(
            component.getLabelPositionForNumericValue(datum, bbox)
          ).toEqual(70);
        });
        it('returns the origin minus the offset if the label fits inside the bar', () => {
          fitsOutsideSpy.mockReturnValue(false);
          expect(
            component.getLabelPositionForNumericValue(datum, bbox)
          ).toEqual(30);
        });
      });
    });
  });

  describe('getLabelOrigin', () => {
    let datum: BarDatum<string>;
    beforeEach(() => {
      vi.spyOn(component, 'getBarDimensionQuantitative').mockReturnValue(10);
    });
    describe('if bars are horizontal', () => {
      beforeEach(() => {
        component.config = horizontalConfig();
        datum = component.getBarDatumFromIndex(2);
        component.config.labels.offset = 20;
      });
      it('calls getBarDimensionQuantitative once with datum and x if value is positive', () => {
        component.getLabelOrigin(datum, true);
        expect(component.getBarDimensionQuantitative).toHaveBeenCalledTimes(1);
        expect(component.getBarDimensionQuantitative).toHaveBeenCalledWith(
          datum,
          'x'
        );
      });
      it('returns the value from getBarHeightQuantitative for positive values', () => {
        expect(component.getLabelOrigin(datum, true)).toBe(10);
      });
      it('returns zero for values that are not positive', () => {
        expect(component.getLabelOrigin(datum, false)).toBe(0);
      });
    });
    describe('if bars are vertical', () => {
      beforeEach(() => {
        component.config = verticalConfig();
        datum = component.getBarDatumFromIndex(2);
        component.config.labels.offset = 20;
      });
      it('calls getBarDimensionQuantitative once with datum and y if value is negative', () => {
        component.getLabelOrigin(datum, false);
        expect(component.getBarDimensionQuantitative).toHaveBeenCalledTimes(1);
        expect(component.getBarDimensionQuantitative).toHaveBeenCalledWith(
          datum,
          'y'
        );
      });
      it('returns zero for positive values', () => {
        expect(component.getLabelOrigin(datum, true)).toBe(0);
      });
      it('returns the value from getBarHeightQuantitative for negative values', () => {
        expect(component.getLabelOrigin(datum, false)).toBe(10);
      });
    });
  });

  describe('positionZeroOrNonNumericValueLabelInPositiveDirection', () => {
    let quantDomainSpy: Mock;
    beforeEach(() => {
      quantDomainSpy = vi
        .spyOn(component, 'getQuantitativeDomainFromScale')
        .mockReturnValue(undefined);
      component.config = horizontalConfig();
    });
    it('returns true if some values are positive', () => {
      expect(
        component.positionZeroOrNonNumericValueLabelInPositiveDirection()
      ).toEqual(true);
    });
    describe('no values are positive', () => {
      it('returns true if the domain max is > 0 and all values are zero or non-numeric', () => {
        component.config.quantitative.values = [
          undefined,
          0,
          0,
          null,
          'hello',
        ] as any;
        quantDomainSpy.mockReturnValue([-10, 10]);
        expect(
          component.positionZeroOrNonNumericValueLabelInPositiveDirection()
        ).toEqual(true);
      });
      it('returns false if domain max is >= 0 and all values are zero or non-numeric', () => {
        component.config.quantitative.values = [
          undefined,
          0,
          0,
          null,
          'hello',
        ] as any;
        quantDomainSpy.mockReturnValue([-10, -2]);
        expect(
          component.positionZeroOrNonNumericValueLabelInPositiveDirection()
        ).toEqual(false);
      });
      it('returns false if the domain max is > 0 and values are not all zero or non-numeric', () => {
        component.config.quantitative.values = [-1, -2, -10, -8];
        quantDomainSpy.mockReturnValue([-10, 2]);
        expect(
          component.positionZeroOrNonNumericValueLabelInPositiveDirection()
        ).toEqual(false);
      });
    });
  });
});
