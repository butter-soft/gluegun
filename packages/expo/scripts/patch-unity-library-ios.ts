/// <reference types="node" />

import fs from "node:fs";

import { resolveProjectPath } from "./utils";

export type PatchUnityLibraryIosOptions = {
  iosExport?: string;
};

export const patchUnityLibraryIos = (options: PatchUnityLibraryIosOptions = {}) => {
  const iosUnityDir = resolveProjectPath(options.iosExport ?? "unity-export/ios");

  if (!fs.existsSync(iosUnityDir)) {
    console.warn("[unity:patch][ios] UnityLibrary not found, skipping.");
    return;
  }

  console.warn("[unity:patch][ios] UnityLibrary detected, no patches defined yet.");
};
