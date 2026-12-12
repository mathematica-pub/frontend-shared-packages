import { TestBed } from '@angular/core/testing';
import { Observable, Subscription, filter, firstValueFrom, take } from 'rxjs';
import { ChartLayoutService, Ranges } from './chart-layout.service';
import { VicChartConfigBuilder } from './config/chart-builder';

describe('ChartLayoutService', () => {
  let service: ChartLayoutService;
  let subscriptions: Subscription;

  const margin = { top: 10, right: 20, bottom: 30, left: 40 };

  function collect<T>(obs: Observable<T>): T[] {
    const values: T[] = [];
    subscriptions.add(obs.subscribe((v) => values.push(v)));
    return values;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [ChartLayoutService] });
    service = TestBed.inject(ChartLayoutService);
    subscriptions = new Subscription();
  });

  afterEach(() => {
    subscriptions.unsubscribe();
  });

  describe('before a config is set', () => {
    it('does not emit from any observable', () => {
      const configs = collect(service.config$);
      const strategies = collect(service.strategy$);
      const widths = collect(service.widthCfg$);
      const dims = collect(service.svgDimensions$);
      const ranges = collect(service.ranges$);
      expect(configs).toEqual([]);
      expect(strategies).toEqual([]);
      expect(widths).toEqual([]);
      expect(dims).toEqual([]);
      expect(ranges).toEqual([]);
      expect(service.ranges()).toBeNull();
    });

    it('ignores a nullish config', () => {
      const configs = collect(service.config$);
      service.setConfig(null);
      service.setConfig(undefined);
      expect(configs).toEqual([]);
      expect(service.config()).toBeNull();
    });
  });

  describe('ranges', () => {
    it('are computed from svg dimensions and margin', () => {
      const ranges = collect(service.ranges$);
      service.setConfig(
        new VicChartConfigBuilder()
          .scalingStrategy('fixed')
          .maxWidth(600)
          .maxHeight(400)
          .margin(margin)
          .getConfig()
      );
      const expected: Ranges = { x: [40, 580], y: [370, 10] };
      expect(ranges).toEqual([expected]);
      expect(service.ranges()).toEqual(expected);
    });

    it('emit synchronously to a subscriber added after the config was set', () => {
      service.setConfig(
        new VicChartConfigBuilder()
          .scalingStrategy('fixed')
          .maxWidth(600)
          .maxHeight(400)
          .margin(margin)
          .getConfig()
      );
      const ranges = collect(service.ranges$);
      expect(ranges).toEqual([{ x: [40, 580], y: [370, 10] }]);
    });

    it('update when the margin changes', () => {
      const ranges = collect(service.ranges$);
      const builder = new VicChartConfigBuilder()
        .scalingStrategy('fixed')
        .maxWidth(600)
        .maxHeight(400);
      service.setConfig(builder.margin(margin).getConfig());
      service.setConfig(
        builder.margin({ top: 0, right: 0, bottom: 0, left: 0 }).getConfig()
      );
      expect(ranges).toEqual([
        { x: [40, 580], y: [370, 10] },
        { x: [0, 600], y: [400, 0] },
      ]);
    });
  });

  describe('de-duplication', () => {
    it('does not re-emit when a deep-equal config is set', () => {
      const configs = collect(service.config$);
      const dims = collect(service.svgDimensions$);
      const ranges = collect(service.ranges$);
      const margins = collect(service.margin$);
      const getConfig = () =>
        new VicChartConfigBuilder()
          .scalingStrategy('fixed')
          .maxWidth(600)
          .maxHeight(400)
          .margin({ ...margin })
          .getConfig();
      const first = getConfig();
      service.setConfig(first);
      service.setConfig(getConfig());
      service.setConfig(getConfig());
      expect(configs.length).toBe(1);
      expect(configs[0]).toBe(first);
      expect(dims.length).toBe(1);
      expect(ranges.length).toBe(1);
      expect(margins.length).toBe(1);
    });

    it('does not re-emit ranges when a config change does not affect them', () => {
      const ranges = collect(service.ranges$);
      const configs = collect(service.config$);
      const builder = new VicChartConfigBuilder()
        .scalingStrategy('fixed')
        .maxWidth(600)
        .maxHeight(400)
        .margin(margin);
      service.setConfig(builder.transitionDuration(250).getConfig());
      service.setConfig(builder.transitionDuration(500).getConfig());
      expect(configs.length).toBe(2);
      expect(ranges.length).toBe(1);
      expect(service.transitionDuration()).toBe(500);
    });

    it('does not emit dimensions that are not positive', () => {
      const dims = collect(service.svgDimensions$);
      const ranges = collect(service.ranges$);
      service.setConfig(
        new VicChartConfigBuilder()
          .scalingStrategy('fixed')
          .maxWidth(600)
          .maxHeight(400)
          .margin(margin)
          .getConfig()
      );
      service.setConfig({
        ...service.config(),
        height: 0,
      });
      expect(dims).toEqual([{ width: 600, height: 400 }]);
      expect(ranges.length).toBe(1);
      expect(service.svgDimensions()).toEqual({ width: 600, height: 400 });
    });
  });

  describe('scaling strategies', () => {
    it("'fixed' uses the configured width and height", () => {
      const strategies = collect(service.strategy$);
      service.setConfig(
        new VicChartConfigBuilder()
          .scalingStrategy('fixed')
          .maxWidth(500)
          .maxHeight(250)
          .margin(margin)
          .getConfig()
      );
      expect(strategies).toEqual(['fixed']);
      expect(service.svgDimensions()).toEqual({ width: 500, height: 250 });
    });

    it("'viewbox' uses the config's viewBox dimensions", () => {
      const config = new VicChartConfigBuilder()
        .scalingStrategy('viewbox')
        .aspectRatio(2)
        .margin(margin)
        .getConfig();
      const widths = collect(service.widthCfg$);
      service.setConfig(config);
      expect(widths).toEqual([null]);
      expect(service.svgDimensions()).toEqual({
        width: config.viewBoxX,
        height: config.viewBoxY,
      });
      expect(service.svgDimensions()).toEqual({ width: 800, height: 400 });
    });

    describe("'responsive-width'", () => {
      let container: HTMLDivElement;
      let svg: SVGSVGElement;

      beforeEach(() => {
        container = document.createElement('div');
        container.style.width = '400.4px';
        svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        container.appendChild(svg);
        document.body.appendChild(container);
      });

      afterEach(() => {
        container.remove();
      });

      function nextDimensions(count = 1) {
        return firstValueFrom(
          service.svgDimensions$.pipe(
            filter((d) => !!d),
            take(count)
          )
        );
      }

      it('does not emit dimensions before the container has been measured', () => {
        const dims = collect(service.svgDimensions$);
        service.setConfig(
          new VicChartConfigBuilder()
            .scalingStrategy('responsive-width')
            .maxWidth(800)
            .maxHeight(400)
            .margin(margin)
            .getConfig()
        );
        service.connectElements(container, svg);
        expect(dims).toEqual([]);
      });

      it('uses the rounded measured width and the aspect ratio for height', async () => {
        service.setConfig(
          new VicChartConfigBuilder()
            .scalingStrategy('responsive-width')
            .maxWidth(800)
            .maxHeight(400)
            .margin(margin)
            .getConfig()
        );
        service.connectElements(container, svg);
        const dims = await nextDimensions();
        expect(dims).toEqual({ width: 400, height: 200 });
        expect(service.ranges()).toEqual({ x: [40, 380], y: [170, 10] });
      });

      it('uses the configured height when the height is fixed', async () => {
        service.setConfig(
          new VicChartConfigBuilder()
            .scalingStrategy('responsive-width')
            .maxWidth(800)
            .maxHeight(300)
            .fixedHeight(true)
            .margin(margin)
            .getConfig()
        );
        service.connectElements(container, svg);
        const dims = await nextDimensions();
        expect(dims).toEqual({ width: 400, height: 300 });
      });

      it('emits new dimensions when the container is resized', async () => {
        service.setConfig(
          new VicChartConfigBuilder()
            .scalingStrategy('responsive-width')
            .maxWidth(800)
            .maxHeight(400)
            .margin(margin)
            .getConfig()
        );
        service.connectElements(container, svg);
        await nextDimensions();
        const dims = collect(service.svgDimensions$);
        const next = firstValueFrom(
          service.svgDimensions$.pipe(filter((d) => d.width === 600))
        );
        container.style.width = '600px';
        expect(await next).toEqual({ width: 600, height: 300 });
        expect(dims).toEqual([
          { width: 400, height: 200 },
          { width: 600, height: 300 },
        ]);
      });
    });
  });

  describe('getViewBoxScale', () => {
    it('returns 1:1 before an svg element is connected', () => {
      expect(service.getViewBoxScale()).toEqual({ x: 1, y: 1 });
    });
  });
});
