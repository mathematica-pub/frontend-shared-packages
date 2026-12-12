import { ElementRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ChartLayoutService,
  XyChartComponent,
  XyChartScalesService,
} from 'vizmarks';
import { OrdinalAxisStub } from '../../testing/stubs/ordinal-axis.stub';

describe('the OrdinalAxis mixin', () => {
  let abstractClass: OrdinalAxisStub<string>;
  const mockElementRef = {
    nativeElement: {
      querySelector: jasmine.createSpy('querySelector'),
      style: {},
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        OrdinalAxisStub,
        XyChartComponent,
        ChartLayoutService,
        XyChartScalesService,
        { provide: ElementRef, useValue: mockElementRef },
      ],
    });
    abstractClass = TestBed.inject(OrdinalAxisStub);
  });

  it('should be created', () => {
    expect(abstractClass).toBeTruthy();
  });
});
