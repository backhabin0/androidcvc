/**
 * ============================================================
 *  Firebase 설정 파일
 * ============================================================
 *
 * Firebase 콘솔 (https://console.firebase.google.com) 설정 순서:
 *
 *  1. 프로젝트 만들기 또는 기존 프로젝트 선택
 *  2. 좌측 메뉴 > 프로젝트 설정(톱니바퀴) > 일반 탭
 *  3. "내 앱" 섹션 > "</>" (웹) 아이콘 클릭
 *  4. 앱 닉네임 입력 후 앱 등록
 *  5. 아래 firebaseConfig 객체의 각 값을 복사해서 붙여넣기
 *
 * Firestore 활성화:
 *  - Firebase 콘솔 > Firestore Database > 데이터베이스 만들기
 *  - "테스트 모드로 시작" 선택 (30일 후 보안 규칙 설정 필요)
 *
 * Anonymous Auth 활성화:
 *  - Firebase 콘솔 > Authentication > Sign-in method 탭
 *  - "익명" > 사용 설정 > 저장
 *
 * Firestore 보안 규칙 (테스트용):
 * ---------------------------------------------------------------
 *   rules_version = '2';
 *   service cloud.firestore {
 *     match /databases/{database}/documents {
 *       match /users/{userId}/{document=**} {
 *         allow read, write: if request.auth != null && request.auth.uid == userId;
 *       }
 *     }
 *   }
 * ---------------------------------------------------------------
 */
export const firebaseConfig = {
  apiKey: 'AIzaSyBpHa7eKpKL10IJFeMNHq9HrWWUQ1t5vVA',
  authDomain: 'androidcvc-pwa.firebaseapp.com',
  projectId: 'androidcvc-pwa',
  storageBucket: 'androidcvc-pwa.firebasestorage.app',
  messagingSenderId: '907356233128',
  appId: '1:907356233128:web:32b53df3e283dc550cd19d',
};

/**
 * Firebase 설정이 완료되었는지 확인
 * placeholder 값이 그대로이면 false 반환
 */
export function isFirebaseConfigured(): boolean {
  return (
    firebaseConfig.apiKey !== 'YOUR_API_KEY' &&
    firebaseConfig.projectId !== 'YOUR_PROJECT_ID' &&
    firebaseConfig.apiKey.trim().length > 0 &&
    firebaseConfig.projectId.trim().length > 0
  );
}
