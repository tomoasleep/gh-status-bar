export interface PRData {
  number: number;
  title: string;
  state: 'OPEN' | 'CLOSED' | 'MERGED';
  mergeable: 'MERGEABLE' | 'CONFLICTING' | 'UNKNOWN';
  url: string;
  headRefName: string;
  baseRefName: string;
  createdAt: string;
  updatedAt: string;
  statusCheckRollup?: StatusCheck[];
  latestReviews?: Review[];
  reviewRequests?: ReviewRequest[];
  reviews?: Review[];
}

export interface StatusCheck {
  name: string;
  conclusion?: 'SUCCESS' | 'FAILURE' | 'SKIPPED' | 'TIMED_OUT';
  status?: 'COMPLETED' | 'IN_PROGRESS' | 'QUEUED' | 'PENDING';
}

export interface Review {
  state: 'APPROVED' | 'CHANGES_REQUESTED' | 'COMMENTED' | 'DISMISSED' | 'PENDING';
  author: {
    login: string;
  };
}

export interface ReviewRequest {
  requestedReviewer: {
    login: string;
  };
}

export interface CIStatus {
  success: number;
  failure: number;
  pending: number;
  total: number;
}

export interface ReviewStatus {
  approved: number;
  changesRequested: number;
  commented: number;
  dismissed: number;
  pending: number;
}

export interface LayoutConfig {
  mode: 'compact' | 'horizontal' | 'vertical';
  showFullDetails: boolean;
  maxTitleLength: number;
  maxCIItems: number;
  maxReviews: number;
  tooltipPosition: { x: number; y: number } | null;
  showSecondLine: boolean;
}

export interface Config {
  refreshInterval: number;
  browserCommand: string;
  customCommands: Record<string, string>;
  display: {
    minWidth: number;
    minHeight: number;
    maxTitleLength: {
      small: number;
      medium: number;
      large: number;
    };
    tooltipDelay: number;
  };
}
