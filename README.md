# BLE Data Logger

ESP32-C3 BLE 데이터 실시간 수신 · CSV 저장 · Firebase 업로드 PWA 앱

---

## 1. 설치 방법

```bash
cd androidcvc
npm install
```

---

## 2. 실행 방법

```bash
npm run dev
```

브라우저에서 `http://localhost:5173` 접속

---

## 3. Android 스마트폰 테스트 방법

**같은 Wi-Fi로 PC와 스마트폰 연결 후:**

```bash
npm run dev
# 터미널에 Network: http://192.168.x.x:5173 표시됨
```

Android Chrome에서 `http://192.168.x.x:5173` 접속

> ⚠️ **중요:** Web Bluetooth는 HTTPS 또는 localhost에서만 동작합니다.
> 개발 서버(`npm run dev`)는 localhost로 인식되므로 PC에서는 바로 테스트 가능합니다.
> 스마트폰에서 테스트하려면 HTTPS 환경이 필요합니다:
> - **방법 1:** ngrok으로 HTTPS 터널 (`npx ngrok http 5173`)
> - **방법 2:** Firebase Hosting / Vercel / Cloudflare Pages에 배포 후 테스트

---

## 4. Firebase 설정

`src/firebase/firebaseConfig.ts` 파일을 열어 placeholder 값을 실제 Firebase 프로젝트 값으로 교체:

```typescript
export const firebaseConfig = {
  apiKey: "실제_API_KEY",
  authDomain: "프로젝트.firebaseapp.com",
  projectId: "프로젝트_ID",
  storageBucket: "프로젝트.appspot.com",
  messagingSenderId: "발신자_ID",
  appId: "앱_ID"
};
```

**Firebase 콘솔 설정 순서:**
1. https://console.firebase.google.com 접속
2. 프로젝트 설정 → 웹 앱 추가 → config 복사
3. Firestore Database → 데이터베이스 만들기 (테스트 모드)
4. Authentication → Sign-in method → 익명 → 사용 설정

---

## 5. BLE UUID 수정 위치

`src/config/bleConfig.ts`:

```typescript
export const BLE_CONFIG = {
  deviceNamePrefix: 'ESP32',        // ESP32 기기 이름 접두사
  serviceUuid: '0000ffe0-...',       // ESP32 Service UUID
  notifyCharacteristicUuid: '...',   // 데이터 수신용 UUID
  writeCharacteristicUuid: '...',    // 명령 전송용 UUID
};
```

---

## 6. ESP32-C3에서 맞춰야 할 값

```cpp
#include <BLEDevice.h>
#include <BLEUtils.h>
#include <BLEServer.h>
#include <BLE2902.h>

// bleConfig.ts 와 동일한 UUID 사용
#define SERVICE_UUID     "0000ffe0-0000-1000-8000-00805f9b34fb"
#define CHAR_UUID_NOTIFY "0000ffe1-0000-1000-8000-00805f9b34fb"
#define CHAR_UUID_WRITE  "0000ffe1-0000-1000-8000-00805f9b34fb"

// 기기 이름 (bleConfig.ts의 deviceNamePrefix 와 일치하게)
BLEDevice::init("ESP32-C3-Logger");

// 데이터 전송 예시 (Notify)
// 형식 1: JSON
pCharacteristic->setValue("{\"temp\":23.4,\"hum\":55.1,\"adc\":1023}");
// 형식 2: key=value
pCharacteristic->setValue("temp=23.4,hum=55.1,adc=1023");
// 형식 3: CSV 숫자
pCharacteristic->setValue("23.4,55.1,1023");
pCharacteristic->notify();

// 앱에서 0/1 수신 처리 예시
class WriteCallback : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *pChar) {
    std::string val = pChar->getValue();
    if (val == "0") { /* 기록 중지 / 모드 0 */ }
    if (val == "1") { /* 기록 시작 / 모드 1 */ }
  }
};
```

---

## 7. CSV 저장/공유 방법

- **CSV 저장**: 홈 화면 → "CSV 저장" 버튼 → 기기 다운로드 폴더에 저장
- **CSV 공유**: 홈 화면 → "CSV 공유" 버튼 → Android 공유 시트로 카카오톡, 메일 등에 전송
- **세션별**: 세션 목록 → 세션 선택 → 상세 화면에서 다운로드/공유
- 파일명 형식: `ble_data_2026-06-30_14-35-22_ESP32.csv`
- 인코딩: UTF-8 BOM (Excel 한글 깨짐 방지)

---

## 8. 배포 방법

### Vercel (가장 간단)
```bash
npm run build
npx vercel --prod
```

### Firebase Hosting
```bash
npm run build
npm install -g firebase-tools
firebase login
firebase init hosting  # dist 폴더 선택
firebase deploy
```

### Cloudflare Pages
```bash
npm run build
# Cloudflare Pages 대시보드 → 새 프로젝트 → dist 폴더 업로드
```

---

## 9. Web Bluetooth가 안 될 때 확인 목록

| 증상 | 원인 | 해결 |
|------|------|------|
| "Web Bluetooth API 지원되지 않음" | 브라우저 미지원 또는 HTTP | Android Chrome + HTTPS 사용 |
| 기기 검색 목록에 ESP32 없음 | BLE 꺼짐 또는 UUID 불일치 | 스마트폰 BLE ON, bleConfig UUID 확인 |
| "Service UUID를 찾을 수 없음" | serviceUuid 불일치 | nRF Connect 앱으로 ESP32 UUID 확인 |
| 연결 후 데이터 안 들어옴 | notifyCharacteristicUuid 불일치 | ESP32 Notify Char UUID 확인 |
| "0/1 전송 실패" | writeCharacteristicUuid 없음 | ESP32 Write Char UUID 확인 |
| iPhone에서 안 됨 | Safari는 Web Bluetooth 미지원 | Android Chrome만 지원 |

---

## PWA 제약사항

- **Android Chrome 기준** 테스트 및 설계
- **iPhone Safari**: Web Bluetooth 지원 안 됨 (별도 앱 필요)
- **HTTPS 필수**: localhost 제외한 모든 환경에서 HTTPS 필요
- **User Gesture 필수**: BLE 검색은 버튼 클릭 등 사용자 제스처 안에서만 실행 가능
- **백그라운드 BLE**: PWA에서 앱이 백그라운드로 가면 BLE 연결이 끊길 수 있음 → 화면 켜둔 상태로 시연 권장
- **화면 꺼짐 방지**: Android 개발자 옵션 → "충전 중 화면 켜짐" 설정 권장
