// @vitest-environment node
import { readFileSync } from 'node:fs'
import { parseConfigFileTextToJson } from 'typescript'
import { expect, it } from 'vitest'

it('persists Workers Logs with query redaction and without invocation logs or traces (#2011)', () => {
  const filename = 'wrangler.jsonc'
  const { config, error } = parseConfigFileTextToJson(filename, readFileSync(filename, 'utf8'))

  expect(error).toBeUndefined()
  expect(config.observability).toStrictEqual({
    redact_query_string: true,
    logs: {
      enabled: true,
      head_sampling_rate: 1,
      invocation_logs: false,
      persist: true,
    },
    traces: {
      enabled: false,
    },
  })
})
