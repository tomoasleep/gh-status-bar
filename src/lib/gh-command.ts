import { spawn } from 'child_process';

interface GhPrListResult {
  number: number;
  title: string;
  state: string;
  mergeable: string;
  url: string;
  headRefName: string;
  baseRefName: string;
  createdAt: string;
  updatedAt: string;
  statusCheckRollup?: Array<{
    name: string;
    conclusion?: string;
    status?: string;
  }>;
  latestReviews?: Array<{
    state: string;
    author: {
      login: string;
    };
  }>;
  reviewRequests?: Array<{
    requestedReviewer: {
      login: string;
    };
  }> | {
    nodes?: Array<{
      requestedReviewer: {
        login: string;
      };
    }>;
  };
  reviews?: Array<{
    state: string;
    author: {
      login: string;
    };
  }>;
}

export async function getCurrentBranch(): Promise<string | null> {
  return new Promise((resolve) => {
    const git = spawn('git', ['branch', '--show-current']);
    let stdout = '';
    let stderr = '';

    git.stdout.on('data', (data) => {
      stdout += data;
    });

    git.stderr.on('data', (data) => {
      stderr += data;
    });

    git.on('close', (code) => {
      if (code === 0) {
        resolve(stdout.trim());
      } else {
        resolve(null);
      }
    });
  });
}

export async function fetchPR(branchName: string): Promise<GhPrListResult | null> {
  return new Promise((resolve, reject) => {
    const gh = spawn('gh', [
      'pr',
      'list',
      '--head', branchName,
      '--json', 'number,state,mergeable,statusCheckRollup,latestReviews,reviewRequests,reviews,title,url,headRefName,baseRefName,createdAt,updatedAt',
      '--limit', '1',
    ]);

    let stdout = '';
    let stderr = '';

    gh.stdout.on('data', (data) => {
      stdout += data;
    });

    gh.stderr.on('data', (data) => {
      stderr += data;
    });

    gh.on('close', (code) => {
      if (code === 0) {
        try {
          const prList = JSON.parse(stdout) as GhPrListResult[];
          if (prList.length === 0) {
            resolve(null);
          } else {
            resolve(prList[0]);
          }
        } catch (e) {
          reject(new Error(`Failed to parse JSON: ${e}`));
        }
      } else {
        reject(new Error(`gh command failed: ${stderr}`));
      }
    });
  });
}
