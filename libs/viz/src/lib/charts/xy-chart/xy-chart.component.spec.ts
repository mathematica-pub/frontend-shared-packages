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
    beforeEach(() => {
      (component as any).scales.next({ x: 1, y: 2, categorical: 3 } as any);
    });
    it('calls next on scales', () => {
      vi.spyOn((component as any).scales, 'next').mockReturnValue(undefined);
      component.updateScales({ x: 4 } as any);
      expect((component as any).scales.next).toHaveBeenCalledTimes(1);
      expect((component as any).scales.next).toHaveBeenCalledWith({
        x: 4,
        y: 2,
        categorical: 3,
      } as any);
    });
  });
});
