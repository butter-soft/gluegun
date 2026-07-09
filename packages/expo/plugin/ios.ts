/// <reference types="node" />

import path from "node:path";

import type { ConfigPlugin } from "expo/config-plugins";
import { withPodfile } from "expo/config-plugins";

import type { NormalizedGluegunPluginOptions } from "./options";
import { mergeContents, toPosixPath } from "./utils";

const POD_NAME = "UnityFrameworkWrapper";
const PODFILE_TAG = "gluegun";
const PACKAGE_ROOT = path.resolve(__dirname, "../..");

const withGluegunIos: ConfigPlugin<NormalizedGluegunPluginOptions> = (config) =>
  withPodfile(config, (config) => {
    const wrapperPath = path.join(
      PACKAGE_ROOT,
      "ios/UnityFrameworkWrapper",
    );
    const wrapperPathFromIos = toPosixPath(
      path.relative(config.modRequest.platformProjectRoot, wrapperPath),
    );

    config.modResults.contents = addUnityFrameworkWrapperPod(
      config.modResults.contents,
      wrapperPathFromIos,
    );

    return config;
  });

const addUnityFrameworkWrapperPod = (contents: string, wrapperPathFromIos: string) =>
  mergeContents({
    src: removeUnityFrameworkWrapperPodLines(contents),
    newSrc: `pod '${POD_NAME}', :path => '${wrapperPathFromIos}'`,
    tag: PODFILE_TAG,
    anchor: /^\s*use_expo_modules!\s*$/,
    offset: 0,
    comment: "#",
    matchAnchorIndent: true,
  });

const removeUnityFrameworkWrapperPodLines = (contents: string) =>
  contents.replace(/^\s*pod ['"]UnityFrameworkWrapper['"].*\n?/gm, "");

export default withGluegunIos;
