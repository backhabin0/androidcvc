export interface Session {
  sessionId: string;
  deviceName: string;
  startedAt: string;
  endedAt?: string;
  totalCount: number;
  isUploaded: boolean;
  uploadedAt?: string;
}
