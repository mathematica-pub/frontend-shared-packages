import type { Mock } from 'vitest';
/* eslint-disable @typescript-eslint/no-explicit-any */
import { ElementRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { XyChartComponent } from '@mathstack/viz';
import { XyAxisStub } from '../../testing/stubs/xy-axis.stub';
import { Ticks } from '../ticks/ticks';
import { VicXOrdinalAxisConfigBuilder } from '../x-ordinal/x-ordinal-axis-builder';
import { VicXQuantitativeAxisConfigBuilder } from '../x-quantitative/x-quantitative-axis-builder';

describe('the XyAxis abstract class', () => {
  let abstractClass: XyAxisStub<number, Ticks<number>>;
  const mockElementRef = {
    nativeElement: {
      querySelector: vi.fn().mockName('querySelector'),
      style: {},
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        XyAxisStub,
        XyChartComponent,
        { provide: ElementRef, useValue: mockElementRef },
      ],
    });
    abstractClass = TestBed.inject(XyAxisStub);
  });

  describe('initFromConfig', () => {
    beforeEach(() => {
      vi.spyOn(abstractClass, 'drawMarks').mockReturnValue(undefined);
    });
    it('calls drawMarks once', () => {
      abstractClass.initFromConfig();
      expect(abstractClass.drawMarks).toHaveBeenCalledTimes(1);
    });
  });

  describe('setAxisFromScaleAndConfig', () => {
    let tickSizeOuterSpy: Mock;
    beforeEach(() => {
      tickSizeOuterSpy = vi
        .fn()
        .mockName('tickSizeOuter')
        .mockReturnValue('tick size' as any);
      abstractClass.axisFunction = () => {
        return {
          tickSizeOuter: tickSizeOuterSpy,
        };
      };
      vi.spyOn(abstractClass, 'setTicks').mockReturnValue(undefined);
      abstractClass.scale = 'class scale' as any;
    });
    it('calls tickSizeOuter once with the correct value if tickSizeOuter is defined', () => {
      abstractClass.config = new VicXOrdinalAxisConfigBuilder()
        .ticks((t) => t.sizeOuter(3))
        .getConfig();
      abstractClass.setAxisFromScaleAndConfig();
      expect(tickSizeOuterSpy).toHaveBeenCalledTimes(1);
      expect(tickSizeOuterSpy).toHaveBeenCalledWith(3);
    });
    it('does not call tickSizeOuter if tickSizeOuter is undefined', () => {
      tickSizeOuterSpy.mockClear();
      abstractClass.config =
        new VicXQuantitativeAxisConfigBuilder().getConfig();
      abstractClass.setAxisFromScaleAndConfig();
      expect(tickSizeOuterSpy).not.toHaveBeenCalled();
    });
    it('calls setTicks once with tickFormat if tickFormat is truthy', () => {
      abstractClass.config = new VicXOrdinalAxisConfigBuilder()
        .ticks((t) => t.format('.1f'))
        .getConfig();
      abstractClass.setAxisFromScaleAndConfig();
      expect(abstractClass.setTicks).toHaveBeenCalledTimes(1);
      expect(abstractClass.setTicks).toHaveBeenCalledWith('.1f');
    });
    it('does not call setTicks if tickFormat is falsy', () => {
      abstractClass.config = new VicXOrdinalAxisConfigBuilder().getConfig();
      abstractClass.setAxisFromScaleAndConfig();
      expect(abstractClass.setTicks).not.toHaveBeenCalled();
    });
  });

  describe('drawMarks', () => {
    beforeEach(() => {
      vi.spyOn(abstractClass, 'setAxisFunction').mockReturnValue(undefined);
      vi.spyOn(abstractClass, 'setTranslate').mockReturnValue(undefined);
      vi.spyOn(abstractClass, 'setScale').mockReturnValue(undefined);
      vi.spyOn(abstractClass, 'setAxisFromScaleAndConfig').mockReturnValue(
        undefined
      );
      vi.spyOn(abstractClass, 'drawAxis').mockReturnValue(undefined);
      abstractClass.config = {
        grid: true,
      } as any;
    });
    it('calls setAxisFunction once', () => {
      abstractClass.initFromConfig();
      expect(abstractClass.setAxisFunction).toHaveBeenCalledTimes(1);
    });
    it('calls setTranslate once', () => {
      abstractClass.initFromConfig();
      expect(abstractClass.setTranslate).toHaveBeenCalledTimes(1);
    });
    it('calls setScale once', () => {
      abstractClass.drawMarks();
      expect(abstractClass.setScale).toHaveBeenCalledTimes(1);
    });
    it('calls setAxisFromScaleAndConfig once', () => {
      abstractClass.drawMarks();
      expect(abstractClass.setAxisFromScaleAndConfig).toHaveBeenCalledTimes(1);
    });
    it('calls drawAxis once', () => {
      abstractClass.drawMarks();
      expect(abstractClass.drawAxis).toHaveBeenCalledTimes(1);
    });
  });
});
