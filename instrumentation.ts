import { createOnRequestError } from "@posthog/next";

import { getPostHogServer } from "./lib/posthog-server";

const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST;
const isPostHogConfigured = Boolean(posthogKey && posthogHost);

if (!isPostHogConfigured && process.env.NODE_ENV !== "production") {
  if (!posthogKey) {
    console.warn(
      "NEXT_PUBLIC_POSTHOG_KEY variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_KEY is configured",
    );
  }

  if (!posthogHost) {
    console.warn(
      "NEXT_PUBLIC_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_HOST is configured",
    );
  }
}

export function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    getPostHogServer();
  }
}

export const onRequestError =
  posthogKey && posthogHost
    ? createOnRequestError({
        apiKey: posthogKey,
        host: posthogHost,
      })
    : async () => {};
