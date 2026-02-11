import type { PRData, LayoutConfig } from '../types/pr';
import { truncateText, formatCIStatus, formatReviewStatus } from '../lib/layout-utils';

interface PRTooltipProps {
  pr: PRData;
  layout: LayoutConfig;
  ciStatus: { success: number; failure: number; pending: number; total: number };
  reviewStatus: { approved: number; changesRequested: number; commented: number; dismissed: number; pending: number };
}

export function PRTooltip({ pr, layout, ciStatus, reviewStatus }: PRTooltipProps) {
  if (layout.mode === 'compact') {
    return null;
  }

  const ciText = ciStatus.total > 0
    ? `CI: ${formatCIStatus(ciStatus.success, ciStatus.total)}`
    : 'CI: –';
  const reviewText = formatReviewStatus(reviewStatus.approved, reviewStatus.changesRequested, reviewStatus.pending);

  if (layout.mode === 'horizontal') {
    return (
      <box
        border
        borderStyle="single"
        padding={1}
        style={{
          marginLeft: 2,
          flexDirection: 'column',
          width: 28,
        }}
      >
        <text><strong>{ciText}</strong></text>
        <text><strong>Reviews:</strong> {reviewText}</text>
        <text fg="dim">[Click to open]</text>
      </box>
    );
  }

  const ciItems = pr.statusCheckRollup?.slice(0, layout.maxCIItems) || [];
  const reviews = pr.latestReviews?.slice(0, layout.maxReviews) || [];

  return (
    <box
      border
      borderStyle="rounded"
      padding={1}
      style={{
        marginTop: 1,
        flexDirection: 'column',
      }}
    >
      <text><strong>CI Status</strong> ({ciStatus.total})</text>
      {ciItems.length > 0 && (
        <box flexDirection="row" flexWrap style={{ marginBottom: 1 }}>
          {ciItems.map((check, i) => (
            <text key={i}>
              {check.conclusion === 'SUCCESS' ? '✓' : check.conclusion === 'FAILURE' ? '✗' : '⏳'}
              {truncateText(check.name, 15)}
              {i < ciItems.length - 1 && <text> </text>}
            </text>
          ))}
        </box>
      )}

      <text><strong>Reviews</strong> ({reviewStatus.approved + reviewStatus.changesRequested + reviewStatus.commented + reviewStatus.pending})</text>
      {reviews.length > 0 && (
        <box flexDirection="row" flexWrap style={{ marginBottom: 1 }}>
          {reviews.map((review, i) => (
            <text key={i}>
              {review.state === 'APPROVED' ? '👍' : review.state === 'CHANGES_REQUESTED' ? '❌' : review.state === 'COMMENTED' ? '💬' : '⏳'}
              {review.author.login}
              {i < reviews.length - 1 && <text> </text>}
            </text>
          ))}
        </box>
      )}

      <text fg="dim">
        Created: {new Date(pr.createdAt).toLocaleDateString()} | Updated: {new Date(pr.updatedAt).toLocaleDateString()}
      </text>
      <text fg="dim">
        [Click to open in browser | ESC to quit]
      </text>
    </box>
  );
}
