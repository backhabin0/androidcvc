import { Session } from '../types/session';
import { BleReading } from '../types/ble';
import { formatDisplay, formatTime } from '../lib/date';
import { FORMAT_LABELS } from '../lib/bleParser';
import { DetectedFormat } from '../types/ble';

interface Props {
  session: Session;
  readings: BleReading[];
  onBack: () => void;
  onDownload: () => void;
  onShare: () => void;
  onUpload: () => void;
  isUploading: boolean;
  uploadProgress: number;
}

export function SessionDetail({
  session, readings, onBack, onDownload, onShare, onUpload, isUploading, uploadProgress,
}: Props) {
  // parsedData의 모든 키 수집
  const parsedKeys = Array.from(new Set(readings.flatMap(r => Object.keys(r.parsedData)))).sort();

  return (
    <div>
      {/* 헤더 */}
      <div style={{
        background: '#1e293b', borderRadius: 12, padding: 14, marginBottom: 12,
      }}>
        <div style={{ color: '#94a3b8', fontSize: 13, marginBottom: 6 }}>
          📡 {session.deviceName}
        </div>
        <div style={{ color: '#e2e8f0', fontWeight: 600, fontSize: 14, marginBottom: 4 }}>
          {session.sessionId}
        </div>
        <div style={{ color: '#64748b', fontSize: 12 }}>
          시작: {formatDisplay(session.startedAt)}
        </div>
        {session.endedAt && (
          <div style={{ color: '#64748b', fontSize: 12 }}>
            종료: {formatDisplay(session.endedAt)}
          </div>
        )}
        <div style={{ color: '#94a3b8', fontSize: 13, marginTop: 6 }}>
          총 {readings.length.toLocaleString()} 건
          {session.isUploaded && (
            <span style={{ color: '#0ea5e9', marginLeft: 8 }}>☁ Firebase 업로드됨</span>
          )}
        </div>
      </div>

      {/* 액션 버튼 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
        <ActionBtn label="CSV 저장" onClick={onDownload} color="#8b5cf6" />
        <ActionBtn label="CSV 공유" onClick={onShare} color="#0ea5e9" />
        <ActionBtn
          label={isUploading ? `업로드 ${Math.round(uploadProgress)}%` : 'Firebase 업로드'}
          onClick={onUpload}
          disabled={isUploading || session.isUploaded}
          color="#f97316"
        />
      </div>

      {/* 업로드 진행 바 */}
      {isUploading && (
        <div style={{ marginBottom: 10 }}>
          <div style={{ background: '#1e293b', borderRadius: 4, height: 6, overflow: 'hidden' }}>
            <div style={{
              width: `${uploadProgress}%`, height: '100%',
              background: '#f97316', transition: 'width 0.3s',
            }} />
          </div>
        </div>
      )}

      {/* 데이터 테이블 */}
      {readings.length > 0 ? (
        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%', borderCollapse: 'collapse',
            fontSize: 12, color: '#e2e8f0',
          }}>
            <thead>
              <tr style={{ background: '#0f172a' }}>
                {['#', '시간', 'Raw', '포맷', ...parsedKeys].map(h => (
                  <th key={h} style={{
                    padding: '8px 10px', textAlign: 'left',
                    color: '#64748b', fontWeight: 600,
                    whiteSpace: 'nowrap', borderBottom: '1px solid #334155',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {readings.slice().reverse().map((r, i) => (
                <tr key={`${r.index}-${i}`} style={{
                  background: i % 2 === 0 ? '#1e293b' : '#172033',
                  borderBottom: '1px solid #1e293b',
                }}>
                  <td style={{ padding: '6px 10px', color: '#64748b' }}>{r.index}</td>
                  <td style={{ padding: '6px 10px', whiteSpace: 'nowrap', color: '#94a3b8' }}>
                    {formatTime(r.timestamp)}
                  </td>
                  <td style={{ padding: '6px 10px', fontFamily: 'monospace', color: '#a3e635', maxWidth: 200, wordBreak: 'break-all' }}>
                    {r.rawData}
                  </td>
                  <td style={{ padding: '6px 10px', color: '#64748b', whiteSpace: 'nowrap' }}>
                    {FORMAT_LABELS[r.detectedFormat as DetectedFormat] ?? r.detectedFormat}
                  </td>
                  {parsedKeys.map(k => (
                    <td key={k} style={{ padding: '6px 10px', fontFamily: 'monospace', color: '#38bdf8' }}>
                      {r.parsedData[k] !== undefined ? String(r.parsedData[k]) : '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ color: '#475569', textAlign: 'center', padding: 32 }}>
          데이터가 없습니다
        </div>
      )}
    </div>
  );
}

function ActionBtn({ label, onClick, disabled = false, color }: {
  label: string; onClick: () => void; disabled?: boolean; color: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: disabled ? '#1e293b' : `${color}22`,
        color: disabled ? '#475569' : color,
        border: `1px solid ${disabled ? '#334155' : color}44`,
        borderRadius: 8, padding: '10px 8px',
        fontSize: 13, fontWeight: 600,
        cursor: disabled ? 'not-allowed' : 'pointer',
        minHeight: 44,
      }}
    >
      {label}
    </button>
  );
}
