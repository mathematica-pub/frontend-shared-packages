import { ComponentFixture, TestBed } from '@angular/core/testing';
import { XyChartScalesService } from '../charts/xy-chart/xy-chart-scales.service';
import { XyBackgroundComponent } from './xy-background.component';

describe('XyBackgroundComponent', () => {
  let component: XyBackgroundComponent;
  let fixture: ComponentFixture<XyBackgroundComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [XyBackgroundComponent],
      providers: [XyChartScalesService],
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
