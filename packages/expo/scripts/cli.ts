#!/usr/bin/env node

import { object, or } from "@optique/core/constructs";
import { message } from "@optique/core/message";
import { withDefault } from "@optique/core/modifiers";
import { defineProgram } from "@optique/core/program";
import { command, constant, option } from "@optique/core/primitives";
import { string } from "@optique/core/valueparser";
import { run } from "@optique/run";
import fs from "node:fs";
import path from "node:path";

import { patchUnityLibrary } from "./patch-unity-library";
import { prepareUnityAndroid } from "./prepare-unity-android";
import { prepareUnityIos } from "./prepare-unity-ios";

const packageVersion = readPackageVersion();

const cli = or(
  command("patch-unity", object({
    command: constant("patch-unity"),
    androidExport: withDefault(
      option("--android-export", string({ metavar: "PATH" })),
      "unity-export/android",
    ),
    iosExport: withDefault(
      option("--ios-export", string({ metavar: "PATH" })),
      "unity-export/ios",
    ),
  })),
  command("prepare-unity:android", object({
    command: constant("prepare-unity:android"),
    exportDir: withDefault(option("--export", string({ metavar: "PATH" })), "unity-export/android"),
    output: withDefault(option("--output", string({ metavar: "PATH" })), "unity-build/android"),
  })),
  command("prepare-unity:ios", object({
    command: constant("prepare-unity:ios"),
    exportDir: withDefault(option("--export", string({ metavar: "PATH" })), "unity-export/ios"),
    output: withDefault(option("--output", string({ metavar: "PATH" })), "unity-build/ios"),
  })),
);

const program = defineProgram({
  parser: cli,
  metadata: {
    name: "gluegun",
    version: packageVersion,
    brief: message`Unity as a Library helpers for Expo apps.`,
    description: message`Paths are resolved from the current working directory by default. Run this command from the Expo app root.`,
  },
});

const parsed = run(program, {
  args: process.argv.slice(2).filter((arg) => arg !== "--"),
  help: "both",
  version: packageVersion,
  showDefault: true,
  aboveError: "usage",
});

try {
  switch (parsed.command) {
    case "patch-unity":
      patchUnityLibrary({
        androidExport: parsed.androidExport,
        iosExport: parsed.iosExport,
      });
      break;
    case "prepare-unity:android":
      prepareUnityAndroid({
        exportDir: parsed.exportDir,
        output: parsed.output,
      });
      break;
    case "prepare-unity:ios":
      prepareUnityIos({
        exportDir: parsed.exportDir,
        output: parsed.output,
      });
      break;
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}

function readPackageVersion(): string {
  const candidates = [
    path.join(__dirname, "../package.json"),
    path.join(__dirname, "../../package.json"),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      const contents = fs.readFileSync(candidate, "utf8");
      return (JSON.parse(contents) as { version: string }).version;
    }
  }

  throw new Error("[gluegun] Could not find package.json for version metadata.");
}
