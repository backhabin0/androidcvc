import { useState } from 'react';
import { HomePage } from './pages/HomePage';
import { SessionsPage } from './pages/SessionsPage';
import { SessionDetailPage } from './pages/SessionDetailPage';
import { APP_CONFIG } from './config/bleConfig';

type Page =
  | { name: 'home' }
  | { name: 'sessions' }
  | { name: 'sessionDetail'; sessionId: string };

export default function App() {
  const [page, setPage] = useState<Page>({ name: 'home' });

  const goHome = () => setPage({ name: 'home' });
  const goSessions = () => setPage({ name: 'sessions' });
  const goDetail = (sessionId: string) => setPage({ name: 'sessionDetail', sessionId });

  const pageTitle =
    page.name === 'home' ? APP_CONFIG.name :
    page.name === 'sessions' ? '세션 목록' :
    '세션 상세';

  const showBack = page.name !== 'home';
  const handleBack = page.name === 'sessionDetail' ? goSessions : goHome;

  return (
    <div style={{
      minHeight: '100dvh',
      background: '#0f172a',
      color: '#e2e8f0',
      fontFamily: '"Noto Sans KR", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* 헤더 */}
      <header style={{
        background: '#1e293b',
        borderBottom: '1px solid #334155',
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        {showBack && (
          <button
            onClick={handleBack}
            style={{
              background: 'none', border: 'none',
              color: '#94a3b8', cursor: 'pointer',
              fontSize: 20, padding: '0 4px',
              display: 'flex', alignItems: 'center',
            }}
          >
            ←
          </button>
        )}
        <h1 style={{
          margin: 0, fontSize: 17, fontWeight: 700,
          color: '#f1f5f9', letterSpacing: 0.3, flex: 1,
        }}>
          {/* 아이콘 */}
          <span style={{ marginRight: 8 }}>📶</span>
          {pageTitle}
        </h1>
        <span style={{ color: '#475569', fontSize: 11 }}>
          v{APP_CONFIG.version}
        </span>
      </header>

      {/* 메인 컨텐츠 */}
      <main style={{ flex: 1, padding: '16px', maxWidth: 640, width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
        {page.name === 'home' && (
          <HomePage onNavigateToSessions={goSessions} />
        )}
        {page.name === 'sessions' && (
          <SessionsPage onNavigateToDetail={goDetail} onBack={goHome} />
        )}
        {page.name === 'sessionDetail' && (
          <SessionDetailPage sessionId={page.sessionId} onBack={goSessions} />
        )}
      </main>

      {/* 푸터 */}
      <footer style={{
        textAlign: 'center', padding: '10px 16px',
        color: '#334155', fontSize: 11,
        borderTop: '1px solid #1e293b',
      }}>
        {APP_CONFIG.name} · Android Chrome PWA · Web Bluetooth API
      </footer>
    </div>
  );
}
