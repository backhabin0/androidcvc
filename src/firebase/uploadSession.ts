import {
  collection,
  doc,
  setDoc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { Session } from '../types/session';
import { BleReading } from '../types/ble';
import { ensureAnonymousAuth, getFirestoreDb } from './firebase';

interface UploadOptions {
  onProgress?: (uploaded: number, total: number) => void;
}

// Firestore batch 최대 500, 안전하게 100 단위로 청크
const CHUNK_SIZE = 100;

export async function uploadSessionToFirestore(
  session: Session,
  readings: BleReading[],
  options: UploadOptions = {}
): Promise<void> {
  const { onProgress } = options;

  const user = await ensureAnonymousAuth();
  const db = getFirestoreDb();
  const uid = user.uid;

  // session 문서 저장
  const sessionRef = doc(db, 'users', uid, 'sessions', session.sessionId);
  await setDoc(sessionRef, {
    sessionId: session.sessionId,
    deviceName: session.deviceName,
    startedAt: session.startedAt,
    endedAt: session.endedAt ?? null,
    totalCount: readings.length,
    createdAt: serverTimestamp(),
  });

  if (readings.length === 0) {
    onProgress?.(0, 0);
    return;
  }

  // readings를 청크 단위로 batch 업로드
  const chunks: BleReading[][] = [];
  for (let i = 0; i < readings.length; i += CHUNK_SIZE) {
    chunks.push(readings.slice(i, i + CHUNK_SIZE));
  }

  let uploaded = 0;
  for (const chunk of chunks) {
    const batch = writeBatch(db);
    for (const reading of chunk) {
      const readingRef = doc(
        collection(db, 'users', uid, 'sessions', session.sessionId, 'readings')
      );
      batch.set(readingRef, {
        index: reading.index,
        timestamp: reading.timestamp,
        deviceName: reading.deviceName,
        rawData: reading.rawData,
        parsedData: reading.parsedData,
        detectedFormat: reading.detectedFormat,
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
    uploaded += chunk.length;
    onProgress?.(uploaded, readings.length);
  }
}
