import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register service worker safely for offline caching (skips smoothly if unsupported)
try {
  registerSW({
    immediate: true,
    onRegisterError() {
      // Ignore SW errors inside sandboxed iframes or WebViews
    },
  });
} catch {
  // Ignore
}

createRoot(document.getElementById('root')!).render(<App />);
