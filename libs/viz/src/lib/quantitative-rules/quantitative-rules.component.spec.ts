/* eslint-disable @typescript-eslint/no-explicit-any */
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { XyChartComponent } from '../charts/xy-chart/xy-chart.component';
import { QuantitativeRulesComponent } from './quantitative-rules.component';

describe('QuantitativeRulesComponent', () => {
  let component: QuantitativeRulesComponent<any>;
  let fixture: ComponentFixture<QuantitativeRulesComponent<any>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [QuantitativeRulesComponent],
      providers: [XyChartComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(QuantitativeRulesComponent);
    component = fixture.componentInstance;
  });

  describe('drawMarks()', () => {
    beforeEach(() => {
      vi.spyOn(component, 'getTransitionDuration').mockReturnValue(50);
      vi.spyOn(component, 'drawRules').mockReturnValue(undefined);
      vi.spyOn(component, 'drawLabels').mockReturnValue(undefined);
      vi.spyOn(component, 'chartScalesMatchConfigOrientation').mockReturnValue(
        true
      );
      component.config = {
        data: [1, 2, 3],
        labels: true,
      } as any;
    });
    it('calls getTransitionDuration once', () => {
      component.drawMarks();
      expect(component.getTransitionDuration).toHaveBeenCalledTimes(1);
    });
    it('calls drawRules once with transitionDuration', () => {
      component.drawMarks();
      expect(component.drawRules).toHaveBeenCalledTimes(1);
      expect(component.drawRules).toHaveBeenCalledWith(50);
    });
    it('calls drawLabels once with transitionDuration if config.labels is truthy', () => {
      component.drawMarks();
      expect(component.drawLabels).toHaveBeenCalledTimes(1);
      expect(component.drawLabels).toHaveBeenCalledWith(50);
    });
  });
});
