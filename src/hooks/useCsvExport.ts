import { useCallback, useState } from 'react';
import { BleReading } from '../types/ble';
import { generateCsv, downloadCsv, createCsvFile, shareCsvFile } from '../lib/csv';
import { makeCsvFilename } from '../lib/date';

export function useCsvExport() {
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const handleDownload = useCallback((sessionId: string, readings: BleReading[]) => {
    if (readings.length === 0) {
      setExportStatus('저장할 데이터가 없습니다.');
      return;
    }
    try {
      const csv = generateCsv(readings);
      const filename = makeCsvFilename(sessionId);
      downloadCsv(filename, csv);
      setExportStatus(`✓ ${filename} 다운로드 완료 (${readings.length}건)`);
    } catch (e) {
      setExportStatus(`CSV 저장 실패: ${e instanceof Error ? e.message : String(e)}`);
    }
  }, []);

  const handleShare = useCallback(async (sessionId: string, readings: BleReading[]) => {
    if (readings.length === 0) {
      setExportStatus('공유할 데이터가 없습니다.');
      return;
    }
    try {
      const csv = generateCsv(readings);
      const filename = makeCsvFilename(sessionId);
      const file = createCsvFile(filename, csv);
      await shareCsvFile(file);
      setExportStatus('✓ 공유 완료');
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') {
        setExportStatus('공유가 취소되었습니다.');
        return;
      }
      // 공유 미지원 시 다운로드로 대체
      setExportStatus('공유 미지원 → 다운로드로 대체합니다.');
      handleDownload(sessionId, readings);
    }
  }, [handleDownload]);

  const clearStatus = useCallback(() => setExportStatus(null), []);

  return { exportStatus, handleDownload, handleShare, clearStatus };
}
