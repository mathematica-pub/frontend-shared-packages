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
});
