export type BleConnectionState =
  | 'disconnected'
  | 'scanning'
  | 'connected'
  | 'receiving'
  | 'error';

export type DetectedFormat = 'json' | 'keyValue' | 'csvNumbers' | 'raw';

export interface ParsedBleData {
  rawData: string;
  parsedData: Record<string, string | number | boolean>;
  detectedFormat: DetectedFormat;
}

export interface BleReading {
  id?: number;
  sessionId: string;
  index: number;
  timestamp: string;
  deviceName: string;
  rawData: string;
  parsedData: Record<string, string | number | boolean>;
  detectedFormat: string;
}

export interface CommandLog {
  id: string;
  timestamp: string;
  command: string;
  status: 'success' | 'failed';
  error?: string;
}
