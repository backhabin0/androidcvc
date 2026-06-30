import { useEffect, useState, useCallback } from 'react';
import { SessionDetail } from '../components/SessionDetail';
import { useSessions } from '../hooks/useSessions';
import { useCsvExport } from '../hooks/useCsvExport';
import { initFirebase } from '../firebase/firebase';
import { uploadSessionToFirestore } from '../firebase/uploadSession';
import { isFirebaseConfigured } from '../firebase/firebaseConfig';
import { BleReading } from '../types/ble';
import { Session } from '../types/session';

interface Props {
  sessionId: string;
  onBack: () => void;
}

export function SessionDetailPage({ sessionId, onBack }: Props) {
  const { sessions, getSessionReadings, markUploaded } = useSessions();
  const { exportStatus, handleDownload, handleShare, clearStatus } = useCsvExport();
  const [readings, setReadings] = useState<BleReading[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const session: Session | undefined = sessions.find(s => s.sessionId === sessionId);

  useEffect(() => {
    setLoading(true);
    getSessionReadings(sessionId).then(r => {
      setReadings(r.sort((a, b) => a.index - b.index));
      setLoading(false);
    });
  }, [sessionId, getSessionReadings]);

  const showMsg = (text: string) => {
    setMessage(text);
    setTimeout(() => setMessage(null), 4000);
  };

  const handleUpload = useCallback(async () => {
    if (!session) return;
    if (!isFirebaseConfigured()) {
      showMsg('Firebase 설정이 없습니다. src/firebase/firebaseConfig.ts를 확인해주세요.');
      return;
    }
    const ok = initFirebase();
    if (!ok) { showMsg('Firebase 초기화 실패.'); return; }

    setIsUploading(true);
    setUploadProgress(0);
    try {
      await uploadSessionToFirestore(session, readings, {
        onProgress: (u, t) => setUploadProgress(t > 0 ? (u / t) * 100 : 100),
      });
      await markUploaded(sessionId);
      showMsg(`✓ Firebase 업로드 완료 (${readings.length}건)`);
    } catch (e) {
      showMsg(`업로드 실패: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  }, [session, readings, sessionId, markUploaded]);

  if (!session) {
    return (
      <div style={{ color: '#ef4444', textAlign: 'center', padding: 32 }}>
        세션을 찾을 수 없습니다.
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ color: '#64748b', textAlign: 'center', padding: 32 }}>
        데이터 로딩 중…
      </div>
    );
  }

  return (
    <div>
      {(message || exportStatus) && (
        <div style={{
          background: '#1e293b', border: '1px solid #334155',
          color: (message || exportStatus || '').startsWith('✓') ? '#10b981' : '#fca5a5',
          borderRadius: 8, padding: '10px 14px', fontSize: 13, marginBottom: 12,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span style={{ whiteSpace: 'pre-line' }}>{message || exportStatus}</span>
          <button onClick={() => { setMessage(null); clearStatus(); }}
            style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}>✕</button>
        </div>
      )}

      <SessionDetail
        session={session}
        readings={readings}
        onBack={onBack}
        onDownload={() => handleDownload(sessionId, readings)}
        onShare={() => handleShare(sessionId, readings)}
        onUpload={handleUpload}
        isUploading={isUploading}
        uploadProgress={uploadProgress}
      />
    </div>
  );
}
