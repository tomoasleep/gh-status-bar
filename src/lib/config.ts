import { readFileSync } from 'fs';
import { join } from 'path';
import type { Config } from '../types/pr';

const DEFAULT_CONFIG: Config = {
  refreshInterval: 30,
  browserCommand: 'open {url}',
  customCommands: {
    view: 'gh pr view {number}',
    diff: 'gh pr diff {number}',
    merge: 'gh pr merge {number}',
  },
  display: {
    minWidth: 60,
    minHeight: 1,
    maxTitleLength: {
      small: 20,
      medium: 40,
      large: 60,
    },
    tooltipDelay: 300,
  },
};

let cachedConfig: Config | null = null;

export function loadConfig(): Config {
  if (cachedConfig) {
    return cachedConfig;
  }

  try {
    const configPath = join(process.cwd(), 'config.json');
    const configFile = readFileSync(configPath, 'utf-8');
    const userConfig = JSON.parse(configFile);

    cachedConfig = {
      ...DEFAULT_CONFIG,
      ...userConfig,
      display: {
        ...DEFAULT_CONFIG.display,
        ...userConfig.display,
        maxTitleLength: {
          ...DEFAULT_CONFIG.display.maxTitleLength,
          ...userConfig.display?.maxTitleLength,
        },
      },
      customCommands: {
        ...DEFAULT_CONFIG.customCommands,
        ...userConfig.customCommands,
      },
    };

    return cachedConfig;
  } catch {
    cachedConfig = DEFAULT_CONFIG;
    return DEFAULT_CONFIG;
  }
}

export function getConfig(): Config {
  if (!cachedConfig) {
    return loadConfig();
  }
  return cachedConfig;
}

export function refreshConfig(): void {
  cachedConfig = null;
}
