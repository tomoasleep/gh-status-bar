import { spawn } from 'child_process';
import { getConfig } from './config';

export function openBrowser(url: string): void {
  const config = getConfig();
  const command = config.browserCommand.replace('{url}', url);
  const parts = command.split(' ');

  if (parts.length > 0) {
    spawn(parts[0], parts.slice(1), {
      detached: true,
      stdio: 'ignore',
    }).unref();
  }
}
