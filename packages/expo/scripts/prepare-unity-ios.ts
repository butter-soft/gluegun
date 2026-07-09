/// <reference types="node" />

import fs from "node:fs";
import path from "node:path";

import { assertDirectory, relative, resolveProjectPath, validateEntries } from "./utils";

export type PrepareUnityIosOptions = {
  exportDir?: string;
  output?: string;
};

type IosPaths = {
  outputDir: string;
  unityFrameworkSource: string;
  dataSource: string;
  unityFrameworkOutput: string;
  dataOutput: string;
};

const requiredFrameworkEntries = [
  "UnityFramework",
  "Info.plist",
  "Headers/UnityFramework.h",
  "Modules",
];

const requiredDataEntries = [
  "boot.config",
  "globalgamemanagers",
  "RuntimeInitializeOnLoads.json",
  "ScriptingAssemblies.json",
  "Managed",
  "Resources",
];

const copyDirectory = (source: string, destination: string) =>
  fs.cpSync(source, destination, { recursive: true, force: true, verbatimSymlinks: true });

const validateInputs = (paths: IosPaths) => {
  const helpText = "Build the UnityFramework scheme in Release for iphoneos first.";

  assertDirectory(paths.unityFrameworkSource, "UnityFramework.framework", "[unity:prepare][ios]", helpText);
  assertDirectory(paths.dataSource, "Unity Data", "[unity:prepare][ios]", helpText);

  validateEntries(
    paths.unityFrameworkSource,
    requiredFrameworkEntries,
    "UnityFramework.framework",
    "[unity:prepare][ios]",
  );
  validateEntries(paths.dataSource, requiredDataEntries, "Unity Data", "[unity:prepare][ios]");
};

const prepareOutputDir = (paths: IosPaths) => {
  fs.mkdirSync(paths.outputDir, { recursive: true });

  for (const outputPath of [paths.unityFrameworkOutput, paths.dataOutput]) {
    if (fs.existsSync(outputPath)) {
      fs.rmSync(outputPath, { recursive: true, force: true });
    }
  }
};

const copyArtifacts = (paths: IosPaths) => {
  copyDirectory(paths.unityFrameworkSource, paths.unityFrameworkOutput);
  console.log(
    `[unity:prepare][ios] Copied ${relative(paths.unityFrameworkSource)} -> ${relative(paths.unityFrameworkOutput)}`,
  );

  copyDirectory(paths.dataSource, paths.dataOutput);
  console.log(`[unity:prepare][ios] Copied ${relative(paths.dataSource)} -> ${relative(paths.dataOutput)}`);
};

const validateOutputs = (paths: IosPaths) => {
  assertDirectory(paths.unityFrameworkOutput, "prepared UnityFramework.framework", "[unity:prepare][ios]");
  assertDirectory(paths.dataOutput, "prepared Unity Data", "[unity:prepare][ios]");

  validateEntries(
    paths.unityFrameworkOutput,
    requiredFrameworkEntries,
    "prepared UnityFramework.framework",
    "[unity:prepare][ios]",
  );
  validateEntries(paths.dataOutput, requiredDataEntries, "prepared Unity Data", "[unity:prepare][ios]");
};

export const prepareUnityIos = (options: PrepareUnityIosOptions = {}): void => {
  const exportDir = resolveProjectPath(options.exportDir ?? "unity-export/ios");
  const outputDir = resolveProjectPath(options.output ?? "unity-build/ios");
  const paths: IosPaths = {
    outputDir,
    unityFrameworkSource: path.join(
      exportDir,
      "DerivedData/Unity-iPhone/Build/Products/Release-iphoneos/UnityFramework.framework",
    ),
    dataSource: path.join(exportDir, "Data"),
    unityFrameworkOutput: path.join(outputDir, "UnityFramework.framework"),
    dataOutput: path.join(outputDir, "Data"),
  };

  validateInputs(paths);
  prepareOutputDir(paths);
  copyArtifacts(paths);
  validateOutputs(paths);
  console.log(
    `[unity:prepare][ios] Prepared UnityFramework.framework and Data in ${relative(outputDir)}`,
  );
};
