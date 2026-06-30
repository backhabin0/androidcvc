import { BleReading } from '../types/ble';
import { formatTime } from '../lib/date';

interface Props {
  readings: BleReading[];
}

export function RecentDataList({ readings }: Props) {
  const list = [...readings].reverse().slice(0, 30);

  if (list.length === 0) {
    return (
      <div style={{ color: '#475569', fontSize: 14, textAlign: 'center', padding: 16 }}>
        수신된 데이터가 없습니다
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {list.map((r, i) => (
        <div key={`${r.sessionId}-${r.index}-${i}`} style={{
          background: i === 0 ? '#1e3a5f' : '#1e293b',
          borderRadius: 8, padding: '8px 12px',
          display: 'flex', gap: 10, alignItems: 'flex-start',
          border: i === 0 ? '1px solid #3b82f6' : '1px solid transparent',
        }}>
          <span style={{ color: '#475569', fontSize: 11, flexShrink: 0, minWidth: 36, marginTop: 2 }}>
            #{r.index}
          </span>
          <span style={{ color: '#64748b', fontSize: 11, flexShrink: 0, marginTop: 2 }}>
            {formatTime(r.timestamp)}
          </span>
          <span style={{
            color: '#a3e635', fontFamily: 'monospace', fontSize: 13,
            wordBreak: 'break-all', flex: 1,
          }}>
            {r.rawData}
          </span>
        </div>
      ))}
    </div>
  );
}
