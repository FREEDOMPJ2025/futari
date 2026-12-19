// @vitest-environment node
/**
 * #1982 — the client Sentry config, loaded as in production and sending to a
 * local HTTP receiver: no placeholder sensitive value may reach any request
 * body, and the observability fields must still arrive. Shared scenario:
 * tests/_helpers/sentryEnvelopeScenario.ts.
 */
import { defineEnvelopeSuite } from './_helpers/sentryEnvelopeScenario'

defineEnvelopeSuite(() => import('@/lib/observability/sentryClient'))
