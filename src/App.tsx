import { useRenderer, useKeyboard } from '@opentui/react';
import { usePRData } from './hooks/usePRData';
import { useTerminalSize } from './hooks/useTerminalSize';
import { getConfig } from './lib/config';
import { calculateLayout } from './lib/layout-utils';
import { LoadingSpinner } from './components/LoadingSpinner';
import { PRDisplay } from './components/PRDisplay';

export function App() {
  const renderer = useRenderer();
  const config = getConfig();
  const terminalSize = useTerminalSize();

  const { pr, loading, error, ciStatus, reviewStatus } = usePRData(config.refreshInterval);

  const layout = calculateLayout(terminalSize.width, terminalSize.height);

  useKeyboard((key) => {
    if (key.name === 'escape') {
      renderer.destroy();
    }
  });

  if (loading) {
    return (
      <box alignItems="center" justifyContent="center" flexGrow={1}>
        <LoadingSpinner />
      </box>
    );
  }

  if (error || !pr) {
    return (
      <box alignItems="center" justifyContent="center" flexGrow={1}>
        <text fg="red">{error || 'No PR found for current branch'}</text>
        <text fg="dim">Press ESC to exit</text>
      </box>
    );
  }

  return (
    <box
      alignItems="center"
      justifyContent="center"
      flexGrow={1}
      paddingX={1}
    >
      <PRDisplay pr={pr} layout={layout} ciStatus={ciStatus} reviewStatus={reviewStatus} />
    </box>
  );
}
