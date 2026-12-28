/* eslint-disable @typescript-eslint/no-explicit-any */
import { NumberChartPositionDimension } from '../../data-dimensions/continuous-quantitative/number-chart-position/number-chart-position';
import { OrdinalChartPositionDimension } from '../../data-dimensions/ordinal/ordinal-chart-position/ordinal-chart-position';
import { OrdinalVisualValueDimension } from '../../data-dimensions/ordinal/ordinal-visual-value/ordinal-visual-value';
import { VicBarsConfigBuilder } from './bars-builder';
import { BarsConfig } from './bars-config';

type Datum = {
  value: number;
  state: string;
};
const data = [
  { value: 1, state: 'AL' },
  { value: 2, state: 'AK' },
  { value: 3, state: 'AZ' },
  { value: 4, state: 'CA' },
  { value: 5, state: 'CO' },
  { value: 6, state: 'CO' },
];
function getNewConfig(): BarsConfig<Datum, string> {
  return new VicBarsConfigBuilder<Datum, string>()
    .data(data)
    .horizontal((bars) =>
      bars
        .x((dimension) => dimension.valueAccessor((d) => d.value))
        .y((dimension) => dimension.valueAccessor((d) => d.state))
    )
    .getConfig();
}

describe('BarsConfig', () => {
  let config: BarsConfig<Datum, string>;

  describe('init()', () => {
    beforeEach(() => {
      vi.spyOn(
        BarsConfig.prototype as any,
        'setDimensionPropertiesFromData'
      ).mockReturnValue(undefined);
      vi.spyOn(BarsConfig.prototype as any, 'setValueIndices').mockReturnValue(
        undefined
      );
      vi.spyOn(
        BarsConfig.prototype as any,
        'setHasNegativeValues'
      ).mockReturnValue(undefined);
      vi.spyOn(
        BarsConfig.prototype as any,
        'setBarsKeyFunction'
      ).mockReturnValue(undefined);
      config = getNewConfig();
    });
    it('calls setDimensionPropertiesFromData once', () => {
      expect(
        (config as any).setDimensionPropertiesFromData
      ).toHaveBeenCalledTimes(1);
    });
    it('calls setValueIndices once', () => {
      expect((config as any).setValueIndices).toHaveBeenCalledTimes(1);
    });
    it('calls setHasNegativeValues once', () => {
      expect((config as any).setHasNegativeValues).toHaveBeenCalledTimes(1);
    });
    it('calls setBarsKeyFunction once', () => {
      expect((config as any).setBarsKeyFunction).toHaveBeenCalledTimes(1);
    });
  });

  describe('setDimensionPropertiesFromData()', () => {
    beforeEach(() => {
      vi.spyOn(
        BarsConfig.prototype as any,
        'initPropertiesFromData'
      ).mockReturnValue(undefined);
      vi.spyOn(
        NumberChartPositionDimension.prototype as any,
        'setPropertiesFromData'
      ).mockReturnValue(undefined);
      vi.spyOn(
        OrdinalChartPositionDimension.prototype as any,
        'setPropertiesFromData'
      ).mockReturnValue(undefined);
      vi.spyOn(
        OrdinalVisualValueDimension.prototype as any,
        'setPropertiesFromData'
      ).mockReturnValue(undefined);
      config = getNewConfig();
      (config as any).setDimensionPropertiesFromData();
    });
    it('calls quantitative.setPropertiesFromData once', () => {
      expect(config.quantitative.setPropertiesFromData).toHaveBeenCalledTimes(
        1
      );
      expect(config.quantitative.setPropertiesFromData).toHaveBeenCalledWith(
        data
      );
    });
    it('calls ordinal.setPropertiesFromData once', () => {
      expect(config.ordinal.setPropertiesFromData).toHaveBeenCalledTimes(1);
      expect(config.ordinal.setPropertiesFromData).toHaveBeenCalledWith(
        data,
        true
      );
    });
    it('calls categorical.setPropertiesFromData once', () => {
      expect(config.color.setPropertiesFromData).toHaveBeenCalledTimes(1);
      expect(config.color.setPropertiesFromData).toHaveBeenCalledWith(data);
    });
  });

  describe('setValueIndices()', () => {
    beforeEach(() => {
      vi.spyOn(
        BarsConfig.prototype as any,
        'initPropertiesFromData'
      ).mockReturnValue(undefined);
    });
    it('returns the value indices of datums with unique ordinal values', () => {
      config = getNewConfig();
      (config as any).setDimensionPropertiesFromData();
      (config as any).setValueIndices();
      expect(config.valueIndices).toEqual([0, 1, 2, 3, 4]);
    });
    it('sets valueIndices to the correct array when ordinal domain is limited by user', () => {
      config = new VicBarsConfigBuilder<Datum, string>()
        .data(data)
        .horizontal((bars) =>
          bars
            .x((dimension) => dimension.valueAccessor((d) => d.value))
            .y((dimension) =>
              dimension.valueAccessor((d) => d.state).domain(['AL', 'AZ', 'CA'])
            )
        )
        .getConfig();
      (config as any).setDimensionPropertiesFromData();
      (config as any).setValueIndices();
      expect(config.valueIndices).toEqual([0, 2, 3]);
    });
  });

  describe('setHasNegativeValues()', () => {
    beforeEach(() => {
      vi.spyOn(
        BarsConfig.prototype as any,
        'initPropertiesFromData'
      ).mockReturnValue(undefined);
      config = getNewConfig();
    });
    it('returns false if all values are positive', () => {
      config.quantitative.values = [1, 2, 3, 4, 5];
      (config as any).setHasNegativeValues();
      expect(config.hasNegativeValues).toBe(false);
    });
    it('returns true if any values are negative', () => {
      config.quantitative.values = [1, 2, -3, 4, 5];
      (config as any).setHasNegativeValues();
      expect(config.hasNegativeValues).toBe(true);
    });
  });
});
