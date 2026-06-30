import { BleReading } from '../types/ble';

const BASE_COLS = ['index', 'timestamp', 'deviceName', 'rawData', 'detectedFormat'];

function escape(val: unknown): string {
  const s = val === null || val === undefined ? '' : String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/** parsedData의 모든 키를 수집하여 정렬 */
function collectParsedKeys(readings: BleReading[]): string[] {
  const keys = new Set<string>();
  for (const r of readings) Object.keys(r.parsedData).forEach(k => keys.add(k));
  return Array.from(keys).sort();
}

/** CSV 문자열 생성 (UTF-8 BOM 포함 → Excel에서 한글 깨짐 방지) */
export function generateCsv(readings: BleReading[]): string {
  if (readings.length === 0) return '';

  const parsedKeys = collectParsedKeys(readings);
  const cols = [...BASE_COLS, ...parsedKeys, 'jsonData'];
  const header = cols.map(escape).join(',');

  const rows = readings.map(r => {
    const base = [r.index, r.timestamp, r.deviceName, r.rawData, r.detectedFormat];
    const parsed = parsedKeys.map(k => r.parsedData[k] ?? '');
    const json = JSON.stringify(r.parsedData);
    return [...base, ...parsed, json].map(escape).join(',');
  });

  return '﻿' + [header, ...rows].join('\r\n');
}

/** Blob 다운로드 */
export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Web Share API 용 File 생성 */
export function createCsvFile(filename: string, csv: string): File {
  return new File([csv], filename, { type: 'text/csv;charset=utf-8;' });
}

/** Web Share API로 파일 공유, 미지원 시 throw */
export async function shareCsvFile(file: File): Promise<void> {
  if (!navigator.share) throw new Error('Web Share API를 지원하지 않습니다.');
  if (!navigator.canShare?.({ files: [file] })) {
    throw new Error('이 기기에서 파일 공유가 지원되지 않습니다.');
  }
  await navigator.share({ title: file.name, files: [file] });
}
