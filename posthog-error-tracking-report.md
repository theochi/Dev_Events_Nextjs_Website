# PostHog error tracking

> ⚠️ **Needs your attention**
> - Create a PostHog personal API key with the Source map upload preset and provide it as `POSTHOG_API_KEY`.
> - Provide `POSTHOG_PROJECT_ID` with value `708377` and `NEXT_PUBLIC_POSTHOG_HOST` in the production build environment.
> - Configure the real CI/hosting provider to expose `POSTHOG_API_KEY`, `POSTHOG_PROJECT_ID`, and `NEXT_PUBLIC_POSTHOG_HOST` to `npm run build`; no deployment pipeline could be identified in this repository.
> - Ensure production builds retain a resolvable git release identity, or configure the hosting provider's equivalent commit variables.

## What you still need to do

1. Create a personal API key at https://us.posthog.com/source-maps-key. The form opens with the **Source map upload** preset selected; this key needs the Error Tracking write scope used for source-map upload.
2. Add the key to your CI/hosting provider as the masked secret `POSTHOG_API_KEY`. Add `POSTHOG_PROJECT_ID` with value `708377` and `NEXT_PUBLIC_POSTHOG_HOST` as build environment variables in that provider's project/deployment settings. The provider must make all three names available while running `npm run build`.
3. Keep `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST` available to the Next.js production build and server runtime for normal PostHog app capture. Ensure the production checkout or provider variables preserve the actual git commit/repository identity so the uploader can associate releases. The repository contains no CI or deploy configuration to update, so these settings must be made in the provider UI or external deployment configuration.

## What is now covered

Uncaught browser errors are captured by the existing browser PostHog integration in `instrumentation-client.ts`, which has `capture_exceptions: true`. Framework-swallowed root errors are captured in `app/global-error.tsx`.

Server-side coverage is now enabled through `instrumentation.ts` and `lib/posthog-server.ts`. The Node client enables SDK-owned exception autocapture, and Next.js intercepted errors from Server Components, Route Handlers, and Server Actions are captured through `@posthog/next`'s request-error integration. Missing server configuration safely produces a no-op outside production rather than breaking the app.

The PostHog SDK integration was already present on the browser side; this run also installed and initialized the server-side packages `@posthog/next` and `posthog-node`. The dependency changes are recorded in `package.json` and `package-lock.json`.

## Source maps and build verification

Source-map upload is wired in `next.config.ts` with `@posthog/nextjs-config`. The changed files are:

- `next.config.ts`
- `package.json`
- `package-lock.json`

The production build command is:

```text
npm run build
```

The build is set up to upload source maps, but uploads start only once `POSTHOG_API_KEY` and `POSTHOG_PROJECT_ID` are present where the build runs. The uploader also reads `NEXT_PUBLIC_POSTHOG_HOST`. Source maps are configured for deletion after upload so they are not deployed publicly.

Verification ran `npm install` and then `npm run build`. The build passed with Next.js 16.4.3: compilation, TypeScript checking, static generation of all 4 pages, and optimization completed successfully. Uploading was skipped because `POSTHOG_API_KEY` and `POSTHOG_PROJECT_ID` were not available, so no release or uploaded-file count exists yet.

Release linking was not wired. No deploy path could be traced from the repository, and no release ID is currently injected into the app. Local runs, tests, and pull-request builds remain unchanged.

## How to verify

Trigger an error and inspect [PostHog Error Tracking](https://us.posthog.com/project/708377/error_tracking). Uploaded symbol sets will appear at [Error Tracking configuration](https://us.posthog.com/project/708377/error_tracking/configuration) after a credentialed production build.
