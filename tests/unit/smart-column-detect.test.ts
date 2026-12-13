import { describe, expect, it } from 'vitest';
import { normalizeCellRange } from '../../src/features/classes/range-picker';
import { detectSmartColumns } from '../../src/features/classes/smart-column-detect';

describe('detectSmartColumns', () => {
  it('detects split Ad + Soyad and class label WITHOUT headers (real Turkish roster)', () => {
    const grid = [
      ['1A', 'MUHAMMED SALİH', 'TAVLI'],
      ['1C', 'FURKAN', 'ÇAKMAK'],
      ['2A', 'SALİH EFE', 'KÖSE'],
      ['2A', 'AHMET', 'YILMAZ']
    ];
    const bounds = normalizeCellRange({ row: 0, col: 0 }, { row: 3, col: 2 });
    const res = detectSmartColumns(grid, bounds, false);

    expect(res.confidence).toBe('high');
    expect(res.nameMode).toBe('split');
    expect(res.firstNameCol).toBe(1);
    expect(res.lastNameCol).toBe(2);
    expect(res.labelCol).toBe(0);
    expect(res.studentNoCol).toBe(-1);
  });

  it('detects single-column Ad Soyad, student no, and class WITH Turkish headers', () => {
    const grid = [
      ['Sıra', 'Okul No', 'Ad Soyad', 'Sınıf', 'Veli Telefon'],
      ['1', '1042', 'İsmail Kerem Işık', '9-A', '0532 111 22 33'],
      ['2', '1088', 'Çiğdem Öztürk', '9-A', '0544 222 33 44'],
      ['3', '1105', 'Ahmet Yılmaz', '9-B', '0505 333 44 55']
    ];
    const bounds = normalizeCellRange({ row: 0, col: 0 }, { row: 3, col: 4 });
    const res = detectSmartColumns(grid, bounds, true);

    expect(res.confidence).toBe('high');
    expect(res.nameMode).toBe('single');
    expect(res.firstNameCol).toBe(2);
    expect(res.lastNameCol).toBe(-1);
    expect(res.studentNoCol).toBe(1);
    expect(res.labelCol).toBe(3);
  });

  it('detects single-column full name and non-sequential student no WITHOUT headers', () => {
    const grid = [
      ['1', '405', 'Ayşe Demir'],
      ['2', '412', 'Mehmet Kaya'],
      ['3', '419', 'Zeynep Arslan']
    ];
    const bounds = normalizeCellRange({ row: 0, col: 0 }, { row: 2, col: 2 });
    const res = detectSmartColumns(grid, bounds, false);

    expect(res.confidence).toBe('high');
    expect(res.nameMode).toBe('single');
    expect(res.firstNameCol).toBe(2);
    expect(res.studentNoCol).toBe(1);
    expect(res.labelCol).toBe(-1);
  });

  it('peeks at row above selection when hasHeaderRow is false', () => {
    const grid = [
      ['Şube', 'Öğrenci No', 'Adı', 'Soyadı'],
      ['F1', '201', 'Ali', 'Can'],
      ['F1', '202', 'Veli', 'Han']
    ];
    const bounds = normalizeCellRange({ row: 1, col: 0 }, { row: 2, col: 3 });
    const res = detectSmartColumns(grid, bounds, false);

    expect(res.confidence).toBe('high');
    expect(res.nameMode).toBe('split');
    expect(res.firstNameCol).toBe(2);
    expect(res.lastNameCol).toBe(3);
    expect(res.studentNoCol).toBe(1);
    expect(res.labelCol).toBe(0);
  });
});
