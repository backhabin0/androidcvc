import { useCallback, useState } from 'react';
import { SessionList } from '../components/SessionList';
import { useSessions } from '../hooks/useSessions';
import { useCsvExport } from '../hooks/useCsvExport';

interface Props {
  onNavigateToDetail: (sessionId: string) => void;
  onBack: () => void;
}

export function SessionsPage({ onNavigateToDetail, onBack }: Props) {
  const { sessions, getSessionReadings, deleteSession, refreshSessions } = useSessions();
  const { exportStatus, handleDownload, handleShare, clearStatus } = useCsvExport();
  const [message, setMessage] = useState<string | null>(null);

  const showMsg = (text: string) => {
    setMessage(text);
    setTimeout(() => setMessage(null), 3000);
  };

  const handleDelete = useCallback(async (sessionId: string) => {
    if (!confirm(`세션 "${sessionId}"을 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.`)) return;
    await deleteSession(sessionId);
    await refreshSessions();
    showMsg('세션이 삭제되었습니다.');
  }, [deleteSession, refreshSessions]);

  const handleDownloadSession = useCallback(async (sessionId: string) => {
    const readings = await getSessionReadings(sessionId);
    if (readings.length === 0) { showMsg('저장된 데이터가 없습니다.'); return; }
    handleDownload(sessionId, readings);
  }, [getSessionReadings, handleDownload]);

  const handleShareSession = useCallback(async (sessionId: string) => {
    const readings = await getSessionReadings(sessionId);
    if (readings.length === 0) { showMsg('공유할 데이터가 없습니다.'); return; }
    await handleShare(sessionId, readings);
  }, [getSessionReadings, handleShare]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* 메시지 */}
      {(message || exportStatus) && (
        <div style={{
          background: '#1e293b', border: '1px solid #334155',
          color: exportStatus?.startsWith('✓') ? '#10b981' : '#94a3b8',
          borderRadius: 8, padding: '10px 14px', fontSize: 13,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span>{message || exportStatus}</span>
          <button
            onClick={() => { setMessage(null); clearStatus(); }}
            style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
          >✕</button>
        </div>
      )}

      <SessionList
        sessions={sessions}
        onSelect={onNavigateToDetail}
        onDelete={handleDelete}
        onDownload={handleDownloadSession}
        onShare={handleShareSession}
      />
    </div>
  );
}
