/// <reference types="node" />

import path from "node:path";

import type { ConfigPlugin } from "expo/config-plugins";
import {
  withAndroidManifest,
  withGradleProperties,
  withProjectBuildGradle,
  withSettingsGradle,
} from "expo/config-plugins";

import type { NormalizedGluegunPluginOptions } from "./options";
import { appendCommaSeparatedValue, escapeRegExp, toPosixPath } from "./utils";

const TOOLS_NAMESPACE = "http://schemas.android.com/tools";
const ENABLE_ON_BACK_INVOKED_CALLBACK = "android:enableOnBackInvokedCallback";
const ANDROID_MIN_SDK_VERSION_PROPERTY = "android.minSdkVersion";
const UNITY_MIN_SDK_VERSION = 26;
const UNITY_XR_MANIFEST_PROJECT_NAME = ":unityLibrary:xrmanifest.androidlib";
const LEGACY_UNITY_REACT_NATIVE_PROPERTIES_BLOCK = `subprojects { subproject ->
  if (subproject.path == ':unityLibrary' || subproject.path.startsWith(':unityLibrary:')) {
    subproject.ext.set('newArchEnabled', 'true')
    subproject.ext.set('react.newArchEnabled', 'true')
  }
}
`;

const createUnityFlatDirRepositoryBlock = (unityLibsPathFromAndroidRoot: string) => `allprojects {
  repositories {
    flatDir {
      dirs(new File(rootDir, '${unityLibsPathFromAndroidRoot}'))
    }
  }
}
`;

const removeLegacyUnityFlatDirRepositories = (contents: string) =>
  contents.replace(
    /\n*allprojects\s*\{\s*repositories\s*\{\s*flatDir\s*\{\s*dirs\(new File\(rootDir, '\.\.\/packages\/expo\/android\/unity-export\/unityLibrary(?:\/libs)?'\)\)\s*\}\s*\}\s*\}\s*/g,
    "\n",
  );

const createSettingsGradleIncludePattern = (projectName: string) =>
  new RegExp(`^\\s*include\\s+['"]${escapeRegExp(projectName)}['"]\\s*$\\n?`, "m");

const createSettingsGradleProjectDirPattern = (projectName: string) =>
  new RegExp(
    `^\\s*project\\(['"]${escapeRegExp(projectName)}['"]\\)\\.projectDir\\s*=.*$\\n?`,
    "m",
  );

const removeUnityLibraryFromSettingsGradle = (contents: string, projectName: string) => {
  let nextContents = contents.replace(
    /^\s*\/\/ Added by gluegun: include Unity export\s*$\n?/gm,
    "",
  );

  for (const name of [projectName, UNITY_XR_MANIFEST_PROJECT_NAME]) {
    nextContents = nextContents
      .replace(createSettingsGradleIncludePattern(name), "")
      .replace(createSettingsGradleProjectDirPattern(name), "");
  }

  return nextContents;
};

const removeUnityReactNativePropertiesFromProjectBuildGradle = (contents: string) =>
  contents.replace(LEGACY_UNITY_REACT_NATIVE_PROPERTIES_BLOCK, "").replace(/\n{3,}/g, "\n\n");

const addUnityFlatDirRepositoryToProjectBuildGradle = (
  contents: string,
  unityLibsPathFromAndroidRoot: string,
) => {
  if (contents.includes(`new File(rootDir, '${unityLibsPathFromAndroidRoot}')`)) {
    return contents;
  }

  return `${contents.trimEnd()}\n\n${createUnityFlatDirRepositoryBlock(
    unityLibsPathFromAndroidRoot,
  )}`;
};

type GradlePropertiesItem = {
  type: string;
  key?: string;
  value?: string;
};

const ensureUnityMinSdkVersion = <TProperty extends GradlePropertiesItem>(
  properties: TProperty[],
) => {
  const existing = properties.find(
    (property) =>
      property.type === "property" && property.key === ANDROID_MIN_SDK_VERSION_PROPERTY,
  );

  if (!existing) {
    properties.push({
      type: "property",
      key: ANDROID_MIN_SDK_VERSION_PROPERTY,
      value: String(UNITY_MIN_SDK_VERSION),
    } as TProperty);
    return properties;
  }

  const currentValue = Number(existing.value);
  if (!Number.isFinite(currentValue) || currentValue < UNITY_MIN_SDK_VERSION) {
    existing.value = String(UNITY_MIN_SDK_VERSION);
  }

  return properties;
};

const withGluegunAndroid: ConfigPlugin<NormalizedGluegunPluginOptions> = (
  config,
  options,
) => {
  config = withGradleProperties(config, (config) => {
    config.modResults = ensureUnityMinSdkVersion(config.modResults);
    return config;
  });

  config = withProjectBuildGradle(config, (config) => {
    const unityLibsPathFromAndroidRoot = toPosixPath(
      path.relative(
        config.modRequest.platformProjectRoot,
        path.join(config.modRequest.projectRoot, options.androidUnityLibraryPath),
      ),
    );

    config.modResults.contents = removeLegacyUnityFlatDirRepositories(config.modResults.contents);
    config.modResults.contents = removeUnityReactNativePropertiesFromProjectBuildGradle(
      config.modResults.contents,
    );
    config.modResults.contents = addUnityFlatDirRepositoryToProjectBuildGradle(
      config.modResults.contents,
      unityLibsPathFromAndroidRoot,
    );

    return config;
  });

  config = withSettingsGradle(config, (config) => {
    config.modResults.contents = removeUnityLibraryFromSettingsGradle(
      config.modResults.contents,
      options.androidUnityProjectName,
    );

    return config;
  });

  config = withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    manifest.$ = manifest.$ ?? {};
    manifest.$["xmlns:tools"] = manifest.$["xmlns:tools"] ?? TOOLS_NAMESPACE;

    const application = manifest.application?.[0];
    if (!application) {
      return config;
    }

    application.$ = application.$ ?? {};
    application.$["tools:replace"] = appendCommaSeparatedValue(
      application.$["tools:replace"],
      ENABLE_ON_BACK_INVOKED_CALLBACK,
    );

    return config;
  });

  return config;
};

export default withGluegunAndroid;
