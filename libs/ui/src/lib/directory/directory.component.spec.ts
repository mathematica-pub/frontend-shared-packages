import type { Mock } from 'vitest';
/* eslint-disable @typescript-eslint/no-explicit-any */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgOnChangesUtilities } from '@mathstack/app-kit';
import { HsiUiDirectoryComponent } from './directory.component';

describe('DirectoryComponent', () => {
  let component: HsiUiDirectoryComponent;
  let fixture: ComponentFixture<HsiUiDirectoryComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HsiUiDirectoryComponent],
    }).compileComponents();
  });
  beforeEach(() => {
    fixture = TestBed.createComponent(HsiUiDirectoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('ngOnChanges', () => {
    let changesSpy: Mock;
    beforeEach(() => {
      changesSpy = vi
        .spyOn(NgOnChangesUtilities, 'inputObjectChanged')
        .mockReturnValue(undefined);
      vi.spyOn(component.state, 'next').mockReturnValue(undefined);
    });
    describe('when selection changes', () => {
      it('should update state', () => {
        changesSpy.mockReturnValue(true);
        component.selection = {
          activePath: 'activePath',
          selectedItem: 'selectedItem',
        };
        component.ngOnChanges({
          selection: { currentValue: component.selection },
        } as any);
        expect(component.state.next).toHaveBeenCalledTimes(1);
        expect(component.state.next).toHaveBeenCalledWith(component.selection);
      });
    });
  });

  describe('toggleOpen', () => {
    it('should set open[key] to true if open[key] is undefined', () => {
      component.open = {};
      component.toggleOpen('apple');
      expect(component.open['apple']).toEqual(true);
    });

    it('should toggle open[key] value if open[key] is defined', () => {
      component.open = { apple: true };
      component.toggleOpen('apple');
      expect(component.open['apple']).toEqual(false);
    });
  });
});
