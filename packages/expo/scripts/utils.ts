/// <reference types="node" />

import fs from "node:fs";
import path from "node:path";

export const rootDir = path.resolve(__dirname, "../../..");

export const relative = (filePath: string) => path.relative(rootDir, filePath);

export const formatList = (entries: string[]) => entries.map((entry) => `  - ${entry}`).join("\n");

export const assertDirectory = (dirPath: string, label: string, prefix: string, helpText = "") => {
  if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) {
    throw new Error(
      `${prefix} Missing ${label} at ${relative(dirPath)}.${helpText ? ` ${helpText}` : ""}`,
    );
  }
};

export const validateEntries = (
  baseDir: string,
  entries: string[],
  label: string,
  prefix: string,
) => {
  const missing = entries.filter((entry) => !fs.existsSync(path.join(baseDir, entry)));

  if (missing.length > 0) {
    throw new Error(`${prefix} ${label} is missing required entries:\n${formatList(missing)}`);
  }
};
