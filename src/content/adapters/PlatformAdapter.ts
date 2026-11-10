export interface PlatformAdapter {
  platformName: string;
  canHandle(url: string): boolean;
  getInsertionPoint(): HTMLElement | null;
  getProblemText(): string | null;
  getProblemTitle(): string;
  getProblemId?(): string;
  isContestActive?(): boolean;
  observePageChanges?(callback: () => void): () => void;
}

