import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  OFFLINE_BASIC_BUILD_ARTIFACT,
  OFFLINE_BASIC_PAGE_SOURCE,
  OFFLINE_BASIC_WORKER_HEADERS,
  OFFLINE_BASIC_WORKER_SOURCE,
  offlineBasicPageHeaders,
  type OfflineBasicBuildArtifact,
} from '../lib/offline/offlineBasicHeaders.ts'

// Assets that bypass Next still need the PWA security and cache headers.
// Use the same prebuild hashes as Next for the offline page's inline scripts.
const artifact = JSON.parse(readFileSync(OFFLINE_BASIC_BUILD_ARTIFACT, 'utf8')) as OfflineBasicBuildArtifact
const immutable = { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }
const week = { key: 'Cache-Control', value: 'public, max-age=604800' }

const routes = [
  { paths: [OFFLINE_BASIC_PAGE_SOURCE], headers: offlineBasicPageHeaders(artifact.scriptHashes) },
  { paths: [OFFLINE_BASIC_WORKER_SOURCE], headers: OFFLINE_BASIC_WORKER_HEADERS },
  { paths: ['/sw.js'], headers: [{ key: 'Cache-Control', value: 'no-store, max-age=0' }] },
  { paths: ['/_next/static/*', '/favicon.svg', '/icons/*', '/fonts/*'], headers: [immutable] },
  { paths: ['/og-image.png', '/og-image-2x.png', '/og-line.png', '/og-square.png'], headers: [week] },
]

const contents = routes.flatMap(({ paths, headers }) => paths.map((path) =>
  [path, ...headers.map(({ key, value }) => `  ${key}: ${value}`)].join('\n'),
)).join('\n\n')

writeFileSync(join('.open-next', 'assets', '_headers'), contents + '\n')
