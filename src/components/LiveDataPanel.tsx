import { BleReading } from '../types/ble';
import { FORMAT_LABELS } from '../lib/bleParser';
import { formatTime } from '../lib/date';

interface Props {
  latestReading: BleReading | null;
}

export function LiveDataPanel({ latestReading }: Props) {
  if (!latestReading) {
    return (
      <div style={{
        background: '#1e293b', borderRadius: 12, padding: 16,
        color: '#475569', textAlign: 'center', fontSize: 14, minHeight: 80,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        데이터 대기 중…
      </div>
    );
  }

  const entries = Object.entries(latestReading.parsedData);
  const fmt = latestReading.detectedFormat as keyof typeof FORMAT_LABELS;

  return (
    <div style={{ background: '#1e293b', borderRadius: 12, padding: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ color: '#94a3b8', fontSize: 12, fontWeight: 600, letterSpacing: 1 }}>
          실시간 데이터
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{
            background: '#0f172a', color: '#64748b',
            fontSize: 11, borderRadius: 4, padding: '2px 6px',
          }}>
            {FORMAT_LABELS[fmt] ?? fmt}
          </span>
          <span style={{ color: '#64748b', fontSize: 12 }}>
            #{latestReading.index} · {formatTime(latestReading.timestamp)}
          </span>
        </div>
      </div>

      {/* Raw Data */}
      <div style={{
        background: '#0f172a', borderRadius: 8, padding: '8px 12px',
        fontFamily: 'monospace', fontSize: 13, color: '#a3e635',
        wordBreak: 'break-all', marginBottom: 10,
        maxHeight: 80, overflowY: 'auto',
      }}>
        {latestReading.rawData}
      </div>

      {/* Parsed 카드들 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 8 }}>
        {entries.map(([key, val]) => (
          <ValueCard key={key} label={key} value={String(val)} />
        ))}
      </div>
    </div>
  );
}

function ValueCard({ label, value }: { label: string; value: string }) {
  const isNum = !isNaN(Number(value)) && value.trim() !== '';
  return (
    <div style={{
      background: '#0f172a', borderRadius: 8, padding: '10px 12px',
      border: '1px solid #1e293b',
    }}>
      <div style={{ color: '#64748b', fontSize: 11, marginBottom: 4 }}>{label}</div>
      <div style={{
        color: isNum ? '#38bdf8' : '#e2e8f0',
        fontSize: 18, fontWeight: 700,
        fontFamily: 'monospace',
        wordBreak: 'break-all',
      }}>
        {value}
      </div>
    </div>
  );
}
