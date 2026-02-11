import { useReducer, useEffect, useState } from 'react';
import type { PRData, CIStatus, ReviewStatus } from '../types/pr';
import { fetchPR, getCurrentBranch } from '../lib/gh-command';
import { checkCIStatus, checkReviewStatus } from '../lib/pr-utils';

type State = {
  pr: PRData | null;
  loading: boolean;
  error: string | null;
};

type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; pr: PRData }
  | { type: 'FETCH_ERROR'; error: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, loading: true, error: null };
    case 'FETCH_SUCCESS':
      return { ...state, pr: action.pr, loading: false, error: null };
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.error };
    default:
      return state;
  }
}

export function usePRData(refreshInterval?: number): State & {
  ciStatus: CIStatus;
  reviewStatus: ReviewStatus;
  refresh: () => Promise<void>;
} {
  const [state, dispatch] = useReducer(reducer, {
    pr: null,
    loading: true,
    error: null,
  });

  const [ciStatus, setCIStatus] = useState<CIStatus>({ success: 0, failure: 0, pending: 0, total: 0 });
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus>({ approved: 0, changesRequested: 0, commented: 0, dismissed: 0, pending: 0 });

  const fetch = async () => {
    dispatch({ type: 'FETCH_START' });

    try {
      const branch = await getCurrentBranch();
      if (!branch) {
        throw new Error('Failed to get current branch');
      }

      const pr = await fetchPR(branch);
      if (pr) {
        const prData: PRData = {
          number: pr.number,
          title: pr.title,
          state: pr.state as 'OPEN' | 'CLOSED' | 'MERGED',
          mergeable: pr.mergeable as 'MERGEABLE' | 'CONFLICTING' | 'UNKNOWN',
          url: pr.url,
          headRefName: pr.headRefName,
          baseRefName: pr.baseRefName,
          createdAt: pr.createdAt,
          updatedAt: pr.updatedAt,
          statusCheckRollup: pr.statusCheckRollup?.map(check => ({
            name: check.name,
            conclusion: check.conclusion as 'SUCCESS' | 'FAILURE' | 'SKIPPED' | 'TIMED_OUT',
            status: check.status as 'COMPLETED' | 'IN_PROGRESS' | 'QUEUED' | 'PENDING',
          })),
          latestReviews: pr.latestReviews?.map(review => ({
            state: review.state as 'APPROVED' | 'CHANGES_REQUESTED' | 'COMMENTED' | 'DISMISSED' | 'PENDING',
            author: { login: review.author.login },
          })),
          reviewRequests: Array.isArray(pr.reviewRequests)
            ? pr.reviewRequests.map(rr => ({
                requestedReviewer: { login: rr.requestedReviewer.login },
              }))
            : (pr.reviewRequests?.nodes?.map(rr => ({
                requestedReviewer: { login: rr.requestedReviewer.login },
              })) ?? []),
          reviews: pr.reviews?.map(review => ({
            state: review.state as 'APPROVED' | 'CHANGES_REQUESTED' | 'COMMENTED' | 'DISMISSED' | 'PENDING',
            author: { login: review.author.login },
          })),
        };

        const ci = checkCIStatus(prData.statusCheckRollup);
        const review = checkReviewStatus(prData.latestReviews, prData.reviewRequests, prData.reviews);

        setCIStatus(ci);
        setReviewStatus(review);
        dispatch({ type: 'FETCH_SUCCESS', pr: prData });
      } else {
        dispatch({ type: 'FETCH_ERROR', error: 'No PR found for current branch' });
      }
    } catch (e) {
      dispatch({ type: 'FETCH_ERROR', error: e instanceof Error ? e.message : 'Unknown error' });
    }
  };

  const refresh = async () => {
    await fetch();
  };

  useEffect(() => {
    fetch();
  }, []);

  useEffect(() => {
    if (refreshInterval && refreshInterval > 0) {
      const id = setInterval(() => {
        fetch();
      }, refreshInterval * 1000);
      return () => clearInterval(id);
    }
  }, [refreshInterval]);

  return {
    ...state,
    ciStatus,
    reviewStatus,
    refresh,
  };
}
