import { useState } from 'preact/hooks';
import { BottomNav, TabId } from './components/BottomNav';
import { Toast } from './components/Toast';
import { HelpScreen } from './screens/HelpScreen';
import { HomeScreen } from './screens/HomeScreen';
import { PracticeScreen } from './screens/PracticeScreen';
import { ProgressScreen } from './screens/ProgressScreen';

export function App() {
  const [tab, setTab] = useState<TabId>('home');
  const [toast, setToast] = useState<string | null>(null);

  return (
    <div class="app-shell">
      <header class="app-header">
        <div class="brand-mark">
          <span class="brand-dot" aria-hidden="true" />
          <span>Communicator</span>
        </div>
        <span class="pill">Beta</span>
      </header>

      <main class="app-main">
        {tab === 'home' && <HomeScreen onStartPractice={() => setTab('practice')} />}
        {tab === 'practice' && <PracticeScreen onBackHome={() => setTab('home')} />}
        {tab === 'progress' && <ProgressScreen />}
        {tab === 'help' && <HelpScreen />}
      </main>

      <BottomNav active={tab} onSelect={setTab} />
      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
