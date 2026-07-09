export type GluegunPluginOptions = {
  android?: {
    enabled?: boolean;
    aarPath?: string;
    libsPath?: string;
  };
  ios?: {
    enabled?: boolean;
    frameworkPath?: string;
    dataPath?: string;
  };
};

export type NormalizedGluegunPluginOptions = {
  android: {
    enabled: boolean;
    aarPath: string;
    libsPath?: string;
  };
  ios: {
    enabled: boolean;
    frameworkPath: string;
    dataPath: string;
  };
};

export function normalizeOptions(
  options: GluegunPluginOptions = {},
): NormalizedGluegunPluginOptions {
  return {
    android: {
      enabled: options.android?.enabled ?? true,
      aarPath: options.android?.aarPath ?? "unity-build/android/unityLibrary-release.aar",
      libsPath: options.android?.libsPath,
    },
    ios: {
      enabled: options.ios?.enabled ?? false,
      frameworkPath: options.ios?.frameworkPath ?? "unity-build/ios/UnityFramework.framework",
      dataPath: options.ios?.dataPath ?? "unity-build/ios/Data",
    },
  };
}
