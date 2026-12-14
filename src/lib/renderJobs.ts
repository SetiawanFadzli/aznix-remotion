export interface RenderJob {
  id: string;
  status: "bundling" | "rendering" | "done" | "error";
  progress: number; // 0 to 100
  renderedFrames: number;
  totalFrames: number;
  downloadUrl?: string;
  fileName?: string;
  error?: string;
  timeRemainingMs?: number;
}

// Global store for jobs (accessible across API routes in the same Node process)
const globalJobs = globalThis as unknown as {
  __remotionJobs?: Map<string, RenderJob>;
  __cachedBundleLocation?: string | null;
  __bundlePromise?: Promise<string> | null;
};

if (!globalJobs.__remotionJobs) {
  globalJobs.__remotionJobs = new Map<string, RenderJob>();
}

export const renderJobs = globalJobs.__remotionJobs;
export const globalBundleCache = globalJobs;
