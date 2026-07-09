import path from "node:path";

export const toPosixPath = (filePath: string) => filePath.split(path.sep).join("/");

export const appendCommaSeparatedValue = (currentValue: string | undefined, nextValue: string) => {
  if (!currentValue) {
    return nextValue;
  }

  const values = currentValue
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  return Array.from(new Set([...values, nextValue])).join(",");
};

export const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export type MergeContentsOptions = {
  src: string;
  newSrc: string;
  tag: string;
  anchor: RegExp;
  offset: number;
  comment: string;
  matchAnchorIndent?: boolean;
};

export const mergeContents = ({
  src,
  newSrc,
  tag,
  anchor,
  offset,
  comment,
  matchAnchorIndent = false,
}: MergeContentsOptions) => {
  const withoutGeneratedBlock = removeGeneratedContents(src, tag);
  const lines = withoutGeneratedBlock.split("\n");
  const anchorIndex = lines.findIndex((line) => anchor.test(line));

  if (anchorIndex === -1) {
    throw new Error(`Could not find anchor ${anchor} while merging ${tag}.`);
  }

  let generatedLines = [
    `${comment} @generated begin ${tag} - expo prebuild (DO NOT MODIFY)`,
    ...newSrc.split("\n"),
    `${comment} @generated end ${tag}`,
  ];

  if (matchAnchorIndent) {
    const indent = lines[anchorIndex].match(/^\s*/)?.[0] ?? "";
    generatedLines = generatedLines.map((line) => `${indent}${line}`);
  }

  lines.splice(anchorIndex + offset, 0, ...generatedLines);
  return lines.join("\n");
};

const removeGeneratedContents = (src: string, tag: string) => {
  const lines = src.split("\n");
  const start = lines.findIndex((line) => line.includes(`@generated begin ${tag} -`));
  const end = lines.findIndex((line) => line.includes(`@generated end ${tag}`));

  if (start >= 0 && end > start) {
    lines.splice(start, end - start + 1);
  }

  return lines.join("\n");
};
