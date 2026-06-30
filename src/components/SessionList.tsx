import { Session } from '../types/session';
import { formatDisplay } from '../lib/date';

interface Props {
  sessions: Session[];
  onSelect: (sessionId: string) => void;
  onDelete: (sessionId: string) => void;
  onDownload: (sessionId: string) => void;
  onShare: (sessionId: string) => void;
}

export function SessionList({ sessions, onSelect, onDelete, onDownload, onShare }: Props) {
  if (sessions.length === 0) {
    return (
      <div style={{ color: '#475569', fontSize: 14, textAlign: 'center', padding: 32 }}>
        저장된 세션이 없습니다
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {sessions.map(s => (
        <SessionCard
          key={s.sessionId}
          session={s}
          onSelect={() => onSelect(s.sessionId)}
          onDelete={() => onDelete(s.sessionId)}
          onDownload={() => onDownload(s.sessionId)}
          onShare={() => onShare(s.sessionId)}
        />
      ))}
    </div>
  );
}

interface CardProps {
  session: Session;
  onSelect: () => void;
  onDelete: () => void;
  onDownload: () => void;
  onShare: () => void;
}

function SessionCard({ session: s, onSelect, onDelete, onDownload, onShare }: CardProps) {
  return (
    <div style={{
      background: '#1e293b', borderRadius: 12, padding: 14,
      border: '1px solid #334155',
    }}>
      <div
        onClick={onSelect}
        style={{ cursor: 'pointer', marginBottom: 10 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span style={{ color: '#e2e8f0', fontWeight: 600, fontSize: 14 }}>
            {s.deviceName}
          </span>
          {s.isUploaded && (
            <span style={{
              background: '#0ea5e922', color: '#0ea5e9',
              fontSize: 10, borderRadius: 4, padding: '1px 5px', fontWeight: 600,
            }}>
              ☁ 업로드됨
            </span>
          )}
          {s.endedAt && (
            <span style={{
              background: '#10b98122', color: '#10b981',
              fontSize: 10, borderRadius: 4, padding: '1px 5px',
            }}>
              완료
            </span>
          )}
        </div>
        <div style={{ color: '#64748b', fontSize: 12 }}>
          {formatDisplay(s.startedAt)}
          {s.endedAt && ` → ${formatDisplay(s.endedAt)}`}
        </div>
        <div style={{ color: '#94a3b8', fontSize: 13, marginTop: 2 }}>
          📊 {s.totalCount.toLocaleString()} 건
        </div>
        <div style={{ color: '#475569', fontSize: 11, marginTop: 2, wordBreak: 'break-all' }}>
          {s.sessionId}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 6 }}>
        <SmallBtn label="상세 보기" onClick={onSelect} color="#3b82f6" />
        <SmallBtn label="CSV 저장" onClick={onDownload} color="#8b5cf6" />
        <SmallBtn label="공유" onClick={onShare} color="#0ea5e9" />
        <SmallBtn label="삭제" onClick={onDelete} color="#ef4444" />
      </div>
    </div>
  );
}

function SmallBtn({ label, onClick, color }: { label: string; onClick: () => void; color: string }) {
  return (
    <button
      onClick={e => { e.stopPropagation(); onClick(); }}
      style={{
        background: `${color}22`,
        color,
        border: `1px solid ${color}44`,
        borderRadius: 6,
        padding: '7px 4px',
        fontSize: 12,
        fontWeight: 600,
        cursor: 'pointer',
      }}
    >
      {label}
    </button>
  );
}
