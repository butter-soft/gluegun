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
const GLUEGUN_ANDROID_UNITY_DIR_PROPERTY = "gluegun.androidUnityDir";
const GLUEGUN_ANDROID_UNITY_LIBS_DIR_PROPERTY = "gluegun.androidUnityLibsDir";
const UNITY_MIN_SDK_VERSION = 26;
const LEGACY_UNITY_REACT_NATIVE_PROPERTIES_BLOCK = `subprojects { subproject ->
  if (subproject.path == ':unityLibrary' || subproject.path.startsWith(':unityLibrary:')) {
    subproject.ext.set('newArchEnabled', 'true')
    subproject.ext.set('react.newArchEnabled', 'true')
  }
}
`;

const createUnityFlatDirRepositoryBlock = (unityDirsFromAndroidRoot: string[]) => `allprojects {
  repositories {
    flatDir {
      dirs(${unityDirsFromAndroidRoot.map((dirPath) => `new File(rootDir, '${dirPath}')`).join(", ")})
    }
  }
}
`;

const removeLegacyUnityFlatDirRepositories = (contents: string) =>
  contents.replace(
    /\n*allprojects\s*\{\s*repositories\s*\{\s*flatDir\s*\{\s*dirs\(new File\(rootDir, '\.\.\/packages\/expo\/android\/unity-export\/unityLibrary(?:\/libs)?'\)\)\s*\}\s*\}\s*\}\s*/g,
    "\n",
  );

const removeUnityLibraryFromSettingsGradle = (contents: string) => {
  let nextContents = contents.replace(
    /^\s*\/\/ Added by gluegun: include Unity export\s*$\n?/gm,
    "",
  );

  for (const name of [":unityLibrary", ":unityLibrary:xrmanifest.androidlib"]) {
    nextContents = nextContents
      .replace(createSettingsGradleIncludePattern(name), "")
      .replace(createSettingsGradleProjectDirPattern(name), "");
  }

  return nextContents;
};

const createSettingsGradleIncludePattern = (projectName: string) =>
  new RegExp(`^\\s*include\\s+['"]${escapeRegExp(projectName)}['"]\\s*$\\n?`, "m");

const createSettingsGradleProjectDirPattern = (projectName: string) =>
  new RegExp(
    `^\\s*project\\(['"]${escapeRegExp(projectName)}['"]\\)\\.projectDir\\s*=.*$\\n?`,
    "m",
  );

const removeUnityReactNativePropertiesFromProjectBuildGradle = (contents: string) =>
  contents.replace(LEGACY_UNITY_REACT_NATIVE_PROPERTIES_BLOCK, "").replace(/\n{3,}/g, "\n\n");

const addUnityFlatDirRepositoryToProjectBuildGradle = (
  contents: string,
  unityDirsFromAndroidRoot: string[],
) => {
  if (unityDirsFromAndroidRoot.every((dirPath) => contents.includes(`new File(rootDir, '${dirPath}')`))) {
    return contents;
  }

  return `${contents.trimEnd()}\n\n${createUnityFlatDirRepositoryBlock(unityDirsFromAndroidRoot)}`;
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

const upsertGradleProperty = <TProperty extends GradlePropertiesItem>(
  properties: TProperty[],
  key: string,
  value: string,
) => {
  const existing = properties.find(
    (property) => property.type === "property" && property.key === key,
  );

  if (existing) {
    existing.value = value;
    return properties;
  }

  properties.push({ type: "property", key, value } as TProperty);
  return properties;
};

const withGluegunAndroid: ConfigPlugin<NormalizedGluegunPluginOptions> = (
  config,
  options,
) => {
  config = withGradleProperties(config, (config) => {
    const unityDirFromAndroidRoot = toPosixPath(
      path.relative(
        config.modRequest.platformProjectRoot,
        path.join(config.modRequest.projectRoot, path.dirname(options.android.aarPath)),
      ),
    );

    config.modResults = ensureUnityMinSdkVersion(config.modResults);
    config.modResults = upsertGradleProperty(
      config.modResults,
      GLUEGUN_ANDROID_UNITY_DIR_PROPERTY,
      unityDirFromAndroidRoot,
    );

    if (options.android.libsPath) {
      config.modResults = upsertGradleProperty(
        config.modResults,
        GLUEGUN_ANDROID_UNITY_LIBS_DIR_PROPERTY,
        toPosixPath(
          path.relative(
            config.modRequest.platformProjectRoot,
            path.join(config.modRequest.projectRoot, options.android.libsPath),
          ),
        ),
      );
    }

    return config;
  });

  config = withProjectBuildGradle(config, (config) => {
    const unityDirs = [path.dirname(options.android.aarPath), options.android.libsPath]
      .filter((value): value is string => Boolean(value));
    const unityDirsFromAndroidRoot = unityDirs.map((unityDir) =>
      toPosixPath(path.relative(config.modRequest.platformProjectRoot, path.join(config.modRequest.projectRoot, unityDir))),
    );

    config.modResults.contents = removeLegacyUnityFlatDirRepositories(config.modResults.contents);
    config.modResults.contents = removeUnityReactNativePropertiesFromProjectBuildGradle(
      config.modResults.contents,
    );
    config.modResults.contents = addUnityFlatDirRepositoryToProjectBuildGradle(
      config.modResults.contents,
      unityDirsFromAndroidRoot,
    );

    return config;
  });

  config = withSettingsGradle(config, (config) => {
    config.modResults.contents = removeUnityLibraryFromSettingsGradle(config.modResults.contents);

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
