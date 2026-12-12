/* eslint-disable  @typescript-eslint/no-explicit-any */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { XyChartComponent } from './xy-chart.component';

describe('XyChartComponent', () => {
  let component: XyChartComponent;
  let fixture: ComponentFixture<XyChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [XyChartComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(XyChartComponent);
    component = fixture.componentInstance;
  });

  describe('updateScales', () => {
    it('merges the update into the current scales and emits from scales$', () => {
      const emitted: any[] = [];
      component.scales$.subscribe((scales) => emitted.push(scales));
      component.updateScales({ x: 1, y: 2, categorical: 3 } as any);
      component.updateScales({ x: 4 } as any);
      expect(emitted).toEqual([
        { x: 1, y: 2, categorical: 3 },
        { x: 4, y: 2, categorical: 3 },
      ]);
    });
  });
});
