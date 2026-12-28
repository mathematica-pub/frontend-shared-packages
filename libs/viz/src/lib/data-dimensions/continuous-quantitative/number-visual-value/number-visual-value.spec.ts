/* eslint-disable @typescript-eslint/no-explicit-any */
import { NumberVisualValueDimension } from './number-visual-value';
import { NumberVisualValueDimensionBuilder } from './number-visual-value-builder';

describe('NumberVisualValueDimension', () => {
  let dimension: NumberVisualValueDimension<number, number>;
  beforeEach(() => {
    dimension = new NumberVisualValueDimensionBuilder<number, number>()
      .valueAccessor((d) => d)
      .range([0, 100])
      ._build('Test');
  });
  describe('setPropertiesFromData', () => {
    beforeEach(() => {
      vi.spyOn(dimension as any, 'setValues').mockReturnValue(undefined);
      vi.spyOn(dimension as any, 'setDomain').mockReturnValue(undefined);
      vi.spyOn(dimension as any, 'setScale').mockReturnValue(undefined);
    });
    it('calls setValues once', () => {
      dimension.setPropertiesFromData([1, 2, 3, 4, 5]);
      expect((dimension as any).setValues).toHaveBeenCalledTimes(1);
      expect((dimension as any).setValues).toHaveBeenCalledWith([
        1, 2, 3, 4, 5,
      ]);
    });
    it('calls setDomain once', () => {
      dimension.setPropertiesFromData([1, 2, 3, 4, 5]);
      expect((dimension as any).setDomain).toHaveBeenCalledTimes(1);
    });
    it('calls setScale once', () => {
      dimension.setPropertiesFromData([1, 2, 3, 4, 5]);
      expect((dimension as any).setScale).toHaveBeenCalledTimes(1);
    });
  });
});
