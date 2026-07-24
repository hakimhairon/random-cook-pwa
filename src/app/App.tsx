import { ErrorBoundary } from '@components/ErrorBoundary';
import { ThemeManager } from './theme';
import { AppRouter } from './router';

export function App() {
  return (
    <ErrorBoundary>
      <ThemeManager />
      <AppRouter />
    </ErrorBoundary>
  );
}
