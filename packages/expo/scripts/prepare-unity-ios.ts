/// <reference types="node" />

import fs from "node:fs";
import path from "node:path";

import { assertDirectory, relative, rootDir, validateEntries } from "./utils";

const wrapperDir = path.join(rootDir, "packages/expo/ios/UnityFrameworkWrapper");
const exportDir = path.join(wrapperDir, "Export");
const outputDir = path.join(wrapperDir, "Unity");
const unityFrameworkSource = path.join(
  exportDir,
  "DerivedData/Unity-iPhone/Build/Products/Release-iphoneos/UnityFramework.framework",
);
const dataSource = path.join(exportDir, "Data");
const unityFrameworkOutput = path.join(outputDir, "UnityFramework.framework");
const dataOutput = path.join(outputDir, "Data");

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

const validateInputs = () => {
  const helpText = "Build the UnityFramework scheme in Release for iphoneos first.";

  assertDirectory(unityFrameworkSource, "UnityFramework.framework", "[unity:prepare][ios]", helpText);
  assertDirectory(dataSource, "Unity Data", "[unity:prepare][ios]", helpText);

  validateEntries(
    unityFrameworkSource,
    requiredFrameworkEntries,
    "UnityFramework.framework",
    "[unity:prepare][ios]",
  );
  validateEntries(dataSource, requiredDataEntries, "Unity Data", "[unity:prepare][ios]");
};

const prepareOutputDir = () => {
  fs.mkdirSync(outputDir, { recursive: true });

  for (const outputPath of [unityFrameworkOutput, dataOutput]) {
    if (fs.existsSync(outputPath)) {
      fs.rmSync(outputPath, { recursive: true, force: true });
    }
  }
};

const copyArtifacts = () => {
  copyDirectory(unityFrameworkSource, unityFrameworkOutput);
  console.log(
    `[unity:prepare][ios] Copied ${relative(unityFrameworkSource)} -> ${relative(unityFrameworkOutput)}`,
  );

  copyDirectory(dataSource, dataOutput);
  console.log(`[unity:prepare][ios] Copied ${relative(dataSource)} -> ${relative(dataOutput)}`);
};

const validateOutputs = () => {
  assertDirectory(unityFrameworkOutput, "prepared UnityFramework.framework", "[unity:prepare][ios]");
  assertDirectory(dataOutput, "prepared Unity Data", "[unity:prepare][ios]");

  validateEntries(
    unityFrameworkOutput,
    requiredFrameworkEntries,
    "prepared UnityFramework.framework",
    "[unity:prepare][ios]",
  );
  validateEntries(dataOutput, requiredDataEntries, "prepared Unity Data", "[unity:prepare][ios]");
};

export const prepareUnityIos = (): void => {
  validateInputs();
  prepareOutputDir();
  copyArtifacts();
  validateOutputs();
  console.log(
    `[unity:prepare][ios] Prepared UnityFramework.framework and Data in ${relative(outputDir)}`,
  );
};

prepareUnityIos();
