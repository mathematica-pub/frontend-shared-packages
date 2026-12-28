import type { Mock, MockInstance } from 'vitest';
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Overlay, OverlayPositionBuilder } from '@angular/cdk/overlay';
import { ViewContainerRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NgOnChangesUtilities } from '@mathstack/app-kit';
import { Subject } from 'rxjs';
import { ChartComponent } from '../../charts';
import { EventType } from '../../events';
import { ChartComponentStub } from '../../testing/stubs/chart.component.stub';
import { MainServiceStub } from '../../testing/stubs/services/main.service.stub';
import { VicHtmlTooltipConfigBuilder } from './config/html-tooltip-builder';
import { HtmlTooltipCdkManagedPosition } from './config/position/tooltip-position';
import { TooltipPositionBuilder } from './config/position/tooltip-position-builder';
import { HtmlTooltipDirective } from './html-tooltip.directive';

const fakeOuput = {
  anchor: { x: 2, y: 4 },
  origin: document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
  customPosition: () =>
    new HtmlTooltipCdkManagedPosition([
      new TooltipPositionBuilder()
        .fromTopLeft()
        .attachBottomCenter()
        .getPosition(),
    ]),
  defaultPosition: new HtmlTooltipCdkManagedPosition([
    new TooltipPositionBuilder()
      .fromTopLeft()
      .attachBottomCenter()
      .getPosition(),
  ]),
  fromAnchor: () =>
    new HtmlTooltipCdkManagedPosition([
      new TooltipPositionBuilder()
        .fromTopLeft()
        .attachBottomCenter()
        .getPosition(),
    ]),
  type: EventType.HoverMove,
};

describe('HtmlTooltipDirective', () => {
  let directive: HtmlTooltipDirective;
  let mainServiceStub: MainServiceStub;
  let destroySpy: MockInstance;

  beforeEach(() => {
    mainServiceStub = new MainServiceStub();
    TestBed.configureTestingModule({
      providers: [
        ViewContainerRef,
        Overlay,
        OverlayPositionBuilder,
        HtmlTooltipDirective,
        {
          provide: ChartComponent,
          useClass: ChartComponentStub,
        },
        {
          provide: Overlay,
          useValue: mainServiceStub.overlayStub,
        },
      ],
    });
    directive = TestBed.inject(HtmlTooltipDirective);
    destroySpy = vi.spyOn(directive, 'ngOnDestroy').mockReturnValue(undefined);
  });

  describe('init()', () => {
    beforeEach(() => {
      vi.spyOn(directive, 'createOverlayRef').mockReturnValue(undefined);
    });
    it('calls createOverlay once if overlayRef is falsy', () => {
      directive.init();
      expect(directive.createOverlayRef).toHaveBeenCalledTimes(1);
    });
    it('does not call createOverlay if overlayRef is truthy', () => {
      directive.overlayRef = 'hello' as any;
      directive.init();
      expect(directive.createOverlayRef).not.toHaveBeenCalled();
    });
  });

  describe('ngOnChanges', () => {
    let changes: any;
    beforeEach(() => {
      vi.spyOn(directive, 'updateForConfigChanges').mockReturnValue(undefined);
      vi.spyOn(directive, 'init').mockReturnValue(undefined);
      directive.config = 'config' as any;
      changes = {};
    });
    describe('if overlayRef and config are truthy', () => {
      beforeEach(() => {
        directive.overlayRef = 'overlay' as any;
        directive.config = 'hello' as any;
      });
      it('calls updateForConfigChanges once with the correct value', () => {
        directive.ngOnChanges(changes);
        expect(directive.updateForConfigChanges).toHaveBeenCalledTimes(1);
        expect(directive.updateForConfigChanges).toHaveBeenCalledWith(changes);
      });
    });
    describe('if overlayRef is falsy and config is truthy', () => {
      beforeEach(() => {
        directive.config = 'hello' as any;
      });
      it('does not call updateForConfigChanges', () => {
        directive.ngOnChanges(changes);
        expect(directive.updateForConfigChanges).not.toHaveBeenCalled();
      });
      it('calls init', () => {
        directive.ngOnChanges(changes);
        expect(directive.init).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('createOverlayRef', () => {
    beforeEach(() => {
      vi.spyOn(directive, 'setPositionStrategy').mockReturnValue(undefined);
      vi.spyOn(directive, 'subscribeToBackdropClick').mockReturnValue(
        undefined
      );
      vi.spyOn(directive, 'updateVisibility').mockReturnValue(undefined);
      mainServiceStub.overlayStub.create.mockReturnValue('test ref' as any);
      directive.config = new VicHtmlTooltipConfigBuilder()
        .hasBackdrop(true)
        .positionFromOutput(fakeOuput)
        .applyEventsDisabledClass(true)
        .size((size) => size.width(100))
        .getConfig();
    });

    it('calls overlay.create once with the correct values', () => {
      directive.createOverlayRef();
      expect(mainServiceStub.overlayStub.create).toHaveBeenCalledTimes(1);
    });
    it('calls getPositionStrategy once', () => {
      directive.createOverlayRef();
      expect(directive.setPositionStrategy).toHaveBeenCalledTimes(1);
    });
    it('sets overlayRef to the correct value', () => {
      directive.createOverlayRef();
      expect(directive.overlayRef).toEqual('test ref' as any);
    });
    it('calls listenForBackdropClicks once if config hasBackdrop is true', () => {
      directive.config.hasBackdrop = true;
      directive.createOverlayRef();
      expect(directive.subscribeToBackdropClick).toHaveBeenCalledTimes(1);
    });
    it('does not call listenForBackdropClicks if config hasBackdrop is false', () => {
      directive.config.hasBackdrop = false;
      directive.createOverlayRef();
      expect(directive.subscribeToBackdropClick).not.toHaveBeenCalled();
    });
    it('calls updateVisibility', () => {
      directive.createOverlayRef();
      expect(directive.updateVisibility).toHaveBeenCalledTimes(1);
    });
  });

  describe('getPositionStrategy', () => {
    beforeEach(() => {
      (directive as any).overlayPositionBuilder = 'builder' as any;
      directive.config = new VicHtmlTooltipConfigBuilder()
        .hasBackdrop(true)
        .positionFromOutput(fakeOuput)
        .applyEventsDisabledClass(true)
        .size((size) => size.width(100))
        .getConfig();
      vi.spyOn(
        directive.config.position,
        'getPositionStrategy'
      ).mockReturnValue('position' as any);
    });
    it('calls getPositionStrategy once with the correct value', () => {
      directive.setPositionStrategy();
      expect(
        directive.config.position.getPositionStrategy
      ).toHaveBeenCalledTimes(1);
      expect(
        directive.config.position.getPositionStrategy
      ).toHaveBeenCalledWith(fakeOuput.origin, 'builder' as any);
    });
  });

  describe('subscribeToBackdropClick', () => {
    const click = new Subject<string>();
    const click$ = click.asObservable();
    beforeEach(() => {
      const overlayRef = {
        backdropClick: () => click$,
      } as any;
      directive.overlayRef = overlayRef;
      directive.backdropUnsubscribe = new Subject<void>();
      vi.spyOn(directive.backdropClick, 'emit').mockReturnValue(undefined);
    });
    it('calls backdropClick.emit once if subscription emits', () => {
      directive.subscribeToBackdropClick();
      click.next('click');
      expect(directive.backdropClick.emit).toHaveBeenCalledTimes(1);
      directive.backdropUnsubscribe.next();
      directive.backdropUnsubscribe.complete();
    });
  });

  describe('subscribeToKeyboardEvents', () => {
    let addEventListenerSpy: MockInstance;
    beforeEach(() => {
      addEventListenerSpy = vi
        .spyOn((directive as any).document, 'addEventListener')
        .mockReturnValue(undefined);
    });
    it('should add keydown event listener to document', () => {
      directive.subscribeToKeyboardEvents();
      expect(addEventListenerSpy).toHaveBeenCalledWith(
        'keydown',
        directive.onKeydown,
        true
      );
    });
  });

  describe('unsubscribeFromKeyboardEvents', () => {
    let removeEventListenerSpy: MockInstance;
    beforeEach(() => {
      removeEventListenerSpy = vi
        .spyOn((directive as any).document, 'removeEventListener')
        .mockReturnValue(undefined);
    });
    it('should remove keydown event listener from document', () => {
      directive.unsubscribeFromKeyboardEvents();
      expect(removeEventListenerSpy).toHaveBeenCalledWith(
        'keydown',
        directive.onKeydown,
        true
      );
    });
  });

  describe('onKeydown', () => {
    beforeEach(() => {
      vi.spyOn(directive, 'hide').mockReturnValue(undefined);
    });
    it('should call hide when Escape key is pressed', () => {
      const event = { key: 'Escape' } as KeyboardEvent;
      directive.onKeydown(event);
      expect(directive.hide).toHaveBeenCalled();
    });
    it('should not call hide for other keys', () => {
      const event = { key: 'Enter' } as KeyboardEvent;
      directive.onKeydown(event);
      expect(directive.hide).not.toHaveBeenCalled();
    });
  });

  describe('updateVisibility', () => {
    beforeEach(() => {
      vi.spyOn(directive, 'show').mockReturnValue(undefined);
      vi.spyOn(directive, 'hide').mockReturnValue(undefined);
    });
    it('calls show once if overlayRef is defined and config.show is true', () => {
      directive.config = { show: true } as any;
      directive.overlayRef = 'something' as any;
      directive.updateVisibility();
      expect(directive.show).toHaveBeenCalledTimes(1);
    });
    it('calls hide once if overlayRed is defined and config.show is false', () => {
      directive.config = { show: false } as any;
      directive.overlayRef = 'something' as any;
      directive.updateVisibility();
      expect(directive.hide).toHaveBeenCalledTimes(1);
    });
    it('does not call show if overlayRef is undefined', () => {
      directive.updateVisibility();
      expect(directive.show).not.toHaveBeenCalled();
    });
    it('does not call hide if overlayRef is undefined', () => {
      directive.updateVisibility();
      expect(directive.hide).not.toHaveBeenCalled();
    });
  });

  describe('show', () => {
    let hasAttachedSpy: Mock;

    beforeEach(() => {
      vi.spyOn(directive, 'getTemplatePortal').mockReturnValue('tp' as any);
      hasAttachedSpy = vi.fn().mockName('hasAttached');
      vi.spyOn(directive, 'updatePositionStrategy').mockReturnValue(undefined);
      vi.spyOn(window, 'requestAnimationFrame').mockImplementation(
        (callback: any) => {
          callback();
          return 0;
        }
      );
      directive.overlayRef = {
        attach: vi.fn().mockName('attach'),
        hasAttached: hasAttachedSpy,
      } as any;
    });

    it('calls updatePosition once', () => {
      directive.show();
      expect(directive.updatePositionStrategy).toHaveBeenCalledTimes(1);
    });

    it('calls attach on overlayRef with the correct value if hasAttached returns false', () => {
      hasAttachedSpy.mockReturnValue(false);
      directive.show();
      expect(directive.overlayRef.attach).toHaveBeenCalledTimes(1);
      expect(directive.overlayRef.attach).toHaveBeenCalledWith('tp');
    });

    it('does not call attach if hasAttached returns true', () => {
      hasAttachedSpy.mockReturnValue(true);
      directive.show();
      expect(directive.overlayRef.attach).not.toHaveBeenCalled();
    });
  });

  describe('hide', () => {
    let hasAttachedSpy: Mock;
    beforeEach(() => {
      hasAttachedSpy = vi.fn().mockName('hasAttached');
      directive.overlayRef = {
        detach: vi.fn().mockName('detach'),
        hasAttached: hasAttachedSpy,
      } as any;
    });
    it('calls detach on overlayRef with the correct value if hasAttached returns true', () => {
      hasAttachedSpy.mockReturnValue(true);
      directive.hide();
      expect(directive.overlayRef.detach).toHaveBeenCalledTimes(1);
      expect(directive.overlayRef.detach).toHaveBeenCalledWith();
    });
    it('does not call detach if hasAttached returns false', () => {
      hasAttachedSpy.mockReturnValue(false);
      directive.hide();
      expect(directive.overlayRef.detach).not.toHaveBeenCalled();
    });
  });

  describe('updateForConfigChanges', () => {
    let changesSpy: MockInstance;
    const changes = {
      config: {
        previousValue: {
          panelClass: ['old'],
        },
      },
    };
    beforeEach(() => {
      vi.spyOn(directive, 'updatePositionStrategy').mockReturnValue(undefined);
      vi.spyOn(directive, 'updateClasses').mockReturnValue(undefined);
      vi.spyOn(directive, 'updateSize').mockReturnValue(undefined);
      vi.spyOn(directive, 'updateBackdrop').mockReturnValue(undefined);
      vi.spyOn(directive, 'updateVisibility').mockReturnValue(undefined);
      changesSpy = vi
        .spyOn(directive, 'configChanged')
        .mockReturnValue(undefined);
    });
    it('calls updatePosition once if position changed', () => {
      changesSpy
        .mockReturnValueOnce(true)
        .mockReturnValueOnce(true)
        .mockReturnValueOnce(true)
        .mockReturnValueOnce(true);
      directive.updateForConfigChanges(changes as any);
      expect(directive.updatePositionStrategy).toHaveBeenCalledTimes(1);
    });
    it('calls updateClasses once if panelClass changed', () => {
      changesSpy
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(true)
        .mockReturnValueOnce(true)
        .mockReturnValueOnce(true);
      directive.updateForConfigChanges(changes as any);
      expect(directive.updateClasses).toHaveBeenCalledTimes(1);
      expect(directive.updateClasses).toHaveBeenCalledWith(['old']);
    });
    it('calls updateSize once if size changed', () => {
      changesSpy
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(true)
        .mockReturnValueOnce(true);
      directive.updateForConfigChanges(changes as any);
      expect(directive.updateSize).toHaveBeenCalledTimes(1);
    });
    it('calls updateBackdrop once if hasBackdrop changed', () => {
      changesSpy
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(true);
      directive.updateForConfigChanges(changes as any);
      expect(directive.updateBackdrop).toHaveBeenCalledTimes(1);
    });
    it('calls updateVisibility once', () => {
      changesSpy
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(false);
      directive.updateForConfigChanges('changes' as any);
      expect(directive.updateVisibility).toHaveBeenCalledTimes(1);
    });
  });

  describe('configChanged', () => {
    let changesSpy: MockInstance;
    beforeEach(() => {
      changesSpy = vi
        .spyOn(NgOnChangesUtilities, 'inputObjectChanged')
        .mockReturnValue(undefined);
    });
    it('calls objectOnNgChangesChanged once with the correct value', () => {
      directive.configChanged('changes' as any, 'show');
      expect(NgOnChangesUtilities.inputObjectChanged).toHaveBeenCalledTimes(1);
      expect(NgOnChangesUtilities.inputObjectChanged).toHaveBeenCalledWith(
        'changes' as any,
        'config',
        'show'
      );
    });
    it('returns the correct value', () => {
      changesSpy.mockReturnValue(true);
      expect(directive.configChanged('changes' as any, 'show')).toEqual(true);
    });
  });

  describe('updatePosition', () => {
    beforeEach(() => {
      vi.spyOn(directive, 'setPositionStrategy').mockReturnValue(undefined);
      directive.positionStrategy = 'test strategy' as any;
      directive.overlayRef = {
        updatePositionStrategy: vi.fn().mockName('updatePositionStrategy'),
      } as any;
    });
    it('calls getPositionStrategy once', () => {
      directive.updatePositionStrategy();
      expect(directive.setPositionStrategy).toHaveBeenCalledTimes(1);
    });
    it('calls updatePositionStrategy once with the correct value', () => {
      directive.updatePositionStrategy();
      expect(directive.overlayRef.updatePositionStrategy).toHaveBeenCalledWith(
        'test strategy' as any
      );
    });
  });

  describe('updateClasses', () => {
    beforeEach(() => {
      directive.overlayRef = {
        addPanelClass: vi.fn().mockName('addPanelClass'),
        removePanelClass: vi.fn().mockName('removePanelClass'),
      } as any;
      directive.config = {
        panelClass: ['two'],
      } as any;
    });
    it('calls removePanelClass once with the correct value', () => {
      directive.updateClasses(['old']);
      expect(directive.overlayRef.removePanelClass).toHaveBeenCalledTimes(1);
      expect(directive.overlayRef.removePanelClass).toHaveBeenCalledWith([
        'old',
      ]);
    });
    it('calls addPanelClass once with the correct value', () => {
      directive.updateClasses(['old']);
      expect(directive.overlayRef.addPanelClass).toHaveBeenCalledTimes(1);
      expect(directive.overlayRef.addPanelClass).toHaveBeenCalledWith(['two']);
    });
  });

  describe('updateSize', () => {
    beforeEach(() => {
      directive.config = {
        size: 'size',
      } as any;
      directive.overlayRef = {
        updateSize: vi.fn().mockName('updateSize'),
      } as any;
    });
    it('calls updateSize on overlayRef with the correct value', () => {
      directive.updateSize();
      expect(directive.overlayRef.updateSize).toHaveBeenCalledTimes(1);
      expect(directive.overlayRef.updateSize).toHaveBeenCalledWith(
        'size' as any
      );
    });
  });

  describe('updateBackdrop', () => {
    beforeEach(() => {
      vi.spyOn(directive, 'destroyBackdropSubscription').mockReturnValue(
        undefined
      );
      vi.spyOn(directive, 'destroyOverlay').mockReturnValue(undefined);
      vi.spyOn(directive, 'createOverlayRef').mockReturnValue(undefined);
      vi.spyOn(directive, 'hide').mockReturnValue(undefined);
    });
    it('calls destroyBackdropSubscription once', () => {
      directive.updateBackdrop();
      expect(directive.destroyBackdropSubscription).toHaveBeenCalledTimes(1);
    });
    it('calls destroyOverlay once', () => {
      directive.updateBackdrop();
      expect(directive.destroyOverlay).toHaveBeenCalledTimes(1);
    });
    it('calls createOverlay once', () => {
      directive.updateBackdrop();
      expect(directive.createOverlayRef).toHaveBeenCalledTimes(1);
    });
    it('calls hide once', () => {
      directive.updateBackdrop();
      expect(directive.hide).toHaveBeenCalledTimes(1);
    });
  });

  describe('ngOnDestroy', () => {
    beforeEach(() => {
      vi.spyOn(directive, 'destroyOverlay').mockReturnValue(undefined);
      vi.spyOn(directive, 'destroyBackdropSubscription').mockReturnValue(
        undefined
      );
      destroySpy.mockRestore();
    });
    it('calls destroyOverlay', () => {
      directive.ngOnDestroy();
      expect(directive.destroyOverlay).toHaveBeenCalledTimes(1);
    });
    it('calls destroyBackdropSubscription', () => {
      directive.ngOnDestroy();
      expect(directive.destroyBackdropSubscription).toHaveBeenCalledTimes(1);
    });
  });

  describe('destroyBackdropSubscription', () => {
    beforeEach(() => {
      vi.spyOn(directive.backdropUnsubscribe, 'next').mockReturnValue(
        undefined
      );
      vi.spyOn(directive.backdropUnsubscribe, 'complete').mockReturnValue(
        undefined
      );
    });
    it('calls next once', () => {
      directive.destroyBackdropSubscription();
      expect(directive.backdropUnsubscribe.next).toHaveBeenCalledTimes(1);
    });
    it('calls complete once', () => {
      directive.destroyBackdropSubscription();
      expect(directive.backdropUnsubscribe.complete).toHaveBeenCalledTimes(1);
    });
  });

  describe('destroyOverlay', () => {
    beforeEach(() => {
      directive.overlayRef = {
        dispose: vi.fn().mockName('dispose'),
      } as any;
    });
    it('calls dispose on overlayRef', () => {
      directive.destroyOverlay();
      expect(directive.overlayRef.dispose).toHaveBeenCalledTimes(1);
    });
  });
});
