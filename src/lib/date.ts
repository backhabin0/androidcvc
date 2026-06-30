function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** 세션 ID 생성: "2026-06-30_14-35-22_DeviceName" */
export function makeSessionId(deviceName: string): string {
  const now = new Date();
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
  const safeName = deviceName.replace(/[^a-zA-Z0-9-]/g, '_').substring(0, 20) || 'Device';
  return `${date}_${time}_${safeName}`;
}

/** ISO 8601 타임스탬프 */
export function nowIso(): string {
  return new Date().toISOString();
}

/** CSV 파일명: "ble_data_2026-06-30_14-35-22_DeviceName.csv" */
export function makeCsvFilename(sessionId: string): string {
  return `ble_data_${sessionId}.csv`;
}

/** 한국어 표시용 시간 포맷 */
export function formatDisplay(isoString: string): string {
  try {
    return new Date(isoString).toLocaleString('ko-KR', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
  } catch {
    return isoString;
  }
}

/** 짧은 시간 표시 (HH:MM:SS) */
export function formatTime(isoString: string): string {
  try {
    return new Date(isoString).toLocaleTimeString('ko-KR', {
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
  } catch {
    return isoString;
  }
}
