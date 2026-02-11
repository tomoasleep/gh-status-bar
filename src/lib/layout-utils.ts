import type { LayoutConfig } from '../types/pr';
import { getConfig } from './config';

export function calculateLayout(width: number, height: number): LayoutConfig {
  const config = getConfig();
  const minWidth = config.display.minWidth;
  const minHeight = config.display.minHeight;

  if (width < minWidth) {
    return {
      mode: 'compact',
      showFullDetails: false,
      maxTitleLength: config.display.maxTitleLength.small,
      maxCIItems: 0,
      maxReviews: 0,
      tooltipPosition: null,
      showSecondLine: false,
    };
  }

  if (height === 1) {
    return {
      mode: 'compact',
      showFullDetails: false,
      maxTitleLength: config.display.maxTitleLength.small,
      maxCIItems: 0,
      maxReviews: 0,
      tooltipPosition: null,
      showSecondLine: false,
    };
  }

  if (height === 2) {
    return {
      mode: 'compact',
      showFullDetails: false,
      maxTitleLength: config.display.maxTitleLength.medium,
      maxCIItems: 10,
      maxReviews: 5,
      tooltipPosition: null,
      showSecondLine: true,
    };
  }

  if (height <= 5) {
    return {
      mode: 'horizontal',
      showFullDetails: true,
      maxTitleLength: config.display.maxTitleLength.medium,
      maxCIItems: 5,
      maxReviews: 3,
      tooltipPosition: { x: width - 30, y: 0 },
      showSecondLine: false,
    };
  }

  return {
    mode: 'vertical',
    showFullDetails: true,
    maxTitleLength: config.display.maxTitleLength.large,
    maxCIItems: 20,
    maxReviews: 20,
    tooltipPosition: { x: 0, y: 2 },
    showSecondLine: false,
  };
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength - 3) + '...';
}

export function formatCIStatus(success: number, total: number): string {
  if (total === 0) {
    return '–';
  }
  if (success === total) {
    return `✓${total}`;
  }
  return `✓${success}/${total}`;
}

export function formatReviewStatus(
  approved: number,
  changesRequested: number,
  pending: number,
): string {
  const parts: string[] = [];
  if (approved > 0) {
    parts.push(`👍${approved}`);
  }
  if (changesRequested > 0) {
    parts.push(`❌${changesRequested}`);
  }
  if (pending > 0) {
    parts.push(`⏳${pending}`);
  }
  return parts.length > 0 ? parts.join(' ') : '–';
}
