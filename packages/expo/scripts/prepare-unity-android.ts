/// <reference types="node" />

import fs from "node:fs";
import path from "node:path";

import { formatList, relative, resolveProjectPath } from "./utils";

export type PrepareUnityAndroidOptions = {
  exportDir?: string;
  output?: string;
};

type Artifact = {
  name: string;
  source: string;
};

const requiredUnityLibraryEntries = [
  "AndroidManifest.xml",
  "classes.jar",
  "libs/unity-classes.jar",
  "assets/bin/Data/boot.config",
  "jni/arm64-v8a/libunity.so",
  "jni/arm64-v8a/libil2cpp.so",
  "jni/arm64-v8a/libmain.so",
];

export const prepareUnityAndroid = (options: PrepareUnityAndroidOptions = {}) => {
  const unityExportDir = resolveProjectPath(options.exportDir ?? "unity-export/android");
  const unityLibraryDir = path.join(unityExportDir, "unityLibrary");
  const outputDir = resolveProjectPath(options.output ?? "unity-build/android");
  const unityLibraryArtifact: Artifact = {
    name: "unityLibrary-release.aar",
    source: path.join(unityLibraryDir, "build/outputs/aar/unityLibrary-release.aar"),
  };
  const artifacts = collectArtifacts(unityLibraryDir, unityLibraryArtifact);

  validateInputs(unityExportDir, unityLibraryArtifact);
  prepareOutputDir(outputDir);
  copyArtifacts(outputDir, artifacts);
  validateOutputs(outputDir, artifacts);
  console.log(
    `[unity:prepare][android] Prepared ${artifacts.length} AAR artifacts in ${relative(outputDir)}`,
  );
};

const collectArtifacts = (unityLibraryDir: string, unityLibraryArtifact: Artifact): Artifact[] => {
  const libsDir = path.join(unityLibraryDir, "libs");
  const libraryArtifacts = fs.existsSync(libsDir)
    ? fs
        .readdirSync(libsDir)
        .filter((name) => name.endsWith(".aar"))
        .sort()
        .map((name) => ({ name, source: path.join(libsDir, name) }))
    : [];

  return [unityLibraryArtifact, ...libraryArtifacts];
};

const validateInputs = (unityExportDir: string, unityLibraryArtifact: Artifact) => {
  if (!fs.existsSync(unityLibraryArtifact.source)) {
    throw new Error(
      `[unity:prepare][android] Missing Unity AAR input:\n${formatList([
        relative(unityLibraryArtifact.source),
      ])}\n` +
        `Build :unityLibrary:assembleRelease from ${relative(unityExportDir)} first.`,
    );
  }

  validateUnityLibraryAar(unityLibraryArtifact);
};

const validateUnityLibraryAar = (unityLibraryArtifact: Artifact) => {
  const aar = fs.readFileSync(unityLibraryArtifact.source);
  const missingEntries = requiredUnityLibraryEntries.filter(
    (entry) => !aar.includes(Buffer.from(entry)),
  );

  if (missingEntries.length > 0) {
    throw new Error(
      `[unity:prepare][android] unityLibrary-release.aar is missing required entries:\n${formatList(
        missingEntries,
      )}`,
    );
  }
};

const prepareOutputDir = (outputDir: string) => {
  fs.mkdirSync(outputDir, { recursive: true });

  for (const entry of fs.readdirSync(outputDir)) {
    if (entry.endsWith(".aar")) {
      fs.rmSync(path.join(outputDir, entry));
    }
  }
};

const copyArtifacts = (outputDir: string, artifacts: Artifact[]) => {
  for (const artifact of artifacts) {
    const outputPath = path.join(outputDir, artifact.name);
    fs.copyFileSync(artifact.source, outputPath);
    console.log(
      `[unity:prepare][android] Copied ${relative(artifact.source)} -> ${relative(outputPath)}`,
    );
  }
};

const validateOutputs = (outputDir: string, artifacts: Artifact[]) => {
  const missing = artifacts.filter(
    (artifact) => !fs.existsSync(path.join(outputDir, artifact.name)),
  );

  if (missing.length > 0) {
    throw new Error(
      `[unity:prepare][android] Failed to create output AAR(s):\n${formatList(
        missing.map((artifact) => relative(path.join(outputDir, artifact.name))),
      )}`,
    );
  }
};
