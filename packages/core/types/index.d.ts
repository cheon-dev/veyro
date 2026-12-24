export interface VeyroAppConfig {
  name?: string;
}

export interface VeyroApp {
  config: VeyroAppConfig;
  getConfig(): VeyroAppConfig;
}

export declare function defineConfig<T extends VeyroAppConfig>(
  config: T
): T;

export declare function createApp(
  options?: VeyroAppConfig
): VeyroApp;