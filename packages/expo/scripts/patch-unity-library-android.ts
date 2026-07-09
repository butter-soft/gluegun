/// <reference types="node" />

import fs from "node:fs";
import path from "node:path";

import { resolveProjectPath } from "./utils";

export type PatchUnityLibraryAndroidOptions = {
  androidExport?: string;
};

const unityPropsBlock = `def unityPropsFile = file("\${projectDir}/../gradle.properties")
if (unityPropsFile.exists()) {
    def unityProps = new Properties()
    unityPropsFile.withInputStream { unityProps.load(it) }
    unityProps.each { key, value ->
        if (!project.hasProperty(key)) {
            project.ext.set(key, value)
        }
    }
}
`;

const unityStreamingAssetsBlock = `def unityStreamingAssets = project.findProperty("unityStreamingAssets") ?: ""\n`;

export function patchUnityLibraryAndroid(options: PatchUnityLibraryAndroidOptions = {}): void {
  const unityExportDir = resolveProjectPath(options.androidExport ?? "unity-export/android");
  const unityBuildGradlePath = path.join(unityExportDir, "unityLibrary/build.gradle");
  const unityManifestPath = path.join(
    unityExportDir,
    "unityLibrary/src/main/AndroidManifest.xml",
  );

  patchUnityLibraryBuildGradle(unityBuildGradlePath);
  patchUnityLibraryManifest(unityManifestPath);
}

const patchUnityLibraryBuildGradle = (unityBuildGradlePath: string) => {
  if (!fs.existsSync(unityBuildGradlePath)) {
    console.warn(
      "[unity:patch][android] unityLibrary build.gradle not found, skipping.",
    );
    return;
  }

  let contents = fs.readFileSync(unityBuildGradlePath, "utf8");
  const originalContents = contents;

  if (!contents.includes(unityPropsBlock)) {
    contents = insertAfter(
      contents,
      "apply from: '../shared/common.gradle'\n",
      `\n${unityPropsBlock}`,
      "anchor for unityPropsFile not found",
    );
  }

  if (!contents.includes(unityStreamingAssetsBlock)) {
    contents = insertBefore(
      contents,
      "\nandroid {",
      `\n${unityStreamingAssetsBlock}`,
      "anchor for unityStreamingAssets not found",
    );
  }

  if (contents !== originalContents) {
    fs.writeFileSync(unityBuildGradlePath, contents);
    console.log("[unity:patch][android] Patched unityLibrary build.gradle");
  } else {
    console.log("[unity:patch][android] unityLibrary build.gradle already patched");
  }
};

const patchUnityLibraryManifest = (unityManifestPath: string) => {
  if (!fs.existsSync(unityManifestPath)) {
    console.warn("[unity:patch][android] unityLibrary AndroidManifest.xml not found, skipping.");
    return;
  }

  const contents = fs.readFileSync(unityManifestPath, "utf8");
  const nextContents = removeUnityLauncherIntentFilter(contents);

  if (nextContents !== contents) {
    fs.writeFileSync(unityManifestPath, nextContents);
    console.log("[unity:patch][android] Removed Unity launcher intent-filter");
  } else {
    console.log("[unity:patch][android] Unity launcher intent-filter already removed");
  }
};

const removeUnityLauncherIntentFilter = (contents: string) =>
  contents.replace(
    /(<activity\b(?=[^>]*android:name="com\.unity3d\.player\.UnityPlayer(?:Game)?Activity")[\s\S]*?>)([\s\S]*?)(\n\s*<\/activity>)/,
    (_match, activityOpen: string, activityBody: string, activityClose: string) => {
      const nextActivityBody = activityBody.replace(
        /\n\s*<intent-filter>[\s\S]*?<action\s+android:name="android\.intent\.action\.MAIN"\s*\/>[\s\S]*?<category\s+android:name="android\.intent\.category\.LAUNCHER"\s*\/>[\s\S]*?<\/intent-filter>/,
        "",
      ).replace(
        /\n\s*<intent-filter>[\s\S]*?<category\s+android:name="android\.intent\.category\.LAUNCHER"\s*\/>[\s\S]*?<action\s+android:name="android\.intent\.action\.MAIN"\s*\/>[\s\S]*?<\/intent-filter>/,
        "",
      );

      return `${activityOpen}${nextActivityBody}${activityClose}`;
    },
  );

function insertAfter(
  contents: string,
  marker: string,
  addition: string,
  errorMessage: string,
): string {
  const markerIndex = contents.indexOf(marker);
  if (markerIndex === -1) {
    throw new Error(`[unity:patch][android] ${errorMessage}.`);
  }

  const insertPosition = markerIndex + marker.length;
  return `${contents.slice(0, insertPosition)}${addition}${contents.slice(insertPosition)}`;
}

function insertBefore(
  contents: string,
  marker: string,
  addition: string,
  errorMessage: string,
): string {
  const markerIndex = contents.indexOf(marker);
  if (markerIndex === -1) {
    throw new Error(`[unity:patch][android] ${errorMessage}.`);
  }

  return `${contents.slice(0, markerIndex)}${addition}${contents.slice(markerIndex)}`;
}
