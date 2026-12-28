import { AutoComplete } from '../../combobox.service';

export class ComboboxServiceStub {
  autoComplete: AutoComplete;
  setVisualFocus = vi.fn().mockName('setVisualFocus');
  setLabel = vi.fn().mockName('setLabel');
  setScrollWhenOpened = vi.fn().mockName('setScrollWhenOpened');
}
