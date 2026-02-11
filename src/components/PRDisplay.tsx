import { useState } from 'react';
import type { PRData, LayoutConfig } from '../types/pr';
import { openBrowser } from '../lib/open-browser';
import { truncateText, formatCIStatus, formatReviewStatus } from '../lib/layout-utils';
import { PRTooltip } from './PRTooltip';

interface PRDisplayProps {
  pr: PRData;
  layout: LayoutConfig;
  ciStatus: { success: number; failure: number; pending: number; total: number };
  reviewStatus: { approved: number; changesRequested: number; commented: number; dismissed: number; pending: number };
}

export function PRDisplay({ pr, layout, ciStatus, reviewStatus }: PRDisplayProps) {
  const [isHovered, setIsHovered] = useState(false);

  const ciText = formatCIStatus(ciStatus.success, ciStatus.total);
  const reviewText = formatReviewStatus(reviewStatus.approved, reviewStatus.changesRequested, reviewStatus.pending);

  const handleClick = () => {
    openBrowser(pr.url);
  };

  const stateColor = pr.state === 'OPEN' ? 'green' : pr.state === 'MERGED' ? 'blue' : 'red';

  const baseLine = (
    <box
      onMouseDown={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <text>
        #{pr.number} <text fg={stateColor}>[{pr.state} {pr.mergeable}]</text> <text fg="cyan">Checks: {ciText}</text> <text fg="magenta">Review: {reviewText}</text> <strong>{truncateText(pr.title, layout.maxTitleLength)}</strong>
      </text>
    </box>
  );

  if (layout.mode === 'compact' && !layout.showSecondLine) {
    if (isHovered) {
      return (
        <text>
          #{pr.number} <text fg={stateColor}>[{pr.state} {pr.mergeable}]</text> <text fg="cyan">Checks: {ciText}</text> <text fg="magenta">Review: {reviewText}</text> <strong>{truncateText(pr.title, layout.maxTitleLength)}</strong> <text fg="dim">[CI: {ciText} {reviewText}]</text>
        </text>
      );
    }
    return baseLine;
  }

  if (layout.mode === 'compact' && layout.showSecondLine) {
    return (
      <box flexDirection="column">
        {baseLine}
        {isHovered ? (
          <box>
            <text fg="cyan">CI:</text> {pr.statusCheckRollup?.slice(0, layout.maxCIItems).map((c, i) => (
              <text key={i}>
                {c.conclusion === 'SUCCESS' ? '✓' : c.conclusion === 'FAILURE' ? '✗' : '⏳'}
                {truncateText(c.name, 12)}
                {i < Math.min(layout.maxCIItems, pr.statusCheckRollup?.length ?? 0) - 1 && <text> </text>}
              </text>
            ))}
            <text> | </text>
            <text fg="magenta">Reviews:</text> {pr.latestReviews?.slice(0, layout.maxReviews).map((r, i) => (
              <text key={i}>
                {r.state === 'APPROVED' ? '👍' : r.state === 'CHANGES_REQUESTED' ? '❌' : '💬'}
                {r.author.login}
                {i < Math.min(layout.maxReviews, pr.latestReviews?.length ?? 0) - 1 && <text> </text>}
              </text>
            ))}
          </box>
        ) : (
          <text fg="dim">
            <text fg="cyan">CI:</text> {ciText} | <text fg="magenta">Reviews:</text> {reviewText}
          </text>
        )}
      </box>
    );
  }

  return (
    <box flexDirection="column">
      {baseLine}
      {isHovered && <PRTooltip pr={pr} layout={layout} ciStatus={ciStatus} reviewStatus={reviewStatus} />}
    </box>
  );
}
