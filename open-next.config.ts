import { defineCloudflareConfig } from '@opennextjs/cloudflare'
import staticAssetsCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache'

// Serve the prerendered public pages (#2001) from Static Assets instead of
// rendering them on every request. That cache is read-only, so fetch entries
// (the sign-in blog feed revalidates) skip it: they would stay at build time.
const prerenderOnlyCache: typeof staticAssetsCache = Object.assign(Object.create(staticAssetsCache), {
  get: (key, cacheType) =>
    cacheType === 'fetch' ? Promise.resolve(null) : staticAssetsCache.get(key, cacheType),
  set: async () => {},
  delete: async () => {},
} satisfies Partial<typeof staticAssetsCache>)

export default defineCloudflareConfig({ incrementalCache: prerenderOnlyCache })
