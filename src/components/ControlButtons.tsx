import { BleConnectionState } from '../types/ble';

interface Props {
  connectionState: BleConnectionState;
  isRecording: boolean;
  onScan: () => void;
  onDisconnect: () => void;
  onStartRecord: () => void;
  onStopRecord: () => void;
  onCsvDownload: () => void;
  onCsvShare: () => void;
  onFirebaseUpload: () => void;
  isUploading: boolean;
}

export function ControlButtons({
  connectionState,
  isRecording,
  onScan,
  onDisconnect,
  onStartRecord,
  onStopRecord,
  onCsvDownload,
  onCsvShare,
  onFirebaseUpload,
  isUploading,
}: Props) {
  const isConnected = connectionState === 'connected' || connectionState === 'receiving';
  const isScanning = connectionState === 'scanning';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* 연결 영역 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <Btn
          label={isScanning ? '검색 중…' : isConnected ? '재연결' : 'BLE 기기 검색'}
          onClick={onScan}
          disabled={isScanning}
          color="#3b82f6"
          icon="🔍"
        />
        <Btn
          label="연결 해제"
          onClick={onDisconnect}
          disabled={!isConnected}
          color="#6b7280"
          icon="✕"
        />
      </div>

      {/* 기록 영역 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <Btn
          label="기록 시작"
          onClick={onStartRecord}
          disabled={!isConnected || isRecording}
          color="#10b981"
          icon="⏺"
        />
        <Btn
          label="기록 중지"
          onClick={onStopRecord}
          disabled={!isRecording}
          color="#f59e0b"
          icon="⏹"
        />
      </div>

      {/* 저장/공유/업로드 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
        <Btn label="CSV 저장" onClick={onCsvDownload} color="#8b5cf6" icon="💾" small />
        <Btn label="CSV 공유" onClick={onCsvShare} color="#0ea5e9" icon="📤" small />
        <Btn
          label={isUploading ? '업로드 중' : 'Firebase'}
          onClick={onFirebaseUpload}
          disabled={isUploading}
          color="#f97316"
          icon="☁"
          small
        />
      </div>

      {/* 기록 상태 표시 */}
      {isRecording && (
        <div style={{
          textAlign: 'center', color: '#ef4444', fontSize: 13, fontWeight: 600,
          padding: '4px 0',
          animation: 'pulse 1s infinite',
        }}>
          ● 기록 중
        </div>
      )}
    </div>
  );
}

interface BtnProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  color: string;
  icon?: string;
  small?: boolean;
}

function Btn({ label, onClick, disabled = false, color, icon, small }: BtnProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: disabled ? '#1e293b' : color,
        color: disabled ? '#475569' : '#fff',
        border: `1px solid ${disabled ? '#334155' : color}`,
        borderRadius: 8,
        padding: small ? '10px 6px' : '13px 8px',
        fontSize: small ? 12 : 14,
        fontWeight: 600,
        cursor: disabled ? 'not-allowed' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        transition: 'opacity 0.15s',
        opacity: disabled ? 0.5 : 1,
        minHeight: small ? 44 : 52,
      }}
    >
      {icon && <span style={{ fontSize: small ? 14 : 16 }}>{icon}</span>}
      {label}
    </button>
  );
}
