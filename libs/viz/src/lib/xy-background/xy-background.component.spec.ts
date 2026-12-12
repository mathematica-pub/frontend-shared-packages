import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChartLayoutService } from '../charts/chart/chart-layout.service';
import { XyChartScalesService } from '../charts/xy-chart/xy-chart-scales.service';
import { XyChartComponent } from '../charts/xy-chart/xy-chart.component';
import { XyBackgroundComponent } from './xy-background.component';

describe('XyBackgroundComponent', () => {
  let component: XyBackgroundComponent;
  let fixture: ComponentFixture<XyBackgroundComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [XyBackgroundComponent],
      providers: [XyChartComponent, ChartLayoutService, XyChartScalesService],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(XyBackgroundComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
