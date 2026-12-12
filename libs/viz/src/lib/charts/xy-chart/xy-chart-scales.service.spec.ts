/* eslint-disable @typescript-eslint/no-explicit-any */
import { NgZone, provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { XyChartScales, XyChartScalesService } from './xy-chart-scales.service';

describe('XyChartScalesService', () => {
  let service: XyChartScalesService;
  const x = (() => 'x') as any;
  const y = (() => 'y') as any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZoneChangeDetection(), XyChartScalesService],
    });
    service = TestBed.inject(XyChartScalesService);
  });

  it('does not emit before scales exist', () => {
    const values: XyChartScales[] = [];
    service.scales$.subscribe((s) => values.push(s));
    expect(values).toEqual([]);
    expect(service.scales()).toBeNull();
  });

  it('merges partial updates and emits each one synchronously', () => {
    const values: XyChartScales[] = [];
    service.scales$.subscribe((s) => values.push(s));
    service.updateScales({ x, useTransition: false });
    expect(values.length).toBe(1);
    service.updateScales({ y });
    service.updateScales({ useTransition: true });
    expect(values as any).toEqual([
      { x, useTransition: false },
      { x, y, useTransition: false },
      { x, y, useTransition: true },
    ]);
    expect(service.scales()).toBe(values[2]);
  });

  it('emits the current scales synchronously to a late subscriber', () => {
    service.updateScales({ x, y, useTransition: false });
    const values: XyChartScales[] = [];
    service.scales$.subscribe((s) => values.push(s));
    expect(values).toEqual([{ x, y, useTransition: false }]);
  });

  it('emits again when an update does not change any value', () => {
    const values: XyChartScales[] = [];
    service.scales$.subscribe((s) => values.push(s));
    service.updateScales({ x, y, useTransition: false });
    service.updateScales({ x, y, useTransition: false });
    expect(values.length).toBe(2);
  });

  it('emits inside the Angular zone when updated from outside it', () => {
    const inZone: boolean[] = [];
    service.scales$.subscribe(() => inZone.push(NgZone.isInAngularZone()));
    TestBed.inject(NgZone).runOutsideAngular(() =>
      service.updateScales({ x, y })
    );
    expect(inZone).toEqual([true]);
  });
});
