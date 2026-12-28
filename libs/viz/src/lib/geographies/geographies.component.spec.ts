/* eslint-disable  @typescript-eslint/no-explicit-any */
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapChartComponent } from '../charts/map-chart/map-chart.component';
import { VicGeographiesConfigBuilder } from './config/geographies-builder';
import { GeographiesComponent } from './geographies.component';

type Datum = {
  value: number;
  state: string;
};

describe('GeographiesComponent', () => {
  let component: GeographiesComponent<any, any, any>;
  let fixture: ComponentFixture<GeographiesComponent<any, any, any>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [GeographiesComponent],
      providers: [MapChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GeographiesComponent);
    component = fixture.componentInstance;
  });

  describe('initFromConfig()', () => {
    beforeEach(() => {
      vi.spyOn(component, 'setChartScalesFromRanges').mockReturnValue(
        undefined
      );
      vi.spyOn(component, 'updateChartAttributeProperties').mockReturnValue(
        undefined
      );
      component.config = new VicGeographiesConfigBuilder<
        Datum,
        {
          name: string;
        }
      >()
        .boundary('boundary' as any)
        .featureIndexAccessor((d) => d.properties.name)
        .attributeDataLayer((layer) =>
          layer
            .equalValueRangesBins((dimension) =>
              dimension.valueAccessor((d) => d.value).numBins(5)
            )
            .geographyIndexAccessor((d) => d.state)
            .data([
              { value: 1, state: 'AL' },
              { value: 2, state: 'AK' },
              { value: 3, state: 'AZ' },
              { value: 4, state: 'CA' },
              { value: 5, state: 'CO' },
              { value: 6, state: 'CO' },
            ])
        )
        .getConfig();
    });
    it('calls setPropertiesFromRanges once', () => {
      component.initFromConfig();
      expect(component.setChartScalesFromRanges).toHaveBeenCalledTimes(1);
    });
    it('calls updateChartAttributeProperties once', () => {
      component.initFromConfig();
      expect(component.updateChartAttributeProperties).toHaveBeenCalledTimes(1);
    });
  });

  describe('setPropertiesFromRanges()', () => {
    beforeEach(() => {
      vi.spyOn(component, 'setProjection').mockReturnValue(undefined);
      vi.spyOn(component, 'setPath').mockReturnValue(undefined);
    });
    it('calls setProjection once', () => {
      component.setChartScalesFromRanges();
      expect(component.setProjection).toHaveBeenCalledTimes(1);
    });
    it('calls setPath once', () => {
      component.setChartScalesFromRanges();
      expect(component.setPath).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateChartAttributeProperties', () => {
    beforeEach(() => {
      component.chart = {
        updateAttributeProperties: vi
          .fn()
          .mockName('updateAttributeProperties'),
      } as any;
      component.config = new VicGeographiesConfigBuilder<
        Datum,
        {
          name: string;
        }
      >()
        .boundary('boundary' as any)
        .featureIndexAccessor((d) => d.properties.name)
        .attributeDataLayer((layer) =>
          layer
            .equalValueRangesBins((dimension) =>
              dimension
                .valueAccessor((d) => d.value)
                .numBins(5)
                .nullColor('red')
            )
            .geographyIndexAccessor((d) => d.state)
            .data([
              { value: 1, state: 'AL' },
              { value: 2, state: 'AK' },
              { value: 3, state: 'AZ' },
              { value: 4, state: 'CA' },
              { value: 5, state: 'CO' },
              { value: 6, state: 'CO' },
            ])
        )
        .getConfig();
      vi.spyOn(
        component.config.attributeDataLayer.attributeDimension,
        'getScale'
      ).mockReturnValue('attribute data scale');
    });
    it('calls getScale once', () => {
      component.updateChartAttributeProperties();
      expect(
        component.config.attributeDataLayer.attributeDimension.getScale
      ).toHaveBeenCalledTimes(1);
      expect(
        component.config.attributeDataLayer.attributeDimension.getScale
      ).toHaveBeenCalledWith();
    });
    it('calls updateAttributeProperties once with the correct value', () => {
      component.updateChartAttributeProperties();
      expect(component.chart.updateAttributeProperties).toHaveBeenCalledTimes(
        1
      );
      expect(component.chart.updateAttributeProperties).toHaveBeenCalledWith({
        scale: 'attribute data scale' as any,
        config: component.config.attributeDataLayer.attributeDimension,
      });
    });
  });

  describe('drawMarks', () => {
    beforeEach(() => {
      vi.spyOn(component, 'drawMap').mockReturnValue(undefined);
      vi.spyOn(component, 'updateGeographyElements').mockReturnValue(undefined);
      component.chart.config = {
        transitionDuration: 200,
      } as any;
    });
    it('calls drawMap with the correct value', () => {
      component.drawMarks();
      expect(component.drawMap).toHaveBeenCalledWith(200);
    });
    it('calls updateGeographyElements with the correct value', () => {
      component.drawMarks();
      expect(component.updateGeographyElements).toHaveBeenCalledTimes(1);
    });
  });
});
