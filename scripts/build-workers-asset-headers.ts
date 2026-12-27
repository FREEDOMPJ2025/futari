import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { HSTS, NOINDEX, PRODUCTION_HOST } from '../worker-security.ts'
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
  // Absolute patterns let Cloudflare serve these assets without invoking
  // the Worker. Host placeholders match one label each (including previews
  // like preview-worker.account.workers.dev); the splat matches nested paths.
  { paths: [`https://${PRODUCTION_HOST}/*`], headers: [{ key: 'Strict-Transport-Security', value: HSTS }] },
  { paths: ['https://:worker.workers.dev/*', 'https://:worker.:account.workers.dev/*'], headers: [{ key: 'X-Robots-Tag', value: NOINDEX }] },
  { paths: [OFFLINE_BASIC_PAGE_SOURCE], headers: offlineBasicPageHeaders(artifact.scriptHashes) },
  { paths: [OFFLINE_BASIC_WORKER_SOURCE], headers: OFFLINE_BASIC_WORKER_HEADERS },
  { paths: ['/sw.js'], headers: [{ key: 'Cache-Control', value: 'no-store, max-age=0' }] },
  { paths: ['/_next/static/*', '/favicon.svg', '/icons/*', '/fonts/*'], headers: [immutable] },
  { paths: ['/og-image.png', '/og-image-2x.png', '/og-line.png', '/og-square.png'], headers: [week] },
]

const contents = routes.flatMap(({ paths, headers }) => paths.map((path) =>
  [path, ...headers.map(({ key, value }) => `  ${key}: ${value}`)].join('\n'),
)).join('\n\n')

const assets = join('.open-next', 'assets')
writeFileSync(join(assets, '_headers'), contents + '\n')

// OpenNext copies these into the public asset bundle. The service worker
// runs without its debug map, and Next retains BUILD_ID in its server bundle.
rmSync(join(assets, 'sw.js.map'), { force: true })
rmSync(join(assets, 'BUILD_ID'), { force: true })
