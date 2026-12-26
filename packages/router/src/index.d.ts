export declare function matchRoute<T extends { path: string }>(
  pathname: string,
  routes: readonly T[]
): T | null;

export interface BrowserHistory {
  getPath(): string;
  navigate(path: string): void;
  subscribe(listener: (path: string) => void): () => void;
  dispose(): void;
}

export declare function createBrowserHistory(
  browser?: Window
): BrowserHistory;
