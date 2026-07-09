export type GluegunMessage<TPayload = Record<string, unknown>> = {
  version: 1;
  type: string;
  payload?: TPayload;
  id?: string;
  replyTo?: string;
  timestamp?: number;
};

export type GluegunMessageInput<TPayload = Record<string, unknown>> = Omit<
  GluegunMessage<TPayload>,
  "version"
> & {
  version?: 1;
};

export function encodeGluegunMessage<TPayload = Record<string, unknown>>(
  message: GluegunMessageInput<TPayload>,
): string {
  return JSON.stringify({ version: 1, ...message });
}

export function decodeGluegunMessage<TPayload = Record<string, unknown>>(
  value: string,
): GluegunMessage<TPayload> {
  const parsed: unknown = JSON.parse(value);

  if (!isGluegunMessage(parsed)) {
    throw new Error("Invalid Gluegun message envelope");
  }

  return parsed as GluegunMessage<TPayload>;
}

export function isGluegunMessage(value: unknown): value is GluegunMessage {
  if (!isRecord(value)) {
    return false;
  }

  return value.version === 1 && typeof value.type === "string";
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
