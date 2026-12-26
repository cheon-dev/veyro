export interface HttpClientOptions {
  baseURL?: string;
  headers?: HeadersInit;
}

export interface HttpClient {
  get<T = unknown>(path: string): Promise<T>;
  post<T = unknown>(path: string, body?: unknown): Promise<T>;
  put<T = unknown>(path: string, body?: unknown): Promise<T>;
  patch<T = unknown>(path: string, body?: unknown): Promise<T>;
  delete<T = unknown>(path: string): Promise<T>;
}

export declare class HttpError extends Error {
  constructor(response: Response, data: unknown);
  status: number;
  data: unknown;
}

export declare function createHttpClient(
  options?: HttpClientOptions
): HttpClient;
