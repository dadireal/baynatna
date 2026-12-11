if (import.meta.env.VITE_DEMO) await import('./mock');
import { createRoot } from 'react-dom/client'; import './styles.css'; import App from './App';
createRoot(document.getElementById('root')!).render(<App />);
