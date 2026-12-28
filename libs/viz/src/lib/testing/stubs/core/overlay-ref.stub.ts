/* eslint-disable @typescript-eslint/no-explicit-any */
import { of } from 'rxjs';

export class OverlayRefStub {
  attach = vi.fn().mockName('attach');
  detach = vi.fn().mockName('detach');
  dispose = vi.fn().mockName('dispose');
  addPanelClass = vi.fn().mockName('addPanelClass');
  removePanelClass = vi.fn().mockName('removePanelClass');
  updateSize = vi.fn().mockName('updateSize');
  updatePositionStrategy = vi.fn().mockName('updatePositionStrategy');
  backdropClick = of('click' as any);
}
