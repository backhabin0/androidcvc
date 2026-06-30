import { useState, useRef, useCallback } from 'react';
import { BleConnectionState, BleReading, CommandLog } from '../types/ble';
import { BLE_CONFIG } from '../config/bleConfig';
import { parseBleData } from '../lib/bleParser';
import { nowIso } from '../lib/date';

interface UseBleDeviceOptions {
  /** 데이터 수신 시 호출되는 콜백 */
  onData: (reading: Omit<BleReading, 'id'>) => void;
  /** 연결 해제 시 호출되는 콜백 */
  onDisconnected?: () => void;
  /** 현재 활성 세션 ID (연결 후 설정됨) */
  getSessionContext: () => { sessionId: string; deviceName: string; index: number };
  /** 수신 인덱스 증가 콜백 */
  incrementIndex: () => number;
}

interface UseBleDeviceReturn {
  connectionState: BleConnectionState;
  connectedDeviceName: string;
  lastError: string | null;
  commandLogs: CommandLog[];
  clearError: () => void;
  scanAndConnect: () => Promise<string | null>; // 연결된 기기 이름 반환
  disconnect: () => Promise<void>;
  sendCommand: (command: string) => Promise<void>;
}

export function useBleDevice(options: UseBleDeviceOptions): UseBleDeviceReturn {
  const { onData, onDisconnected, getSessionContext, incrementIndex } = options;

  const [connectionState, setConnectionState] = useState<BleConnectionState>('disconnected');
  const [connectedDeviceName, setConnectedDeviceName] = useState('');
  const [lastError, setLastError] = useState<string | null>(null);
  const [commandLogs, setCommandLogs] = useState<CommandLog[]>([]);

  const deviceRef = useRef<BluetoothDevice | null>(null);
  const serverRef = useRef<BluetoothRemoteGATTServer | null>(null);
  const notifyCharRef = useRef<BluetoothRemoteGATTCharacteristic | null>(null);
  const writeCharRef = useRef<BluetoothRemoteGATTCharacteristic | null>(null);

  const addCommandLog = useCallback((command: string, status: 'success' | 'failed', error?: string) => {
    setCommandLogs(prev => [{
      id: `${Date.now()}-${Math.random()}`,
      timestamp: nowIso(),
      command,
      status,
      error,
    }, ...prev].slice(0, 50));
  }, []);

  const handleNotification = useCallback((event: Event) => {
    const char = event.target as BluetoothRemoteGATTCharacteristic;
    if (!char.value) return;

    const text = new TextDecoder('utf-8').decode(char.value).trim();
    if (!text) return;

    const parsed = parseBleData(text);
    const ctx = getSessionContext();
    const idx = incrementIndex();

    const reading: Omit<BleReading, 'id'> = {
      sessionId: ctx.sessionId,
      index: idx,
      timestamp: nowIso(),
      deviceName: ctx.deviceName,
      rawData: text,
      parsedData: parsed.parsedData,
      detectedFormat: parsed.detectedFormat,
    };

    setConnectionState('receiving');
    onData(reading);
  }, [getSessionContext, incrementIndex, onData]);

  const handleDisconnected = useCallback(() => {
    setConnectionState('disconnected');
    notifyCharRef.current = null;
    writeCharRef.current = null;
    serverRef.current = null;
    onDisconnected?.();
  }, [onDisconnected]);

  const scanAndConnect = useCallback(async (): Promise<string | null> => {
    setLastError(null);

    // Web Bluetooth 지원 확인
    if (!('bluetooth' in navigator)) {
      const msg = 'Web Bluetooth가 지원되지 않습니다.\nAndroid Chrome 환경에서 HTTPS 또는 localhost로 접속해주세요.';
      setLastError(msg);
      setConnectionState('error');
      return null;
    }

    try {
      setConnectionState('scanning');
      setConnectedDeviceName('');

      // 기기 검색 옵션
      let requestOptions: RequestDeviceOptions;
      if (BLE_CONFIG.acceptAllDevices) {
        requestOptions = {
          acceptAllDevices: true,
          optionalServices: [BLE_CONFIG.serviceUuid],
        };
      } else {
        const filters: BluetoothLEScanFilter[] = [];
        if (BLE_CONFIG.deviceNamePrefix) {
          filters.push({ namePrefix: BLE_CONFIG.deviceNamePrefix });
        }
        // Service UUID 필터도 추가 (일부 기기에서 필요)
        filters.push({ services: [BLE_CONFIG.serviceUuid] });
        requestOptions = {
          filters,
          optionalServices: [BLE_CONFIG.serviceUuid],
        };
      }

      const device = await navigator.bluetooth.requestDevice(requestOptions);
      deviceRef.current = device;
      device.addEventListener('gattserverdisconnected', handleDisconnected);

      // GATT 연결
      if (!device.gatt) throw new Error('GATT를 지원하지 않는 기기입니다.');
      const server = await device.gatt.connect();
      serverRef.current = server;

      const name = device.name ?? 'Unknown Device';
      setConnectedDeviceName(name);
      setConnectionState('connected');

      // Primary Service 획득
      let service: BluetoothRemoteGATTService;
      try {
        service = await server.getPrimaryService(BLE_CONFIG.serviceUuid);
      } catch {
        throw new Error(
          `Service UUID를 찾을 수 없습니다:\n${BLE_CONFIG.serviceUuid}\n\nsrc/config/bleConfig.ts의 serviceUuid를 확인해주세요.`
        );
      }

      // Notify Characteristic
      try {
        const nc = await service.getCharacteristic(BLE_CONFIG.notifyCharacteristicUuid);
        await nc.startNotifications();
        nc.addEventListener('characteristicvaluechanged', handleNotification);
        notifyCharRef.current = nc;
      } catch {
        throw new Error(
          `Notify Characteristic을 찾을 수 없습니다:\n${BLE_CONFIG.notifyCharacteristicUuid}\n\nsrc/config/bleConfig.ts의 notifyCharacteristicUuid를 확인해주세요.`
        );
      }

      // Write Characteristic (선택적)
      if (BLE_CONFIG.writeCharacteristicUuid) {
        try {
          const wc = await service.getCharacteristic(BLE_CONFIG.writeCharacteristicUuid);
          writeCharRef.current = wc;
        } catch {
          console.warn('[BLE] Write Characteristic을 찾을 수 없습니다. 명령 전송이 비활성화됩니다.');
        }
      }

      return name;

    } catch (err: unknown) {
      if (err instanceof Error) {
        // 사용자가 취소한 경우
        if (err.name === 'NotFoundError' || err.message.includes('cancelled')) {
          setConnectionState('disconnected');
          setLastError('기기 선택이 취소되었습니다.');
          return null;
        }
        setLastError(err.message);
      } else {
        setLastError('알 수 없는 오류가 발생했습니다.');
      }
      setConnectionState('error');
      return null;
    }
  }, [handleDisconnected, handleNotification]);

  const disconnect = useCallback(async () => {
    try {
      if (notifyCharRef.current) {
        notifyCharRef.current.removeEventListener('characteristicvaluechanged', handleNotification);
        try { await notifyCharRef.current.stopNotifications(); } catch { /* ignore */ }
        notifyCharRef.current = null;
      }
      if (serverRef.current?.connected) {
        serverRef.current.disconnect();
      }
      deviceRef.current?.removeEventListener('gattserverdisconnected', handleDisconnected);
      deviceRef.current = null;
      serverRef.current = null;
      writeCharRef.current = null;
      setConnectionState('disconnected');
      setConnectedDeviceName('');
    } catch (err) {
      console.error('[BLE] 연결 해제 오류:', err);
    }
  }, [handleDisconnected, handleNotification]);

  const sendCommand = useCallback(async (command: string) => {
    const wc = writeCharRef.current;
    if (!wc) {
      const msg = 'Write Characteristic이 없습니다. BLE 연결 상태를 확인하거나 bleConfig.ts의 writeCharacteristicUuid를 확인해주세요.';
      addCommandLog(command, 'failed', msg);
      setLastError(msg);
      return;
    }

    try {
      const data = new TextEncoder().encode(command);
      // writeValueWithResponse → writeValueWithoutResponse → writeValue 순으로 시도
      if (typeof (wc as unknown as { writeValueWithResponse?: (v: BufferSource) => Promise<void> }).writeValueWithResponse === 'function') {
        await (wc as unknown as { writeValueWithResponse: (v: BufferSource) => Promise<void> }).writeValueWithResponse(data);
      } else if (typeof (wc as unknown as { writeValueWithoutResponse?: (v: BufferSource) => Promise<void> }).writeValueWithoutResponse === 'function') {
        await (wc as unknown as { writeValueWithoutResponse: (v: BufferSource) => Promise<void> }).writeValueWithoutResponse(data);
      } else {
        await wc.writeValue(data);
      }
      addCommandLog(command, 'success');
      setLastError(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '전송 실패';
      addCommandLog(command, 'failed', msg);
      setLastError(`명령 전송 실패: ${msg}`);
    }
  }, [addCommandLog]);

  return {
    connectionState,
    connectedDeviceName,
    lastError,
    commandLogs,
    clearError: () => setLastError(null),
    scanAndConnect,
    disconnect,
    sendCommand,
  };
}
