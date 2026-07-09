/// <reference types="node" />

import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(__dirname, "../../..");
const iosUnityDir = path.join(rootDir, "packages/expo/ios/UnityFrameworkWrapper/Export");

export const patchUnityLibraryIos = () => {
  if (!fs.existsSync(iosUnityDir)) {
    console.warn("[unity:patch][ios] UnityLibrary not found, skipping.");
    return;
  }

  console.warn("[unity:patch][ios] UnityLibrary detected, no patches defined yet.");
};
