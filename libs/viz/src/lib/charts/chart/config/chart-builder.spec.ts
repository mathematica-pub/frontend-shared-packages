import { VicChartConfigBuilder } from './chart-builder';

describe('VicChartConfigBuilder', () => {
  const defaultMargin = { top: 36, right: 36, bottom: 36, left: 36 };
  let builder: VicChartConfigBuilder;

  beforeEach(() => {
    builder = new VicChartConfigBuilder();
  });

  describe('margin()', () => {
    it('resets a previously set margin to the default when called with null', () => {
      builder.margin({ top: 1, right: 2, bottom: 3, left: 4 }).margin(null);
      expect(builder.getConfig().margin).toEqual(defaultMargin);
    });

    it('does not expose the shared default margin when the margin is reset', () => {
      const config = builder
        .margin({ top: 1, right: 2, bottom: 3, left: 4 })
        .margin(null)
        .getConfig();
      config.margin.top = 100;
      expect(builder.margin(null).getConfig().margin).toEqual(defaultMargin);
    });

    it('does not expose the shared default margin when margin is not called', () => {
      const config = builder.getConfig();
      const originalTop = config.margin.top;
      config.margin.top = 100;
      const nextMargin = { ...new VicChartConfigBuilder().getConfig().margin };
      // Restore the value so that a failure here cannot affect other specs.
      config.margin.top = originalTop;
      expect(nextMargin).toEqual(defaultMargin);
    });
  });

  describe('transitionDuration()', () => {
    it('resets a previously set duration to the default when called with null', () => {
      builder.transitionDuration(1000).transitionDuration(null);
      expect(builder.getConfig().transitionDuration).toBe(250);
    });
  });

  describe('methods whose default is applied in getConfig()', () => {
    it('resets maxWidth to the default when called with null', () => {
      builder.maxWidth(500).maxWidth(null);
      expect(builder.getConfig().width).toBe(800);
    });

    it('resets minWidth to the default when called with null', () => {
      builder.minWidth(100).minWidth(null);
      expect(builder.getConfig().minWidth).toBe(320);
    });

    it('resets maxHeight to the aspect ratio-derived height when called with null', () => {
      builder.maxHeight(100).maxHeight(null);
      expect(builder.getConfig().height).toBe(450);
    });

    it('resets aspectRatio to the default when called with null', () => {
      builder.aspectRatio(2).aspectRatio(null);
      expect(builder.getConfig().height).toBe(450);
    });
  });

  describe('when a builder is reused after getConfig()', () => {
    it('uses the default aspect ratio after aspectRatio(null)', () => {
      builder.aspectRatio(2).getConfig();
      const config = builder.aspectRatio(null).getConfig();
      expect(config.height).toBe(450);
      expect(config.aspectRatio).toBeCloseTo(16 / 9);
    });

    it('uses the default width and height after maxWidth(null)', () => {
      builder.maxWidth(400).getConfig();
      const config = builder.maxWidth(null).getConfig();
      expect(config.width).toBe(800);
      expect(config.height).toBe(450);
    });

    it('derives the height from a width that is set later', () => {
      builder.getConfig();
      expect(builder.maxWidth(400).getConfig().height).toBe(225);
    });

    it('does not carry a derived aspect ratio over to the viewBox', () => {
      builder.maxWidth(400).maxHeight(300).getConfig();
      const config = builder.scalingStrategy('viewbox').getConfig();
      expect(config.viewBoxY).toBe(450);
    });

    (['fixed', 'responsive-width', 'viewbox'] as const).forEach((strategy) => {
      it(`returns equal configs from consecutive calls for '${strategy}'`, () => {
        spyOn(console, 'warn');
        builder.scalingStrategy(strategy).maxWidth(400).minWidth(500);
        expect(builder.getConfig()).toEqual(builder.getConfig());
      });
    });

    it('does not store swapped widths', () => {
      spyOn(console, 'warn');
      builder.maxWidth(400).minWidth(500).getConfig();
      const config = builder.minWidth(100).getConfig();
      expect(config.width).toBe(400);
      expect(config.minWidth).toBe(100);
    });
  });

  describe('minWidth()', () => {
    it("does not apply a default under 'fixed'", () => {
      const warn = spyOn(console, 'warn');
      const config = builder.scalingStrategy('fixed').maxWidth(200).getConfig();
      expect(config.width).toBe(200);
      expect(config.minWidth).toBeNull();
      expect(warn).not.toHaveBeenCalled();
    });

    it("limits the default to maxWidth under 'responsive-width'", () => {
      const warn = spyOn(console, 'warn');
      const config = builder.maxWidth(200).getConfig();
      expect(config.width).toBe(200);
      expect(config.minWidth).toBe(200);
      expect(config.height).toBe(112.5);
      expect(config.aspectRatio).toBeCloseTo(16 / 9);
      expect(warn).not.toHaveBeenCalled();
    });

    it("does not apply a default under 'viewbox'", () => {
      const config = builder.scalingStrategy('viewbox').getConfig();
      expect(config.minWidth).toBeNull();
    });

    (['fixed', 'responsive-width'] as const).forEach((strategy) => {
      it(`swaps a minWidth that is larger than maxWidth and warns under '${strategy}'`, () => {
        const warn = spyOn(console, 'warn');
        const config = builder
          .scalingStrategy(strategy)
          .maxWidth(200)
          .minWidth(300)
          .getConfig();
        expect(config.width).toBe(300);
        expect(config.minWidth).toBe(200);
        expect(warn).toHaveBeenCalledTimes(1);
      });
    });
  });
});
