/**
 * ============================================================
 *  BLE 설정 파일 - ESP32-C3에 맞게 수정하세요
 * ============================================================
 *
 * UUID 확인 방법:
 *   1. ESP32 Arduino 코드에서 BLEService / BLECharacteristic 생성 시
 *      사용한 UUID를 그대로 복사하세요.
 *   2. 또는 nRF Connect (Android 앱)로 ESP32에 연결해서 UUID를 확인하세요.
 *
 * 예시 ESP32 코드:
 * ---------------------------------------------------------------
 *   #include <BLEDevice.h>
 *   #include <BLEUtils.h>
 *   #include <BLEServer.h>
 *
 *   #define SERVICE_UUID        "ffe0"   // 또는 전체 UUID
 *   #define CHAR_UUID_NOTIFY    "ffe1"
 *   #define CHAR_UUID_WRITE     "ffe2"   // write용이 별도라면
 *
 *   BLEServer *pServer = BLEDevice::createServer();
 *   BLEService *pService = pServer->createService(SERVICE_UUID);
 *
 *   BLECharacteristic *pNotify = pService->createCharacteristic(
 *     CHAR_UUID_NOTIFY,
 *     BLECharacteristic::PROPERTY_NOTIFY
 *   );
 *   BLECharacteristic *pWrite = pService->createCharacteristic(
 *     CHAR_UUID_WRITE,
 *     BLECharacteristic::PROPERTY_WRITE |
 *     BLECharacteristic::PROPERTY_WRITE_NR
 *   );
 * ---------------------------------------------------------------
 *
 * HM-10 모듈 기본값:
 *   serviceUuid:          "0000ffe0-0000-1000-8000-00805f9b34fb"
 *   notifyCharUuid:       "0000ffe1-0000-1000-8000-00805f9b34fb"
 *
 * 짧은 UUID(16비트)도 사용 가능합니다:
 *   serviceUuid:          "ffe0"
 *   notifyCharUuid:       "ffe1"
 */

export const BLE_CONFIG = {
  /**
   * BLE 기기 이름 접두사
   * 이 문자열로 시작하는 기기만 검색 목록에 표시됩니다.
   * ESP32에서 BLEDevice::init("ESP32-C3-Logger") 로 설정한 이름의 앞부분을 넣으세요.
   * 빈 문자열("")이면 모든 BLE 기기가 표시됩니다.
   */
  deviceNamePrefix: 'ESP32',

  /**
   * BLE Service UUID
   * → ESP32 코드의 BLEService UUID와 반드시 일치해야 합니다.
   */
  serviceUuid: '0000ffe0-0000-1000-8000-00805f9b34fb',

  /**
   * Notify Characteristic UUID
   * → ESP32에서 앱으로 데이터를 보내는 Characteristic
   * → PROPERTY_NOTIFY 또는 PROPERTY_INDICATE 속성 필요
   */
  notifyCharacteristicUuid: '0000ffe1-0000-1000-8000-00805f9b34fb',

  /**
   * Write Characteristic UUID
   * → 앱에서 ESP32로 명령("0", "1" 등)을 보내는 Characteristic
   * → PROPERTY_WRITE 또는 PROPERTY_WRITE_NR(No Response) 속성 필요
   * → Notify와 UUID가 같은 경우도 있습니다 (HM-10 등)
   * → 쓰기가 필요 없으면 null 로 설정
   */
  writeCharacteristicUuid: '0000ffe1-0000-1000-8000-00805f9b34fb' as string | null,

  /**
   * true: 이름 필터 없이 모든 BLE 기기 검색 (개발/디버그용)
   * false: deviceNamePrefix 로 필터링 (권장)
   */
  acceptAllDevices: false,
} as const;

/**
 * ============================================================
 *  앱 이름/버전 설정
 *  manifest.webmanifest 와 화면 타이틀을 여기서 함께 관리합니다.
 * ============================================================
 */
export const APP_CONFIG = {
  name: 'BLE Data Logger',
  shortName: 'BLE Logger',
  version: '0.1.0',
} as const;
