import type { CIStatus, ReviewStatus, StatusCheck, Review } from '../types/pr';

export function checkCIStatus(statusCheckRollup?: StatusCheck[]): CIStatus {
  const result: CIStatus = { success: 0, failure: 0, pending: 0, total: 0 };

  if (!statusCheckRollup || statusCheckRollup.length === 0) {
    return result;
  }

  for (const check of statusCheckRollup) {
    result.total += 1;

    const conclusion = check.conclusion;
    const status = check.status;

    if (conclusion === 'SUCCESS') {
      result.success += 1;
    } else if (conclusion === 'FAILURE' || conclusion === 'TIMED_OUT') {
      result.failure += 1;
    } else {
      if (status === 'IN_PROGRESS' || status === 'QUEUED' || status === 'PENDING' || conclusion === undefined) {
        result.pending += 1;
      }
    }
  }

  return result;
}

const REVIEW_STATE_MAP: Record<string, keyof ReviewStatus> = {
  'APPROVED': 'approved',
  'CHANGES_REQUESTED': 'changesRequested',
  'COMMENTED': 'commented',
  'DISMISSED': 'dismissed',
  'PENDING': 'pending',
};

export function checkReviewStatus(
  latestReviews?: Review[],
  reviewRequests?: Array<{ requestedReviewer: { login: string } }>,
  reviews?: Review[],
): ReviewStatus {
  const result: ReviewStatus = { approved: 0, changesRequested: 0, commented: 0, dismissed: 0, pending: 0 };

  if (latestReviews && latestReviews.length > 0) {
    for (const review of latestReviews) {
      const stateKey = REVIEW_STATE_MAP[review.state];
      if (stateKey) {
        result[stateKey] += 1;
      }
    }
  }

  if (reviewRequests && reviewRequests.length > 0) {
    result.pending += reviewRequests.length;
  }

  if (reviews && reviews.length > 0) {
    for (const review of reviews) {
      const stateKey = REVIEW_STATE_MAP[review.state];
      if (stateKey) {
        result[stateKey] += 1;
      }
    }
  }

  return result;
}
