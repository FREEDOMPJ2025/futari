import { describe, it, expect } from 'vitest'
import { generateMetadata } from '@/app/[locale]/migrate/[source]/page'

const title = '簡單記帳永久 VIP 換 App 帶不走，記錄帶得走｜Futari'
const description =
  '永久 VIP 不能轉到其他 App，記帳記錄可以帶走。不必先買 VIP 匯出，截圖請 ChatGPT 整理成 CSV，就能搬進目前完全免費的 Futari。'

describe('#1926 simple-daily-money search title and description', () => {
  it('zh-TW uses the approved copy and keeps ogDescription', async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ locale: 'zh-TW', source: 'simple-daily-money' }),
    })
    expect(meta.title).toBe(title)
    expect(meta.description).toBe(description)
    expect(meta.openGraph?.title).toBe(title)
    expect(meta.twitter?.title).toBe(title)
    expect(meta.openGraph?.description).toBe('簡單記帳用戶搬家指南：截圖→ChatGPT→CSV，搬進 Futari 雙人記帳。')
  })
})
