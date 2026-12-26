
export type VeyroKey = string | number;

export type VeyroStyle = {
  [property: string]: string | number | undefined;
};

export interface VeyroHTMLAttributes {
  id?: string;
  className?: string;
  title?: string;
  style?: VeyroStyle;
  value?: string | number;
  checked?: boolean;
  disabled?: boolean;
  children?: VeyroNode | VeyroNode[];

  onClick?: (event: MouseEvent) => void;
  onDoubleClick?: (event: MouseEvent) => void;
  onInput?: (event: Event) => void;
  onChange?: (event: Event) => void;
  onSubmit?: (event: SubmitEvent) => void;

  [attribute: string]: unknown;
}

export interface VeyroElement {
  type: VeyroElementType;
  key: VeyroKey | null;
  props: Record<string, unknown> & {
    children?: VeyroNode | VeyroNode[];
  };
}

export type VeyroComponent<P = Record<string, unknown>> =
  (props: P) => VeyroNode;

export type VeyroElementType =
  | string
  | VeyroComponent<any>
  | typeof Fragment;

export type VeyroNode =
  | VeyroElement
  | string
  | number
  | boolean
  | null
  | undefined
  | VeyroNode[];

export type StateAction<T> = T | ((previous: T) => T);

export type StateSetter<T> = (action: StateAction<T>) => void;

export interface VeyroRoot {
  render(node: VeyroNode): void;
  unmount(): void;
}

export declare const Fragment: unique symbol;

export declare function createElement(
  type: VeyroElementType,
  props?: Record<string, unknown> | null,
  ...children: VeyroNode[]
): VeyroElement;

export declare function createRoot(
  container: Element
): VeyroRoot;

export declare function useState<T>(
  initialValue: T | (() => T)
): [T, StateSetter<T>];

export interface VeyroStore<T> {
  getState(): T;
  setState(update: T | ((previousState: T) => T)): void;
  subscribe(listener: (state: T) => void): () => void;
}

export declare function useStore<T>(
  store: VeyroStore<T>
): T;

export declare function useEffect(
  effect: () => void | (() => void),
  deps?: readonly unknown[]
): void;