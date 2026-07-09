export type GluegunPluginOptions = {
  enableAndroid?: boolean;
  enableIos?: boolean;
  androidUnityLibraryPath?: string;
  androidUnityProjectName?: string;
};

export type NormalizedGluegunPluginOptions = Required<GluegunPluginOptions>;

export function normalizeOptions(
  options: GluegunPluginOptions = {},
): NormalizedGluegunPluginOptions {
  return {
    enableAndroid: options.enableAndroid ?? true,
    enableIos: options.enableIos ?? false,
    androidUnityLibraryPath:
      options.androidUnityLibraryPath ?? "node_modules/@bvtter/gluegun/android/unity",
    androidUnityProjectName: options.androidUnityProjectName ?? ":unityLibrary",
  };
}
