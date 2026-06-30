import { useState, useCallback, useEffect } from 'react';
import { Session } from '../types/session';
import { BleReading } from '../types/ble';
import * as idb from '../lib/indexedDb';
import { nowIso } from '../lib/date';

export function useSessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSession, setCurrentSession] = useState<Session | null>(null);
  // 메모리에는 최근 30개만 표시용으로 유지 (전체는 IndexedDB에)
  const [recentReadings, setRecentReadings] = useState<BleReading[]>([]);

  const refreshSessions = useCallback(async () => {
    const all = await idb.getAllSessions();
    setSessions(all);
  }, []);

  useEffect(() => { refreshSessions(); }, [refreshSessions]);

  const createSession = useCallback(async (sessionId: string, deviceName: string): Promise<Session> => {
    const session: Session = {
      sessionId,
      deviceName,
      startedAt: nowIso(),
      totalCount: 0,
      isUploaded: false,
    };
    await idb.saveSession(session);
    setCurrentSession(session);
    setRecentReadings([]);
    await refreshSessions();
    return session;
  }, [refreshSessions]);

  const endCurrentSession = useCallback(async () => {
    if (!currentSession) return;
    const updated: Session = { ...currentSession, endedAt: nowIso() };
    await idb.saveSession(updated);
    setCurrentSession(updated);
    await refreshSessions();
  }, [currentSession, refreshSessions]);

  const addReading = useCallback(async (reading: Omit<BleReading, 'id'>, record: boolean) => {
    // 화면 표시는 항상
    setRecentReadings(prev => [...prev, reading as BleReading].slice(-30));

    if (!record) return;

    // IndexedDB 저장
    await idb.addReading(reading);

    // 세션 카운트 업데이트
    setCurrentSession(prev => {
      if (!prev) return prev;
      const updated = { ...prev, totalCount: prev.totalCount + 1 };
      idb.saveSession(updated); // fire-and-forget
      return updated;
    });
  }, []);

  const getSessionReadings = useCallback((sessionId: string) => {
    return idb.getReadingsBySession(sessionId);
  }, []);

  const deleteSession = useCallback(async (sessionId: string) => {
    await idb.deleteSession(sessionId);
    await refreshSessions();
  }, [refreshSessions]);

  const markUploaded = useCallback(async (sessionId: string) => {
    const session = await idb.getSession(sessionId);
    if (!session) return;
    const updated: Session = { ...session, isUploaded: true, uploadedAt: nowIso() };
    await idb.saveSession(updated);
    await refreshSessions();
  }, [refreshSessions]);

  return {
    sessions,
    currentSession,
    recentReadings,
    createSession,
    endCurrentSession,
    addReading,
    getSessionReadings,
    deleteSession,
    markUploaded,
    refreshSessions,
  };
}
