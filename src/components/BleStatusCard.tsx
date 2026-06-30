import { BleConnectionState } from '../types/ble';

interface Props {
  state: BleConnectionState;
  deviceName: string;
  sessionId: string;
  count: number;
  lastTime: string;
}

const STATE_INFO: Record<BleConnectionState, { label: string; color: string; dot: string }> = {
  disconnected: { label: '미연결',    color: '#6b7280', dot: '#6b7280' },
  scanning:     { label: '검색 중…', color: '#f59e0b', dot: '#f59e0b' },
  connected:    { label: '연결됨',    color: '#10b981', dot: '#10b981' },
  receiving:    { label: '수신 중',   color: '#3b82f6', dot: '#3b82f6' },
  error:        { label: '오류 발생', color: '#ef4444', dot: '#ef4444' },
};

export function BleStatusCard({ state, deviceName, sessionId, count, lastTime }: Props) {
  const info = STATE_INFO[state];

  return (
    <div style={{
      background: '#1e293b',
      borderRadius: 12,
      padding: '14px 16px',
      border: `1px solid ${info.color}44`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        {/* 상태 점 (애니메이션) */}
        <span style={{
          width: 10, height: 10, borderRadius: '50%',
          background: info.dot,
          boxShadow: state === 'receiving' ? `0 0 6px ${info.dot}` : 'none',
          animation: state === 'scanning' ? 'pulse 1s infinite' : 'none',
          flexShrink: 0,
        }} />
        <span style={{ color: info.color, fontWeight: 600, fontSize: 15 }}>{info.label}</span>
        {deviceName && (
          <span style={{ color: '#94a3b8', fontSize: 13, marginLeft: 'auto' }}>
            📡 {deviceName}
          </span>
        )}
      </div>

      {sessionId && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 12px' }}>
          <Stat label="세션 ID" value={sessionId.substring(0, 22) + (sessionId.length > 22 ? '…' : '')} />
          <Stat label="수신 건수" value={`${count.toLocaleString()} 건`} />
          {lastTime && <Stat label="마지막 수신" value={lastTime} span />}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, span }: { label: string; value: string; span?: boolean }) {
  return (
    <div style={{ gridColumn: span ? '1 / -1' : undefined }}>
      <div style={{ color: '#64748b', fontSize: 11, marginBottom: 2 }}>{label}</div>
      <div style={{ color: '#e2e8f0', fontSize: 13, wordBreak: 'break-all' }}>{value}</div>
    </div>
  );
}
