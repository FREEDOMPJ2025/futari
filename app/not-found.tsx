import { zhTW } from '@/lib/i18n/locales/zh-TW'
import { NotFoundContent } from './not-found-content'

export default function NotFound() {
  return <NotFoundContent t={zhTW.notFoundPage} />
}
