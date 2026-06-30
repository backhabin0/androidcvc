import { useRef, useState, useCallback } from 'react';
import { BleStatusCard } from '../components/BleStatusCard';
import { ControlButtons } from '../components/ControlButtons';
import { CommandPanel } from '../components/CommandPanel';
import { LiveDataPanel } from '../components/LiveDataPanel';
import { RecentDataList } from '../components/RecentDataList';
import { useBleDevice } from '../hooks/useBleDevice';
import { useSessions } from '../hooks/useSessions';
import { useCsvExport } from '../hooks/useCsvExport';
import { initFirebase } from '../firebase/firebase';
import { uploadSessionToFirestore } from '../firebase/uploadSession';
import { isFirebaseConfigured } from '../firebase/firebaseConfig';
import { makeSessionId } from '../lib/date';
import { formatTime } from '../lib/date';
import { BleReading } from '../types/ble';

interface Props {
  onNavigateToSessions: () => void;
}

export function HomePage({ onNavigateToSessions }: Props) {
  const [isRecording, setIsRecording] = useState(false);
  const [autoRecord] = useState(true); // 연결 시 자동 기록 ON
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'info' | 'success' | 'error' } | null>(null);

  const indexRef = useRef(0);
  const sessionRef = useRef<{ sessionId: string; deviceName: string }>({ sessionId: '', deviceName: '' });

  const { sessions, currentSession, recentReadings, createSession, endCurrentSession, addReading, getSessionReadings } = useSessions();
  const { exportStatus, handleDownload, handleShare, clearStatus } = useCsvExport();

  const showStatus = useCallback((text: string, type: 'info' | 'success' | 'error' = 'info') => {
    setStatusMessage({ text, type });
    setTimeout(() => setStatusMessage(null), 4000);
  }, []);

  const getSessionContext = useCallback(() => ({
    sessionId: sessionRef.current.sessionId,
    deviceName: sessionRef.current.deviceName,
    index: indexRef.current,
  }), []);

  const incrementIndex = useCallback(() => {
    return indexRef.current++;
  }, []);

  const handleData = useCallback(async (reading: Omit<BleReading, 'id'>) => {
    await addReading(reading, isRecording);
  }, [addReading, isRecording]);

  const handleDisconnected = useCallback(async () => {
    if (isRecording) {
      setIsRecording(false);
      await endCurrentSession();
      showStatus('BLE 연결이 해제되어 기록이 중지되었습니다.', 'info');
    }
  }, [isRecording, endCurrentSession, showStatus]);

  const { connectionState, connectedDeviceName, lastError, commandLogs, clearError, scanAndConnect, disconnect, sendCommand } = useBleDevice({
    onData: handleData,
    onDisconnected: handleDisconnected,
    getSessionContext,
    incrementIndex,
  });

  const handleScan = useCallback(async () => {
    clearError();
    const deviceName = await scanAndConnect();
    if (!deviceName) return;

    // 새 세션 생성
    indexRef.current = 0;
    const sessionId = makeSessionId(deviceName);
    sessionRef.current = { sessionId, deviceName };
    await createSession(sessionId, deviceName);

    // 자동 기록 시작
    if (autoRecord) {
      setIsRecording(true);
      showStatus(`✓ ${deviceName} 연결됨. 자동 기록 시작.`, 'success');
    } else {
      showStatus(`✓ ${deviceName} 연결됨.`, 'success');
    }
  }, [scanAndConnect, createSession, autoRecord, clearError, showStatus]);

  const handleDisconnect = useCallback(async () => {
    if (isRecording) {
      setIsRecording(false);
      await endCurrentSession();
    }
    await disconnect();
    showStatus('연결 해제됨', 'info');
  }, [isRecording, endCurrentSession, disconnect, showStatus]);

  const handleFirebaseUpload = useCallback(async () => {
    if (!currentSession) {
      showStatus('업로드할 세션이 없습니다.', 'error');
      return;
    }
    if (!isFirebaseConfigured()) {
      showStatus('Firebase 설정이 완료되지 않았습니다.\nsrc/firebase/firebaseConfig.ts를 확인해주세요.', 'error');
      return;
    }
    const initialized = initFirebase();
    if (!initialized) {
      showStatus('Firebase 초기화 실패. 설정값을 확인해주세요.', 'error');
      return;
    }
    try {
      setIsUploading(true);
      setUploadProgress(0);
      const readings = await getSessionReadings(currentSession.sessionId);
      await uploadSessionToFirestore(currentSession, readings, {
        onProgress: (uploaded, total) => {
          setUploadProgress(total > 0 ? (uploaded / total) * 100 : 100);
        },
      });
      showStatus(`✓ Firebase 업로드 완료 (${readings.length}건)`, 'success');
    } catch (e) {
      showStatus(`Firebase 업로드 실패: ${e instanceof Error ? e.message : String(e)}`, 'error');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  }, [currentSession, getSessionReadings, showStatus]);

  const handleCsvDownload = useCallback(async () => {
    if (!currentSession) {
      showStatus('저장할 세션이 없습니다.', 'error');
      return;
    }
    const readings = await getSessionReadings(currentSession.sessionId);
    handleDownload(currentSession.sessionId, readings);
  }, [currentSession, getSessionReadings, handleDownload]);

  const handleCsvShare = useCallback(async () => {
    if (!currentSession) {
      showStatus('공유할 세션이 없습니다.', 'error');
      return;
    }
    const readings = await getSessionReadings(currentSession.sessionId);
    await handleShare(currentSession.sessionId, readings);
  }, [currentSession, getSessionReadings, handleShare]);

  const latestReading = recentReadings.length > 0 ? recentReadings[recentReadings.length - 1] : null;
  const lastReceivedTime = latestReading ? formatTime(latestReading.timestamp) : '';

  const activeError = lastError || exportStatus;
  const errorColor = exportStatus?.startsWith('✓') ? '#10b981' : '#ef4444';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* 상태 메시지 */}
      {statusMessage && (
        <div style={{
          background: statusMessage.type === 'error' ? '#7f1d1d' : statusMessage.type === 'success' ? '#14532d' : '#1e3a5f',
          border: `1px solid ${statusMessage.type === 'error' ? '#ef4444' : statusMessage.type === 'success' ? '#10b981' : '#3b82f6'}`,
          color: '#fff', borderRadius: 8, padding: '10px 14px',
          fontSize: 13, whiteSpace: 'pre-line',
        }}>
          {statusMessage.text}
        </div>
      )}

      {/* BLE 오류 */}
      {activeError && (
        <div style={{
          background: '#1c1c2e', border: `1px solid ${errorColor}`,
          color: exportStatus?.startsWith('✓') ? '#10b981' : '#fca5a5',
          borderRadius: 8, padding: '10px 14px', fontSize: 13,
          display: 'flex', alignItems: 'flex-start', gap: 8,
          whiteSpace: 'pre-line',
        }}>
          <span style={{ flexShrink: 0 }}>{exportStatus?.startsWith('✓') ? '✓' : '⚠'}</span>
          <span style={{ flex: 1 }}>{activeError}</span>
          <button
            onClick={() => { clearError(); clearStatus(); }}
            style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 16, flexShrink: 0 }}
          >✕</button>
        </div>
      )}

      {/* 연결 상태 카드 */}
      <BleStatusCard
        state={connectionState}
        deviceName={connectedDeviceName}
        sessionId={currentSession?.sessionId ?? ''}
        count={currentSession?.totalCount ?? 0}
        lastTime={lastReceivedTime}
      />

      {/* 제어 버튼 */}
      <ControlButtons
        connectionState={connectionState}
        isRecording={isRecording}
        onScan={handleScan}
        onDisconnect={handleDisconnect}
        onStartRecord={() => setIsRecording(true)}
        onStopRecord={async () => { setIsRecording(false); await endCurrentSession(); }}
        onCsvDownload={handleCsvDownload}
        onCsvShare={handleCsvShare}
        onFirebaseUpload={handleFirebaseUpload}
        isUploading={isUploading}
      />

      {/* 업로드 진행 바 */}
      {isUploading && (
        <div style={{ background: '#1e293b', borderRadius: 4, height: 6, overflow: 'hidden' }}>
          <div style={{
            width: `${uploadProgress}%`, height: '100%',
            background: '#f97316', transition: 'width 0.3s',
          }} />
        </div>
      )}

      {/* 명령 패널 */}
      <CommandPanel
        onSend={sendCommand}
        logs={commandLogs}
        disabled={connectionState !== 'connected' && connectionState !== 'receiving'}
      />

      {/* 실시간 데이터 */}
      <LiveDataPanel latestReading={latestReading} />

      {/* 최근 데이터 리스트 */}
      <section>
        <div style={{ color: '#94a3b8', fontSize: 12, fontWeight: 600, letterSpacing: 1, marginBottom: 8 }}>
          최근 수신 데이터 (최대 30건)
        </div>
        <RecentDataList readings={recentReadings} />
      </section>

      {/* 세션 목록 이동 */}
      <button
        onClick={onNavigateToSessions}
        style={{
          background: '#1e293b',
          color: '#94a3b8',
          border: '1px solid #334155',
          borderRadius: 8,
          padding: '12px',
          fontSize: 14,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        📋 세션 목록 보기
        {sessions.length > 0 && (
          <span style={{
            background: '#334155', color: '#94a3b8',
            borderRadius: 10, padding: '1px 7px', fontSize: 12,
          }}>
            {sessions.length}
          </span>
        )}
      </button>
    </div>
  );
}
