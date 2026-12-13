import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ChartLayoutService } from '../chart/chart-layout.service';
import { MapChartScalesService } from './map-chart-scales.service';
import { MapChartComponent } from './map-chart.component';

@Component({
  selector: 'vic-test-two-charts',
  template: `
    <vic-map-chart></vic-map-chart>
    <vic-map-chart></vic-map-chart>
  `,
  imports: [MapChartComponent],
})
class TwoChartsComponent {}

describe('MapChartComponent', () => {
  it('gives each chart its own layout and scales services', () => {
    const fixture = TestBed.createComponent(TwoChartsComponent);
    fixture.detectChanges();
    const [a, b] = fixture.debugElement
      .queryAll(By.directive(MapChartComponent))
      .map((chart) => chart.injector);
    expect(a.get(ChartLayoutService)).not.toBe(b.get(ChartLayoutService));
    expect(a.get(MapChartScalesService)).not.toBe(b.get(MapChartScalesService));
  });

  it('connects its svg element to the layout service', () => {
    const fixture = TestBed.createComponent(MapChartComponent);
    fixture.detectChanges();
    expect(
      fixture.debugElement.injector.get(ChartLayoutService).svgElement()
    ).toBe(fixture.nativeElement.querySelector('svg'));
  });
});
