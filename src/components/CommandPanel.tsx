import { useState } from 'react';
import { CommandLog } from '../types/ble';
import { formatTime } from '../lib/date';

interface Props {
  onSend: (command: string) => void;
  logs: CommandLog[];
  disabled: boolean;
}

export function CommandPanel({ onSend, logs, disabled }: Props) {
  const [input, setInput] = useState('');

  const send = (cmd: string) => {
    if (disabled) return;
    onSend(cmd);
  };

  const sendCustom = () => {
    const cmd = input.trim();
    if (!cmd) return;
    send(cmd);
    setInput('');
  };

  return (
    <div style={{ background: '#1e293b', borderRadius: 12, padding: 14 }}>
      <div style={{ color: '#94a3b8', fontSize: 12, fontWeight: 600, marginBottom: 10, letterSpacing: 1 }}>
        ESP32로 명령 전송
      </div>

      {/* 빠른 명령 버튼 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
        <QuickBtn label="0 보내기" value="0" onSend={send} disabled={disabled} color="#ef4444" />
        <QuickBtn label="1 보내기" value="1" onSend={send} disabled={disabled} color="#10b981" />
      </div>

      {/* 직접 입력 */}
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendCustom()}
          placeholder="명령어 직접 입력…"
          disabled={disabled}
          style={{
            flex: 1,
            background: '#0f172a',
            border: '1px solid #334155',
            borderRadius: 8,
            padding: '10px 12px',
            color: '#e2e8f0',
            fontSize: 14,
            outline: 'none',
          }}
        />
        <button
          onClick={sendCustom}
          disabled={disabled || !input.trim()}
          style={{
            background: disabled || !input.trim() ? '#1e293b' : '#3b82f6',
            color: disabled || !input.trim() ? '#475569' : '#fff',
            border: 'none',
            borderRadius: 8,
            padding: '10px 16px',
            fontSize: 14,
            fontWeight: 600,
            cursor: disabled || !input.trim() ? 'not-allowed' : 'pointer',
          }}
        >
          전송
        </button>
      </div>

      {/* 전송 로그 */}
      {logs.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <div style={{ color: '#64748b', fontSize: 11, marginBottom: 4 }}>최근 전송 로그</div>
          <div style={{ maxHeight: 120, overflowY: 'auto' }}>
            {logs.slice(0, 10).map(log => (
              <div key={log.id} style={{
                display: 'flex', gap: 8, alignItems: 'center',
                padding: '3px 0',
                borderBottom: '1px solid #1e293b',
                fontSize: 12,
              }}>
                <span style={{ color: log.status === 'success' ? '#10b981' : '#ef4444', flexShrink: 0 }}>
                  {log.status === 'success' ? '✓' : '✗'}
                </span>
                <span style={{ color: '#94a3b8', flexShrink: 0 }}>{formatTime(log.timestamp)}</span>
                <span style={{ color: '#e2e8f0', fontFamily: 'monospace' }}>{log.command}</span>
                {log.error && <span style={{ color: '#ef4444', fontSize: 11 }}>{log.error}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function QuickBtn({ label, value, onSend, disabled, color }: {
  label: string; value: string; onSend: (v: string) => void; disabled: boolean; color: string;
}) {
  return (
    <button
      onClick={() => onSend(value)}
      disabled={disabled}
      style={{
        background: disabled ? '#1e293b' : `${color}22`,
        color: disabled ? '#475569' : color,
        border: `2px solid ${disabled ? '#334155' : color}`,
        borderRadius: 8,
        padding: '12px',
        fontSize: 15,
        fontWeight: 700,
        cursor: disabled ? 'not-allowed' : 'pointer',
        letterSpacing: 1,
        minHeight: 50,
      }}
    >
      {label}
    </button>
  );
}
