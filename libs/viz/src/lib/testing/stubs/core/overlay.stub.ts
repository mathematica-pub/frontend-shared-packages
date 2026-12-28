/* eslint-disable @typescript-eslint/no-explicit-any */
export class OverlayStub {
  create = vi.fn().mockName('create');
  scrollStrategies = {
    noop: vi
      .fn()
      .mockName('noop')
      .mockReturnValue('noop' as any),
    close: vi
      .fn()
      .mockName('close')
      .mockReturnValue('close' as any),
  };
}
