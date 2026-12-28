import type { MockInstance } from 'vitest';
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NumberDimension } from './number-dimension';

class ConcreteNumberDimension<Datum> extends NumberDimension<Datum> {
  setPropertiesFromData(data: Datum[], ...args: any): void {
    return;
  }
}

describe('NumberDimension', () => {
  let dimension: ConcreteNumberDimension<number>;
  beforeEach(() => {
    dimension = new ConcreteNumberDimension<number>('number');
  });

  describe('setDomain', () => {
    let calcSpy: MockInstance;
    beforeEach(() => {
      calcSpy = vi
        .spyOn(dimension as any, 'getCalculatedDomain')
        .mockReturnValue([10, 50]);
      vi.spyOn(dimension as any, 'setDomainIncludesZero').mockReturnValue(
        undefined
      );
    });
    describe('user did not specify domain', () => {
      beforeEach(() => {
        dimension.values = [1, 2, 3, 4, 5];
      });
      describe('valuesOverride is defined', () => {
        beforeEach(() => {
          dimension.setDomain([20, 80]);
        });
        it('calls getCalculatedDomain once with correct value', () => {
          expect((dimension as any).getCalculatedDomain).toHaveBeenCalledTimes(
            1
          );
          expect((dimension as any).getCalculatedDomain).toHaveBeenCalledWith([
            20, 80,
          ]);
        });
        it('sets calculatedDomain to the return value of getCalculatedDomain', () => {
          expect((dimension as any).calculatedDomain).toEqual([10, 50]);
        });
        it('calls setDomainIncludesZero once', () => {
          expect(
            (dimension as any).setDomainIncludesZero
          ).toHaveBeenCalledTimes(1);
        });
      });
      describe('valuesOverride is not defined', () => {
        beforeEach(() => {
          dimension.setDomain();
        });
        it('calls getCalculatedDomain once with correct value', () => {
          expect((dimension as any).getCalculatedDomain).toHaveBeenCalledTimes(
            1
          );
          expect((dimension as any).getCalculatedDomain).toHaveBeenCalledWith([
            1, 5,
          ]);
        });
        it('sets calculatedDomain to the return value of getCalculatedDomain', () => {
          expect((dimension as any).calculatedDomain).toEqual([10, 50]);
        });
        it('calls setDomainIncludesZero once', () => {
          expect(
            (dimension as any).setDomainIncludesZero
          ).toHaveBeenCalledTimes(1);
        });
      });
    });
    describe('user specified domain', () => {
      describe('valuesOverride is defined', () => {
        beforeEach(() => {
          (dimension as any).domain = [5, 1];
          dimension.setDomain([20, 80]);
        });
        it('calls getCalculatedDomain once with correct value', () => {
          expect((dimension as any).getCalculatedDomain).toHaveBeenCalledTimes(
            1
          );
          expect((dimension as any).getCalculatedDomain).toHaveBeenCalledWith([
            5, 1,
          ]);
        });
        it('sets calculatedDomain to the return value of getCalculatedDomain', () => {
          expect((dimension as any).calculatedDomain).toEqual([10, 50]);
        });
        it('calls setDomainIncludesZero once', () => {
          expect(
            (dimension as any).setDomainIncludesZero
          ).toHaveBeenCalledTimes(1);
        });
      });
      describe('valuesOverride is not defined', () => {
        beforeEach(() => {
          (dimension as any).domain = [5, 1];
          dimension.setDomain();
        });
        it('calls getCalculatedDomain once with correct value', () => {
          expect((dimension as any).getCalculatedDomain).toHaveBeenCalledTimes(
            1
          );
          expect((dimension as any).getCalculatedDomain).toHaveBeenCalledWith([
            5, 1,
          ]);
        });
        it('sets calculatedDomain to the return value of getCalculatedDomain', () => {
          expect((dimension as any).calculatedDomain).toEqual([10, 50]);
        });
        it('calls setDomainIncludesZero once', () => {
          expect(
            (dimension as any).setDomainIncludesZero
          ).toHaveBeenCalledTimes(1);
        });
      });
    });
  });

  describe('getCalculatedDomain', () => {
    describe('includeZeroInDomain is true', () => {
      beforeEach(() => {
        (dimension as any).includeZeroInDomain = true;
      });
      it('returns a domain that includes zero, case: both values are positive', () => {
        const result = (dimension as any).getCalculatedDomain([1, 5]);
        expect(result).toEqual([0, 5]);
      });
      it('returns a domain that includes zero, case: both values are negative', () => {
        const result = (dimension as any).getCalculatedDomain([-5, -1]);
        expect(result).toEqual([-5, 0]);
      });
      it('returns a domain that includes zero, case: one value is negative and one is positive', () => {
        const result = (dimension as any).getCalculatedDomain([-5, 5]);
        expect(result).toEqual([-5, 5]);
      });
    });
    it('returns the input domain if includeZeroInDomain is false', () => {
      (dimension as any).includeZeroInDomain = false;
      const result = (dimension as any).getCalculatedDomain([20, 80]);
      expect(result).toEqual([20, 80]);
    });
  });

  describe('setDomainIncludesZero', () => {
    it('sets domainIncludesZero to true if zero is in the domain', () => {
      (dimension as any).calculatedDomain = [0, 5];
      (dimension as any).setDomainIncludesZero();
      expect((dimension as any).domainIncludesZero).toBe(true);
    });
    it('sets domainIncludesZero to true if zero is in the domain', () => {
      (dimension as any).calculatedDomain = [-5, 5];
      (dimension as any).setDomainIncludesZero();
      expect((dimension as any).domainIncludesZero).toBe(true);
    });
    it('sets domainIncludesZero to true if zero is in the domain', () => {
      (dimension as any).calculatedDomain = [-5, 0];
      (dimension as any).setDomainIncludesZero();
      expect((dimension as any).domainIncludesZero).toBe(true);
    });
    it('sets domainIncludesZero to false if zero is not in the domain', () => {
      (dimension as any).calculatedDomain = [-5, -1];
      (dimension as any).setDomainIncludesZero();
      expect((dimension as any).domainIncludesZero).toBe(false);
    });
  });
});
