/// <reference types="node" />

import fs from "node:fs";
import path from "node:path";

import type { ConfigPlugin } from "expo/config-plugins";
import { withDangerousMod, withPodfile } from "expo/config-plugins";

import type { NormalizedGluegunPluginOptions } from "./options";
import { mergeContents } from "./utils";

const POD_NAME = "UnityFrameworkWrapper";
const PODFILE_TAG = "gluegun";
const PACKAGE_ROOT = path.resolve(__dirname, "../..");
const GENERATED_WRAPPER_DIR = "GluegunUnity";

const withGluegunIos: ConfigPlugin<NormalizedGluegunPluginOptions> = (config, options) => {
  config = withDangerousMod(config, ["ios", (config) => {
    generateUnityFrameworkWrapper(
      config.modRequest.projectRoot,
      config.modRequest.platformProjectRoot,
      options,
    );
    return config;
  }]);

  config = withPodfile(config, (config) => {
    config.modResults.contents = addUnityFrameworkWrapperPod(
      config.modResults.contents,
      `./${GENERATED_WRAPPER_DIR}`,
    );

    return config;
  });

  return config;
};

const generateUnityFrameworkWrapper = (
  projectRoot: string,
  platformProjectRoot: string,
  options: NormalizedGluegunPluginOptions,
) => {
  const wrapperDir = path.join(platformProjectRoot, GENERATED_WRAPPER_DIR);
  const sourcesDir = path.join(wrapperDir, "Sources");
  const unityDir = path.join(wrapperDir, "Unity");
  const frameworkSource = resolveProjectPath(projectRoot, options.ios.frameworkPath);
  const dataSource = resolveProjectPath(projectRoot, options.ios.dataPath);
  const frameworkOutput = path.join(unityDir, "UnityFramework.framework");
  const dataOutput = path.join(unityDir, "Data");

  assertDirectory(frameworkSource, "UnityFramework.framework");
  assertDirectory(dataSource, "Unity Data");

  fs.rmSync(wrapperDir, { recursive: true, force: true });
  fs.mkdirSync(sourcesDir, { recursive: true });
  fs.mkdirSync(unityDir, { recursive: true });

  fs.copyFileSync(
    path.join(PACKAGE_ROOT, "ios/UnityFrameworkWrapper/Sources/UnityRuntime.swift"),
    path.join(sourcesDir, "UnityRuntime.swift"),
  );
  fs.writeFileSync(path.join(wrapperDir, "UnityFrameworkWrapper.podspec"), createWrapperPodspec());
  fs.cpSync(frameworkSource, frameworkOutput, { recursive: true, force: true, verbatimSymlinks: true });
  fs.cpSync(dataSource, dataOutput, { recursive: true, force: true, verbatimSymlinks: true });
};

const resolveProjectPath = (projectRoot: string, filePath: string) =>
  path.isAbsolute(filePath) ? filePath : path.join(projectRoot, filePath);

const assertDirectory = (dirPath: string, label: string) => {
  if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) {
    throw new Error(
      `[gluegun][ios] Missing ${label} at ${dirPath}. Prepare Unity iOS build outputs before Expo prebuild.`,
    );
  }
};

const createWrapperPodspec = () => `Pod::Spec.new do |s|
  s.name = 'UnityFrameworkWrapper'
  s.version = '1.0.0'
  s.summary = 'Unity as a Library runtime wrapped as a CocoaPod'
  s.description = 'Wraps a prepared UnityFramework.framework and Unity Data for Gluegun.'
  s.homepage = 'https://docs.unity3d.com/Manual/UnityasaLibrary-iOS.html'
  s.license = {
    :type => 'Proprietary',
    :text => 'Unity runtime outputs are subject to Unity Technologies licensing terms.'
  }
  s.author = { 'Jung Wook Park' => 'jwpark@buttersoft.io' }

  s.source = { :path => '.' }
  s.platform = :ios, '16.4'
  s.swift_version = '5.9'

  s.source_files = 'Sources/**/*.{swift,h,m,mm}'
  s.vendored_frameworks = 'Unity/UnityFramework.framework'
  s.resources = 'Unity/Data'
  s.preserve_paths = 'Unity/**/*'

  s.frameworks = [
    'AdSupport',
    'AppTrackingTransparency',
    'ARKit',
    'AudioToolbox',
    'AVFoundation',
    'AVKit',
    'CFNetwork',
    'CoreGraphics',
    'CoreMedia',
    'CoreMotion',
    'CoreText',
    'CoreVideo',
    'Foundation',
    'GameController',
    'Metal',
    'MetalKit',
    'MetalPerformanceShaders',
    'QuartzCore',
    'Security',
    'SystemConfiguration',
    'UIKit'
  ]

  s.libraries = ['c++', 'iconv.2']

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES'
  }
end
`;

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
