'use client';

import posthog from "posthog-js";

type LogAttributes = Record<string, string | number | boolean>;

export const posthogLog = {
  info(message: string, attributes: LogAttributes) {
    if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
      posthog.logger.info(message, attributes);
    }
  },
};
