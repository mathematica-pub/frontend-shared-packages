/* eslint-disable @typescript-eslint/no-explicit-any */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapChartComponent } from './map-chart.component';

describe('MapChartComponent', () => {
  let component: MapChartComponent<any>;
  let fixture: ComponentFixture<MapChartComponent<any>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapChartComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MapChartComponent);
    component = fixture.componentInstance;
  });

  describe('updateAttributeProperties', () => {
    it('emits the new properties from attributeProperties$', () => {
      const emitted: any[] = [];
      component.attributeProperties$.subscribe((p) => emitted.push(p));
      component.updateAttributeProperties({
        scale: 'test scale',
        config: 'test config',
      } as any);
      expect(emitted).toEqual([
        { scale: undefined, config: undefined },
        { scale: 'test scale', config: 'test config' },
      ]);
    });
  });
});
