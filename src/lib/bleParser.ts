import { ParsedBleData, DetectedFormat } from '../types/ble';

function toTypedValue(val: string): string | number | boolean {
  if (val === 'true') return true;
  if (val === 'false') return false;
  const n = Number(val);
  if (val.trim().length > 0 && !isNaN(n)) return n;
  return val;
}

function flattenObject(
  obj: unknown,
  prefix: string,
  out: Record<string, string | number | boolean>
): void {
  if (typeof obj !== 'object' || obj === null) return;
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const key = prefix ? `${prefix}_${k}` : k;
    if (typeof v === 'object' && v !== null) {
      flattenObject(v, key, out);
    } else if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
      out[key] = v;
    } else {
      out[key] = String(v);
    }
  }
}

/**
 * BLE로 받은 문자열을 파싱합니다.
 *
 * 우선순위:
 *  1. JSON  → { "temp": 23.4, ... }
 *  2. key=value  → temp=23.4,hum=55.1
 *  3. CSV 숫자  → 23.4,55.1,1023
 *  4. 그 외 → raw 그대로
 */
export function parseBleData(raw: string): ParsedBleData {
  const trimmed = raw.trim();

  // 1. JSON
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      const flat: Record<string, string | number | boolean> = {};
      flattenObject(parsed, '', flat);
      if (Object.keys(flat).length > 0) {
        return { rawData: raw, parsedData: flat, detectedFormat: 'json' };
      }
    } catch {
      // fall through
    }
  }

  // 2. key=value (쉼표 구분, = 포함)
  if (trimmed.includes('=')) {
    const pairs = trimmed.split(',');
    const result: Record<string, string | number | boolean> = {};
    let valid = true;
    for (const pair of pairs) {
      const eqIdx = pair.indexOf('=');
      if (eqIdx <= 0) { valid = false; break; }
      const key = pair.substring(0, eqIdx).trim();
      const val = pair.substring(eqIdx + 1).trim();
      if (!key) { valid = false; break; }
      result[key] = toTypedValue(val);
    }
    if (valid && Object.keys(result).length > 0) {
      return { rawData: raw, parsedData: result, detectedFormat: 'keyValue' };
    }
  }

  // 3. 쉼표 구분 숫자
  if (trimmed.includes(',')) {
    const parts = trimmed.split(',').map(p => p.trim());
    const nums = parts.map(Number);
    if (parts.every(p => p.length > 0) && nums.every(n => !isNaN(n))) {
      const result: Record<string, number> = {};
      nums.forEach((n, i) => { result[`value${i + 1}`] = n; });
      return { rawData: raw, parsedData: result, detectedFormat: 'csvNumbers' };
    }
  }

  // 4. 단일 숫자
  const single = Number(trimmed);
  if (trimmed.length > 0 && !isNaN(single)) {
    return { rawData: raw, parsedData: { value1: single }, detectedFormat: 'csvNumbers' };
  }

  // 5. raw fallback
  return { rawData: raw, parsedData: { raw: trimmed }, detectedFormat: 'raw' };
}

/** 포맷 이름 한글화 */
export const FORMAT_LABELS: Record<DetectedFormat, string> = {
  json: 'JSON',
  keyValue: 'Key=Value',
  csvNumbers: 'CSV 숫자',
  raw: 'Raw 문자열',
};
