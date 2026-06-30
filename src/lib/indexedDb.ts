import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Session } from '../types/session';
import { BleReading } from '../types/ble';

interface BleLoggerDB extends DBSchema {
  sessions: {
    key: string;
    value: Session;
    indexes: { 'by-startedAt': string };
  };
  readings: {
    key: number;
    value: BleReading;
    indexes: { 'by-sessionId': string };
  };
}

const DB_NAME = 'ble-logger-db';
const DB_VERSION = 1;

let _db: IDBPDatabase<BleLoggerDB> | null = null;

async function db(): Promise<IDBPDatabase<BleLoggerDB>> {
  if (_db) return _db;
  _db = await openDB<BleLoggerDB>(DB_NAME, DB_VERSION, {
    upgrade(database) {
      const ss = database.createObjectStore('sessions', { keyPath: 'sessionId' });
      ss.createIndex('by-startedAt', 'startedAt');

      const rs = database.createObjectStore('readings', {
        keyPath: 'id',
        autoIncrement: true,
      });
      rs.createIndex('by-sessionId', 'sessionId');
    },
  });
  return _db;
}

// Sessions
export async function saveSession(session: Session): Promise<void> {
  (await db()).put('sessions', session);
}

export async function getAllSessions(): Promise<Session[]> {
  const all = await (await db()).getAll('sessions');
  return all.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export async function getSession(sessionId: string): Promise<Session | undefined> {
  return (await db()).get('sessions', sessionId);
}

export async function deleteSession(sessionId: string): Promise<void> {
  const d = await db();
  const tx = d.transaction(['sessions', 'readings'], 'readwrite');
  await tx.objectStore('sessions').delete(sessionId);

  // Delete all readings for this session
  const idx = tx.objectStore('readings').index('by-sessionId');
  let cursor = await idx.openCursor(IDBKeyRange.only(sessionId));
  while (cursor) {
    await cursor.delete();
    cursor = await cursor.continue();
  }
  await tx.done;
}

// Readings
export async function addReading(reading: Omit<BleReading, 'id'>): Promise<void> {
  (await db()).add('readings', reading as BleReading);
}

export async function getReadingsBySession(sessionId: string): Promise<BleReading[]> {
  return (await db()).getAllFromIndex('readings', 'by-sessionId', sessionId);
}

export async function countReadings(sessionId: string): Promise<number> {
  return (await db()).countFromIndex('readings', 'by-sessionId', sessionId);
}
