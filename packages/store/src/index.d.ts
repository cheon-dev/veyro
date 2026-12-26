export type StoreUpdater<T> =
  | T
  | ((previousState: T) => T);

export type StoreListener<T> =
  (state: T) => void;

export interface Store<T> {
  getState(): T;

  setState(update: StoreUpdater<T>): void;

  subscribe(listener: StoreListener<T>): () => void;
}

export declare function createStore<T>(
  initialState: T
): Store<T>;
