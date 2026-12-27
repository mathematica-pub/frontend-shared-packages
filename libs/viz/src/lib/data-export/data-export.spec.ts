import { TestBed } from '@angular/core/testing';
import saveAs from 'file-saver';

import { VicDataExport } from './data-export';
import { VicDataExportConfig } from './data-export-config';

describe('DataExport', () => {
  let service: VicDataExport;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [VicDataExport],
    });
    service = TestBed.inject(VicDataExport);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('saves CSV with column headers and escaped values', async () => {
    const save = spyOn(saveAs, 'saveAs');
    const config = new VicDataExportConfig({
      data: [{ area: 'North, West', change: '−3' }],
      defaultColumnList: ['area', 'change'],
    });

    service.saveCSV('regions', [config]);

    expect(save).toHaveBeenCalledTimes(1);
    const [blob, filename] = save.calls.mostRecent().args;
    expect(filename).toBe('regions.csv');
    expect(await (blob as Blob).text()).toBe('Area,Change\r\n"North, West",-3');
  });

  describe('convertToTitle function', () => {
    it('should convert camel case to title', () => {
      const dataExportConfig = new VicDataExportConfig();
      expect(dataExportConfig.convertToTitle('thisString')).toBe('This String');
      expect(dataExportConfig.convertToTitle('123String')).toBe('123 String');
      expect(dataExportConfig.convertToTitle('123string')).toBe('123 string');
      expect(dataExportConfig.convertToTitle('string123')).toBe('String 123');
      expect(dataExportConfig.convertToTitle('thisSTRING')).toBe('This STRING');
      expect(dataExportConfig.convertToTitle('thisSTRiNG')).toBe(
        'This STRi NG'
      );
    });
  });
});
